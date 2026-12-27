const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require("discord.js");
const { currentSeason } = require("../services/season");
const gemini = require("../utils/gemini");

const TOPICS = {
  raid: ["Boss mechanics, phase by phase", "Extra tips for heroic and early mythic progression"],
  dungeon: ["Important trash mobs and their abilities", "The mechanics of each boss", "A good route", "Extra tips for high keys"],
};
const FOR_BOTH = ["Tank, healer and DPS responsibilities", "Cooldown management", "Positioning"];

function splitForEmbeds(text, maxLength = 3500) {
  const chunks = [];
  let rest = text.trim();
  while (rest.length > maxLength) {
    const lineBreak = rest.lastIndexOf("\n", maxLength);
    const end = lineBreak > 0 ? lineBreak : maxLength;
    chunks.push(rest.slice(0, end));
    rest = rest.slice(end).trimStart();
  }
  if (rest) chunks.push(rest);
  return chunks;
}

const addTarget = (sub, name, description) =>
  sub.setName(name).setDescription(description).addStringOption((option) =>
    option.setName("name").setDescription("Start typing to search").setRequired(true).setAutocomplete(true).setMaxLength(80)
  );

module.exports = {
  splitForEmbeds,
  data: new SlashCommandBuilder()
    .setName("guide")
    .setDescription("Get a raid or dungeon guide (AI generated)")
    .addSubcommand((sub) => addTarget(sub, "raid", "Get a raid boss guide"))
    .addSubcommand((sub) => addTarget(sub, "dungeon", "Get a dungeon guide")),

  async autocomplete(interaction) {
    const season = await currentSeason();
    const names = interaction.options.getSubcommand() === "raid" ? season.bosses.map((boss) => boss.name) : season.dungeons;
    const typed = interaction.options.getFocused().toLowerCase();
    const matches = [...new Set(names)].filter((name) => name.toLowerCase().includes(typed)).slice(0, 25);
    await interaction.respond(matches.map((name) => ({ name, value: name })));
  },

  async execute(interaction) {
    if (!gemini.isReady()) {
      return interaction.reply({ content: "❌ GEMINI_API_KEY is not set.", flags: MessageFlags.Ephemeral });
    }
    await interaction.deferReply();

    const kind = interaction.options.getSubcommand();
    const wanted = interaction.options.getString("name").toLowerCase();
    const season = await currentSeason();
    const boss = season.bosses.find((b) => b.name.toLowerCase() === wanted);
    const name = kind === "raid" ? boss?.name : season.dungeons.find((d) => d.toLowerCase() === wanted);
    if (!name) return interaction.editReply("❌ That is not in the current season. Pick a name from the list that shows up while you type.");

    const subject = kind === "raid" ? `the raid boss ${name} in ${boss.raid}` : `the Mythic+ dungeon ${name}`;
    const prompt = `You are a World of Warcraft teacher. Explain ${subject}, as it is in the current retail season (${season.name}).
Look it up, and leave out anything you cannot confirm. Use Discord markdown, no tables. Cover:
${[...TOPICS[kind], ...FOR_BOTH].map((topic) => `- ${topic}`).join("\n")}`;

    const chunks = splitForEmbeds(await gemini.ask(prompt, { tools: [{ googleSearch: {} }] }));
    for (const [i, chunk] of chunks.entries()) {
      const embed = new EmbedBuilder()
        .setTitle(i === 0 ? `${kind === "raid" ? "Raid Boss" : "Dungeon"} Guide: ${name}` : `${name} (Part ${i + 1})`)
        .setColor(kind === "raid" ? 0x9b59b6 : 0x2ecc71)
        .setDescription(chunk)
        .setFooter({ text: "Written by AI. Check it before you pull." });
      await (i === 0 ? interaction.editReply({ embeds: [embed] }) : interaction.followUp({ embeds: [embed] }));
    }
  },
};
