import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import AudioUploader from '../components/AudioUploader';
import {
  getWords, createWord, deleteWord,
  login, logout, verifyToken, isLoggedIn
} from '../services/api';

export default function TeacherPage() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [words, setWords] = useState([]);
  const [newWordText, setNewWordText] = useState('');
  const [addError, setAddError] = useState('');

  // Check auth on mount
  useEffect(() => {
    verifyToken()
      .then(valid => {
        setLoggedIn(valid);
        if (valid) loadWords();
      })
      .catch(() => setLoggedIn(false))
      .finally(() => setCheckingAuth(false));
  }, []);

  async function loadWords() {
    try {
      const data = await getWords();
      setWords(data);
    } catch (err) {
      console.error('Failed to load words:', err);
    }
  }

  const handleLogin = useCallback(async (e) => {
    e.preventDefault();
    if (!password.trim()) return;
    setLoginLoading(true);
    setLoginError('');
    try {
      await login(password);
      setLoggedIn(true);
      setPassword('');
      await loadWords();
    } catch (err) {
      setLoginError(err.message || '密码错误');
    } finally {
      setLoginLoading(false);
    }
  }, [password]);

  const handleLogout = useCallback(async () => {
    await logout();
    setLoggedIn(false);
    setWords([]);
  }, []);

  const handleAddWord = useCallback(async (e) => {
    e.preventDefault();
    if (!newWordText.trim()) return;
    setAddError('');
    try {
      const word = await createWord(newWordText.trim());
      setWords(prev => [...prev, word]);
      setNewWordText('');
    } catch (err) {
      setAddError(err.message);
    }
  }, [newWordText]);

  const handleDeleteWord = useCallback(async (id) => {
    if (!window.confirm('确定要删除这个单词吗？')) return;
    try {
      await deleteWord(id);
      setWords(prev => prev.filter(w => w.id !== id));
    } catch (err) {
      alert(err.message || '删除失败');
    }
  }, []);

  const handleAudioUploaded = useCallback(() => {
    loadWords();
  }, []);

  // Auth check in progress
  if (checkingAuth) {
    return (
      <div>
        <header className="app-header">
          <h1>👩‍🏫 老师管理后台</h1>
        </header>
        <div className="container">
          <div className="section">
            <div className="ocr-loading">验证中...</div>
          </div>
        </div>
      </div>
    );
  }

  // Not logged in - show login form
  if (!loggedIn) {
    return (
      <div>
        <header className="app-header">
          <h1>👩‍🏫 老师管理后台</h1>
          <Link to="/" className="nav-link">📖 学生</Link>
        </header>
        <div className="container">
          <div className="section">
            <div className="section-title">请输入管理密码</div>
            <form className="login-form" onSubmit={handleLogin}>
              <input
                type="password"
                className="login-input"
                placeholder="输入密码..."
                value={password}
                onChange={e => setPassword(e.target.value)}
                disabled={loginLoading}
                autoFocus
              />
              <button type="submit" className="login-btn" disabled={loginLoading}>
                {loginLoading ? '验证中...' : '进入后台'}
              </button>
            </form>
            {loginError && <div className="login-error">{loginError}</div>}
          </div>
        </div>
      </div>
    );
  }

  // Logged in - show management panel
  return (
    <div>
      <header className="app-header">
        <h1>👩‍🏫 老师管理后台</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/" className="nav-link">📖 学生</Link>
          <button className="logout-btn" onClick={handleLogout}>退出</button>
        </div>
      </header>

      <div className="container">
        <div className="section">
          <div className="section-title">➕ 添加新单词</div>
          <form className="add-word-form" onSubmit={handleAddWord}>
            <input
              type="text"
              className="add-word-input"
              placeholder="输入单词，如 cat"
              value={newWordText}
              onChange={e => setNewWordText(e.target.value)}
              autoFocus
            />
            <button type="submit" className="add-word-btn">添加</button>
          </form>
          {addError && <div className="login-error">{addError}</div>}
        </div>

        <div className="section">
          <div className="section-title">📁 单词管理（共 {words.length} 个）</div>

          {words.length === 0 ? (
            <div className="ocr-empty">
              <p>还没有单词，添加一个开始吧 🎉</p>
            </div>
          ) : (
            <div className="word-list">
              {words.map(word => (
                <div key={word.id} className="word-item">
                  <div className="word-item-info">
                    <div className="word-item-text">{word.text}</div>
                    <div className={`word-item-status ${word.audioUrl ? 'has-audio' : ''}`}>
                      {word.audioUrl ? '✅ 已上传音频' : '⏳ 等待上传音频'}
                    </div>
                  </div>
                  <div className="word-item-actions">
                    <AudioUploader
                      word={word}
                      onUploaded={handleAudioUploaded}
                    />
                    <button
                      className="word-item-btn delete"
                      onClick={() => handleDeleteWord(word.id)}
                    >
                      删除
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
