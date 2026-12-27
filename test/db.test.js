const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { MongoMemoryServer } = require("mongodb-memory-server");
const { db, mongoose } = require("../db");
const { handleTriviaInteraction } = require("../misc/trivia");

let server;
before(async () => {
  server = await MongoMemoryServer.create();
  await mongoose.connect(server.getUri());
});
after(async () => {
  await mongoose.disconnect();
  await server.stop();
});

const thrall = { name: "Thrall", realm: "Area 52", region: "us" };

test("characters are stored once per realm and region", async () => {
  assert.ok((await db.registerCharacter("1", thrall)).success);
  assert.ok(!(await db.registerCharacter("1", { name: "THRALL", realm: "area-52", region: "us" })).success);
  assert.ok((await db.registerCharacter("1", { ...thrall, region: "eu" })).success);

  await db.saveKeystone("1", { ...thrall, region: "eu" }, { dungeon: "Iron Docks", level: 12, completed_at: new Date() });
  const [us, eu] = await db.listCharacters("1");
  assert.equal(us.current_keystone.level, null);
  assert.equal(eu.current_keystone.level, 12);

  assert.ok(await db.deleteCharacter("1", thrall));
  assert.deepEqual((await db.listCharacters("1")).map((c) => c.region), ["eu"]);
});

test("people who left the guild leave the leaderboard", async () => {
  await db.saveScore("Jaina", "Area 52", 3000);
  await db.saveScore("Arthas", "Area 52", 3500);
  await db.keepOnlyMembers([{ name: "Jaina", realm: "Area 52" }]);
  assert.deepEqual((await db.topGuildMembers(10)).map((m) => m.name), ["Jaina"]);
});

test("a trivia question pays out once, and a wrong answer has to wait", async () => {
  await db.addQuestions([{ questionId: "q1", question: "?", options: ["a", "b", "c", "d"], answer: "b", difficulty: "easy" }]);
  const press = async (user, option) => {
    let answer;
    const handled = await handleTriviaInteraction({
      isButton: () => true,
      customId: `trivia:q1:${option}`,
      user: { id: user },
      reply: async ({ content }) => { answer = content; },
    });
    assert.ok(handled);
    return answer;
  };
  assert.match(await press("10", 1), /Correct/);
  assert.match(await press("10", 1), /already answered/);
  assert.match(await press("11", 0), /Wrong/);
  assert.match(await press("11", 1), /cooldown/);

  const [best] = await db.triviaLeaderboard();
  assert.deepEqual([best.discordId, best.xp, best.trivia.correct], ["10", 10, 1]);
});
