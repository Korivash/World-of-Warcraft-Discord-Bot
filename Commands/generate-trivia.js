const { randomUUID } = require("crypto");
const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require("discord.js");
const config = require("../config");
const { db } = require("../db");
const gemini = require("../utils/gemini");

const PROMPT = `Write World of Warcraft trivia questions for a guild Discord bot, about lore, expansions, raids, mounts or general gameplay.
Each question has exactly 4 different options and one correct answer. The answer is a word-for-word copy of the correct option.
Do not start the options with a letter or number. Only use facts you are sure about.`;

const SCHEMA = {
  type: "array",
  items: {
    type: "object",
    properties: {
      question: { type: "string" },
      options: { type: "array", items: { type: "string" }, minItems: 4, maxItems: 4 },
      answer: { type: "string" },
      difficulty: { type: "string", enum: ["easy", "medium", "hard"] },
    },
    required: ["question", "options", "answer", "difficulty"],
  },
};

const isValid = (q) =>
  typeof q.question === "string" &&
  Array.isArray(q.options) &&
  new Set(q.options).size === 4 &&
  q.options.length === 4 &&
  q.options.every((option) => typeof option === "string" && option.length > 0 && option.length <= 1024) &&
  q.options.includes(q.answer) &&
  ["easy", "medium", "hard"].includes(q.difficulty);

module.exports = {
  isValid,
  data: new SlashCommandBuilder()
    .setName("generate-trivia")
    .setDescription("Owner-only: generate and store WoW trivia questions")
    .addIntegerOption((option) =>
      option.setName("count").setDescription("Number of questions to generate (1-10)").setMinValue(1).setMaxValue(10)
    ),

  async execute(interaction) {
    if (!config.bot.owners.includes(interaction.user.id)) {
      return interaction.reply({ content: "❌ Only the owner can run this command.", flags: MessageFlags.Ephemeral });
    }
    if (!gemini.isReady()) {
      return interaction.reply({ content: "❌ GEMINI_API_KEY is not set.", flags: MessageFlags.Ephemeral });
    }
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const count = interaction.options.getInteger("count") ?? 1;
    const answer = await gemini.ask(`${PROMPT}\nWrite ${count} question(s).`, {
      responseMimeType: "application/json",
      responseJsonSchema: SCHEMA,
    });
    const questions = JSON.parse(answer).filter(isValid).slice(0, count).map((q) => ({ ...q, questionId: randomUUID() }));
    if (!questions.length) return interaction.editReply("❌ Gemini did not return a usable question. Try again.");

    await db.addQuestions(questions);
    const embed = new EmbedBuilder()
      .setTitle(`${questions.length} new trivia question(s) saved`)
      .setDescription("Please check the answers. AI gets lore wrong sometimes.")
      .setColor(0x1f8b4c)
      .addFields(questions.map((q) => ({
        name: q.difficulty.toUpperCase(),
        value: `**Q:** ${q.question}\n**Options:** ${q.options.join(", ")}\n**Answer:** ${q.answer}`.slice(0, 500),
      })));
    await interaction.editReply({ embeds: [embed] });
  },
};
