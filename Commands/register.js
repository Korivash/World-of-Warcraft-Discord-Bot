const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const config = require("../config");
const { db } = require("../db");
const raiderio = require("../utils/raiderio");
const { addCharacterOptions } = require("../utils/wow");

module.exports = {
  data: addCharacterOptions(
    new SlashCommandBuilder().setName("register").setDescription("Register one of your characters."),
    config.regions
  ),

  async execute(interaction) {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const region = interaction.options.getString("region");
    let profile;
    try {
      profile = await raiderio.character(
        { region, name: interaction.options.getString("name"), realm: interaction.options.getString("realm") },
        ["gear"]
      );
    } catch (error) {
      if (!raiderio.isNotFound(error)) throw error;
      return interaction.editReply("❌ Raider.IO does not know that character. Check the spelling of the name and the realm.");
    }
    const { name, realm } = profile;
    const result = await db.registerCharacter(interaction.user.id, { name, realm, region });
    await interaction.editReply(result.success ? `✅ **${name} - ${realm}** registered!` : `❌ ${result.message}`);
  },
};
