# Contributing

Thanks for your interest in improving this bot! Bug reports, ideas and pull requests are welcome.

## Getting set up
1. Fork and clone the repo, then run `npm install` (Node.js 22.12 or newer).
2. Copy `example.env` to `.env` and fill in your own bot token, client ID, guild ID and API keys.
3. For the role buttons, copy `roles.example.json` to `roles.json` and fill in role IDs from your test server.
4. Register slash commands with `npm run deploy`, then start the bot with `npm start`.

Never commit your `.env` file or any real token.

## Pull requests
1. Create a branch from `main`.
2. Keep each pull request focused on one fix or feature.
3. Run `npm test`, and try the commands you touched on a test server.
4. Describe what changed and how you tested it.

## Reporting bugs
Use the **Bug report** issue template and include the command you ran, what you expected, what happened, and any error output (with tokens removed).

By contributing you agree that your work is released under the [MIT License](LICENSE).
