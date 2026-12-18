import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generateKeyPairSync } from "node:crypto";
import { describe, it } from "node:test";
import {
  assertStablePublishable,
  evaluateUpdate,
  isExpired,
  signRelease,
  sha256Hex,
  versionCmp,
  verifyReleaseSignature,
  DEFAULT_KEY_ID,
} from "../lib/update-manifest.mjs";
import { validateArchiveEntries, resolveUnderRoot } from "../lib/safe-extract.mjs";
import {
  abortStaging,
  beginStaging,
  commitSwap,
  initUpdateRoot,
  rollbackToPrevious,
  seedCurrent,
  stageArtifact,
  verifyCurrentIntegrity,
  readState,
} from "../lib/atomic-update.mjs";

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
    schemaVersion: 2,
    channel: "preview",
    releaseId: "rel-1",
    version: "1.0.1",
    publishedAt: "2026-12-18T00:00:00Z",
    expiresAt: "2099-01-01T00:00:00Z",
    keyId: DEFAULT_KEY_ID,
    upstreamSha: "b0a88f1ae0e77a6c2f8c67a67ff4f514ab307a97",
    downstreamCommit: "abc123",
    extensionVersion: "0.5.4",
    platform: "linux-x64",
    architecture: "x64",
    artifactKind: "overlay-package",
    artifactSha256: sha256Hex(Buffer.from("artifact-bytes")),
    hubApiCompat: { min: "0.2.0", max: "0.3.99" },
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

  it("rejects wrong public key", () => {
    const a = ephemeralKeys();
    const b = ephemeralKeys();
    const release = signRelease(baseRelease(), a.priv);
    const r = evaluateUpdate({
      clientChannel: "preview",
      clientVersion: "1.0.0",
      release,
      publicKeyPem: b.pub,
    });
    assert.equal(r.ok, false);
    assert.match(r.errors.join(" "), /signature/);
  });

  it("rejects untrusted keyId", () => {
    const { pub, priv } = ephemeralKeys();
    const release = signRelease(baseRelease({ keyId: "evil-key" }), priv);
    const r = evaluateUpdate({
      clientChannel: "preview",
      clientVersion: "1.0.0",
      release,
      publicKeyPem: pub,
      trustedKeyIds: [DEFAULT_KEY_ID],
    });
    assert.equal(r.ok, false);
    assert.match(r.errors.join(" "), /untrusted_key_id|key_id/);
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

  it("rejects expired release", () => {
    const { pub, priv } = ephemeralKeys();
    const release = signRelease(
      baseRelease({ expiresAt: "2020-01-01T00:00:00Z", version: "1.2.0" }),
      priv
    );
    assert.equal(isExpired(release, new Date("2026-01-01")), true);
    const r = evaluateUpdate({
      clientChannel: "preview",
      clientVersion: "1.0.0",
      release,
      publicKeyPem: pub,
      now: new Date("2026-01-01"),
    });
    assert.equal(r.ok, false);
    assert.match(r.errors.join(" "), /expired/);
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
      release: baseRelease({
        channel: "stable",
        unsigned: true,
        version: "1.1.0",
        signature: undefined,
      }),
      publicKeyPem: committedPub,
    });
    assert.equal(r.ok, false);
    assert.ok(r.errors.some((e) => /stable_cannot_be_unsigned|signature/.test(e)));
  });

  it("assertStablePublishable blocks unsigned", () => {
    const g = assertStablePublishable(
      baseRelease({ channel: "stable", unsigned: true, signature: undefined })
    );
    assert.equal(g.ok, false);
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

  it("rejects incompatible Hub API", () => {
    const { pub, priv } = ephemeralKeys();
    const release = signRelease(baseRelease({ version: "1.1.0" }), priv);
    const r = evaluateUpdate({
      clientChannel: "preview",
      clientVersion: "1.0.0",
      release,
      publicKeyPem: pub,
      hubApiVersion: "0.1.0",
    });
    assert.equal(r.ok, false);
    assert.match(r.errors.join(" "), /hub_api_too_old/);
  });

  it("enterprise channel pin", () => {
    const { pub, priv } = ephemeralKeys();
    const release = signRelease(baseRelease({ channel: "nightly", version: "1.1.0" }), priv);
    const r = evaluateUpdate({
      clientChannel: "nightly",
      clientVersion: "1.0.0",
      release,
      publicKeyPem: pub,
      enterprisePolicy: { pinnedChannel: "stable" },
    });
    assert.equal(r.ok, false);
    assert.match(r.errors.join(" "), /enterprise_channel_pin/);
  });

  it("versionCmp orders semver", () => {
    assert.equal(versionCmp("1.0.1", "1.0.0"), 1);
    assert.equal(versionCmp("1.0.0", "1.0.1"), -1);
  });
});

describe("safe extract", () => {
  it("rejects path traversal and symlinks", () => {
    const r = validateArchiveEntries([
      { name: "../etc/passwd", size: 10 },
      { name: "ok.txt", size: 4 },
      { name: "link", type: "symlink", linkname: "/etc", size: 0 },
    ]);
    assert.equal(r.ok, false);
    assert.ok(r.errors.some((e) => /path_traversal/.test(e)));
    assert.ok(r.errors.some((e) => /symlink_forbidden/.test(e)));
  });

  it("rejects compression bombs", () => {
    const r = validateArchiveEntries([
      { name: "big.bin", size: 100_000_000, compressedSize: 100 },
    ]);
    assert.equal(r.ok, false);
    assert.match(r.errors.join(" "), /compression_bomb/);
  });

  it("resolveUnderRoot blocks escape", () => {
    const bad = resolveUnderRoot("/tmp/root", "../../etc/passwd");
    assert.equal(bad.ok, false);
    const good = resolveUnderRoot("/tmp/root", "a/b.txt");
    assert.equal(good.ok, true);
  });
});

describe("atomic update / rollback", () => {
  it("swaps and rolls back to last known good", () => {
    const dir = mkdtempSync(join(tmpdir(), "aihub-upd-"));
    seedCurrent(dir, "1.0.0", Buffer.from("v1-bytes"), "seed");
    const release = baseRelease({ version: "1.0.1", releaseId: "rel-2" });
    const staging = beginStaging(dir, release);
    stageArtifact(staging, Buffer.from("v2-bytes"));
    const swap = commitSwap(dir);
    assert.equal(swap.ok, true);
    assert.equal(readState(dir).currentVersion, "1.0.1");
    assert.equal(verifyCurrentIntegrity(dir, sha256Hex(Buffer.from("v2-bytes"))).ok, true);

    // Corrupt current → rollback
    writeFileSync(join(dir, "current", "artifact.bin"), Buffer.from("corrupt"));
    const rb = rollbackToPrevious(dir);
    assert.equal(rb.ok, true);
    assert.equal(verifyCurrentIntegrity(dir, sha256Hex(Buffer.from("v1-bytes"))).ok, true);
  });

  it("abort staging leaves current intact", () => {
    const dir = mkdtempSync(join(tmpdir(), "aihub-upd-"));
    seedCurrent(dir, "1.0.0", Buffer.from("v1-bytes"), "seed");
    beginStaging(dir, baseRelease({ version: "9.0.0", releaseId: "x" }));
    abortStaging(dir);
    assert.equal(readState(dir).phase, "idle");
    assert.equal(verifyCurrentIntegrity(dir, sha256Hex(Buffer.from("v1-bytes"))).ok, true);
  });
});

describe("signature helpers", () => {
  it("verifyReleaseSignature rejects missing sig", () => {
    const r = verifyReleaseSignature(baseRelease(), committedPub);
    assert.equal(r.ok, false);
  });
});
