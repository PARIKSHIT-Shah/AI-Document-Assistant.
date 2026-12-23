export default function DocList({ docs, activeId, onSelect, onDelete }) {
  if (!docs.length) {
    return <div className="empty-list">No documents yet. Upload one to start chatting ✨</div>;
  }

  return (
    <div className="doc-section">
      <h4>Your documents</h4>
      <ul className="doc-list">
        {docs.map((d) => (
          <li
            key={d._id}
            className={`doc ${activeId === d._id ? 'active' : ''} ${d.status === 'failed' ? 'failed' : ''}`}
            onClick={() => onSelect(d)}
          >
            <div className="doc-info">
              <div className="doc-name" title={d.name}>📑 {d.name}</div>
              <div className="doc-meta">
                {d.status === 'ready'
                  ? `${d.chunkCount} sections · ${d.extractedBy}`
                  : d.status === 'failed'
                  ? 'failed to process'
                  : d.status}
              </div>
            </div>
            <button
              className="icon-btn"
              title="Delete document"
              onClick={(e) => {
                e.stopPropagation();
                if (window.confirm('Delete this document?')) onDelete(d._id);
              }}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
