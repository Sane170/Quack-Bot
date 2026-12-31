require("dotenv").config();
const { REST, Routes } = require("discord.js");
const commands = require("./commands/moderation");
if(!process.env.DISCORD_TOKEN||!process.env.CLIENT_ID)throw new Error("Set DISCORD_TOKEN and CLIENT_ID in .env.");
const rest=new REST({version:"10"}).setToken(process.env.DISCORD_TOKEN);
(async()=>{await rest.put(Routes.applicationCommands(process.env.CLIENT_ID),{body:commands.map(c=>c.data.toJSON())});console.log(`Registered ${commands.length} Quack slash commands globally.`);})().catch(error=>{console.error("Command deployment failed:",error);process.exitCode=1;});
