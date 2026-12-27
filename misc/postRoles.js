const { EmbedBuilder, ActionRowBuilder, ButtonBuilder } = require("discord.js");
const config = require("../config");
const { classes, groupRoles } = require("./roleList");

function buildRows(group) {
  const buttons = Object.entries(group)
    .filter(([key]) => config.roles[key])
    .map(([key, [label, style]]) => new ButtonBuilder().setCustomId(`role:${key}`).setLabel(label).setStyle(style));
  const rows = [];
  while (buttons.length) rows.push(new ActionRowBuilder().addComponents(buttons.splice(0, 5)));
  return rows;
}

async function postRoles(client) {
  const components = [...buildRows(classes), ...buildRows(groupRoles)];
  if (!config.channels.roles || !components.length) return;

  const channel = await client.channels.fetch(config.channels.roles);
  const messages = await channel.messages.fetch({ limit: 20 });
  for (const message of messages.values()) {
    if (message.author.id === client.user.id) await message.delete();
  }

  const embed = new EmbedBuilder()
    .setTitle(`${channel.guild.name} Self Roles`)
    .setDescription("Click a button below to assign or remove a **Class** or **Role** instantly!")
    .setColor(config.embed.color);
  if (config.embed.logo) embed.setThumbnail(config.embed.logo);
  await channel.send({ embeds: [embed], components });
}

module.exports = { postRoles };
