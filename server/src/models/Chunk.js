import mongoose from 'mongoose';

// A chunk is one overlapping piece of document text — the unit that RAG retrieves.
const chunkSchema = new mongoose.Schema({
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', required: true, index: true },
  index: { type: Number, required: true },
  text: { type: String, required: true },
});

export default mongoose.models.Chunk || mongoose.model('Chunk', chunkSchema);
