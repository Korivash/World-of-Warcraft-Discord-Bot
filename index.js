const { Client, Events, GatewayIntentBits, MessageFlags } = require("discord.js");
const config = require("./config");
const loadCommands = require("./loadCommands");
const { connectDB } = require("./db");
const roleButtons = require("./interactions/roles");
const { postRoles } = require("./misc/postRoles");
const { cycleTrivia, handleTriviaInteraction } = require("./misc/trivia");
const welcome = require("./misc/welcome");
const { watchKeystones } = require("./services/keystoneTracker");
const { keepGuildFresh } = require("./services/raider");
const { rotateStatus } = require("./services/status");
const { sendErrorLog } = require("./utils/errorlog");
const log = require("./utils/log")("bot");

const missing = Object.entries({ DISCORD_TOKEN: config.bot.token, MONGO_URI: config.mongoUri })
  .filter(([, value]) => !value)
  .map(([name]) => name);
if (missing.length) {
  console.error(`Missing in .env: ${missing.join(", ")}. Copy example.env to .env and fill it in.`);
  process.exit(1);
}

const intents = [GatewayIntentBits.Guilds];
if (config.channels.welcome) intents.push(GatewayIntentBits.GuildMembers);
const client = new Client({ intents, allowedMentions: { parse: ["users"] } });
const commands = new Map(loadCommands().map((command) => [command.data.name, command]));

process.on("unhandledRejection", (error) => sendErrorLog(client, error, "Unhandled Rejection"));
client.on(Events.Error, (error) => sendErrorLog(client, error, "Discord Client"));
welcome(client);

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (interaction.isAutocomplete()) return await commands.get(interaction.commandName)?.autocomplete?.(interaction);
    if (interaction.isChatInputCommand()) return await commands.get(interaction.commandName)?.execute(interaction);
    if (await handleTriviaInteraction(interaction)) return;
    await roleButtons.execute(interaction);
  } catch (error) {
    await sendErrorLog(client, error, `Interaction ${interaction.commandName ?? interaction.customId}`);
    if (!interaction.isRepliable()) return;
    const content = "❌ Something went wrong.";
    const answer = interaction.deferred || interaction.replied
      ? interaction.editReply({ content, components: [] })
      : interaction.reply({ content, flags: MessageFlags.Ephemeral });
    await answer.catch(() => {});
  }
});

client.once(Events.ClientReady, async () => {
  log.info(`Logged in as ${client.user.tag}`);
  await postRoles(client).catch((error) => sendErrorLog(client, error, "Role buttons"));
  cycleTrivia(client);
  rotateStatus(client);
  keepGuildFresh();
  watchKeystones(client);
});

(async () => {
  try {
    await connectDB();
    await client.login(config.bot.token);
  } catch (error) {
    console.error("Could not start:", error.message);
    process.exit(1);
  }
})();
