require("dotenv").config();
const { Client, GatewayIntentBits, Partials, Events } = require("discord.js");
const commands = require("./commands/moderation");
const { handleMessage, handleJoin, handleAuditEntry } = require("./security/monitor");

if (!process.env.DISCORD_TOKEN) throw new Error("Missing DISCORD_TOKEN. Add it to your .env file.");

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildModeration],
  partials: [Partials.Channel, Partials.Message]
});
const commandMap = new Map(commands.map(command => [command.data.name, command]));

client.once(Events.ClientReady, readyClient => console.log(`Quack online as ${readyClient.user.tag} in ${readyClient.guilds.cache.size} server(s).`));

client.on(Events.InteractionCreate, async interaction => {
  if (interaction.isButton() && interaction.customId === "quack_verify") {
    if (!interaction.inGuild()) return interaction.reply({ content: "Verification is only available in a server.", ephemeral: true });
    try {
      const { getGuild } = require("./utils/store");
      const config = getGuild(interaction.guildId);
      if (!config.verifiedRoleId) return interaction.reply({ content: "Verification is not configured. Ask a moderator for help.", ephemeral: true });
      const member = await interaction.guild.members.fetch(interaction.user.id);
      const role = await interaction.guild.roles.fetch(config.verifiedRoleId);
      const botMember = await interaction.guild.members.fetchMe();
      if (!role || role.managed || role.position >= botMember.roles.highest.position) return interaction.reply({ content: "The verified role is unavailable or Quack role is too low. Ask a moderator for help.", ephemeral: true });
      if (member.roles.cache.has(role.id)) return interaction.reply({ content: "You are already verified!", ephemeral: true });
      await member.roles.add(role, "Completed Quack verification");
      return interaction.reply({ content: "You are verified. Welcome!", ephemeral: true });
    } catch (error) {
      console.error("Verification failed:", error);
      const reply = { content: "Quack could not verify you. Please contact a moderator.", ephemeral: true };
      if (interaction.replied || interaction.deferred) return interaction.followUp(reply).catch(() => {});
      return interaction.reply(reply).catch(() => {});
    }
  }
  if (!interaction.isChatInputCommand()) return;
  if (!interaction.inGuild()) return interaction.reply({ content: "Quack commands can only be used in a server.", ephemeral: true });
  const command = commandMap.get(interaction.commandName);
  if (!command) return;
  const required = command.data.default_member_permissions;
  if (required && !interaction.memberPermissions?.has(BigInt(required))) return interaction.reply({ content: "You do not have permission to use this command.", ephemeral: true });
  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(`Command ${interaction.commandName} failed:`, error);
    const reply = { content: "Quack could not complete that action. Check its permissions, role position, and channel access.", ephemeral: true };
    if (interaction.replied || interaction.deferred) await interaction.followUp(reply).catch(() => {});
    else await interaction.reply(reply).catch(() => {});
  }
});

client.on(Events.MessageCreate, message => handleMessage(message).catch(error => console.error("Message monitor failed:", error)));
client.on(Events.GuildMemberAdd, member => handleJoin(member).catch(error => console.error("Join monitor failed:", error)));
client.on(Events.GuildAuditLogEntryCreate, (entry, guild) => handleAuditEntry(entry, guild).catch(error => console.error("Audit monitor failed:", error)));
client.on(Events.Error, error => console.error("Discord client error:", error));
process.on("unhandledRejection", error => console.error("Unhandled rejection:", error));

client.login(process.env.DISCORD_TOKEN).catch(error => { console.error("Quack could not log in. Check DISCORD_TOKEN:", error); process.exitCode = 1; });
