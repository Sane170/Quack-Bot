# Quack-Bot

Quack is a Discord moderation and server-security bot built with Node.js 20+ and discord.js v14.

## Moderation commands
- `/ban`, `/unban`, `/kick`
- `/timeout`, `/untimeout`
- `/warn`, `/warnings`, `/clear-warnings`
- `/purge`, `/lock`, `/unlock`, `/slowmode`

## Security and setup commands
- `/security-setup` — choose the staff security-log channel.
- `/security-status`, `/security-config` — inspect current settings.
- `/security-toggle` — toggle anti-spam, join-raid alerts, and word filtering.
- `/automod-toggle` — toggle external-link, Discord-invite, and excessive-caps filters.
- `/filter-word` — add, remove, or list blocked terms.
- `/trust-role`, `/ignore-channel` — configure filter exemptions.
- `/verification-setup` — post a button that gives members a verified role.
- `/verification-disable` — disable button verification.

## Included protections
- Repeated-message anti-spam detection with a short timeout when triggered.
- Join-raid activity alerts for staff.
- Audit-log alerts for channel and role creation/deletion, webhook creation, bot additions, bans, kicks, and server-setting changes.
- Configurable word, link, Discord-invite, and excessive-caps filters.
- Button-based role verification.
- Per-server configuration and warning storage.

## Install and run
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env`; set `DISCORD_TOKEN` and `CLIENT_ID`.
4. In the Discord Developer Portal, enable the Server Members and Message Content privileged gateway intents.
5. Invite Quack with only the permissions it needs: View Audit Log, View Channels, Send Messages, Read Message History, Moderate Members, Kick Members, Ban Members, Manage Messages, Manage Channels, and Manage Roles (for verification).
6. Run `npm run check` and `npm test`. If both pass, run `npm run deploy`, then `npm start`.

## Important setup notes
- Run `/security-setup` first and select a private staff channel.
- Run `/verification-setup` and select a text channel and verified role if you want button verification. Quack's role must be above the verified role.
- New automatic filters are off by default. Enable them gradually with `/automod-toggle` and test them against your server rules.
- The word filter uses literal substring matching; choose terms carefully to avoid false positives.
- Anti-raid and audit-log monitoring alert staff. They do not mass-ban members, delete channels, remove roles, or attempt automatic rollback.
- Data is stored in `data/guild-data.json`. Use persistent disk storage on your host and back it up.
- Keep your bot token secret. Never commit `.env`.
- This is an expanding foundation and still needs live testing in a private test server before use in a large public server.
