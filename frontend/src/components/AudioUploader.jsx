import { useState, useRef } from 'react';
import { uploadAudio } from '../services/api';

export default function AudioUploader({ word, onUploaded }) {
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [message, setMessage] = useState('');
  const fileInputRef = useRef(null);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setStatus('loading');
    setMessage(`正在上传 ${file.name}...`);

    try {
      await uploadAudio(word.id, file);
      setStatus('success');
      setMessage('上传成功！');
      if (onUploaded) onUploaded();
      // Reset after 2s
      setTimeout(() => {
        setStatus('idle');
        setMessage('');
        if (fileInputRef.current) fileInputRef.current.value = '';
      }, 2000);
    } catch (err) {
      setStatus('error');
      setMessage(err.message || '上传失败');
      setTimeout(() => {
        setStatus('idle');
        setMessage('');
        if (fileInputRef.current) fileInputRef.current.value = '';
      }, 3000);
    }
  }

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/mp3,audio/wav,audio/ogg,audio/mpeg,audio/*"
        className="file-input"
        onChange={handleFileChange}
      />
      <button
        className="word-item-btn upload"
        onClick={() => fileInputRef.current?.click()}
        disabled={status === 'loading'}
      >
        {status === 'loading' ? '上传中...' : '上传音频'}
      </button>
      {message && (
        <div className={`upload-status ${status}`}>{message}</div>
      )}
    </div>
  );
}
