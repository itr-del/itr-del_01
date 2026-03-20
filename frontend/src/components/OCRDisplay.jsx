import { useState } from 'react';
import { recognizeText } from '../services/ocr';

export default function OCRDisplay({ imageBase64, onWordsRecognized, onRetry }) {
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [words, setWords] = useState([]);
  const [error, setError] = useState('');

  // Auto-run OCR when imageBase64 is received
  if (status === 'idle' && imageBase64) {
    runOCR();
  }

  async function runOCR() {
    setStatus('loading');
    setError('');
    try {
      const extractedWords = await recognizeText(imageBase64);
      setWords(extractedWords);
      setStatus('done');
      if (onWordsRecognized) {
        onWordsRecognized(extractedWords);
      }
    } catch (err) {
      console.error('OCR error:', err);
      setError('识别失败，请重试');
      setStatus('error');
    }
  }

  if (status === 'loading') {
    return (
      <div className="section">
        <div className="section-title">识别结果</div>
        <div className="ocr-loading">
          <div className="spinner" />
          <div>正在识别文字...</div>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="section">
        <div className="section-title">识别结果</div>
        <div className="ocr-empty">
          <p style={{ color: '#f44336', marginBottom: 12 }}>{error}</p>
          <button className="camera-btn" onClick={onRetry}>重新拍照</button>
        </div>
      </div>
    );
  }

  if (status === 'done') {
    if (words.length === 0) {
      return (
        <div className="section">
          <div className="section-title">识别结果</div>
          <div className="ocr-empty">
            <p>未识别到英文单词，请拍摄更清晰的图片</p>
            <button className="camera-btn" onClick={onRetry} style={{ marginTop: 12 }}>重新拍照</button>
          </div>
        </div>
      );
    }

    return (
      <div className="section">
        <div className="section-title">识别到 {words.length} 个单词</div>
        <div className="word-grid">
          {words.map((word, i) => (
            <div key={`${word}-${i}`} className="word-card no-audio" style={{ opacity: 0.5 }}>
              <div className="word-text">{word}</div>
              <div className="play-icon">🔇</div>
            </div>
          ))}
        </div>
        <button
          className="camera-btn"
          onClick={onRetry}
          style={{ marginTop: 12, background: '#666' }}
        >
          重新拍照
        </button>
      </div>
    );
  }

  return null;
}
