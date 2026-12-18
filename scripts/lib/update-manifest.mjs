/**
 * Update manifest sign/verify + channel/downgrade/expiry/key-id rules (Node crypto Ed25519).
 * No network — pure enough for CI unit tests.
 */
import { createPrivateKey, createPublicKey, sign, verify, createHash } from "node:crypto";

export const CHANNELS = Object.freeze(["stable", "preview", "nightly"]);

/** Embedded client trust: key id → PEM path relative to repo (or inline PEM in tests). */
export const TRUSTED_KEY_IDS = Object.freeze({
  "aihub-ide-update-1": "channels/update-public-key.pem",
});

export const DEFAULT_KEY_ID = "aihub-ide-update-1";

/** Canonical JSON bytes used for signing (stable key order). */
export function canonicalReleaseBytes(release) {
  const ordered = {
    schemaVersion: release.schemaVersion,
    channel: release.channel,
    releaseId: release.releaseId,
    version: release.version,
    publishedAt: release.publishedAt,
    expiresAt: release.expiresAt ?? null,
    keyId: release.keyId ?? DEFAULT_KEY_ID,
    upstreamTag: release.upstreamTag ?? null,
    upstreamSha: release.upstreamSha,
    downstreamCommit: release.downstreamCommit,
    extensionVersion: release.extensionVersion,
    platform: release.platform,
    architecture: release.architecture ?? null,
    artifactKind: release.artifactKind,
    artifactUrl: release.artifactUrl ?? null,
    artifactSha256: release.artifactSha256,
    hubApiCompat: release.hubApiCompat ?? null,
    electron: release.electron ?? null,
    node: release.node ?? null,
    sbomDigest: release.sbomDigest ?? null,
    provenance: release.provenance ?? null,
    unsigned: Boolean(release.unsigned),
    buildEnvironment: release.buildEnvironment ?? null,
    dependencyLockRef: release.dependencyLockRef ?? null,
  };
  return Buffer.from(JSON.stringify(ordered), "utf8");
}

export function sha256Hex(buf) {
  return createHash("sha256").update(buf).digest("hex");
}

export function signRelease(release, privateKeyPem, opts = {}) {
  const withMeta = {
    ...release,
    keyId: release.keyId || opts.keyId || DEFAULT_KEY_ID,
    unsigned: false,
  };
  const key = createPrivateKey(privateKeyPem);
  const sig = sign(null, canonicalReleaseBytes(withMeta), key);
  return { ...withMeta, signature: sig.toString("base64") };
}

