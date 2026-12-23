// Splits long text into overlapping chunks of roughly `size` characters.
// Overlap keeps sentences that cross a boundary available in both neighbouring chunks.
export function chunkText(text, size = 800, overlap = 120) {
  const clean = (text || '')
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!clean) return [];

  const chunks = [];
  let start = 0;

  while (start < clean.length) {
    let end = Math.min(start + size, clean.length);

    // Try to end on a word boundary so we don't cut words in half
    if (end < clean.length) {
      const space = clean.lastIndexOf(' ', end);
      if (space > start + size * 0.6) end = space;
    }

    const piece = clean.slice(start, end).trim();
    if (piece) chunks.push(piece);

    if (end >= clean.length) break;
    start = Math.max(end - overlap, start + 1);
  }

  return chunks;
}
