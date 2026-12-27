const config = require("../config");
const { db } = require("../db");
const raiderio = require("../utils/raiderio");
const log = require("../utils/log")("guild");

const REFRESH_MS = 30 * 60 * 1000;

async function refreshGuild() {
  const { name, realm, region } = config.guild;
  const data = await raiderio.get("guilds/profile", { region, realm, name, fields: "members" });
  const members = (data.members ?? []).map(({ character }) => ({ name: character.name, realm: character.realm }));
  if (!members.length) return log.error("Raider.IO returned no guild members.");

  await db.keepOnlyMembers(members);
  let failed = 0;
  for (const member of members) {
    try {
      const profile = await raiderio.character({ region, ...member }, ["mythic_plus_scores_by_season:current"]);
      await db.saveScore(member.name, member.realm, profile.mythic_plus_scores_by_season?.[0]?.scores?.all ?? 0);
    } catch (error) {
      failed++;
      if (!raiderio.isNotFound(error)) log.error(`${member.name}-${member.realm}:`, error.message);
    }
  }
  log.info(`Updated ${members.length - failed} of ${members.length} guild members.`);
}

async function keepGuildFresh() {
  if (!config.guild.name || !config.guild.realm) return;
  try {
    await refreshGuild();
  } catch (error) {
    log.error("Refresh failed:", error.message);
  }
  setTimeout(keepGuildFresh, REFRESH_MS);
}

module.exports = { keepGuildFresh, refreshGuild };
