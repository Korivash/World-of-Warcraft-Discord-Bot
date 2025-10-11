# 🎮 Cryptic Net World of Warcraft Bot 

![Custom World of Warcraft Discord Bot](https://i.imgur.com/cre9ooV.gif)  
*Discord bot for World of Warcraft self-roles, raid tracking, keystone monitoring, simulations, and guild Mythic+ status.*


💬 **Need help or have questions?**  
Join our [Support Discord](https://discord.gg/sAC9F3Qnvk)
---

## ✨ Features  

✅ **Self-Roles** – Assign your WoW class/role with buttons.  
✅ **Trivia Game** – Earn XP and climb the leaderboard by answering trivia questions.  
✅ **Guild Integration** – Tracks guild members’ Mythic+ scores using Raider.IO.  
✅ **Dynamic Status** – Bot rotates its status to show your guild’s top players.  
✅ **SimulationCraft Support** – Run `/sim` to generate full HTML sim reports hosted on your bot.  
✅ **Keystone Tracker** *(WIP)* – Automatically posts keystone updates to a dedicated channel.  
✅ **Error Logging** – Reports crashes and errors to a set Discord channel.  
✅ **MongoDB Atlas** – Persistent storage for users, characters, trivia, and keystones. 

✅ **Gemini API** – Gemini AI to generate trivia questions, and explain Raid bosses/Dungeons

---

## 🖼️ Screenshots  

### Role Selector
![Role Selector](https://i.imgur.com/ncmICkS.png)  

### SimulationCraft Report
![Simulation Report](https://imgur.com/32FsTtX.png)  

### Trivia System
![Trivia](https://i.imgur.com/NGI6HgZ.png)  

### Custom Rotating Status For All Guild Members
![Rotating Mythic Status Between The Whole Guild](https://i.imgur.com/cWlgrF5.png)  
![Rotating Mythic Status Between The Whole Guild](https://i.imgur.com/gybhcQb.png)  

---

## ⚙️ Tech Stack  

- [Node.js](https://nodejs.org/) (v18+)  
- [Discord.js v14](https://discord.js.org/)  
- [MongoDB Atlas](https://www.mongodb.com/)  
- [Raider.IO API](https://raider.io/api)  
- [Blizzard Battle.net API](https://develop.battle.net/) *(OAuth integration in progress)*  
- [SimulationCraft](https://www.simulationcraft.org/)  

---

## 📦 Installation  

Clone the repository:
```bash
git clone https://github.com/yourname/wow-role-bot.git
cd wow-role-bot

---

Install dependencies:

npm install

----

Create a .env File with the following

# Discord Bot Information
DISCORD_TOKEN=
MONGO_URI=

CLIENT_ID=
GUILD_ID=

# Owners & logging
OWNER_IDS=
ERROR_LOG_CHANNEL=

# Sim Path - You must be hosting the simming program also
SIMC_PATH=

# Keytracker
KEYSTONE_CHANNEL_ID=
BLIZZARD_CLIENT_ID=
BLIZZARD_CLIENT_SECRET=
BLIZZARD_REDIRECT_URI=


# Roles
ADMIN_ROLE=
MOD_ROLE=
MEMBER_ROLE=

# Trivia
TRIVIA_CHANNEL_ID=
GEMINI_API_KEY=
TRIVIA_OWNER_ID=




Start the bot:

npm run start


For development with auto-reload:

npm run dev

🔧 Commands
📜 General

/register → Register your main character (name, realm, region).

/sim → Run a SimulationCraft sim for your character.

🎲 Trivia

/trivia → Start a trivia question.

/leaderboard → See the top XP earners.

⚔️ Guild / Raider.IO

Automatically syncs guild members every 5 minutes.

Bot status rotates between top Mythic+ scores.

🗝️ Keystone Tracker (WIP)

Tracks your active keystone.

Auto-posts to #keystones channel when a key changes (requires Battle.net OAuth).

🛡️ Error Handling

The bot catches:

Uncaught Exceptions

Unhandled Promise Rejections

Interaction Errors

All errors are automatically logged into the channel you define in .env.


-------
## Roadmap
 Self-roles with buttons

 Trivia + Leaderboard system

 Raider.IO guild sync

 SimulationCraft integration

 Blizzard OAuth linking system

 Keystone tracker auto-posting

 Warcraft Logs integration (raid parses)

 Weekly affixes auto-post  ```

