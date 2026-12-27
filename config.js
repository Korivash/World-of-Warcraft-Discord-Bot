const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env"), quiet: true });

const env = (name, fallback = "") => (process.env[name] || "").trim() || fallback;
const list = (name) => env(name).split(",").map((part) => part.trim()).filter(Boolean);

function readRoles() {
  const file = path.join(__dirname, "roles.json");
  if (!fs.existsSync(file)) return {};
  return Object.fromEntries(
    Object.entries(JSON.parse(fs.readFileSync(file, "utf8"))).filter(([, id]) => /^\d{17,20}$/.test(id))
  );
}

module.exports = {
  bot: {
    token: env("DISCORD_TOKEN"),
    clientId: env("CLIENT_ID"),
    guildId: env("GUILD_ID"),
    owners: list("OWNER_IDS"),
  },
  guild: {
    name: env("GUILD_NAME"),
    realm: env("GUILD_REALM"),
    region: env("GUILD_REGION", "us").toLowerCase(),
  },
  channels: {
    welcome: env("WELCOME_CHANNEL_ID"),
    roles: env("ROLES_CHANNEL_ID"),
    trivia: env("TRIVIA_CHANNEL_ID"),
    keystones: env("KEYSTONE_CHANNEL_ID"),
    errors: env("ERROR_LOG_CHANNEL"),
  },
  embed: {
    color: 0x00bfff,
    logo: env("LOGO_URL"),
  },
  roles: readRoles(),
  mongoUri: env("MONGO_URI"),
  raiderIoKey: env("RAIDER_IO_API_KEY"),
  expansionId: Number(env("RAIDER_IO_EXPANSION_ID", "11")),
  simcPath: env("SIMC_PATH"),
  gemini: {
    key: env("GEMINI_API_KEY"),
    model: env("GEMINI_MODEL", "gemini-3.8-flash"),
  },
  regions: ["us", "eu", "kr", "tw"],
};
