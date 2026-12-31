const { AuditLogEvent, PermissionFlagsBits } = require("discord.js");
const { getGuild } = require("../utils/store");
const recentMessages = new Map();
const joinTimes = new Map();
const alertCooldown = new Map();
async function sendSecurityLog(guild, content) {
  const config = getGuild(guild.id);
  if (!config.logChannelId) return;
  const channel = await guild.channels.fetch(config.logChannelId).catch(() => null);
  if (channel?.isTextBased()) await channel.send({ content, allowedMentions: { parse: [] } }).catch(() => {});
}
function trusted(member, config) {
  return member.permissions.has(PermissionFlagsBits.ManageMessages) ||
    member.permissions.has(PermissionFlagsBits.Administrator) ||
    member.roles.cache.some(role => config.trustedRoles.includes(role.id));
}
async function handleMessage(message) {
  if (!message.guild || message.author.bot || !message.member) return;
  const config = getGuild(message.guild.id);
  if (config.ignoredChannels.includes(message.channel.id) || trusted(message.member, config)) return;
  const settings = config.settings;
  if (settings.wordFilter && config.blockedWords.length) {
    const content = message.content.toLocaleLowerCase();
    const matched = config.blockedWords.find(word => content.includes(word.toLocaleLowerCase()));
    if (matched) {
      await message.delete().catch(() => {});
      await sendSecurityLog(message.guild, `🧹 Filtered a message from <@${message.author.id}> in <#${message.channel.id}> (matched a configured blocked term).`);
      return;
    }
  }
  if (settings.filterInvites && /discord(?:app)?\.com\/invite\/|discord\.gg\//i.test(message.content)) {
    await message.delete().catch(() => {});
    await sendSecurityLog(message.guild, "Removed a Discord invite from <@" + message.author.id + ">.");
    return;
  }
  if (settings.filterLinks && /https?:\/\//i.test(message.content)) {
    await message.delete().catch(() => {});
    await sendSecurityLog(message.guild, "Removed an external link from <@" + message.author.id + ">.");
    return;
  }
  if (settings.filterCaps && message.content.length >= 12) {
    const letters = message.content.match(/[A-Za-z]/g) || [];
    const upper = message.content.match(/[A-Z]/g) || [];
    if (letters.length >= 12 && upper.length / letters.length >= 0.8) {
      await message.delete().catch(() => {});
      await sendSecurityLog(message.guild, "Removed an excessive-caps message from <@" + message.author.id + ">.");
      return;
    }
  }
  if (!settings.antiSpam) return;
  const key = message.guild.id + ":" + message.author.id;
  const now = Date.now();
  const recent = (recentMessages.get(key) || []).filter(t => now - t < settings.spamWindowMs);
  recent.push(now);
  recentMessages.set(key, recent);
  if (recent.length >= settings.spamLimit) {
    const member = message.member;
    const timedOut = member.moderatable && await member.timeout(60_000, "Quack anti-spam").then(() => true).catch(() => false);
    await sendSecurityLog(message.guild, `🚨 Anti-spam threshold reached by <@${message.author.id}> in <#${message.channel.id}>. ${timedOut ? "A 60-second timeout was applied." : "Staff review required; timeout could not be applied."}`);
    recentMessages.delete(key);
  }
}
async function handleJoin(member) {
  const config = getGuild(member.guild.id);
  if (!config.settings.antiRaid) return;
  const now = Date.now();
  const list = (joinTimes.get(member.guild.id) || []).filter(t => now - t < config.settings.raidWindowMs);
  list.push(now);
  joinTimes.set(member.guild.id, list);
  if (list.length >= config.settings.raidLimit) {
    const cooldownKey = member.guild.id;
    if (!alertCooldown.has(cooldownKey) || now - alertCooldown.get(cooldownKey) > 60_000) {
      alertCooldown.set(cooldownKey, now);
      await sendSecurityLog(member.guild, `🚨 **Possible join raid:** ${list.length} members joined within ${Math.round(config.settings.raidWindowMs / 1000)} seconds. This is an alert only; staff should review joins and Discord safety settings.`);
    }
  }
}
async function handleAuditEntry(entry, guild) {
  const actions = new Map([
    [AuditLogEvent.ChannelDelete, "Channel deleted"],
    [AuditLogEvent.RoleDelete, "Role deleted"],
    [AuditLogEvent.WebhookCreate, "Webhook created"],
    [AuditLogEvent.BotAdd, "Bot added"],
    [AuditLogEvent.MemberBanAdd, "Member banned"],
    [AuditLogEvent.MemberKick, "Member kicked"],
    [AuditLogEvent.GuildUpdate, "Server settings changed"],
    [AuditLogEvent.RoleCreate, "Role created"],
    [AuditLogEvent.ChannelCreate, "Channel created"]
  ]);
  const label = actions.get(entry.action);
  if (!label) return;
  const actor = entry.executor ? `<@${entry.executor.id}>` : "Unknown user";
  await sendSecurityLog(guild, `🔎 **Security audit:** ${label}. Actor: ${actor}. Review the Discord audit log if this was unexpected.`);
}
module.exports = { handleMessage, handleJoin, handleAuditEntry };
