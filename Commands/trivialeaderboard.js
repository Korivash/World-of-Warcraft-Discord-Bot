const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { db } = require("../db");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("trivialeaderboard")
    .setDescription("View the top 10 trivia XP earners"),

  async execute(interaction) {
    const users = await db.triviaLeaderboard(10);
    const lines = users.map((u, i) => `${i + 1}. <@${u.discordId}> — **${u.xp} XP** (${u.trivia.correct} ✅ / ${u.trivia.wrong} ❌)`);
    const embed = new EmbedBuilder()
      .setTitle("🏆 Trivia Leaderboard")
      .setDescription(lines.join("\n") || "No scores yet! Answer trivia to climb the leaderboard.")
      .setColor(0x1f8b4c)
      .setFooter({ text: "Compete in hourly trivia to earn XP!" })
      .setTimestamp();
    await interaction.reply({ embeds: [embed] });
  },
};
