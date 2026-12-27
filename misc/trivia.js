const { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, MessageFlags } = require("discord.js");
const config = require("../config");
const { db } = require("../db");
const log = require("../utils/log")("trivia");

const INTERVAL_MS = 60 * 60 * 1000;
const WRONG_COOLDOWN_MS = 10 * 60 * 1000;
const XP_PER_CORRECT = 10;

const letter = (index) => String.fromCharCode(65 + index);

async function postTrivia(client) {
  const channel = await client.channels.fetch(config.channels.trivia);
  const old = await channel.messages.fetch({ limit: 50 });
  for (const message of old.values()) {
    if (message.author.id === client.user.id) await message.delete();
  }

  const question = await db.getRandomQuestion();
  if (!question) {
    await channel.send("No trivia questions yet. A bot owner can add some with /generate-trivia.");
    return;
  }

  const next = Math.floor((Date.now() + INTERVAL_MS) / 1000);
  const embed = new EmbedBuilder()
    .setTitle("🧠 WoW Trivia")
    .setDescription(`${question.question}\n\nNext question <t:${next}:R>`)
    .addFields(question.options.map((value, i) => ({ name: letter(i), value, inline: true })))
    .setFooter({ text: `Difficulty: ${question.difficulty}` })
    .setColor("#1f2937");
  const buttons = question.options.map((_, i) =>
    new ButtonBuilder().setCustomId(`trivia:${question.questionId}:${i}`).setLabel(letter(i)).setStyle(ButtonStyle.Primary)
  );
  await channel.send({ embeds: [embed], components: [new ActionRowBuilder().addComponents(buttons)] });
}

function cycleTrivia(client) {
  if (!config.channels.trivia) return;
  const run = () => postTrivia(client).catch((error) => log.error("Could not post a question:", error.message));
  run();
  setInterval(run, INTERVAL_MS);
}

async function handleTriviaInteraction(interaction) {
  if (!interaction.isButton() || !interaction.customId.startsWith("trivia:")) return false;
  const reply = (content) => interaction.reply({ content, flags: MessageFlags.Ephemeral });
  const [, questionId, index] = interaction.customId.split(":");

  const question = await db.findQuestion(questionId);
  if (!question) {
    await reply("❌ That question no longer exists.");
    return true;
  }

  const user = await db.getOrCreateUser(interaction.user.id);
  if (user.trivia.answeredIds.includes(questionId)) {
    await reply("You already answered this question.");
    return true;
  }
  const waitMs = user.trivia.lastWrongAt ? user.trivia.lastWrongAt.getTime() + WRONG_COOLDOWN_MS - Date.now() : 0;
  if (waitMs > 0) {
    await reply(`⏳ Wrong-answer cooldown. Try again in ~${Math.ceil(waitMs / 60000)} min.`);
    return true;
  }

  if (question.options[Number(index)] !== question.answer) {
    await db.recordWrong(interaction.user.id);
    await reply("❌ Wrong! You must wait 10 minutes before trying again.");
  } else if (await db.recordCorrect(interaction.user.id, questionId, XP_PER_CORRECT)) {
    await reply(`✅ Correct! You earned **${XP_PER_CORRECT} XP**.`);
  } else {
    await reply("You already answered this question.");
  }
  return true;
}

module.exports = { cycleTrivia, postTrivia, handleTriviaInteraction };
