import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import manifest from "../resources.manifest.json" with { type: "json" };
import {
  generateResourceIndices,
  type ManifestConfig,
} from "./resource-index.ts";

test("generateResourceIndices scans semester categories into JSON indices", () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "cr-index-test-"));
  try {
    const notesDir = path.join(tmpRoot, "bca", "semesters", "7th", "notes", "ML");
    fs.mkdirSync(notesDir, { recursive: true });
    fs.writeFileSync(path.join(notesDir, "Module1.pdf"), "pdf-bytes");

    const generated = generateResourceIndices(
      tmpRoot,
      manifest as ManifestConfig,
      new Date("2026-12-18T00:00:00Z")
    );

    assert.deepEqual(generated, ["bca/data/7th.json"]);
    const json = JSON.parse(
      fs.readFileSync(path.join(tmpRoot, "bca", "data", "7th.json"), "utf-8")
    );
    assert.equal(json.notes.length, 1);
    assert.equal(json.notes[0].name, "ML");
    assert.equal(json.notes[0].children[0].name, "Module1.pdf");
    assert.equal(
      json.notes[0].children[0].url,
      "bca/semesters/7th/notes/ML/Module1.pdf"
    );
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});
