import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import manifest from "../resources.manifest.json" with { type: "json" };
import {
  emitSeoFiles,
  generateResourceIndices,
  type ManifestConfig,
} from "./resource-index.ts";

test("generateResourceIndices scans semester categories and excludes banned files", () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "cr-index-test-"));
  try {
    const notesDir = path.join(tmpRoot, "bca", "semesters", "7th", "notes", "ML");
    fs.mkdirSync(notesDir, { recursive: true });
    fs.writeFileSync(path.join(notesDir, "Module1.pdf"), "pdf-bytes");
    fs.writeFileSync(path.join(notesDir, "malware.exe"), "bad");
    fs.writeFileSync(path.join(notesDir, "Thumbs.db"), "sys");

    const generated = generateResourceIndices(
      tmpRoot,
      manifest as ManifestConfig,
      new Date("2026-12-18T00:00:00Z")
    );

    assert.ok(generated.includes("bca/data/7th.json"));
    assert.ok(generated.includes("bba/data/1st.json"));

    const json = JSON.parse(
      fs.readFileSync(path.join(tmpRoot, "bca", "data", "7th.json"), "utf-8")
    );
    assert.equal(json.notes.length, 1);
    assert.equal(json.notes[0].name, "ML");
    assert.equal(json.notes[0].children.length, 1);
    assert.equal(json.notes[0].children[0].name, "Module1.pdf");
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test("emitSeoFiles writes sitemap.xml and robots.txt from manifest", () => {
  const tmpDist = fs.mkdtempSync(path.join(os.tmpdir(), "cr-seo-test-"));
  try {
    emitSeoFiles(
      tmpDist,
      manifest as ManifestConfig,
      new Date("2026-12-18T00:00:00Z")
    );
    const sitemap = fs.readFileSync(path.join(tmpDist, "sitemap.xml"), "utf-8");
    const robots = fs.readFileSync(path.join(tmpDist, "robots.txt"), "utf-8");
    assert.match(sitemap, /https:\/\/shadowamitendu\.github\.io\/ClassResources\/about\.html/);
    assert.match(robots, /Sitemap: https:\/\/shadowamitendu\.github\.io\/ClassResources\/sitemap\.xml/);
  } finally {
    fs.rmSync(tmpDist, { recursive: true, force: true });
  }
});