export function verifyReleaseSignature(release, publicKeyPem, opts = {}) {
  if (!release?.signature) {
    return { ok: false, reason: "missing_signature" };
  }
  if (release.unsigned === true) {
    return { ok: false, reason: "unsigned_flag_set" };
  }
  const expectedKeyId = opts.expectedKeyId || DEFAULT_KEY_ID;
  const keyId = release.keyId || DEFAULT_KEY_ID;
  if (keyId !== expectedKeyId && !(opts.trustedKeyIds || [DEFAULT_KEY_ID]).includes(keyId)) {
    return { ok: false, reason: `untrusted_key_id:${keyId}` };
  }
  if (opts.allowedKeyIds && !opts.allowedKeyIds.includes(keyId)) {
    return { ok: false, reason: `key_id_not_allowed:${keyId}` };
  }
  try {
    const key = createPublicKey(publicKeyPem);
    const ok = verify(
      null,
      canonicalReleaseBytes(release),
      key,
      Buffer.from(release.signature, "base64")
    );
    return ok ? { ok: true, keyId } : { ok: false, reason: "bad_signature" };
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

export function isExpired(release, now = new Date()) {
  if (!release?.expiresAt) return false;
  const exp = Date.parse(release.expiresAt);
  if (Number.isNaN(exp)) return true;
  return now.getTime() > exp;
}

/**
 * Hub API compatibility: release.hubApiCompat = { min: "0.2.0", max: "0.3.0" } (inclusive semver majors).
 */
export function hubApiCompatible(release, hubVersion) {
  const compat = release?.hubApiCompat;
  if (!compat || !hubVersion) return { ok: true };
  const min = compat.min || compat.minimum;
  const max = compat.max || compat.maximum;
  if (min && versionCmp(hubVersion, min) === -1) {
    return { ok: false, reason: `hub_api_too_old:have=${hubVersion} min=${min}` };
  }
  if (max && versionCmp(hubVersion, max) === 1) {
    return { ok: false, reason: `hub_api_too_new:have=${hubVersion} max=${max}` };
  }
  return { ok: true };
}

/**
 * Decide whether an update install is allowed.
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
    now = new Date(),
    hubApiVersion = null,
    claimedDesktopPlatforms = null,
    enterprisePolicy = null,
    trustedKeyIds = [DEFAULT_KEY_ID],
    expectedKeyId = DEFAULT_KEY_ID,
  } = opts;

  const errors = [];
  const policy = enterprisePolicy || {};

  if (policy.updatesDisabled === true && !adminOverride) {
    errors.push("enterprise_updates_disabled");
  }

  if (policy.pinnedChannel && policy.pinnedChannel !== release.channel && !adminOverride) {
    errors.push(`enterprise_channel_pin:${policy.pinnedChannel}`);
  }

  if (policy.pinnedVersion && policy.pinnedVersion !== release.version && !adminOverride) {
    errors.push(`enterprise_version_pin:${policy.pinnedVersion}`);
  }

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

  if (
    release.channel === "stable" &&
    Array.isArray(claimedDesktopPlatforms) &&
    claimedDesktopPlatforms.length === 0 &&
    release.artifactKind === "electron-installer"
  ) {
    errors.push("stable_requires_claimed_desktop_platform");
  }

  const allowUnsigned =
    release.unsigned === true &&
    release.channel !== "stable" &&
    (policy.allowUnsignedPreview !== false);

  const requireSig = release.channel === "stable" || !allowUnsigned;
  if (requireSig) {
    const v = verifyReleaseSignature(
      { ...release, unsigned: false },
      publicKeyPem,
      { expectedKeyId, trustedKeyIds, allowedKeyIds: trustedKeyIds }
    );
    if (!v.ok) errors.push(`signature:${v.reason}`);
  }

  if (isExpired(release, now) && !adminOverride) {
    errors.push(`expired:${release.expiresAt}`);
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

  const hub = hubApiCompatible(release, hubApiVersion);
  if (!hub.ok) errors.push(hub.reason);

  return {
    ok: errors.length === 0,
    errors,
    actionable:
      errors.length === 0
        ? null
        : `Update rejected: ${errors.join("; ")}. Switch channel explicitly, use a newer signed release, or set adminOverride for enterprise pin/rollback.`,
  };
}

/** Stable promotion gate used by CI before writing channels/stable.json */
export function assertStablePublishable(release, opts = {}) {
  const errors = [];
  if (release.channel !== "stable") errors.push("not_stable_channel");
  if (release.unsigned === true) errors.push("stable_cannot_be_unsigned");
  if (!release.signature) errors.push("missing_signature");
  if (!release.artifactSha256 || String(release.artifactSha256).length < 64) {
    errors.push("missing_artifact_sha256");
  }
  if (opts.requireClaimedDesktop && !(opts.claimedDesktopPlatforms || []).length) {
    if (release.artifactKind === "electron-installer") {
      errors.push("no_claimed_desktop_installers");
    }
  }
  if (opts.publicKeyPem) {
    const v = verifyReleaseSignature(release, opts.publicKeyPem, {
      trustedKeyIds: opts.trustedKeyIds || [DEFAULT_KEY_ID],
    });
    if (!v.ok) errors.push(`signature:${v.reason}`);
  }
  return { ok: errors.length === 0, errors };
}
