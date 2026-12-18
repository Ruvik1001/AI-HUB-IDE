/**
 * Atomic install/swap + last-known-good rollback (filesystem state machine).
 * Used by updater; unit-tested with temp dirs (no real Electron).
 */
import { createHash } from "node:crypto";
import {
  mkdirSync,
  writeFileSync,
  readFileSync,
  renameSync,
  rmSync,
  existsSync,
  readdirSync,
} from "node:fs";
import { join } from "node:path";

function hashHex(buf) {
  return createHash("sha256").update(buf).digest("hex");
}

export function ensureDir(p) {
  mkdirSync(p, { recursive: true });
}

function writeJson(p, obj) {
  writeFileSync(p, JSON.stringify(obj, null, 2) + "\n", "utf8");
}

function readJson(p) {
  return JSON.parse(readFileSync(p, "utf8"));
}

/**
 * Layout:
 *   root/
 *     current/     → active install
 *     staging/     → in-progress extract
 *     previous/    → last known good
 *     state.json
 */
export function initUpdateRoot(root) {
  ensureDir(join(root, "current"));
  ensureDir(join(root, "staging"));
  ensureDir(join(root, "previous"));
  const statePath = join(root, "state.json");
  if (!existsSync(statePath)) {
    writeJson(statePath, {
      phase: "idle",
      currentVersion: null,
      previousVersion: null,
      releaseId: null,
    });
  }
  return readJson(statePath);
}

export function beginStaging(root, release) {
  const staging = join(root, "staging");
  rmSync(staging, { recursive: true, force: true });
  ensureDir(staging);
  const prev = readJson(join(root, "state.json"));
  writeJson(join(root, "state.json"), {
    phase: "staging",
    currentVersion: prev.currentVersion,
    previousVersion: prev.previousVersion,
    releaseId: release.releaseId,
    stagingVersion: release.version,
  });
  writeJson(join(staging, "release.json"), release);
  return staging;
}

/** Copy verified artifact bytes into staging (caller already verified sha256). */
export function stageArtifact(stagingDir, artifactBytes, fileName = "artifact.bin") {
  writeFileSync(join(stagingDir, fileName), artifactBytes);
  writeFileSync(join(stagingDir, `${fileName}.sha256`), hashHex(artifactBytes) + "\n");
}

/**
 * Commit staging → current; move old current → previous (last known good).
 */
export function commitSwap(root) {
  const state = readJson(join(root, "state.json"));
  if (state.phase !== "staging") {
    return { ok: false, reason: `bad_phase:${state.phase}` };
  }
  const staging = join(root, "staging");
  const current = join(root, "current");
  const previous = join(root, "previous");
  const tmpPrev = join(root, "previous.tmp");

  try {
    rmSync(tmpPrev, { recursive: true, force: true });
    if (existsSync(current) && readdirSync(current).length) {
      renameSync(current, tmpPrev);
    } else {
      ensureDir(tmpPrev);
    }
    renameSync(staging, current);
    rmSync(previous, { recursive: true, force: true });
    renameSync(tmpPrev, previous);
    writeJson(join(root, "state.json"), {
      phase: "idle",
      currentVersion: state.stagingVersion,
      previousVersion: state.currentVersion,
      releaseId: state.releaseId,
      lastGoodVersion: state.currentVersion,
    });
    return { ok: true, currentVersion: state.stagingVersion, previousVersion: state.currentVersion };
  } catch (e) {
    return {
      ok: false,
      reason: `swap_failed:${e instanceof Error ? e.message : String(e)}`,
    };
  }
}

/** Restore previous/ as current after failed update. */
export function rollbackToPrevious(root) {
  const previous = join(root, "previous");
  const current = join(root, "current");
  const staging = join(root, "staging");
  if (!existsSync(previous) || !readdirSync(previous).length) {
    return { ok: false, reason: "no_previous_install" };
  }
  try {
    rmSync(staging, { recursive: true, force: true });
    rmSync(current, { recursive: true, force: true });
    renameSync(previous, current);
    ensureDir(previous);
    const state = existsSync(join(root, "state.json"))
      ? readJson(join(root, "state.json"))
      : {};
    writeJson(join(root, "state.json"), {
      phase: "idle",
      currentVersion: state.previousVersion || state.lastGoodVersion || null,
      previousVersion: null,
      releaseId: null,
      rolledBack: true,
    });
    return { ok: true, restoredVersion: state.previousVersion || state.lastGoodVersion };
  } catch (e) {
    return { ok: false, reason: `rollback_failed:${e instanceof Error ? e.message : String(e)}` };
  }
}

/** Abort staging without touching current (interrupted download / cancel). */
export function abortStaging(root) {
  rmSync(join(root, "staging"), { recursive: true, force: true });
  ensureDir(join(root, "staging"));
  const state = readJson(join(root, "state.json"));
  writeJson(join(root, "state.json"), {
    ...state,
    phase: "idle",
    stagingVersion: null,
  });
  return { ok: true };
}

export function readState(root) {
  return readJson(join(root, "state.json"));
}

export function verifyCurrentIntegrity(root, expectedSha256, fileName = "artifact.bin") {
  const p = join(root, "current", fileName);
  if (!existsSync(p)) return { ok: false, reason: "missing_artifact" };
  const dig = hashHex(readFileSync(p));
  if (dig !== expectedSha256) return { ok: false, reason: "corrupt_current", got: dig };
  return { ok: true };
}

/** Seed current with a known-good artifact (first install). */
export function seedCurrent(root, version, artifactBytes, releaseId = "seed") {
  initUpdateRoot(root);
  const current = join(root, "current");
  stageArtifact(current, artifactBytes);
  writeJson(join(root, "state.json"), {
    phase: "idle",
    currentVersion: version,
    previousVersion: null,
    releaseId,
  });
}
