import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import CameraCapture from '../components/CameraCapture';
import OCRDisplay from '../components/OCRDisplay';
import WordCard from '../components/WordCard';
import { getWords } from '../services/api';

export default function StudentPage() {
  const [capturedImage, setCapturedImage] = useState(null);
  const [recognizedWords, setRecognizedWords] = useState([]);
  const [allWords, setAllWords] = useState([]);
  const [loadError, setLoadError] = useState('');

  // Load words from backend on mount
  useState(() => {
    getWords()
      .then(setAllWords)
      .catch(err => {
        console.warn('Failed to load words:', err);
        setLoadError('无法加载单词库，请检查网络');
      });
  });

  const handleCapture = useCallback((imageDataUrl) => {
    setCapturedImage(imageDataUrl);
    setRecognizedWords([]);
  }, []);

  const handleWordsRecognized = useCallback((words) => {
    setRecognizedWords(words);
    // Load all words from backend to check which have audio
    getWords()
      .then(setAllWords)
      .catch(console.warn);
  }, []);

  const handleRetry = useCallback(() => {
    setCapturedImage(null);
    setRecognizedWords([]);
  }, []);

  // Build a map of word text -> word object (with audio)
  const wordMap = {};
  allWords.forEach(w => { wordMap[w.text] = w; });

  // Show words that were recognized AND exist in our word list
  const displayWords = recognizedWords
    .map(text => wordMap[text])
    .filter(Boolean);

  return (
    <div>
      <header className="app-header">
        <h1>📖 自然拼读小助手</h1>
        <Link to="/teacher" className="nav-link">👩‍🏫 老师</Link>
      </header>

      <div className="container">
        {!capturedImage && (
          <CameraCapture onCapture={handleCapture} />
        )}

        {capturedImage && (
          <OCRDisplay
            imageBase64={capturedImage}
            onWordsRecognized={handleWordsRecognized}
            onRetry={handleRetry}
          />
        )}

        {recognizedWords.length > 0 && displayWords.length > 0 && (
          <div className="section">
            <div className="section-title">🎧 点击单词听发音</div>
            <div className="word-grid">
              {displayWords.map(word => (
                <WordCard
                  key={word.id}
                  word={word}
                  audioUrl={word.audioUrl}
                />
              ))}
            </div>
          </div>
        )}

        {recognizedWords.length > 0 && displayWords.length === 0 && (
          <div className="section">
            <div className="section-title">🎧 暂无配套发音</div>
            <div className="ocr-empty">
              <p>这些单词还没有上传发音</p>
              <p style={{ fontSize: '0.85rem', color: '#666', marginTop: 8 }}>
                请让老师先上传音频 📁
              </p>
            </div>
          </div>
        )}

        {loadError && (
          <div className="section">
            <div className="ocr-empty" style={{ color: '#f44336' }}>{loadError}</div>
          </div>
        )}
      </div>
    </div>
  );
}
