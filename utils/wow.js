const classColors = {
  "Death Knight": 0xc41e3a,
  "Demon Hunter": 0xa330c9,
  Druid: 0xff7c0a,
  Evoker: 0x33937f,
  Hunter: 0xaad372,
  Mage: 0x3fc7eb,
  Monk: 0x00ff98,
  Paladin: 0xf48cba,
  Priest: 0xffffff,
  Rogue: 0xfff468,
  Shaman: 0x0070dd,
  Warlock: 0x8788ee,
  Warrior: 0xc69b6d,
};

const realmSlug = (realm) =>
  realm
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");

const isCharacterName = (name) => /^\p{L}{2,12}$/u.test(name);

const addCharacterOptions = (builder, regions) =>
  builder
    .addStringOption((o) => o.setName("name").setDescription("Character name").setRequired(true).setMaxLength(12))
    .addStringOption((o) => o.setName("realm").setDescription("Realm, for example Area 52").setRequired(true).setMaxLength(40))
    .addStringOption((o) =>
      o.setName("region").setDescription("Region").setRequired(true)
        .addChoices(...regions.map((region) => ({ name: region.toUpperCase(), value: region })))
    );

module.exports = { classColors, realmSlug, isCharacterName, addCharacterOptions };
