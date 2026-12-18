/**
 * Safe archive member validation — path traversal, symlink, zip-bomb heuristics.
 * Does not decompress; validates entry metadata before extract.
 */
import { normalize, isAbsolute, sep } from "node:path";

const DEFAULTS = {
  maxEntries: 50_000,
  maxTotalUncompressedBytes: 2 * 1024 * 1024 * 1024, // 2 GiB
  maxSingleFileBytes: 512 * 1024 * 1024, // 512 MiB
  maxCompressionRatio: 100,
};

/**
 * @param {Array<{ name: string, size?: number, compressedSize?: number, type?: string, linkname?: string }>} entries
 */
export function validateArchiveEntries(entries, opts = {}) {
  const cfg = { ...DEFAULTS, ...opts };
  const errors = [];
  if (!Array.isArray(entries)) {
    return { ok: false, errors: ["entries_not_array"] };
  }
  if (entries.length > cfg.maxEntries) {
    errors.push(`too_many_entries:${entries.length}>${cfg.maxEntries}`);
  }

  let total = 0;
  for (const e of entries) {
    const name = String(e.name || "");
    if (!name || name === "." || name === "..") {
      errors.push(`bad_name:${name}`);
      continue;
    }
    if (name.includes("\0")) {
      errors.push(`nul_in_name:${name}`);
      continue;
    }
    const norm = normalize(name).replace(/\\/g, "/");
    if (isAbsolute(norm) || /^[A-Za-z]:/.test(norm) || norm.startsWith("../") || norm.includes("/../") || norm === "..") {
      errors.push(`path_traversal:${name}`);
    }
    if (norm.startsWith("/") || norm.includes("//")) {
      errors.push(`unsafe_path:${name}`);
    }
    const type = String(e.type || "file");
    if (type === "symlink" || type === "link" || e.linkname) {
      errors.push(`symlink_forbidden:${name}`);
    }
    const size = Number(e.size || 0);
    if (size < 0 || !Number.isFinite(size)) {
      errors.push(`bad_size:${name}`);
    } else {
      if (size > cfg.maxSingleFileBytes) errors.push(`file_too_large:${name}:${size}`);
      total += size;
      const compressed = Number(e.compressedSize || 0);
      if (compressed > 0 && size / compressed > cfg.maxCompressionRatio) {
        errors.push(`compression_bomb:${name}:ratio=${(size / compressed).toFixed(1)}`);
      }
    }
  }
  if (total > cfg.maxTotalUncompressedBytes) {
    errors.push(`archive_too_large_uncompressed:${total}`);
  }
  return { ok: errors.length === 0, errors, totalUncompressed: total };
}

/** Resolve extract target under root; reject escape. */
export function resolveUnderRoot(rootAbs, entryName) {
  const root = normalize(rootAbs);
  const target = normalize(root + sep + String(entryName).replace(/\\/g, "/"));
  const rootWithSep = root.endsWith(sep) ? root : root + sep;
  if (target !== root && !target.startsWith(rootWithSep)) {
    return { ok: false, reason: "escape_root", target };
  }
  return { ok: true, target };
}
