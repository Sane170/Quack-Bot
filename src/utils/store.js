const fs = require("node:fs");
const path = require("node:path");

const dataDir = path.join(process.cwd(), "data");
const dataFile = path.join(dataDir, "guild-data.json");

function readAll() {
  try {
    fs.mkdirSync(dataDir, { recursive: true });
    if (!fs.existsSync(dataFile)) return {};
    return JSON.parse(fs.readFileSync(dataFile, "utf8"));
  } catch (error) {
    console.error("Could not read guild data:", error);
    return {};
  }
}

function writeAll(data) {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

function getGuild(guildId) {
  const all = readAll();
  return all[guildId] || { warnings: {}, logChannelId: null, raidMode: false };
}

function updateGuild(guildId, patch) {
  const all = readAll();
  all[guildId] = { ...getGuild(guildId), ...patch };
  writeAll(all);
  return all[guildId];
}

function addWarning(guildId, userId, entry) {
  const guild = getGuild(guildId);
  const warnings = { ...(guild.warnings || {}) };
  warnings[userId] = [...(warnings[userId] || []), entry];
  updateGuild(guildId, { warnings });
  return warnings[userId];
}

function getWarnings(guildId, userId) {
  return getGuild(guildId).warnings?.[userId] || [];
}

module.exports = { getGuild, updateGuild, addWarning, getWarnings };
