#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { signRelease } from "./lib/update-manifest.mjs";

const path = process.argv[2] || "dist-artifacts/release/release.json";
const pem = process.env.UPDATE_SIGNING_KEY_PEM;
if (!pem) {
  console.error("UPDATE_SIGNING_KEY_PEM not set");
  process.exit(1);
}
const release = JSON.parse(readFileSync(path, "utf8"));
release.unsigned = false;
const signed = signRelease(release, pem);
writeFileSync(path, JSON.stringify(signed, null, 2) + "\n");
console.log("signed", signed.releaseId);
