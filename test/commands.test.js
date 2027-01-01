const test = require("node:test");
const assert = require("node:assert/strict");
const commands = require("../src/commands/moderation");

test("slash command names are unique and valid", () => {
  const names = commands.map(command => command.data.name);
  assert.ok(names.length > 0);
  assert.equal(new Set(names).size, names.length);
  for (const name of names) assert.match(name, /^[a-z0-9_-]{1,32}$/);
});

test("every command has valid Discord data and an execute handler", () => {
  for (const command of commands) {
    assert.equal(typeof command.data.toJSON, "function");
    assert.equal(typeof command.execute, "function");
    const json = command.data.toJSON();
    assert.ok(json.name);
    assert.ok(json.description);
  }
});
