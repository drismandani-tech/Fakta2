/** Word-level caption data (from the voiceover, never guessed) and helpers to page it. */
export type Word = { text: string; startMs: number; endMs: number };

export const normWord = (s: string) => s.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, "");

/**
 * Merge spoken number words into the digits shown on screen, e.g. "six hundred seventy million" → "670 million".
 * Each rule is a list of spoken words (normalised) and the text to show; timing spans all merged words.
 */
export const mergeSpoken = (words: Word[], rules: { say: string; show: string }[]): Word[] => {
  const out: Word[] = [];
  for (let i = 0; i < words.length; ) {
    let hit: { n: number; show: string } | null = null;
    for (const r of rules) {
      const seq = r.say.split(/[\s-]+/).map(normWord);
      const got = [] as string[];
      let j = i;
      while (got.length < seq.length && j < words.length) {
        // whisper may glue "ninety-three" into one token
        got.push(...words[j].text.split(/[\s-]+/).map(normWord).filter(Boolean));
        j++;
      }
      if (seq.every((s, k) => got[k] === s) && got.length === seq.length) {
        hit = { n: j - i, show: r.show };
        break;
      }
    }
    if (hit) {
      const last = words[i + hit.n - 1];
      const trail = last.text.match(/[.,?!…]+$/)?.[0] ?? "";
      out.push({ text: hit.show + trail, startMs: words[i].startMs, endMs: last.endMs });
      i += hit.n;
    } else {
      out.push(words[i]);
      i++;
    }
  }
  return out;
};

export type Page = { words: (Word & { color?: string })[]; startMs: number; endMs: number };

/** 2–4 words per page; break after punctuation, on long pauses, or when the page gets too wide. */
export const pageWords = (words: Word[], keywords: { phrase: string; color: string }[]): Page[] => {
  const colored = words.map((w) => ({ ...w })) as (Word & { color?: string })[];
  for (const k of keywords) {
    const seq = k.phrase.split(" ").map(normWord);
    for (let i = 0; i + seq.length <= colored.length; i++) {
      if (seq.every((s, j) => normWord(colored[i + j].text) === s)) for (let j = 0; j < seq.length; j++) colored[i + j].color = k.color;
    }
  }
  const pages: Page[] = [];
  let cur: (Word & { color?: string })[] = [];
  const flush = () => {
    if (cur.length) pages.push({ words: cur, startMs: cur[0].startMs, endMs: cur[cur.length - 1].endMs });
    cur = [];
  };
  colored.forEach((w, i) => {
    const prev = cur[cur.length - 1];
    const chars = cur.reduce((a, x) => a + x.text.length + 1, 0) + w.text.length;
    if (prev && (cur.length >= 4 || chars > 22 || w.startMs - prev.endMs > 350)) flush();
    cur.push(w);
    const next = colored[i + 1];
    const endsSentence = /[.?!…]$/.test(w.text);
    const endsClause = /[,]$/.test(w.text);
    // keep one-word leftovers attached unless the sentence really ends there
    // don't leave a single word dangling before a sentence end ("…miles away." stays together)
    const nextEndsSentence = next ? /[.?!…]$/.test(next.text) : false;
    if (endsSentence || (endsClause && cur.length >= 2) || (cur.length >= 4 && !nextEndsSentence)) flush();
  });
  flush();
  // a page stays up until the next one starts (short gaps), or 400 ms after its last word (long pauses)
  return pages.map((p, i) => ({ ...p, endMs: Math.min(pages[i + 1]?.startMs ?? Infinity, Math.max(p.endMs + 400, p.endMs)) }));
};
