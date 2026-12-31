# Quack-Bot

Quack is a Discord moderation and server-security bot built with Node.js 20+ and discord.js v14.

## Commands
- Moderation: /ban, /unban, /kick, /timeout, /untimeout, /warn, /warnings, /clear-warnings, /purge, /lock, /unlock, /slowmode.
- Setup and security: /security-setup, /security-status, /security-toggle, /filter-word, /trust-role, /ignore-channel.

## Security features
- Configurable repeated-message detection with a short timeout when thresholds are reached.
- Join-raid activity detection with staff alerts.
- Audit-log alerts for selected channel, role, webhook, bot, ban, kick, and server-setting events.
- Configurable blocked-term filter.
- Trusted roles and ignored channels.
- Per-server settings and warning storage.

## Install
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env`; set DISCORD_TOKEN and CLIENT_ID.
4. In Discord Developer Portal, enable Server Members and Message Content privileged gateway intents.
5. Invite Quack with View Audit Log, View Channels, Send Messages, Read Message History, Moderate Members, Kick Members, Ban Members, Manage Messages, and Manage Channels.
6. Run `npm run deploy`, then `npm start`.

## Safety and limitations
- Configure a private staff channel using /security-setup.
- Use /security-status to check settings and /security-toggle to enable or disable automated features.
- Anti-raid and audit-log monitoring alert staff; they do not mass-ban members, remove roles, delete channels, or attempt automatic rollback.
- The word filter is literal substring matching; test it with your server's rules before enabling it.
- Data is stored in `data/guild-data.json`. Use persistent disk storage on your host and back it up.
- Keep your bot token secret. Never commit `.env`.
- Give Quack only the permissions it needs. Keep its role below trusted staff roles.
