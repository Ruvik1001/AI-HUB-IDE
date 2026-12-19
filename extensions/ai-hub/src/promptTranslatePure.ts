/** Language detect + token estimate for optional local prompt translation. */

export function looksNonEnglish(text: string): boolean {
  const s = text || "";
  const cyr = (s.match(/[\u0400-\u04FF]/g) || []).length;
  const latin = (s.match(/[A-Za-z]/g) || []).length;
  return cyr >= 8 && cyr > latin;
}

export function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil((text || "").length / 4));
}

export function translationSavings(original: string, translated: string): {
  tokens_before: number;
  tokens_after: number;
  saved: number;
} {
  const tokens_before = estimateTokens(original);
  const tokens_after = estimateTokens(translated);
  return { tokens_before, tokens_after, saved: tokens_before - tokens_after };
}

export function shouldTranslate(opts: {
  enabled: boolean;
  text: string;
}): boolean {
  return Boolean(opts.enabled) && looksNonEnglish(opts.text);
}
