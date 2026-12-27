const mongoose = require("mongoose");
const config = require("./config");
const { realmSlug } = require("./utils/wow");

const MAX_CHARACTERS = 25;

const characterSchema = new mongoose.Schema({
  name: { type: String, required: true },
  realm: { type: String, required: true },
  region: { type: String, required: true },
  current_keystone: {
    dungeon: { type: String, default: null },
    level: { type: Number, default: null },
    completed_at: { type: Date, default: null },
  },
}, { _id: false });

const User = mongoose.model("User", new mongoose.Schema({
  discordId: { type: String, unique: true },
  xp: { type: Number, default: 0 },
  trivia: {
    correct: { type: Number, default: 0 },
    wrong: { type: Number, default: 0 },
    answeredIds: { type: [String], default: [] },
    lastWrongAt: { type: Date, default: null },
  },
  characters: { type: [characterSchema], default: [] },
}, { timestamps: true }));

const TriviaQuestion = mongoose.model("TriviaQuestion", new mongoose.Schema({
  questionId: { type: String, unique: true },
  question: String,
  options: [String],
  answer: String,
  difficulty: { type: String, default: "easy" },
}, { timestamps: true }));

const GuildMember = mongoose.model("GuildMember", new mongoose.Schema({
  name: String,
  realm: String,
  mythicScore: { type: Number, default: 0 },
}, { timestamps: true }));

const sameCharacter = (a, b) =>
  a.name.toLowerCase() === b.name.toLowerCase() &&
  realmSlug(a.realm) === realmSlug(b.realm) &&
  a.region.toLowerCase() === b.region.toLowerCase();

const getOrCreateUser = (discordId) =>
  User.findOneAndUpdate({ discordId }, {}, { upsert: true, returnDocument: "after", setDefaultsOnInsert: true });

const db = {
  getOrCreateUser,

  async registerCharacter(discordId, character) {
    const user = await getOrCreateUser(discordId);
    if (user.characters.some((known) => sameCharacter(known, character))) {
      return { success: false, message: `**${character.name}** is already registered.` };
    }
    if (user.characters.length >= MAX_CHARACTERS) {
      return { success: false, message: `You already have ${MAX_CHARACTERS} characters. Remove one with /delete-character first.` };
    }
    user.characters.push(character);
    await user.save();
    return { success: true };
  },

  async deleteCharacter(discordId, character) {
    const user = await getOrCreateUser(discordId);
    const index = user.characters.findIndex((known) => sameCharacter(known, character));
    if (index === -1) return false;
    user.characters.splice(index, 1);
    await user.save();
    return true;
  },

  async listCharacters(discordId) {
    const user = await User.findOne({ discordId }).lean();
    return user?.characters ?? [];
  },

  usersWithCharacters: () => User.find({ "characters.0": { $exists: true } }).lean(),

  saveKeystone: (discordId, { name, realm, region }, keystone) =>
    User.updateOne(
      { discordId, characters: { $elemMatch: { name, realm, region } } },
      { $set: { "characters.$.current_keystone": keystone } }
    ),

  async recordCorrect(discordId, questionId, xp) {
    const result = await User.updateOne(
      { discordId, "trivia.answeredIds": { $ne: questionId } },
      { $inc: { xp, "trivia.correct": 1 }, $push: { "trivia.answeredIds": questionId } }
    );
    return result.modifiedCount === 1;
  },

  recordWrong: (discordId) =>
    User.updateOne({ discordId }, { $inc: { "trivia.wrong": 1 }, $set: { "trivia.lastWrongAt": new Date() } }),

  triviaLeaderboard: (limit = 10) =>
    User.find({ "trivia.correct": { $gt: 0 } }).sort({ xp: -1 }).limit(limit).lean(),

  async addQuestions(questions) {
    await TriviaQuestion.insertMany(questions);
  },
  async getRandomQuestion() {
    const [question] = await TriviaQuestion.aggregate([{ $sample: { size: 1 } }]);
    return question ?? null;
  },
  findQuestion: (questionId) => TriviaQuestion.findOne({ questionId }).lean(),

  topGuildMembers: (limit) => {
    const query = GuildMember.find({ mythicScore: { $gt: 0 } }).sort({ mythicScore: -1 });
    return (limit ? query.limit(limit) : query).lean();
  },
  saveScore: (name, realm, mythicScore) =>
    GuildMember.updateOne({ name, realm }, { $set: { mythicScore } }, { upsert: true }),
  async keepOnlyMembers(members) {
    const known = new Set(members.map((member) => `${member.name}|${member.realm}`));
    const stored = await GuildMember.find().lean();
    const gone = stored.filter((member) => !known.has(`${member.name}|${member.realm}`)).map((member) => member._id);
    if (gone.length) await GuildMember.deleteMany({ _id: { $in: gone } });
  },
};

const connectDB = () => mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 });

module.exports = { connectDB, db, mongoose };
