const { AuditLogEvent, PermissionFlagsBits } = require("discord.js");
const { getGuild } = require("../utils/store");

const recentMessages = new Map();
const joinTimes = new Map();

async function sendSecurityLog(guild, content) {
  const config = getGuild(guild.id);
  if (!config.logChannelId) return;
  const channel = await guild.channels.fetch(config.logChannelId).catch(() => null);
  if (channel?.isTextBased()) await channel.send({ content }).catch(() => {});
}

async function handleMessage(message) {
  if (!message.guild || message.author.bot || !message.member) return;
  if (message.member.permissions.has(PermissionFlagsBits.ManageMessages)) return;

  const key = message.author.id;
  const now = Date.now();
  const previous = (recentMessages.get(key) || []).filter(t => now - t < 7000);
  previous.push(now);
  recentMessages.set(key, previous);

  if (previous.length >= 6) {
    await message.member.timeout(60_000, "Quack anti-spam: repeated messages").catch(() => {});
    await message.channel.send({ content: `${message.author}, please slow down. A short timeout was applied for repeated messages.` }).catch(() => {});
    recentMessages.delete(key);
    await sendSecurityLog(message.guild, `🚨 Anti-spam: timed out <@${key}> for repeated messages in <#${message.channel.id}>.`);
  }
}

async function handleJoin(member) {
  const now = Date.now();
  const list = (joinTimes.get(member.guild.id) || []).filter(t => now - t < 15_000);
  list.push(now);
  joinTimes.set(member.guild.id, list);

  if (list.length >= 10) {
    await sendSecurityLog(member.guild, "🚨 **Possible join raid detected.** 10 or more members joined within 15 seconds. Staff should review the server and enable Discord's native safety settings if needed.");
    joinTimes.set(member.guild.id, []);
  }
}

async function handleAuditEntry(entry, guild) {
  const sensitive = [
    AuditLogEvent.ChannelDelete,
    AuditLogEvent.RoleDelete,
    AuditLogEvent.WebhookCreate,
    AuditLogEvent.BotAdd
  ];
  if (!sensitive.includes(entry.action)) return;
  const actor = entry.executor ? `<@${entry.executor.id}>` : "Unknown user";
  const label = AuditLogEvent[entry.action] || String(entry.action);
  await sendSecurityLog(guild, `⚠️ **Security event:** ${label}. Actor: ${actor}. Please review the audit log.`);
}

module.exports = { handleMessage, handleJoin, handleAuditEntry };
