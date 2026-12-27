<p align="center"><img src="docs/header.svg" width="100%" alt="A notice board in a tavern. Pinned to it are notes: post our keys, who has the best score, sim me, trivia night, pick your class."></p>

# World of Warcraft Discord Bot

Every guild Discord has the same five questions: what key did you just do, who has the best score, is my gear bad, how does this boss work, and can somebody give me the mage role.

This bot answers all five. It runs on your own computer or server, for your own guild.

[Set it up](#set-it-up) · [Commands](#commands) · [When it does not work](#when-it-does-not-work) · [Ask on Discord](https://discord.gg/YxFRuEPSxZ)

## What it does

**Class and role buttons.** A message with one button for each class, and for tank, healer and DPS. Click to get the role, click again to lose it.

<img src="docs/roles.png" width="520" alt="A Discord message with buttons for all thirteen classes and for Tank, Healer and DPS">

**Mythic+ for the whole guild.** It reads your guild from [Raider.IO](https://raider.io) every half hour. `/leaderboard` shows the top ten, and the bot's own status walks through everyone who has a score.

<img src="docs/status.png" width="350" alt="The bot in the member list. Its status is: Korivash, Mythic+ Score: 2836">

**Fresh keys, posted.** Players `/register` their characters. When one of them finishes a key, it shows up in your channel.

**Trivia, every hour.** A right answer earns XP. A wrong one earns ten minutes on the bench.

<img src="docs/trivia.png" width="520" alt="A trivia question about the Dragon Aspects with four answer buttons">

**Sims.** `/sim` runs [SimulationCraft](https://www.simulationcraft.org/) on your machine and posts the DPS with the full report.

**Guides.** `/guide` explains a boss or dungeon of the current season. Google's Gemini writes it with the help of a web search, so read it with the same trust you give a stranger in Dornogal.

**Hello and goodbye** messages when people join or leave.

The pictures are from the guild it was made for. Yours will have your name on it.

## Set it up

### You need

- [Node.js 22.12 or newer](https://nodejs.org/)
- A MongoDB database: [install it](https://www.mongodb.com/docs/manual/installation/) or use a free [Atlas](https://www.mongodb.com/atlas) cluster
- Only for `/guide` and `/generate-trivia`: a [Gemini API key](https://aistudio.google.com/apikey)
- Only for `/sim`: [SimulationCraft](https://www.simulationcraft.org/download.html)

### 1. Make the bot in Discord

1. Open the [Developer Portal](https://discord.com/developers/applications) and create an application. Copy the **Application ID**: that is your `CLIENT_ID`.
2. On the **Bot** page, copy the token. If you want welcome messages, also turn on **Server Members Intent** there.
3. On **OAuth2 > URL Generator**, tick `bot` and `applications.commands`, then **View Channels**, **Send Messages**, **Embed Links**, **Attach Files**, **Read Message History** and **Manage Roles**. Open the link and invite the bot.

### 2. Get the code

```bash
git clone https://github.com/Korivash/World-of-Warcraft-Discord-Bot.git
cd World-of-Warcraft-Discord-Bot
npm install --omit=dev
```

### 3. Settings

Copy `example.env` to `.env` and fill it in. Only the first three are needed. **If you leave a channel empty, that feature stays off**, so you can start small.

| Setting | What it is |
|---|---|
| `DISCORD_TOKEN`, `CLIENT_ID` | From step 1 |
| `MONGO_URI` | For example `mongodb://127.0.0.1:27017/wowbot` |
| `GUILD_ID` | Your Discord server. Commands then appear at once, and only there |
| `GUILD_NAME`, `GUILD_REALM`, `GUILD_REGION` | Your WoW guild, for example `Cryptic Net`, `area-52`, `us` |
| `WELCOME_CHANNEL_ID` | Hello and goodbye messages |
| `ROLES_CHANNEL_ID` | The message with the role buttons |
| `TRIVIA_CHANNEL_ID` | The hourly question. The bot deletes its old question before each new one |
| `KEYSTONE_CHANNEL_ID` | Finished keys |
| `ERROR_LOG_CHANNEL` | Errors, so you do not have to watch the console |
| `OWNER_IDS` | Discord user IDs that may use `/generate-trivia`, separated by commas |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | For `/guide` and `/generate-trivia` |
| `SIMC_PATH` | Full path to `simc.exe` (or `simc` on Linux and macOS) |
| `RAIDER_IO_API_KEY` | Optional. The bot stays under the limit without one |
| `RAIDER_IO_EXPANSION_ID` | `11` is Midnight. Raise it by one when the next expansion comes out |
| `LOGO_URL` | Optional picture for the embeds |

To copy an ID, turn on **User Settings > Advanced > Developer Mode** in Discord and right-click the server, channel, role or person.

**For the role buttons,** copy `roles.example.json` to `roles.json` and put the role IDs in. A class without an ID gets no button. In your server settings, drag the bot's own role **above** the roles it hands out.

### 4. Start it

```bash
npm run deploy
npm start
```

`npm run deploy` tells Discord about the commands. You need it once, and again after an update that changes them.

New bot, empty quiz: run `/generate-trivia count:10` a few times to fill it.

## Commands

| Command | |
|---|---|
| `/register` | Add one of your characters |
| `/delete-character` | Remove one |
| `/mymythic` | Your characters and their Mythic+ scores |
| `/armory` | Look anybody up: item level, score, best key, raid progress |
| `/leaderboard` | Top ten Mythic+ scores in the guild |
| `/sim` | SimulationCraft, with a choice of five fight styles |
| `/guide raid`, `/guide dungeon` | A guide written by AI. Names complete while you type |
| `/trivialeaderboard` | Who really reads the quest text |
| `/generate-trivia` | Bot owners only: let AI write 1 to 10 new questions |

## When it does not work

| Problem | What to do |
|---|---|
| `Used disallowed intents` | Turn on **Server Members Intent** in the Developer Portal, or leave `WELCOME_CHANNEL_ID` empty |
| No commands in Discord | Run `npm run deploy` and restart Discord. Without `GUILD_ID` it can take a while |
| Every command is there twice | Run `npm run deploy` again. It cleans up what older versions registered |
| `Could not start: ... ECONNREFUSED` | MongoDB is not running, or `MONGO_URI` is wrong |
| A role button says I am not allowed | Drag the bot's role above the class roles |
| `/leaderboard` is empty | A big guild takes a few minutes after the first start |
| `/sim` fails for everybody | Usually an old SimulationCraft after a WoW patch. Get the current one |
| `/guide` suggests nothing | Raider.IO may be down, or `RAIDER_IO_EXPANSION_ID` is out of date |

## Coming from an older version?

- Your settings moved from `config.js` to `.env` and `roles.json`.
- `/link` is gone. It saved Blizzard logins that nothing in the bot ever used. You can delete the old `blizzardAuth` values from your database.
- `/sim` lost "Top Gear" and "Best Drops". SimulationCraft has no such options, so they only ever ran a normal sim.

## Changing the code

```
Commands/       one file per slash command
interactions/   role buttons
misc/           trivia, welcome messages, the role message
services/       guild refresh, key posts, status, current season
utils/          Raider.IO, Gemini, small helpers
```

Run a plain `npm install` for the test tools, then `npm test`. The tests download a small MongoDB the first time and need no Discord token. See [CONTRIBUTING.md](CONTRIBUTING.md) if you want to send something back.

## License

[MIT](LICENSE). Data comes from [Raider.IO](https://raider.io). World of Warcraft belongs to Blizzard Entertainment, and this bot is not connected to them.
