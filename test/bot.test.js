const assert = require("node:assert/strict");
const { test } = require("node:test");
const loadCommands = require("../loadCommands");
const { splitForEmbeds } = require("../Commands/guide");
const { isValid } = require("../Commands/generate-trivia");
const { readReport } = require("../Commands/sim");
const { pickCurrent } = require("../services/season");
const { realmSlug, isCharacterName } = require("../utils/wow");

test("every command can be registered", () => {
  const names = loadCommands().map((command) => {
    assert.equal(typeof command.execute, "function");
    return command.data.toJSON().name;
  });
  assert.equal(new Set(names).size, names.length);
  assert.ok(names.includes("armory"));
});

test("realm names become slugs", () => {
  assert.equal(realmSlug("Area 52"), "area-52");
  assert.equal(realmSlug("Kel'Thuzad"), "kelthuzad");
  assert.equal(realmSlug("Pozzo dell'Eternità"), "pozzo-delleternita");
});

test("character names cannot carry other SimulationCraft options", () => {
  assert.ok(isCharacterName("Thrâll"));
  assert.ok(!isCharacterName("a,b html=x"));
});

test("long guides are split without losing text", () => {
  const text = Array.from({ length: 400 }, (_, i) => `Line ${i} of the guide`).join("\n");
  const chunks = splitForEmbeds(text);
  assert.ok(chunks.length > 1 && chunks.every((chunk) => chunk.length <= 3500));
  assert.equal(chunks.join("\n"), text);
});

test("trivia questions without a matching answer are dropped", () => {
  const question = { question: "Who?", options: ["Jaina", "Thrall", "Anduin", "Sylvanas"], answer: "Thrall", difficulty: "easy" };
  assert.ok(isValid(question));
  assert.ok(!isValid({ ...question, answer: "Arthas" }));
  assert.ok(!isValid({ ...question, options: ["Thrall", "Thrall", "Thrall", "Thrall"] }));
});

test("the running season is picked by date", () => {
  const span = (starts, ends) => ({ starts: { us: starts }, ends: { us: ends } });
  const dungeons = { seasons: [
    { name: "Next", is_main_season: true, dungeons: [], ...span("2027-02-01T00:00:00Z", null) },
    { name: "Now", is_main_season: true, dungeons: [{ name: "Iron Docks" }], ...span("2026-08-01T00:00:00Z", "2027-02-01T00:00:00Z") },
  ] };
  const raids = { raids: [
    { name: "Old Raid", encounters: [{ name: "Old Boss" }], ...span("2026-01-01T00:00:00Z", "2026-08-01T00:00:00Z") },
    { name: "New Raid", encounters: [{ name: "New Boss" }], ...span("2026-08-01T00:00:00Z", null) },
  ] };
  const season = pickCurrent(dungeons, raids, new Date("2026-12-01T00:00:00Z"));
  assert.deepEqual(season, { name: "Now", dungeons: ["Iron Docks"], bosses: [{ name: "New Boss", raid: "New Raid" }] });
});

test("a sim report without DPS is an error, not a zero", () => {
  assert.deepEqual(
    readReport({ sim: { players: [{ specialization: "Frost Mage", collected_data: { dps: { mean: 1234.5 } } }] } }),
    { spec: "Frost Mage", dps: 1235 }
  );
  assert.throws(() => readReport({ sim: { players: [] } }));
});
