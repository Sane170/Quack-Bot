const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require("discord.js");
const { addWarning, getWarnings, clearWarnings, updateGuild, updateSettings, getGuild } = require("../utils/store");
const mod = PermissionFlagsBits.ModerateMembers;
const admin = PermissionFlagsBits.ManageGuild;
const commands = [
{
 data:new SlashCommandBuilder().setName("ban").setDescription("Ban a member.").addUserOption(o=>o.setName("user").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason")),
 async execute(i){const u=i.options.getUser("user");if(u.id===i.user.id)return i.reply({content:"You cannot ban yourself.",ephemeral:true});const m=await i.guild.members.fetch(u.id).catch(()=>null);if(!m||!m.bannable)return i.reply({content:"I cannot ban that member. Check role hierarchy and permissions.",ephemeral:true});const reason=i.options.getString("reason")||"No reason provided";await m.ban({reason:`${i.user.tag}: ${reason}`});return i.reply(`🔨 Banned ${u.tag}. Reason: ${reason}`);}
},
{
 data:new SlashCommandBuilder().setName("unban").setDescription("Unban a user by ID.").addStringOption(o=>o.setName("user_id").setDescription("Discord user ID").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason")),
 async execute(i){const id=i.options.getString("user_id");if(!/^\d{17,20}$/.test(id))return i.reply({content:"Enter a valid Discord user ID.",ephemeral:true});await i.guild.members.unban(id,i.options.getString("reason")||`Unbanned by ${i.user.tag}`);return i.reply(`✅ Unbanned user ID ${id}.`);}
},
{
 data:new SlashCommandBuilder().setName("kick").setDescription("Kick a member.").addUserOption(o=>o.setName("user").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason")),
 async execute(i){const u=i.options.getUser("user");const m=await i.guild.members.fetch(u.id).catch(()=>null);if(!m||!m.kickable)return i.reply({content:"I cannot kick that member.",ephemeral:true});const reason=i.options.getString("reason")||"No reason provided";await m.kick(`${i.user.tag}: ${reason}`);return i.reply(`👢 Kicked ${u.tag}. Reason: ${reason}`);}
},
{
 data:new SlashCommandBuilder().setName("timeout").setDescription("Timeout a member.").addUserOption(o=>o.setName("user").setDescription("Member").setRequired(true)).addIntegerOption(o=>o.setName("minutes").setDescription("1–40320 minutes").setMinValue(1).setMaxValue(40320).setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason")),
 async execute(i){const u=i.options.getUser("user");const m=await i.guild.members.fetch(u.id).catch(()=>null);if(!m||!m.moderatable)return i.reply({content:"I cannot timeout that member.",ephemeral:true});const mins=i.options.getInteger("minutes");await m.timeout(mins*60000,i.options.getString("reason")||`Timeout by ${i.user.tag}`);return i.reply(`⏱️ Timed out ${u.tag} for ${mins} minute(s).`);}
},
{
 data:new SlashCommandBuilder().setName("untimeout").setDescription("Remove a member timeout.").addUserOption(o=>o.setName("user").setDescription("Member").setRequired(true)),
 async execute(i){const m=await i.guild.members.fetch(i.options.getUser("user").id).catch(()=>null);if(!m||!m.moderatable)return i.reply({content:"I cannot edit that member.",ephemeral:true});await m.timeout(null,`Timeout removed by ${i.user.tag}`);return i.reply(`✅ Removed timeout for ${m.user.tag}.`);}
},
{
 data:new SlashCommandBuilder().setName("warn").setDescription("Warn a member.").addUserOption(o=>o.setName("user").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason").setRequired(true)),
 async execute(i){const u=i.options.getUser("user");const list=addWarning(i.guild.id,u.id,{reason:i.options.getString("reason"),moderatorId:i.user.id,at:new Date().toISOString()});return i.reply(`⚠️ Warned ${u.tag}. Total warnings: ${list.length}.`);}
},
{
 data:new SlashCommandBuilder().setName("warnings").setDescription("View a member's warnings.").addUserOption(o=>o.setName("user").setDescription("Member").setRequired(true)),
 async execute(i){const u=i.options.getUser("user");const list=getWarnings(i.guild.id,u.id);const body=list.length?list.slice(-15).map((w,n)=>`${n+1}. ${w.reason} — <@${w.moderatorId}>`).join("\n"):"No warnings.";return i.reply({content:`Warnings for ${u.tag}:\n${body}`,ephemeral:true});}
},
{
 data:new SlashCommandBuilder().setName("clear-warnings").setDescription("Clear all stored warnings for a member.").addUserOption(o=>o.setName("user").setDescription("Member").setRequired(true)),
 async execute(i){const n=clearWarnings(i.guild.id,i.options.getUser("user").id);return i.reply({content:`Cleared ${n} warning(s).`,ephemeral:true});}
},
{
 data:new SlashCommandBuilder().setName("purge").setDescription("Delete recent messages.").addIntegerOption(o=>o.setName("amount").setDescription("1–100 messages").setMinValue(1).setMaxValue(100).setRequired(true)),
 async execute(i){const n=i.options.getInteger("amount");const deleted=await i.channel.bulkDelete(n,true);return i.reply({content:`🧹 Deleted ${deleted.size} message(s). Messages older than 14 days are skipped.`,ephemeral:true});}
},
{
 data:new SlashCommandBuilder().setName("lock").setDescription("Lock this text channel."),
 async execute(i){await i.channel.permissionOverwrites.edit(i.guild.roles.everyone,{SendMessages:false});return i.reply("🔒 Channel locked.");}
},
{
 data:new SlashCommandBuilder().setName("unlock").setDescription("Unlock this text channel."),
 async execute(i){await i.channel.permissionOverwrites.edit(i.guild.roles.everyone,{SendMessages:null});return i.reply("🔓 Channel unlocked.");}
},
{
 data:new SlashCommandBuilder().setName("slowmode").setDescription("Set channel slowmode.").addIntegerOption(o=>o.setName("seconds").setDescription("0–21600 seconds").setMinValue(0).setMaxValue(21600).setRequired(true)),
 async execute(i){if(!i.channel.setRateLimitPerUser)return i.reply({content:"Slowmode is unavailable here.",ephemeral:true});const s=i.options.getInteger("seconds");await i.channel.setRateLimitPerUser(s);return i.reply(`🐢 Slowmode set to ${s} second(s).`);}
},
{
 data:new SlashCommandBuilder().setName("security-setup").setDescription("Set the security log channel.").addChannelOption(o=>o.setName("channel").setDescription("Staff log channel").addChannelTypes(ChannelType.GuildText).setRequired(true)),
 async execute(i){const c=i.options.getChannel("channel");updateGuild(i.guild.id,{logChannelId:c.id});return i.reply({content:`✅ Security alerts will go to ${c}.`,ephemeral:true});}
},
{
 data:new SlashCommandBuilder().setName("security-status").setDescription("View Quack security settings."),
 async execute(i){const c=getGuild(i.guild.id);const s=c.settings;return i.reply({content:`**Quack security status**\nAnti-spam: ${s.antiSpam?"ON":"OFF"}\nJoin-raid alerts: ${s.antiRaid?"ON":"OFF"}\nWord filter: ${s.wordFilter?"ON":"OFF"}\nBlocked terms: ${c.blockedWords.length}\nLog channel: ${c.logChannelId?`<#${c.logChannelId}>`:"Not configured"}`,ephemeral:true});}
},
{
 data:new SlashCommandBuilder().setName("security-toggle").setDescription("Enable or disable a security feature.").addStringOption(o=>o.setName("feature").setDescription("Feature").setRequired(true).addChoices({name:"Anti-spam",value:"antiSpam"},{name:"Join-raid alerts",value:"antiRaid"},{name:"Word filter",value:"wordFilter"})).addBooleanOption(o=>o.setName("enabled").setDescription("Enable feature").setRequired(true)),
 async execute(i){const feature=i.options.getString("feature");const enabled=i.options.getBoolean("enabled");updateSettings(i.guild.id,{[feature]:enabled});return i.reply({content:`✅ ${feature} is now ${enabled?"ON":"OFF"}.`,ephemeral:true});}
},
{
 data:new SlashCommandBuilder().setName("filter-word").setDescription("Manage the blocked-word filter.").addStringOption(o=>o.setName("action").setDescription("Action").setRequired(true).addChoices({name:"Add",value:"add"},{name:"Remove",value:"remove"},{name:"List",value:"list"})).addStringOption(o=>o.setName("word").setDescription("Term to add or remove")),
 async execute(i){const action=i.options.getString("action");const word=(i.options.getString("word")||"").trim().toLowerCase();const c=getGuild(i.guild.id);if(action!=="list"&&!word)return i.reply({content:"Provide a word for add/remove.",ephemeral:true});let words=[...c.blockedWords];if(action==="add"&&!words.includes(word))words.push(word);if(action==="remove")words=words.filter(x=>x!==word);updateGuild(i.guild.id,{blockedWords:words});return i.reply({content:action==="list"?(words.length?`Blocked terms: ${words.join(", ")}`:"No blocked terms configured."):`✅ Filter list updated. It now contains ${words.length} term(s).`,ephemeral:true});}
},
{
 data:new SlashCommandBuilder().setName("trust-role").setDescription("Add or remove a role trusted by automated filters.").addStringOption(o=>o.setName("action").setDescription("Action").setRequired(true).addChoices({name:"Add",value:"add"},{name:"Remove",value:"remove"})).addRoleOption(o=>o.setName("role").setDescription("Role").setRequired(true)),
 async execute(i){const action=i.options.getString("action");const role=i.options.getRole("role");const c=getGuild(i.guild.id);let ids=[...c.trustedRoles];if(action==="add"&&!ids.includes(role.id))ids.push(role.id);if(action==="remove")ids=ids.filter(id=>id!==role.id);updateGuild(i.guild.id,{trustedRoles:ids});return i.reply({content:`✅ Updated trusted roles (${ids.length}).`,ephemeral:true});}
},
{
 data:new SlashCommandBuilder().setName("ignore-channel").setDescription("Exclude or include a channel in automated filters.").addStringOption(o=>o.setName("action").setDescription("Action").setRequired(true).addChoices({name:"Add",value:"add"},{name:"Remove",value:"remove"})).addChannelOption(o=>o.setName("channel").setDescription("Channel").setRequired(true)),
 async execute(i){const action=i.options.getString("action");const channel=i.options.getChannel("channel");const c=getGuild(i.guild.id);let ids=[...c.ignoredChannels];if(action==="add"&&!ids.includes(channel.id))ids.push(channel.id);if(action==="remove")ids=ids.filter(id=>id!==channel.id);updateGuild(i.guild.id,{ignoredChannels:ids});return i.reply({content:`✅ Updated ignored channels (${ids.length}).`,ephemeral:true});}
},
{ data:new SlashCommandBuilder().setName("verification-setup").setDescription("Post a verification button.").addChannelOption(o=>o.setName("channel").setDescription("Verification channel").addChannelTypes(ChannelType.GuildText).setRequired(true)).addRoleOption(o=>o.setName("role").setDescription("Verified role").setRequired(true)), async execute(i){const channel=i.options.getChannel("channel");const role=i.options.getRole("role");if(role.managed||role.position>=i.guild.members.me.roles.highest.position)return i.reply({content:"Move Quack above the verified role, then retry.",ephemeral:true});updateGuild(i.guild.id,{verifiedRoleId:role.id,verificationChannelId:channel.id});const {ButtonBuilder,ButtonStyle,ActionRowBuilder}=require("discord.js");const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("quack_verify").setLabel("Verify").setStyle(ButtonStyle.Success));await channel.send({content:"**Welcome!** Press Verify below to receive the verified role.",components:[row]});return i.reply({content:"Verification panel posted in "+channel+".",ephemeral:true});} },
{ data:new SlashCommandBuilder().setName("verification-disable").setDescription("Disable Quack button verification."), async execute(i){updateGuild(i.guild.id,{verifiedRoleId:null,verificationChannelId:null});return i.reply({content:"Quack verification disabled.",ephemeral:true});} },
{ data:new SlashCommandBuilder().setName("automod-toggle").setDescription("Toggle an automatic message filter.").addStringOption(o=>o.setName("filter").setDescription("Filter").setRequired(true).addChoices({name:"External links",value:"links"},{name:"Discord invites",value:"invites"},{name:"Excessive caps",value:"caps"})).addBooleanOption(o=>o.setName("enabled").setDescription("Enable it").setRequired(true)), async execute(i){const f=i.options.getString("filter");const key="filter"+f[0].toUpperCase()+f.slice(1);const on=i.options.getBoolean("enabled");updateSettings(i.guild.id,{[key]:on});return i.reply({content:f+" filter is now "+(on?"ON":"OFF")+".",ephemeral:true});} },
{ data:new SlashCommandBuilder().setName("security-config").setDescription("View Quack security settings."), async execute(i){const s=getGuild(i.guild.id).settings;return i.reply({content:"**Security configuration**\nAnti-spam: "+(s.antiSpam?"ON":"OFF")+"\nJoin-raid alerts: "+(s.antiRaid?"ON":"OFF")+"\nWord filter: "+(s.wordFilter?"ON":"OFF")+"\nLinks: "+(s.filterLinks?"ON":"OFF")+"\nInvites: "+(s.filterInvites?"ON":"OFF")+"\nCaps: "+(s.filterCaps?"ON":"OFF"),ephemeral:true});} }
];
const permissions = {
 ban:PermissionFlagsBits.BanMembers, unban:PermissionFlagsBits.BanMembers,
 kick:PermissionFlagsBits.KickMembers, timeout:mod, untimeout:mod,
 warn:mod, warnings:mod, "clear-warnings":mod, purge:PermissionFlagsBits.ManageMessages,
 lock:PermissionFlagsBits.ManageChannels, unlock:PermissionFlagsBits.ManageChannels,
 slowmode:PermissionFlagsBits.ManageChannels, "security-setup":admin, "verification-setup":admin, "verification-disable":admin, "automod-toggle":admin, "security-config":admin,
 "security-status":admin, "security-toggle":admin, "filter-word":admin,
 "trust-role":admin, "ignore-channel":admin
};
for(const command of commands) command.data.setDefaultMemberPermissions(permissions[command.data.name]||mod);
module.exports=commands;
