// Extracts plain text from uploaded files.
// 1) Tries the Java Spring Boot service (Apache PDFBox / POI) if JAVA_SERVICE_URL is set.
// 2) Falls back to Node parsers (pdf-parse, mammoth) so the app still works without Java.

export async function extractText(file) {
  const javaUrl = process.env.JAVA_SERVICE_URL;

  if (javaUrl) {
    try {
      const form = new FormData();
      form.append('file', new Blob([file.buffer], { type: file.mimetype }), file.originalname);

      const res = await fetch(`${javaUrl.replace(/\/$/, '')}/api/extract`, {
        method: 'POST',
        body: form,
        signal: AbortSignal.timeout(60_000),
      });
      if (!res.ok) throw new Error(`Java extractor responded ${res.status}`);

      const data = await res.json();
      return { text: data.text || '', pages: data.pages ?? null, engine: data.engine || 'java' };
    } catch (err) {
      console.warn('Java extractor unavailable, using Node fallback:', err.message);
    }
  }

  return fallbackExtract(file);
}

async function fallbackExtract(file) {
  const name = file.originalname.toLowerCase();

  if (name.endsWith('.pdf')) {
    const { default: pdf } = await import('pdf-parse');
    const data = await pdf(file.buffer);
    return { text: data.text, pages: data.numpages, engine: 'node-pdf-parse' };
  }

  if (name.endsWith('.docx')) {
    const { default: mammoth } = await import('mammoth');
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    return { text: result.value, pages: null, engine: 'node-mammoth' };
  }

  if (name.endsWith('.txt') || name.endsWith('.md')) {
    return { text: file.buffer.toString('utf8'), pages: null, engine: 'plain-text' };
  }

  throw Object.assign(new Error('Unsupported file type. Use PDF, DOCX, TXT or MD.'), { status: 400 });
}
