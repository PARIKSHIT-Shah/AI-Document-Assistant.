# DocMind AI — Chat with your documents (Java + RAG + MERN + Groq)

Upload a PDF / DOCX / TXT / MD file, then ask anything about it. The app finds the most relevant
parts of the document (RAG) and Groq's LLM answers in simple language, with the source passages shown.

```
ai-doc-assistant/
├── client/          React + Vite frontend  → deploy on Vercel
├── server/          Node.js + Express API  → deploy on Vercel (serverless)
├── java-service/    Spring Boot + Apache PDFBox/POI text extractor → deploy on Render/Railway (Docker)
└── README.md
```

## Architecture

```
 Browser (React)
     │  upload file / ask question
     ▼
 Express API (Vercel)  ──► Java service (Spring Boot, PDFBox)  – extracts text from PDF/DOCX
     │                      (optional; Node fallback built in)
     ├──► MongoDB Atlas   – documents + text chunks
     └──► Groq API        – llama-3.3-70b-versatile answers, grounded in retrieved chunks

 RAG pipeline:  extract → chunk (overlapping) → store → BM25 retrieval of top chunks → Groq answer
```

## 1. Prerequisites

- Node.js 18+ and npm
- Java 17+ and Maven (only if you run the Java service locally)
- A free **MongoDB Atlas** cluster → copy the connection string
- A free **Groq** API key → https://console.groq.com/keys
- Accounts on **Vercel** (frontend + API) and **Render** (Java service, optional)

## 2. Run locally

Open three terminals.

**Terminal 1 — Java extractor (optional but recommended)**
```bash
cd java-service
mvn spring-boot:run          # runs on http://localhost:8080
```

**Terminal 2 — API**
```bash
cd server
cp .env.example .env         # fill in MONGODB_URI, GROQ_API_KEY, JAVA_SERVICE_URL=http://localhost:8080
npm install
npm run dev                  # http://localhost:5000
```

**Terminal 3 — Frontend**
```bash
cd client
cp .env.example .env         # leave VITE_API_URL empty for local (Vite proxies /api)
npm install
npm run dev                  # http://localhost:5173
```

Open http://localhost:5173, upload a PDF and start asking questions.

## 3. Deploy

### a) Java extractor → Render (Docker)
1. Push the repo to GitHub.
2. On Render: **New → Web Service → connect repo**, Root Directory `java-service`, Runtime **Docker**.
3. Deploy. Copy the URL, e.g. `https://docmind-extractor.onrender.com`.
4. Check: `https://docmind-extractor.onrender.com/api/health` → `{"ok":true}`

### b) API → Vercel
1. Vercel → **Add New Project** → import repo → **Root Directory: `server`**.
2. Environment variables:
   | Name | Value |
   |---|---|
   | `MONGODB_URI` | your Atlas connection string |
   | `MONGODB_DB` | `doc_assistant` |
   | `GROQ_API_KEY` | your Groq key |
   | `GROQ_MODEL` | `llama-3.3-70b-versatile` (optional) |
   | `JAVA_SERVICE_URL` | your Render URL (optional) |
   | `CLIENT_URL` | your frontend URL (set after step c) |
3. Deploy. Test: `https://<your-api>.vercel.app/api/health`.

### c) Frontend → Vercel
1. Vercel → **Add New Project** → same repo → **Root Directory: `client`**.
2. Environment variable: `VITE_API_URL` = `https://<your-api>.vercel.app`
3. Deploy. Then set `CLIENT_URL` in the API project to this frontend URL and redeploy the API.

## Notes & limits

- **Vercel request body limit is ~4.5 MB**, so uploads are capped at 4 MB. For bigger files, move storage to S3 and parse asynchronously.
- **Scanned PDFs** (images only) have no text layer; they need OCR (e.g. Tesseract in the Java service) and are reported as "no readable text".
- **Retrieval** uses BM25 keyword ranking, which is fast and needs no extra API. Groq does not currently offer an embedding model; to add semantic (vector) search later, store embeddings in MongoDB Atlas Vector Search and swap `services/retriever.js`.
- Chunks are stored per document, so deleting a document removes its data.
- Never commit `.env` files. Rotate any key that was shared publicly.
