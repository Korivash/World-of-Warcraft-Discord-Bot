const { execFile } = require("child_process");
const fs = require("fs/promises");
const os = require("os");
const path = require("path");
const { promisify } = require("util");
const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require("discord.js");
const config = require("../config");
const { realmSlug, isCharacterName, addCharacterOptions } = require("../utils/wow");
const log = require("../utils/log")("sim");

const run = promisify(execFile);
const ITERATIONS = 5000;
const STYLES = {
  Patchwerk: "Patchwerk (one target, stand still)",
  DungeonSlice: "Dungeon slice (Mythic+)",
  HecticAddCleave: "Hectic add cleave",
  LightMovement: "Light movement",
  HeavyMovement: "Heavy movement",
};

let busy = false;

function readReport(report) {
  const player = report.sim?.players?.[0];
  const dps = player?.collected_data?.dps?.mean;
  if (!Number.isFinite(dps)) throw new Error("The SimulationCraft report has no DPS value.");
  return { spec: player.specialization ?? "Unknown", dps: Math.round(dps) };
}

module.exports = {
  readReport,
  data: addCharacterOptions(
    new SlashCommandBuilder().setName("sim").setDescription("Run a SimulationCraft sim for your character"),
    config.regions
  ).addStringOption((o) =>
    o.setName("style").setDescription("Fight style (default: Patchwerk)")
      .addChoices(...Object.entries(STYLES).map(([value, name]) => ({ name, value })))
  ),

  async execute(interaction) {
    const refuse = (content) => interaction.reply({ content, flags: MessageFlags.Ephemeral });
    const name = interaction.options.getString("name");
    const realm = realmSlug(interaction.options.getString("realm"));
    const region = interaction.options.getString("region");
    const style = interaction.options.getString("style") ?? "Patchwerk";

    if (!config.simcPath) return refuse("❌ SIMC_PATH is not set.");
    if (!isCharacterName(name) || !/^[\p{L}\d-]+$/u.test(realm)) return refuse("❌ That is not a valid character or realm name.");
    if (busy) return refuse("⏳ Another sim is running. Try again in a minute.");

    busy = true;
    let folder;
    try {
      await interaction.deferReply();
      folder = await fs.mkdtemp(path.join(os.tmpdir(), "wowbot-sim-"));
      const html = path.join(folder, "report.html");
      const json = path.join(folder, "report.json");
      await run(config.simcPath, [
        `armory=${region},${realm},${name}`,
        `iterations=${ITERATIONS}`,
        `fight_style=${style}`,
        `html=${html}`,
        `json2=${json}`,
      ], { timeout: 10 * 60 * 1000, maxBuffer: 50 * 1024 * 1024, windowsHide: true });

      const { spec, dps } = readReport(JSON.parse(await fs.readFile(json, "utf8")));
      const character = `${region}/${realm}/${encodeURIComponent(name.toLowerCase())}`;
      const embed = new EmbedBuilder()
        .setTitle(`${name} (${realm}, ${region.toUpperCase()})`)
        .setColor("#1E90FF")
        .addFields(
          { name: "DPS", value: dps.toLocaleString("en-US"), inline: true },
          { name: "Spec", value: spec, inline: true },
          { name: "Fight Style", value: STYLES[style], inline: true },
          { name: "Links", value: `[Raider.IO](https://raider.io/characters/${character}) | [Warcraft Logs](https://www.warcraftlogs.com/character/${character})` }
        )
        .setFooter({ text: `Generated with SimulationCraft, ${ITERATIONS} iterations. Open the HTML file for the full report.` })
        .setTimestamp();
      await interaction.editReply({ embeds: [embed], files: [{ attachment: html, name: `sim_${region}_${realm}.html` }] });
    } catch (error) {
      log.error(error.stderr || error);
      await interaction.editReply("❌ The sim failed. Check the name and realm, and that SimulationCraft is up to date.");
    } finally {
      busy = false;
      if (folder) await fs.rm(folder, { recursive: true, force: true });
    }
  },
};
