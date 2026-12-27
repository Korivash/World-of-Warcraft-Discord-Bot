const { MessageFlags } = require("discord.js");
const config = require("../config");

module.exports = {
  async execute(interaction) {
    if (!interaction.isButton() || !interaction.customId.startsWith("role:")) return false;

    const reply = (content) => interaction.reply({ content, flags: MessageFlags.Ephemeral });
    const role = interaction.guild.roles.cache.get(config.roles[interaction.customId.slice(5)]);
    if (!role) {
      await reply("❌ That role does not exist on this server.");
      return true;
    }

    const member = await interaction.guild.members.fetch(interaction.user.id);
    const hasRole = member.roles.cache.has(role.id);
    try {
      await (hasRole ? member.roles.remove(role) : member.roles.add(role));
    } catch {
      await reply(`❌ I am not allowed to change **${role.name}**. My own role has to be above it in the server settings.`);
      return true;
    }
    await reply(`✅ ${hasRole ? "Removed" : "Added"} role **${role.name}**`);
    return true;
  },
};
