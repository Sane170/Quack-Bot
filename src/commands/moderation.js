const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType
} = require("discord.js");
const { addWarning, getWarnings, updateGuild } = require("../utils/store");

const commands = [
  {
    data: new SlashCommandBuilder().setName("ban").setDescription("Ban a member.")
      .addUserOption(o => o.setName("user").setDescription("Member to ban").setRequired(true))
      .addStringOption(o => o.setName("reason").setDescription("Reason")),
    async execute(interaction) {
      const user = interaction.options.getUser("user");
      const reason = interaction.options.getString("reason") || "No reason provided";
      const member = await interaction.guild.members.fetch(user.id).catch(() => null);
      if (!member || !member.bannable) return interaction.reply({ content: "I can't ban that member. Check my role position and permissions.", ephemeral: true });
      await member.ban({ reason: `${interaction.user.tag}: ${reason}` });
      return interaction.reply(`🔨 Banned ${user.tag}. Reason: ${reason}`);
    }
  },
  {
    data: new SlashCommandBuilder().setName("kick").setDescription("Kick a member.")
      .addUserOption(o => o.setName("user").setDescription("Member to kick").setRequired(true))
      .addStringOption(o => o.setName("reason").setDescription("Reason")),
    async execute(interaction) {
      const user = interaction.options.getUser("user");
      const member = await interaction.guild.members.fetch(user.id).catch(() => null);
      if (!member || !member.kickable) return interaction.reply({ content: "I can't kick that member. Check my role position and permissions.", ephemeral: true });
      const reason = interaction.options.getString("reason") || "No reason provided";
      await member.kick(`${interaction.user.tag}: ${reason}`);
      return interaction.reply(`👢 Kicked ${user.tag}. Reason: ${reason}`);
    }
  },
  {
    data: new SlashCommandBuilder().setName("timeout").setDescription("Timeout a member.")
      .addUserOption(o => o.setName("user").setDescription("Member").setRequired(true))
      .addIntegerOption(o => o.setName("minutes").setDescription("Duration in minutes (1–40320)").setMinValue(1).setMaxValue(40320).setRequired(true))
      .addStringOption(o => o.setName("reason").setDescription("Reason")),
    async execute(interaction) {
      const user = interaction.options.getUser("user");
      const member = await interaction.guild.members.fetch(user.id).catch(() => null);
      if (!member || !member.moderatable) return interaction.reply({ content: "I can't timeout that member.", ephemeral: true });
      const minutes = interaction.options.getInteger("minutes");
      const reason = interaction.options.getString("reason") || "No reason provided";
      await member.timeout(minutes * 60_000, `${interaction.user.tag}: ${reason}`);
      return interaction.reply(`⏱️ Timed out ${user.tag} for ${minutes} minute(s). Reason: ${reason}`);
    }
  },
  {
    data: new SlashCommandBuilder().setName("untimeout").setDescription("Remove a member's timeout.")
      .addUserOption(o => o.setName("user").setDescription("Member").setRequired(true)),
    async execute(interaction) {
      const member = await interaction.guild.members.fetch(interaction.options.getUser("user").id).catch(() => null);
      if (!member || !member.moderatable) return interaction.reply({ content: "I can't edit that member.", ephemeral: true });
      await member.timeout(null, `Timeout removed by ${interaction.user.tag}`);
      return interaction.reply(`✅ Removed timeout for ${member.user.tag}.`);
    }
  },
  {
    data: new SlashCommandBuilder().setName("warn").setDescription("Add a warning to a member.")
      .addUserOption(o => o.setName("user").setDescription("Member").setRequired(true))
      .addStringOption(o => o.setName("reason").setDescription("Reason").setRequired(true)),
    async execute(interaction) {
      const user = interaction.options.getUser("user");
      const reason = interaction.options.getString("reason");
      const entries = addWarning(interaction.guild.id, user.id, { reason, moderatorId: interaction.user.id, at: new Date().toISOString() });
      return interaction.reply(`⚠️ Warned ${user.tag}. They now have ${entries.length} warning(s).`);
    }
  },
  {
    data: new SlashCommandBuilder().setName("warnings").setDescription("View a member's warnings.")
      .addUserOption(o => o.setName("user").setDescription("Member").setRequired(true)),
    async execute(interaction) {
      const user = interaction.options.getUser("user");
      const entries = getWarnings(interaction.guild.id, user.id);
      const body = entries.length ? entries.map((w, i) => `${i + 1}. ${w.reason} — <@${w.moderatorId}>`).join("\n") : "No warnings found.";
      return interaction.reply({ content: `Warnings for ${user.tag}:\n${body}`, ephemeral: true });
    }
  },
  {
    data: new SlashCommandBuilder().setName("purge").setDescription("Delete recent messages.")
      .addIntegerOption(o => o.setName("amount").setDescription("Number of messages (1–100)").setMinValue(1).setMaxValue(100).setRequired(true)),
    async execute(interaction) {
      const amount = interaction.options.getInteger("amount");
      const deleted = await interaction.channel.bulkDelete(amount, true);
      return interaction.reply({ content: `🧹 Deleted ${deleted.size} recent message(s). Messages older than 14 days cannot be bulk deleted.`, ephemeral: true });
    }
  },
  {
    data: new SlashCommandBuilder().setName("lock").setDescription("Prevent @everyone from sending messages in this channel."),
    async execute(interaction) {
      await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: false });
      return interaction.reply("🔒 Channel locked.");
    }
  },
  {
    data: new SlashCommandBuilder().setName("unlock").setDescription("Allow @everyone to send messages in this channel."),
    async execute(interaction) {
      await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: null });
      return interaction.reply("🔓 Channel unlocked.");
    }
  },
  {
    data: new SlashCommandBuilder().setName("slowmode").setDescription("Set channel slowmode.")
      .addIntegerOption(o => o.setName("seconds").setDescription("0–21600 seconds").setMinValue(0).setMaxValue(21600).setRequired(true)),
    async execute(interaction) {
      if (!interaction.channel.setRateLimitPerUser) return interaction.reply({ content: "This channel does not support slowmode.", ephemeral: true });
      const seconds = interaction.options.getInteger("seconds");
      await interaction.channel.setRateLimitPerUser(seconds);
      return interaction.reply(`🐢 Slowmode set to ${seconds} second(s).`);
    }
  },
  {
    data: new SlashCommandBuilder().setName("security-setup").setDescription("Set the channel used for Quack security alerts.")
      .addChannelOption(o => o.setName("channel").setDescription("Security log channel").addChannelTypes(ChannelType.GuildText).setRequired(true)),
    async execute(interaction) {
      const channel = interaction.options.getChannel("channel");
      updateGuild(interaction.guild.id, { logChannelId: channel.id });
      return interaction.reply({ content: `✅ Security alerts will be sent to ${channel}.`, ephemeral: true });
    }
  }
];

for (const command of commands) {
  command.data.setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);
}

module.exports = commands;
