const { ButtonStyle } = require("discord.js");

const { Primary, Success, Danger } = ButtonStyle;

module.exports = {
  classes: {
    warrior: ["Warrior", Primary],
    hunter: ["Hunter", Danger],
    mage: ["Mage", Success],
    deathknight: ["Death Knight", Danger],
    druid: ["Druid", Primary],
    monk: ["Monk", Success],
    shaman: ["Shaman", Primary],
    priest: ["Priest", Primary],
    warlock: ["Warlock", Danger],
    rogue: ["Rogue", Primary],
    paladin: ["Paladin", Success],
    demonhunter: ["Demon Hunter", Primary],
    evoker: ["Evoker", Danger],
  },
  groupRoles: {
    tank: ["Tank", Primary],
    healer: ["Healer", Success],
    dps: ["DPS", Danger],
  },
};
