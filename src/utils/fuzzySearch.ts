/**
 * Bounded Levenshtein distance optimized for short search tokens.
 */
function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  if (Math.abs(m - n) > 2) return 3;

  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j += 1) prev[j] = j;

  for (let i = 1; i <= m; i += 1) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (curr[j] < rowMin) rowMin = curr[j];
    }
    if (rowMin > 2) return 3;
    for (let j = 0; j <= n; j += 1) prev[j] = curr[j];
  }
  return prev[n];
}

function isOrderedSubsequence(needle: string, haystack: string): boolean {
  let i = 0;
  for (let j = 0; j < haystack.length && i < needle.length; j += 1) {
    if (needle[i] === haystack[j]) i += 1;
  }
  return i === needle.length;
}

/**
 * Computes a fuzzy relevance score (> 0 for match, 0 for no match) across text fields,
 * handling exact substrings, partial multi-word queries, and 1-2 character typos.
 */
export function fuzzyMatchScore(query: string, fields: (string | undefined)[]): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;

  const joined = fields.filter(Boolean).join(' ').toLowerCase();
  if (!joined) return 0;

  const primary = (fields[0] ?? '').toLowerCase();
  let score = 0;

  if (primary.includes(q)) score += 120;
  else if (joined.includes(q)) score += 70;

  const tokens = q.split(/\s+/).filter((t) => t.length > 0);
  const words = joined.split(/[^a-z0-9]+/).filter((w) => w.length >= 2);
  let matchedTokens = 0;

  for (const token of tokens) {
    let tokenBest = 0;
    if (primary.includes(token)) {
      tokenBest = 45;
    } else if (joined.includes(token)) {
      tokenBest = 30;
    } else if (token.length >= 3) {
      const maxDist = token.length >= 5 ? 2 : 1;
      for (const word of words) {
        if (word.startsWith(token)) {
          tokenBest = Math.max(tokenBest, 26);
          break;
        }
        const dist = editDistance(token, word.slice(0, Math.min(word.length, token.length + 2)));
        if (dist <= maxDist) {
          tokenBest = Math.max(tokenBest, dist === 1 ? 18 : 10);
        }
      }
      if (tokenBest === 0 && isOrderedSubsequence(token, primary)) {
        tokenBest = 8;
      }
    }

    if (tokenBest > 0) {
      matchedTokens += 1;
      score += tokenBest;
    }
  }

  if (tokens.length > 1 && matchedTokens === 0) return 0;
  if (tokens.length > 1 && matchedTokens < Math.ceil(tokens.length / 2)) return 0;

  return score;
}
