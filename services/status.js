const { ActivityType } = require("discord.js");
const config = require("../config");
const { db } = require("../db");
const log = require("../utils/log")("status");

const INTERVAL_MS = 15000;

async function rotateStatus(client) {
  if (!config.guild.name) return;
  let members = [];
  let position = 0;
  const next = async () => {
    try {
      if (position >= members.length) {
        members = await db.topGuildMembers();
        position = 0;
      }
      const member = members[position++];
      const text = member ? `${member.name} — Mythic+ Score: ${member.mythicScore}` : `Watching over ${config.guild.name}`;
      client.user.setActivity({ name: text, type: ActivityType.Custom });
    } catch (error) {
      log.error("Could not change the status:", error.message);
    }
  };
  await next();
  setInterval(next, INTERVAL_MS);
}

module.exports = { rotateStatus };
