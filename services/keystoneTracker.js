const config = require("../config");
const { db } = require("../db");
const raiderio = require("../utils/raiderio");
const log = require("../utils/log")("keystones");

const INTERVAL_MS = 10 * 60 * 1000;

async function checkKeystones(client) {
  const channel = await client.channels.fetch(config.channels.keystones);
  for (const user of await db.usersWithCharacters()) {
    for (const character of user.characters) {
      try {
        const data = await raiderio.character(character, ["mythic_plus_recent_runs"]);
        const run = data.mythic_plus_recent_runs?.[0];
        if (!run) continue;

        const completedAt = new Date(run.completed_at);
        const last = character.current_keystone?.completed_at;
        if (last && completedAt <= new Date(last)) continue;

        await db.saveKeystone(user.discordId, character, {
          dungeon: run.dungeon,
          level: run.mythic_level,
          completed_at: completedAt,
        });
        // The first check only sets the starting point, or a new character would announce an old run.
        if (!last) continue;
        const result = run.num_keystone_upgrades > 0 ? "in time" : "over time";
        await channel.send(`🗝️ **${character.name}** completed **${run.dungeon} +${run.mythic_level}** ${result}!`);
      } catch (error) {
        log.error(`${character.name}-${character.realm}:`, error.message);
      }
    }
  }
}

async function watchKeystones(client) {
  if (!config.channels.keystones) return;
  try {
    await checkKeystones(client);
  } catch (error) {
    log.error("Check failed:", error.message);
  }
  setTimeout(() => watchKeystones(client), INTERVAL_MS);
}

module.exports = { watchKeystones, checkKeystones };
