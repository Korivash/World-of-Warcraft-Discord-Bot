const { REST, Routes } = require("discord.js");
const config = require("./config");
const loadCommands = require("./loadCommands");

async function deploy() {
  const { token, clientId, guildId } = config.bot;
  if (!token || !clientId) throw new Error("DISCORD_TOKEN and CLIENT_ID are needed in .env");
  const rest = new REST().setToken(token);
  const body = loadCommands().map((command) => command.data.toJSON());

  // Registered in both places, every command would show up twice.
  await rest.put(Routes.applicationCommands(clientId), { body: guildId ? [] : body });
  if (guildId) await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body });
  console.log(`Registered ${body.length} commands ${guildId ? `on server ${guildId}` : "for all servers"}.`);
}

deploy().catch((error) => {
  console.error("Could not register the commands:", error.message);
  process.exitCode = 1;
});
