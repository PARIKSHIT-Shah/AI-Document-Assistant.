import { useEffect, useRef, useState } from 'react';
import { askQuestion } from '../api.js';

const SUGGESTIONS = [
  'Summarize this document in simple words',
  'What are the key points?',
  'List the important dates and numbers',
];

export default function ChatPanel({ doc }) {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  // Start a fresh conversation whenever another document is selected
  useEffect(() => {
    setMessages([]);
    setQuestion('');
  }, [doc?._id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  if (!doc) {
    return (
      <div className="welcome">
        <div className="hero-icon">🧠</div>
        <h1>Chat with any document</h1>
        <p>
          Upload a PDF or Word file on the left, select it, and ask anything. Groq AI reads the
          relevant parts and answers in simple language.
        </p>
        <div className="feature-row">
          <span>🔍 Smart retrieval</span>
          <span>⚡ Instant answers</span>
          <span>📎 Sources shown</span>
        </div>
      </div>
    );
  }

  if (doc.status !== 'ready') {
    return (
      <div className="welcome">
        <h2>{doc.name}</h2>
        <div className="alert">{doc.error || 'This document is still processing.'}</div>
      </div>
    );
  }

  const send = async (text) => {
    const q = (text ?? question).trim();
    if (!q || loading) return;

    setQuestion('');
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setLoading(true);

    try {
      const res = await askQuestion(doc._id, q);
      setMessages((m) => [...m, { role: 'bot', text: res.answer, sources: res.sources }]);
    } catch (e) {
      setMessages((m) => [...m, { role: 'bot', text: `⚠️ ${e.message}`, error: true }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat">
      <div className="chat-head">
        <div className="chat-title">{doc.name}</div>
        <div className="doc-meta">
          {doc.pageCount ? `${doc.pageCount} pages · ` : ''}
          {doc.chunkCount} sections indexed
        </div>
      </div>

      <div className="messages">
        {messages.length === 0 && (
          <div className="suggestions">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)}>
                {s}
              </button>
            ))}
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role} ${m.error ? 'error' : ''}`}>
            <p>{m.text}</p>
            {m.sources && (
              <details className="sources">
                <summary>Sources used ({m.sources.length})</summary>
                {m.sources.map((s) => (
                  <div key={s.ref} className="source">
                    <b>[{s.ref}]</b> {s.preview}…
                  </div>
                ))}
              </details>
            )}
          </div>
        ))}

        {loading && (
          <div className="bubble bot typing">
            <span />
            <span />
            <span />
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask anything about this document…"
          disabled={loading}
        />
        <button type="submit" disabled={loading || !question.trim()}>
          Ask ➤
        </button>
      </form>
    </div>
  );
}
