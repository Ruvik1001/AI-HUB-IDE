#!/usr/bin/env node
/**
 * Inspect a packaged AI-HUB VSIX: required runtime files, license/notices,
 * and absence of sources, tests, node_modules, and secret-like paths.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const EXT = join(ROOT, "extensions", "ai-hub");

function fail(msg) {
  console.error(`verify-vsix: ${msg}`);
  process.exit(1);
}

function findVsix(explicit) {
  if (explicit) {
    const p = resolve(explicit);
    if (!existsSync(p)) fail(`VSIX not found: ${p}`);
    return p;
  }
  const pkg = JSON.parse(readFileSync(join(EXT, "package.json"), "utf8"));
  const expected = join(EXT, `${pkg.name}-${pkg.version}.vsix`);
  if (existsSync(expected)) return expected;
  const matches = readdirSync(EXT).filter((n) => n.endsWith(".vsix"));
  if (matches.length === 1) return join(EXT, matches[0]);
  fail(`expected ${pkg.name}-${pkg.version}.vsix in ${EXT}`);
}

function listZipEntries(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= 0; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) fail("ZIP end of central directory not found");
  const cdCount = buf.readUInt16LE(eocd + 10);
  let offset = buf.readUInt32LE(eocd + 16);
  const entries = [];
  for (let n = 0; n < cdCount; n++) {
    if (buf.readUInt32LE(offset) !== 0x02014b50) fail("bad central directory");
    const method = buf.readUInt16LE(offset + 10);
    const compSize = buf.readUInt32LE(offset + 20);
    const nameLen = buf.readUInt16LE(offset + 28);
    const extraLen = buf.readUInt16LE(offset + 30);
    const commentLen = buf.readUInt16LE(offset + 32);
    const localOff = buf.readUInt32LE(offset + 42);
    const name = buf.subarray(offset + 46, offset + 46 + nameLen).toString("utf8");
    entries.push({ name, method, compSize, localOff });
    offset += 46 + nameLen + extraLen + commentLen;
  }
  return entries;
}

function extract(buf, entry) {
  const local = entry.localOff;
  if (buf.readUInt32LE(local) !== 0x04034b50) fail(`bad local header: ${entry.name}`);
  const nameLen = buf.readUInt16LE(local + 26);
  const extraLen = buf.readUInt16LE(local + 28);
  const start = local + 30 + nameLen + extraLen;
  const compressed = buf.subarray(start, start + entry.compSize);
  if (entry.method === 0) return compressed;
  if (entry.method === 8) return inflateRawSync(compressed);
  fail(`unsupported ZIP method ${entry.method} for ${entry.name}`);
}

function norm(name) {
  return name.replace(/\\/g, "/");
}

function hasEntry(names, expected) {
  const want = expected.toLowerCase();
  return names.some((n) => n.toLowerCase() === want);
}

const vsixPath = findVsix(process.argv[2]);
const buf = readFileSync(vsixPath);
if (buf.length < 64) fail("VSIX is empty or truncated");
const zipEntries = listZipEntries(buf);
const names = zipEntries.map((e) => norm(e.name));

const required = [
  "extension/package.json",
  "extension/out/src/extension.js",
  "extension/out/src/api.js",
  "extension/out/src/bridge.js",
  "extension/out/src/chatPanel.js",
  "extension/out/src/localRuntimeClient.js",
  "extension/media/aihub.svg",
  "extension/readme.md",
  "extension/ThirdPartyNotices.txt",
  "extension/changelog.md",
];

const missing = required.filter((r) => !hasEntry(names, r));
if (missing.length) {
  fail(`missing required entries:\n  ${missing.join("\n  ")}\nHave:\n  ${names.join("\n  ")}`);
}

const licenseNames = ["extension/LICENSE", "extension/LICENSE.txt", "extension/LICENSE.md"];
if (!licenseNames.some((n) => hasEntry(names, n))) {
  fail(`LICENSE missing; have:\n  ${names.join("\n  ")}`);
}

const forbiddenRe = [
  /^extension\/src\//i,
  /^extension\/test\//i,
  /^extension\/out\/test\//i,
  /^extension\/node_modules\//i,
  /\.ts$/i,
  /\.map$/i,
  /(^|\/)\.env/i,
  /\.pem$/i,
  /\.pfx$/i,
  /(^|\/)id_rsa$/i,
  /(^|\/)credentials\.json$/i,
  /^extension\/package-lock\.json$/i,
];

const leaked = names.filter((n) => forbiddenRe.some((re) => re.test(n)));
if (leaked.length) fail(`forbidden entries in VSIX:\n  ${leaked.join("\n  ")}`);

const manifestEntry = zipEntries.find((e) => norm(e.name).toLowerCase() === "extension/package.json");
const manifest = JSON.parse(extract(buf, manifestEntry).toString("utf8"));
if (manifest.main !== "./out/src/extension.js") {
  fail(`packaged main must be ./out/src/extension.js, got ${manifest.main}`);
}
if (manifest.name !== "ai-hub" || manifest.publisher !== "ai-hub") {
  fail(`unexpected identity ${manifest.publisher}.${manifest.name}`);
}

const entryJs = zipEntries.find((e) => norm(e.name).toLowerCase() === "extension/out/src/extension.js");
const entryBody = extract(buf, entryJs).toString("utf8");
if (!/exports\.activate|function activate/.test(entryBody)) {
  fail("entrypoint does not look like the compiled extension activate module");
}

const srcJs = names.filter((n) => n.toLowerCase().startsWith("extension/out/src/") && n.toLowerCase().endsWith(".js"));
if (srcJs.length < 10) fail(`too few runtime modules in out/src: ${srcJs.length}`);

console.log(
  JSON.stringify(
    {
      ok: true,
      vsix: vsixPath,
      bytes: buf.length,
      files: names.length,
      runtimeModules: srcJs.length,
      main: manifest.main,
      version: manifest.version,
    },
    null,
    2,
  ),
);
