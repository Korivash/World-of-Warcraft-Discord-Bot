const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require("discord.js");
const config = require("../config");
const { db } = require("../db");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("leaderboard")
    .setDescription("Shows the guild Mythic+ leaderboard"),

  async execute(interaction) {
    const members = await db.topGuildMembers(10);
    if (!members.length) {
      const content = config.guild.name
        ? "No Mythic+ scores yet. After a start, the bot needs a few minutes to read the whole guild."
        : "No guild is set up. Fill in GUILD_NAME, GUILD_REALM and GUILD_REGION in the .env file.";
      return interaction.reply({ content, flags: MessageFlags.Ephemeral });
    }
    const embed = new EmbedBuilder()
      .setTitle(`${config.guild.name} Mythic+ Leaderboard`)
      .setDescription(members.map((m, i) => `#${i + 1} - ${m.name} - ${m.realm}\nMythic+ Score: ${m.mythicScore}`).join("\n\n"))
      .setFooter({ text: "Data provided by Raider.IO" })
      .setColor("#1f2937");
    await interaction.reply({ embeds: [embed] });
  },
};
