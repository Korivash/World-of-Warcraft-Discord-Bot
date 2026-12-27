const { EmbedBuilder } = require("discord.js");
const config = require("../config");
const log = require("../utils/log")("welcome");

async function post(client, embed) {
  if (config.embed.logo) embed.setThumbnail(config.embed.logo);
  try {
    const channel = await client.channels.fetch(config.channels.welcome);
    await channel.send({ embeds: [embed] });
  } catch (error) {
    log.error("Could not post:", error.message);
  }
}

module.exports = (client) => {
  if (!config.channels.welcome) return;

  client.on("guildMemberAdd", (member) => {
    const roles = config.channels.roles ? `Make sure to grab your roles in <#${config.channels.roles}> to get started!\n\n` : "";
    return post(client, new EmbedBuilder()
      .setColor(0x0099ff)
      .setTitle("Welcome to the server!")
      .setDescription(
        `Hey <@${member.id}>, we're glad you joined **${member.guild.name}**.\n\n${roles}` +
        "If you have any questions, feel free to ask the community."
      )
      .setFooter({ text: "Enjoy your stay!" }));
  });

  client.on("guildMemberRemove", (member) =>
    post(client, new EmbedBuilder()
      .setColor(0xff0000)
      .setTitle("Goodbye!")
      .setDescription(`<@${member.id}> (${member.user?.username ?? "unknown"}) has left the server.`))
  );
};
