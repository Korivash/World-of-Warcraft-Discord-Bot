const config = require("../config");

// Raider.IO allows 200 requests a minute without a key.
const GAP_MS = 350;
let queue = Promise.resolve();

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(path, params) {
  const url = new URL(`https://raider.io/api/v1/${path}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  if (config.raiderIoKey) url.searchParams.set("access_key", config.raiderIoKey);

  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (response.ok) return response.json();
    if (response.status === 429 && attempt < 3) {
      await wait(20000);
      continue;
    }
    const error = new Error(`Raider.IO answered ${response.status} for ${path}`);
    error.status = response.status;
    throw error;
  }
}

function get(path, params) {
  const result = queue.then(() => request(path, params));
  queue = result.catch(() => {}).then(() => wait(GAP_MS));
  return result;
}

const character = ({ region, realm, name }, fields) =>
  get("characters/profile", { region, realm, name, fields: fields.join(",") });

const isNotFound = (error) => error.status === 400 || error.status === 404;

module.exports = { get, character, isNotFound };
