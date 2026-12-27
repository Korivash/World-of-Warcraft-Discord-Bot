const { SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder, MessageFlags } = require("discord.js");
const { db } = require("../db");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("delete-character")
    .setDescription("Delete one of your registered characters."),

  async execute(interaction) {
    const characters = await db.listCharacters(interaction.user.id);
    if (!characters.length) {
      return interaction.reply({ content: "❌ You have no registered characters.", flags: MessageFlags.Ephemeral });
    }

    const menu = new StringSelectMenuBuilder()
      .setCustomId("delete-character-menu")
      .setPlaceholder("Select a character to delete")
      .addOptions(characters.slice(0, 25).map((c, i) => ({
        label: `${c.name} (${c.realm}, ${c.region.toUpperCase()})`.slice(0, 100),
        value: String(i),
      })));
    const response = await interaction.reply({
      content: "Select a character to delete:",
      components: [new ActionRowBuilder().addComponents(menu)],
      flags: MessageFlags.Ephemeral,
      withResponse: true,
    });

    let choice;
    try {
      choice = await response.resource.message.awaitMessageComponent({ time: 60_000 });
    } catch {
      return interaction.editReply({ content: "⌛ No character was selected in time.", components: [] });
    }
    const character = characters[Number(choice.values[0])];
    const deleted = await db.deleteCharacter(interaction.user.id, character);
    await choice.update({
      content: deleted ? `✅ **${character.name} - ${character.realm}** has been deleted.` : "❌ Character not found.",
      components: [],
    });
  },
};
