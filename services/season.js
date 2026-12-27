const config = require("../config");
const raiderio = require("../utils/raiderio");

const MAX_AGE_MS = 12 * 60 * 60 * 1000;
let cache;

const isRunning = (now) => ({ starts, ends }) => {
  const start = starts?.[config.guild.region];
  const end = ends?.[config.guild.region];
  return Boolean(start) && new Date(start) <= now && (!end || new Date(end) > now);
};

function pickCurrent(dungeonData, raidData, now = new Date()) {
  const season = dungeonData.seasons.filter((s) => s.is_main_season).find(isRunning(now));
  const raids = raidData.raids.filter(isRunning(now));
  return {
    name: season?.name ?? "",
    dungeons: season?.dungeons.map((d) => d.name) ?? [],
    bosses: raids.flatMap((raid) => raid.encounters.map((boss) => ({ name: boss.name, raid: raid.name }))),
  };
}

async function currentSeason() {
  if (cache && Date.now() - cache.at < MAX_AGE_MS) return cache.season;
  const expansion = { expansion_id: config.expansionId };
  const [dungeons, raids] = await Promise.all([
    raiderio.get("mythic-plus/static-data", expansion),
    raiderio.get("raiding/static-data", expansion),
  ]);
  cache = { at: Date.now(), season: pickCurrent(dungeons, raids) };
  return cache.season;
}

module.exports = { currentSeason, pickCurrent };
