// RAG retrieval using BM25 (keyword relevance ranking). No external API needed.
// To upgrade to semantic search, replace rankChunks() with a vector search (e.g. MongoDB Atlas Vector Search).

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'is', 'it', 'on', 'for', 'with', 'as', 'by',
  'at', 'be', 'this', 'that', 'what', 'which', 'from', 'are', 'was', 'were', 'how', 'do', 'does',
  'i', 'you', 'me', 'my', 'can', 'about', 'tell', 'please', 'give', 'explain',
]);

export function tokenize(text) {
  // \p{L}\p{N} keeps letters and digits from every language (Hindi, Bengali, etc.)
  return (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter(
    (t) => t.length > 1 && !STOP_WORDS.has(t)
  );
}

export function rankChunks(query, chunks, topK = 4) {
  const queryTerms = [...new Set(tokenize(query))];

  // Nothing meaningful in the question → return the beginning of the document
  if (queryTerms.length === 0) return chunks.slice(0, topK);

  const docs = chunks.map((c) => ({ chunk: c, tokens: tokenize(c.text) }));
  const N = docs.length;
  const avgLen = docs.reduce((sum, d) => sum + d.tokens.length, 0) / Math.max(N, 1) || 1;

  // Document frequency for each query term
  const df = {};
  for (const term of queryTerms) {
    df[term] = docs.filter((d) => d.tokens.includes(term)).length;
  }

  const k1 = 1.5;
  const b = 0.75;

  const scored = docs.map((d) => {
    const tf = {};
    for (const t of d.tokens) tf[t] = (tf[t] || 0) + 1;

    let score = 0;
    for (const term of queryTerms) {
      const f = tf[term] || 0;
      if (!f) continue;
      const idf = Math.log(1 + (N - df[term] + 0.5) / (df[term] + 0.5));
      score += (idf * (f * (k1 + 1))) / (f + k1 * (1 - b + (b * d.tokens.length) / avgLen));
    }
    return { chunk: d.chunk, score };
  });

  const best = scored
    .filter((s) => s.score > 0)
    .sort((a, b2) => b2.score - a.score)
    .slice(0, topK)
    .map((s) => s.chunk);

  // No keyword match at all → give the model the opening section so it can still answer generally
  return best.length ? best : chunks.slice(0, topK);
}
