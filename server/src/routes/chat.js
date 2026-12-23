import express from 'express';
import mongoose from 'mongoose';
import Document from '../models/Document.js';
import Chunk from '../models/Chunk.js';
import { rankChunks } from '../services/retriever.js';
import { askGroq } from '../services/groq.js';

const router = express.Router();

// RAG: retrieve the most relevant chunks, then let Groq answer from them
router.post('/', async (req, res, next) => {
  try {
    const { documentId, question } = req.body || {};

    if (!documentId || !question?.trim()) {
      return res.status(400).json({ error: 'documentId and question are required' });
    }
    if (!mongoose.isValidObjectId(documentId)) {
      return res.status(400).json({ error: 'Invalid document id' });
    }

    const doc = await Document.findById(documentId).lean();
    if (!doc || doc.status !== 'ready') {
      return res.status(404).json({ error: 'Document not found or still processing' });
    }

    const chunks = await Chunk.find({ documentId }).sort({ index: 1 }).lean();
    const top = rankChunks(question, chunks, 4);

    const context = top.map((c, i) => `[${i + 1}] ${c.text}`).join('\n\n');
    const answer = await askGroq({ question: question.trim(), context });

    res.json({
      answer,
      sources: top.map((c, i) => ({
        ref: i + 1,
        index: c.index,
        preview: c.text.slice(0, 220),
      })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
