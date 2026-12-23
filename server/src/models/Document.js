import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  mimeType: String,
  size: Number,
  pageCount: Number,
  extractedBy: String, // which engine read the file: java-pdfbox, node-pdf-parse, ...
  chunkCount: { type: Number, default: 0 },
  status: { type: String, enum: ['processing', 'ready', 'failed'], default: 'processing' },
  error: String,
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Document || mongoose.model('Document', documentSchema);
