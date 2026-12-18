#!/usr/bin/env node
/**
 * Compare downstream patch surface vs baseline; fail on unexpected growth.
 * Baseline: docs/patch-list.md table rows + files in patches/*.patch
 */
import { readdirSync, readFileSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const patchesDir = join(root, "patches");
const baselinePath = join(root, "build/patch-surface-baseline.json");
const reportPath = join(root, "build-metadata/patch-surface-report.json");

function listPatchFiles() {
  if (!existsSync(patchesDir)) return [];
  return readdirSync(patchesDir)
    .filter((f) => f.endsWith(".patch"))
    .sort();
}

function countPatchListRows() {
  const md = readFileSync(join(root, "docs/patch-list.md"), "utf8");
  // rows that look like | ID | ... | excluding header/separator and "None"
  const rows = md
    .split("\n")
    .filter((l) => /^\|/.test(l) && !/^\|\s*-+/.test(l) && !/^\|\s*ID\s*\|/.test(l));
  const real = rows.filter((l) => !/\|\s*[—–-]\s*\|/.test(l) && !/None required/i.test(l));
  return { tableRows: rows.length, activePatchesDocumented: real.length };
}

const files = listPatchFiles();
const doc = countPatchListRows();
const current = {
  patch_files: files,
  patch_file_count: files.length,
  ...doc,
  measured_at: new Date().toISOString(),
};

let baseline = { patch_file_count: 0, activePatchesDocumented: 0 };
if (existsSync(baselinePath)) {
  baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
} else {
  mkdirSync(dirname(baselinePath), { recursive: true });
  writeFileSync(
    baselinePath,
    JSON.stringify(
      {
        patch_file_count: 0,
        activePatchesDocumented: 0,
        note: "MVP baseline: prefer Extension API; zero core patches",
      },
      null,
      2
    ) + "\n"
  );
}

const maxGrowth = Number(process.env.AIHUB_PATCH_MAX_GROWTH || "0");
const growthFiles = current.patch_file_count - (baseline.patch_file_count || 0);
const growthDocs = current.activePatchesDocumented - (baseline.activePatchesDocumented || 0);
const unexpected = growthFiles > maxGrowth || growthDocs > maxGrowth;

const report = {
  ok: !unexpected,
  baseline,
  current,
  growth: { patch_files: growthFiles, documented: growthDocs, max_allowed: maxGrowth },
  signal: unexpected
    ? "UNEXPECTED_PATCH_SURFACE_GROWTH — update baseline deliberately after review"
    : "patch_surface_stable",
};

mkdirSync(dirname(reportPath), { recursive: true });
writeFileSync(reportPath, JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
if (unexpected) process.exit(1);
