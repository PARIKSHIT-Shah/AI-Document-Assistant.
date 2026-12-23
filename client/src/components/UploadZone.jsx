import { useState } from 'react';

export default function UploadZone({ onFile, uploading }) {
  const [dragging, setDragging] = useState(false);

  const pick = (files) => {
    if (files && files[0]) onFile(files[0]);
  };

  return (
    <label
      className={`upload ${dragging ? 'dragging' : ''} ${uploading ? 'busy' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        pick(e.dataTransfer.files);
      }}
    >
      <input
        type="file"
        accept=".pdf,.docx,.txt,.md"
        hidden
        disabled={uploading}
        onChange={(e) => pick(e.target.files)}
      />
      <div className="upload-icon">{uploading ? '⏳' : '📄'}</div>
      <strong>{uploading ? 'Reading & indexing…' : 'Drop a document or click to upload'}</strong>
      <span>PDF · DOCX · TXT · MD · up to 4 MB</span>
    </label>
  );
}
