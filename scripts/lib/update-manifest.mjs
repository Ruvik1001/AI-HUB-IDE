/**
 * Update manifest sign/verify + channel/downgrade rules (Node crypto Ed25519).
 * No network — pure enough for CI unit tests.
 */
import { createPrivateKey, createPublicKey, sign, verify, createHash } from "node:crypto";

export const CHANNELS = Object.freeze(["stable", "preview", "nightly"]);

/** Canonical JSON bytes used for signing (stable key order for top-level release fields). */
export function canonicalReleaseBytes(release) {
  const ordered = {
    schemaVersion: release.schemaVersion,
    channel: release.channel,
    releaseId: release.releaseId,
    version: release.version,
    publishedAt: release.publishedAt,
    upstreamSha: release.upstreamSha,
    downstreamCommit: release.downstreamCommit,
    extensionVersion: release.extensionVersion,
    platform: release.platform,
    artifactKind: release.artifactKind,
    artifactUrl: release.artifactUrl ?? null,
    artifactSha256: release.artifactSha256,
    unsigned: Boolean(release.unsigned),
    buildEnvironment: release.buildEnvironment ?? null,
    dependencyLockRef: release.dependencyLockRef ?? null,
  };
  return Buffer.from(JSON.stringify(ordered), "utf8");
}

export function sha256Hex(buf) {
  return createHash("sha256").update(buf).digest("hex");
}

export function signRelease(release, privateKeyPem) {
  const key = createPrivateKey(privateKeyPem);
  const sig = sign(null, canonicalReleaseBytes(release), key);
  return { ...release, signature: sig.toString("base64") };
}

export function verifyReleaseSignature(release, publicKeyPem) {
  if (!release?.signature) {
    return { ok: false, reason: "missing_signature" };
  }
  if (release.unsigned === true) {
    return { ok: false, reason: "unsigned_flag_set" };
  }
  try {
    const key = createPublicKey(publicKeyPem);
    const ok = verify(
      null,
      canonicalReleaseBytes(release),
      key,
      Buffer.from(release.signature, "base64")
    );
    return ok ? { ok: true } : { ok: false, reason: "bad_signature" };
  } catch (e) {
    return { ok: false, reason: `verify_error:${e instanceof Error ? e.message : String(e)}` };
  }
}

export function parseSemver(v) {
  const m = String(v || "").match(/^(\d+)\.(\d+)\.(\d+)/);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

export function versionCmp(a, b) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa || !pb) return null;
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] < pb[i] ? -1 : 1;
  }
  return 0;
}

/**
 * Decide whether an update install is allowed.
 * @param {object} opts
 * @param {string} opts.clientChannel
 * @param {string} opts.clientVersion
 * @param {string[]} [opts.seenReleaseIds]
 * @param {object} opts.release
 * @param {string} opts.publicKeyPem
 * @param {Buffer|null} [opts.artifactBytes] — if provided, sha256 must match
 * @param {boolean} [opts.adminOverride]
 */
export function evaluateUpdate(opts) {
  const {
    clientChannel,
    clientVersion,
    seenReleaseIds = [],
    release,
    publicKeyPem,
    artifactBytes = null,
    adminOverride = false,
  } = opts;

  const errors = [];

  if (!CHANNELS.includes(release.channel)) {
    errors.push(`unknown_channel:${release.channel}`);
  }

  if (clientChannel !== release.channel) {
    errors.push(
      `channel_mismatch:client=${clientChannel} release=${release.channel} (no silent promotion)`
    );
  }

  if (release.channel === "stable" && release.unsigned === true) {
    errors.push("stable_cannot_be_unsigned");
  }

  const requireSig = release.channel === "stable" || release.unsigned !== true;
  if (requireSig) {
    const v = verifyReleaseSignature({ ...release, unsigned: false }, publicKeyPem);
    if (!v.ok) errors.push(`signature:${v.reason}`);
  }

  const cmp = versionCmp(release.version, clientVersion);
  if (cmp === null) {
    errors.push("unparseable_version");
  } else if (cmp < 0 && !adminOverride) {
    errors.push(`downgrade_blocked:${clientVersion}->${release.version}`);
  } else if (cmp === 0 && !adminOverride) {
    errors.push(`same_version_replay_blocked:${release.version}`);
  }

  if (seenReleaseIds.includes(release.releaseId) && !adminOverride) {
    errors.push(`replay_blocked:releaseId=${release.releaseId}`);
  }

  if (artifactBytes) {
    const dig = sha256Hex(artifactBytes);
    if (dig !== release.artifactSha256) {
      errors.push(`artifact_integrity_failed:expected=${release.artifactSha256} got=${dig}`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    actionable:
      errors.length === 0
        ? null
        : `Update rejected: ${errors.join("; ")}. Switch channel explicitly, use a newer signed release, or set admin override for enterprise pin/rollback.`,
  };
}
