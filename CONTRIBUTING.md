# Contributing

Thanks for your interest in improving this bot! Bug reports, ideas and pull requests are welcome.

## Getting set up
1. Fork and clone the repo, then run `npm install` (Node.js 18 or newer).
2. Copy `example.env` to `.env` and fill in your own bot token, client ID, guild ID and API keys.
3. Change the server-specific IDs in `config.js` (owner ID, channel IDs, role IDs) to match your test server.
4. Register slash commands with `node deploy-commands.js`, then start the bot with `node index.js`.

Never commit your `.env` file or any real token.

## Pull requests
1. Create a branch from `main`.
2. Keep each pull request focused on one fix or feature.
3. Test the commands you touched on a test server.
4. Describe what changed and how you tested it.

## Reporting bugs
Use the **Bug report** issue template and include the command you ran, what you expected, what happened, and any error output (with tokens removed).

By contributing you agree that your work is released under the [MIT License](LICENSE).
