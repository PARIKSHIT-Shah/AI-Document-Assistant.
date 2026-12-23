import express from 'express';
import multer from 'multer';
import mongoose from 'mongoose';
import Document from '../models/Document.js';
import Chunk from '../models/Chunk.js';
import { extractText } from '../services/extractor.js';
import { chunkText } from '../services/chunker.js';

const router = express.Router();

// Keep the file in memory (no disk on Vercel). 4 MB keeps us under Vercel's body limit.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 4 * 1024 * 1024 } });
const ALLOWED_EXT = ['.pdf', '.docx', '.txt', '.md'];

// List recent documents
router.get('/', async (req, res, next) => {
  try {
    const docs = await Document.find().sort({ createdAt: -1 }).limit(50).lean();
    res.json(docs);
  } catch (err) {
    next(err);
  }
});

// Upload → extract → chunk → store
router.post('/upload', upload.single('file'), async (req, res, next) => {
  const file = req.file;
  if (!file) return res.status(400).json({ error: 'No file uploaded' });

  const ext = file.originalname.slice(file.originalname.lastIndexOf('.')).toLowerCase();
  if (!ALLOWED_EXT.includes(ext)) {
    return res.status(400).json({ error: 'Unsupported file type. Use PDF, DOCX, TXT or MD.' });
  }

  let doc;
  try {
    doc = await Document.create({
      name: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      status: 'processing',
    });

    const { text, pages, engine } = await extractText(file);
    const pieces = chunkText(text);

    if (pieces.length === 0) {
      throw Object.assign(
        new Error('No readable text found. Scanned/image-only PDFs need OCR.'),
        { status: 422 }
      );
    }

    await Chunk.insertMany(pieces.map((t, i) => ({ documentId: doc._id, index: i, text: t })));

    doc.set({ status: 'ready', chunkCount: pieces.length, pageCount: pages, extractedBy: engine });
    await doc.save();

    res.status(201).json(doc);
  } catch (err) {
    if (doc) {
      doc.set({ status: 'failed', error: err.message });
      await doc.save().catch(() => {});
    }
    res.status(err.status || 422).json({ error: err.message, document: doc });
  }
});

// Delete a document and its chunks
router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid document id' });
    }
    await Chunk.deleteMany({ documentId: req.params.id });
    await Document.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
