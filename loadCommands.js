const fs = require("fs");
const path = require("path");

const folder = path.join(__dirname, "Commands");

module.exports = () =>
  fs.readdirSync(folder)
    .filter((file) => file.endsWith(".js"))
    .map((file) => require(path.join(folder, file)));
