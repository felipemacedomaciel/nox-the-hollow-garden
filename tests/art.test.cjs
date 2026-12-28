"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const originals = require("../docs/nox-default-sha256.json");

test("Nox default é uma cópia byte a byte da arte original; variante mantém dimensões", () => {
  for (const [name, checksum] of Object.entries(originals)) {
    const backup = fs.readFileSync(path.join(__dirname, "../assets/personagens/nox/original", name));
    const current = fs.readFileSync(path.join(__dirname, "../assets/personagens/nox/atual", name));
    assert.equal(createHash("sha256").update(backup).digest("hex"), checksum, name);
    assert.notDeepEqual(current, backup, `${name} recebeu retoque`);
    for (const data of [backup, current]) {
      assert.equal(data.readUInt32BE(16), 1280);
      assert.equal(data.readUInt32BE(20), 350);
    }
  }
});
