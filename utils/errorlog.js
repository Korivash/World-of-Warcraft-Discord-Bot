const { EmbedBuilder } = require("discord.js");
const config = require("../config");

async function sendErrorLog(client, error, source = "Unknown") {
  console.error(`[${source}]`, error);
  if (!config.channels.errors || !client.isReady()) return;
  try {
    const channel = await client.channels.fetch(config.channels.errors);
    const text = String(error?.stack || error?.message || error).slice(0, 3900);
    await channel.send({
      embeds: [new EmbedBuilder().setTitle(`Error: ${source}`).setDescription(`\`\`\`${text}\`\`\``).setColor("Red").setTimestamp()],
    });
  } catch (problem) {
    console.error("Could not post to the error channel:", problem.message);
  }
}

module.exports = { sendErrorLog };
