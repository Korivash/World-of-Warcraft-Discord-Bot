const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const config = require("../config");
const raiderio = require("../utils/raiderio");
const { classColors, addCharacterOptions } = require("../utils/wow");

const describeRun = (run) =>
  run ? `+${run.mythic_level} ${run.dungeon} (${run.num_keystone_upgrades > 0 ? "in time" : "over time"})` : "N/A";

const title = (slug) => slug.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

module.exports = {
  data: addCharacterOptions(
    new SlashCommandBuilder().setName("armory").setDescription("Look up a WoW character on Raider.IO"),
    config.regions
  ),

  async execute(interaction) {
    await interaction.deferReply();
    const target = {
      name: interaction.options.getString("name"),
      realm: interaction.options.getString("realm"),
      region: interaction.options.getString("region"),
    };

    let data;
    try {
      data = await raiderio.character(target, [
        "gear",
        "raid_progression",
        "mythic_plus_scores_by_season:current",
        "mythic_plus_best_runs",
        "mythic_plus_recent_runs",
      ]);
    } catch (error) {
      if (!raiderio.isNotFound(error)) throw error;
      return interaction.editReply("❌ Character not found on Raider.IO. Check the spelling of the name and the realm.");
    }

    const progress = Object.entries(data.raid_progression ?? {})
      .filter(([, info]) => info.summary)
      .map(([raid, info]) => `${title(raid)}: ${info.summary}`)
      .join("\n");
    const embed = new EmbedBuilder()
      .setTitle(`${data.name} - ${data.realm}`)
      .setURL(data.profile_url)
      .setThumbnail(data.thumbnail_url || null)
      .setColor(classColors[data.class] ?? config.embed.color)
      .addFields(
        { name: "Class", value: `${data.active_spec_name ?? ""} ${data.class}`.trim(), inline: true },
        { name: "Item Level", value: String(data.gear?.item_level_equipped || "N/A"), inline: true },
        { name: "Mythic+ Score", value: String(data.mythic_plus_scores_by_season?.[0]?.scores?.all ?? "N/A"), inline: true },
        { name: "Best Key", value: describeRun(data.mythic_plus_best_runs?.[0]) },
        { name: "Recent Key", value: describeRun(data.mythic_plus_recent_runs?.[0]) },
        { name: "Raid Progression", value: progress.slice(0, 1024) || "N/A" }
      )
      .setFooter({ text: "Data provided by Raider.IO" })
      .setTimestamp(data.last_crawled_at ? new Date(data.last_crawled_at) : null);
    await interaction.editReply({ embeds: [embed] });
  },
};
