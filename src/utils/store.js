const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
// Use a host-provided persistent volume when configured; otherwise use the user home directory.
const dataDir = process.env.QUACK_DATA_DIR || path.join(os.homedir(), ".quack", "data");
const dataFile = path.join(dataDir, "guild-data.json");
const defaults = () => ({
  warnings: {}, logChannelId: null, verifiedRoleId: null, verificationChannelId: null,
  settings: { antiSpam: true, antiRaid: true, wordFilter: true, filterLinks: false, filterInvites: false, filterCaps: false, spamLimit: 6, spamWindowMs: 7000, raidLimit: 10, raidWindowMs: 15000 },
  blockedWords: [], ignoredChannels: [], trustedRoles: []
});
function readAll() {
  try {
    fs.mkdirSync(dataDir, { recursive: true });
    return fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, "utf8")) : {};
  } catch (error) { console.error("Could not read guild data:", error); return {}; }
}
function writeAll(data) {
  fs.mkdirSync(dataDir, { recursive: true });
  const temp = dataFile + ".tmp";
  fs.writeFileSync(temp, JSON.stringify(data, null, 2));
  fs.renameSync(temp, dataFile);
}
function getGuild(id) {
  const all = readAll();
  const saved = all[id] || {};
  return { ...defaults(), ...saved, settings: { ...defaults().settings, ...(saved.settings || {}) } };
}
function updateGuild(id, patch) {
  const all = readAll();
  all[id] = { ...getGuild(id), ...patch };
  writeAll(all);
  return all[id];
}
function updateSettings(id, patch) {
  const current = getGuild(id);
  return updateGuild(id, { settings: { ...current.settings, ...patch } });
}
function addWarning(guildId, userId, entry) {
  const guild = getGuild(guildId);
  const warnings = { ...guild.warnings, [userId]: [...(guild.warnings[userId] || []), entry] };
  updateGuild(guildId, { warnings });
  return warnings[userId];
}
function clearWarnings(guildId, userId) {
  const warnings = { ...getGuild(guildId).warnings };
  const count = (warnings[userId] || []).length;
  delete warnings[userId];
  updateGuild(guildId, { warnings });
  return count;
}
function getWarnings(guildId, userId) { return getGuild(guildId).warnings?.[userId] || []; }
module.exports = { getGuild, updateGuild, updateSettings, addWarning, clearWarnings, getWarnings };
