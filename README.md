# Quack-Bot

Quack is a Discord moderation and server-security bot built with Node.js and discord.js v14.

## Included features
- Slash-command moderation: /ban, /kick, /timeout, /untimeout, /warn, /warnings, /purge, /lock, /unlock, and /slowmode.
- Security alert channel configuration with /security-setup.
- Basic repeated-message anti-spam timeout.
- Join-raid activity alerts.
- Audit-log alerts for selected sensitive server events.

## Setup
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Add your Discord bot token and application client ID.
5. In the Discord Developer Portal, enable the Server Members and Message Content privileged gateway intents.
6. Invite the bot with the permissions it needs: View Audit Log, Manage Messages, Moderate Members, Kick Members, Ban Members, Manage Channels, and Send Messages.
7. Run `npm run deploy` to register slash commands.
8. Run `npm start` to start Quack.

## Important notes
- Give Quack only the permissions it needs, and place its role below administrator and owner roles.
- Configure a private staff channel with `/security-setup`.
- Anti-raid and audit-log detections currently alert staff; they do not automatically punish members or undo server changes.
- Keep the bot token private. Never commit your `.env` file.
- Persistent warning and settings data is stored in `data/guild-data.json`.
