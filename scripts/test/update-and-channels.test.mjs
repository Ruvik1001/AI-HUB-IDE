import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generateKeyPairSync } from "node:crypto";
import { describe, it } from "node:test";
import {
  evaluateUpdate,
  signRelease,
  sha256Hex,
  versionCmp,
} from "../lib/update-manifest.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "../..");
const committedPub = readFileSync(join(root, "channels/update-public-key.pem"), "utf8");

function ephemeralKeys() {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  return {
    pub: publicKey.export({ type: "spki", format: "pem" }),
    priv: privateKey.export({ type: "pkcs8", format: "pem" }),
  };
}

function baseRelease(over = {}) {
  return {
    schemaVersion: 1,
    channel: "preview",
    releaseId: "rel-1",
    version: "1.0.1",
    publishedAt: "2026-12-18T00:00:00Z",
    upstreamSha: "994fd12f8d3a5aa16f17d42c041e5809167e845a",
    downstreamCommit: "abc123",
    extensionVersion: "0.5.3",
    platform: "linux-x64",
    artifactKind: "overlay-package",
    artifactSha256: sha256Hex(Buffer.from("artifact-bytes")),
    unsigned: false,
    ...over,
  };
}

describe("update manifest", () => {
  it("accepts signed upgrade on same channel", () => {
    const { pub, priv } = ephemeralKeys();
    const release = signRelease(baseRelease(), priv);
    const r = evaluateUpdate({
      clientChannel: "preview",
      clientVersion: "1.0.0",
      release,
      publicKeyPem: pub,
      artifactBytes: Buffer.from("artifact-bytes"),
    });
    assert.equal(r.ok, true);
  });

  it("rejects tampered signature", () => {
    const { pub, priv } = ephemeralKeys();
    const release = signRelease(baseRelease(), priv);
    release.signature = Buffer.from("tampered").toString("base64");
    const r = evaluateUpdate({
      clientChannel: "preview",
      clientVersion: "1.0.0",
      release,
      publicKeyPem: pub,
    });
    assert.equal(r.ok, false);
    assert.match(r.actionable, /signature/);
  });

  it("rejects wrong channel silent promote to stable", () => {
    const { pub, priv } = ephemeralKeys();
    const release = signRelease(baseRelease({ channel: "stable", version: "2.0.0" }), priv);
    const r = evaluateUpdate({
      clientChannel: "preview",
      clientVersion: "1.0.0",
      release,
      publicKeyPem: pub,
    });
    assert.equal(r.ok, false);
    assert.match(r.errors.join(" "), /channel_mismatch/);
  });

  it("rejects downgrade without admin override", () => {
    const { pub, priv } = ephemeralKeys();
    const release = signRelease(baseRelease({ version: "0.9.0" }), priv);
    const blocked = evaluateUpdate({
      clientChannel: "preview",
      clientVersion: "1.0.0",
      release,
      publicKeyPem: pub,
    });
    assert.equal(blocked.ok, false);
    const allowed = evaluateUpdate({
      clientChannel: "preview",
      clientVersion: "1.0.0",
      release,
      publicKeyPem: pub,
      adminOverride: true,
    });
    assert.equal(allowed.ok, true);
  });

  it("rejects replay of releaseId", () => {
    const { pub, priv } = ephemeralKeys();
    const release = signRelease(baseRelease({ releaseId: "seen-1", version: "1.2.0" }), priv);
    const r = evaluateUpdate({
      clientChannel: "preview",
      clientVersion: "1.0.0",
      seenReleaseIds: ["seen-1"],
      release,
      publicKeyPem: pub,
    });
    assert.equal(r.ok, false);
    assert.match(r.errors.join(" "), /replay/);
  });

  it("rejects artifact integrity mismatch", () => {
    const { pub, priv } = ephemeralKeys();
    const release = signRelease(baseRelease(), priv);
    const r = evaluateUpdate({
      clientChannel: "preview",
      clientVersion: "1.0.0",
      release,
      publicKeyPem: pub,
      artifactBytes: Buffer.from("wrong-bytes"),
    });
    assert.equal(r.ok, false);
    assert.match(r.errors.join(" "), /artifact_integrity/);
  });

  it("rejects unsigned stable", () => {
    const r = evaluateUpdate({
      clientChannel: "stable",
      clientVersion: "1.0.0",
      release: baseRelease({ channel: "stable", unsigned: true, version: "1.1.0", signature: undefined }),
      publicKeyPem: committedPub,
    });
    assert.equal(r.ok, false);
    assert.ok(r.errors.some((e) => /stable_cannot_be_unsigned|signature/.test(e)));
  });

  it("allows unsigned preview without signature", () => {
    const r = evaluateUpdate({
      clientChannel: "preview",
      clientVersion: "1.0.0",
      release: baseRelease({ unsigned: true, version: "1.1.0" }),
      publicKeyPem: committedPub,
      artifactBytes: Buffer.from("artifact-bytes"),
    });
    assert.equal(r.ok, true);
  });

  it("versionCmp orders semver", () => {
    assert.equal(versionCmp("1.0.1", "1.0.0"), 1);
    assert.equal(versionCmp("1.0.0", "1.0.1"), -1);
  });
});
