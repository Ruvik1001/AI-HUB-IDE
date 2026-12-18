/** Pure compat helpers — no vscode import. */

export function parseEnginesMinimum(engines: string | undefined): string | null {
  if (!engines) return null;
  const m = engines.match(/(\d+\.\d+\.\d+)/);
  return m ? m[1] : null;
}

export function versionGte(a: string, b: string): boolean {
  const pa = a.split(".").map((x) => parseInt(x, 10) || 0);
  const pb = b.split(".").map((x) => parseInt(x, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) > (pb[i] || 0)) return true;
    if ((pa[i] || 0) < (pb[i] || 0)) return false;
  }
  return true;
}

export function uniqueNormalizedPaths(paths: string[]): string[] {
  return [...new Set(paths.map((p) => p.replace(/\\/g, "/").toLowerCase()))];
}
