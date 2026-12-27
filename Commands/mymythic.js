const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require("discord.js");
const { db } = require("../db");
const raiderio = require("../utils/raiderio");

async function readScore(character) {
  try {
    const data = await raiderio.character(character, ["mythic_plus_scores_by_season:current"]);
    return `Mythic+ Score: **${data.mythic_plus_scores_by_season?.[0]?.scores?.all ?? 0}**`;
  } catch {
    return "Mythic+ Score: not available right now";
  }
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("mymythic")
    .setDescription("View all your registered characters with Mythic+ scores"),

  async execute(interaction) {
    const characters = await db.listCharacters(interaction.user.id);
    if (!characters.length) {
      return interaction.reply({
        content: "❌ You have no registered characters. Use `/register` to add one.",
        flags: MessageFlags.Ephemeral,
      });
    }
    await interaction.deferReply();

    const fields = await Promise.all(characters.slice(0, 25).map(async (c) => ({
      name: `${c.name} - ${c.realm} (${c.region.toUpperCase()})`,
      value: await readScore(c),
    })));
    const embed = new EmbedBuilder()
      .setTitle(`${interaction.user.username}'s Registered Characters`)
      .setColor("#1E90FF")
      .addFields(fields)
      .setTimestamp();
    await interaction.editReply({ embeds: [embed] });
  },
};
