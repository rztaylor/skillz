#!/usr/bin/env node
// Check that a release tag matches every place the version is written: manifest.json, package.json and
// a versions.json line giving manifest.json's minAppVersion. The release workflow runs it on the tag.
//
//   node scripts/check-version.mjs 1.2.3
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const read = (f) => JSON.parse(readFileSync(join(root, f), "utf8"));
const tag = process.argv[2];
if (!tag) { console.error("Usage: node scripts/check-version.mjs <tag>"); process.exit(2); }
const manifest = read("manifest.json");
const pkg = read("package.json");
const versions = read("versions.json");
const problems = [];
if (manifest.version !== tag) problems.push(`manifest.json version is ${manifest.version}`);
if (pkg.version !== tag) problems.push(`package.json version is ${pkg.version}`);
if (!Object.hasOwn(versions, tag)) problems.push(`versions.json has no line for ${tag}`);
else if (versions[tag] !== manifest.minAppVersion) problems.push(`versions.json gives ${tag} Obsidian ${versions[tag]}, but manifest.json's minAppVersion is ${manifest.minAppVersion}`);
if (problems.length) {
  console.error(`Tag ${tag} does not match: ${problems.join("; ")}.`);
  process.exit(1);
}
console.log(`Tag ${tag} matches manifest.json, package.json and versions.json.`);
