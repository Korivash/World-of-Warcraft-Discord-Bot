const { GoogleGenAI } = require("@google/genai");
const config = require("../config");

let client;

async function ask(contents, options = {}) {
  client ??= new GoogleGenAI({ apiKey: config.gemini.key });
  const response = await client.models.generateContent({ model: config.gemini.model, contents, config: options });
  if (!response.text) throw new Error("Gemini gave an empty answer.");
  return response.text;
}

module.exports = { ask, isReady: () => Boolean(config.gemini.key) };
