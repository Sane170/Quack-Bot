require("dotenv").config();
const {
  Client,
  GatewayIntentBits,
  Partials,
  Events,
  PermissionFlagsBits
} = require("discord.js");
const commands = require("./commands/moderation");
const { handleMessage, handleJoin, handleAuditEntry } = require("./security/monitor");

if (!process.env.DISCORD_TOKEN) throw new Error("Missing DISCORD_TOKEN in .env.");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildModeration
  ],
  partials: [Partials.Channel, Partials.Message]
});

const commandMap = new Map(commands.map(command => [command.data.name, command]));

client.once(Events.ClientReady, readyClient => {
  console.log(`Quack is online as ${readyClient.user.tag}`);
});

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;
  const command = commandMap.get(interaction.commandName);
  if (!command) return;
  const required = command.data.default_member_permissions;
  if (required && !interaction.memberPermissions?.has(BigInt(required))) {
    return interaction.reply({ content: "You don't have permission to use this command.", ephemeral: true });
  }
  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(error);
    const reply = { content: "Quack ran into an error while running that command.", ephemeral: true };
    if (interaction.replied || interaction.deferred) await interaction.followUp(reply).catch(() => {});
    else await interaction.reply(reply).catch(() => {});
  }
});

client.on(Events.MessageCreate, message => {
  handleMessage(message).catch(console.error);
});

client.on(Events.GuildMemberAdd, member => {
  handleJoin(member).catch(console.error);
});

client.on(Events.GuildAuditLogEntryCreate, (entry, guild) => {
  handleAuditEntry(entry, guild).catch(console.error);
});

client.login(process.env.DISCORD_TOKEN);
