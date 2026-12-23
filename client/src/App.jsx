import { useEffect, useState } from 'react';
import UploadZone from './components/UploadZone.jsx';
import DocList from './components/DocList.jsx';
import ChatPanel from './components/ChatPanel.jsx';
import { listDocuments, uploadDocument, deleteDocument } from './api.js';

export default function App() {
  const [docs, setDocs] = useState([]);
  const [active, setActive] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const refresh = async () => {
    try {
      setDocs(await listDocuments());
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleUpload = async (file) => {
    setUploading(true);
    setError('');
    try {
      const doc = await uploadDocument(file);
      setActive(doc);
    } catch (e) {
      setError(e.message);
    } finally {
      setUploading(false);
      refresh();
    }
  };

  const handleDelete = async (id) => {
    await deleteDocument(id);
    if (active?._id === id) setActive(null);
    refresh();
  };

  return (
    <div className="app">
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      <header className="topbar">
        <div className="brand">
          <span className="logo">✦</span> DocReader <span className="brand-ai">AI</span>
        </div>
        <span className="pill">⚡ Powered by Groq</span>
      </header>

      <main className="layout">
        <aside className="sidebar glass">
          <UploadZone onFile={handleUpload} uploading={uploading} />
          {error && <div className="alert">{error}</div>}
          <DocList docs={docs} activeId={active?._id} onSelect={setActive} onDelete={handleDelete} />
        </aside>

        <section className="content glass">
          <ChatPanel doc={active} />
        </section>
      </main>
    </div>
  );
}
