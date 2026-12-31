require("dotenv").config();
const { Client, GatewayIntentBits, Partials, Events, PermissionFlagsBits } = require("discord.js");
const commands = require("./commands/moderation");
const { handleMessage, handleJoin, handleAuditEntry } = require("./security/monitor");
if(!process.env.DISCORD_TOKEN) throw new Error("Missing DISCORD_TOKEN in .env.");
const client=new Client({intents:[GatewayIntentBits.Guilds,GatewayIntentBits.GuildMembers,GatewayIntentBits.GuildMessages,GatewayIntentBits.MessageContent,GatewayIntentBits.GuildModeration],partials:[Partials.Channel,Partials.Message]});
const commandMap=new Map(commands.map(c=>[c.data.name,c]));
client.once(Events.ClientReady,c=>console.log(`Quack online as ${c.user.tag} in ${c.guilds.cache.size} server(s).`));
client.on(Events.InteractionCreate,async i=>{
 if(!i.isChatInputCommand())return;
 const command=commandMap.get(i.commandName);if(!command)return;
 const required=command.data.default_member_permissions;
 if(required&&!i.memberPermissions?.has(BigInt(required)))return i.reply({content:"You don't have permission to use this command.",ephemeral:true});
 try{await command.execute(i);}catch(error){console.error(`Command ${i.commandName} failed:`,error);const reply={content:"Quack couldn't complete that action. Check its permissions, role position, and channel access.",ephemeral:true};if(i.replied||i.deferred)await i.followUp(reply).catch(()=>{});else await i.reply(reply).catch(()=>{});}
});
client.on(Events.MessageCreate,m=>handleMessage(m).catch(console.error));
client.on(Events.GuildMemberAdd,m=>handleJoin(m).catch(console.error));
client.on(Events.GuildAuditLogEntryCreate,(entry,guild)=>handleAuditEntry(entry,guild).catch(console.error));
client.on(Events.Error,error=>console.error("Discord client error:",error));
process.on("unhandledRejection",error=>console.error("Unhandled rejection:",error));
client.login(process.env.DISCORD_TOKEN);
