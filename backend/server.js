import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;
const TEACHER_PASSWORD = process.env.TEACHER_PASSWORD || 'admin123';
const TOKEN_EXPIRY_DAYS = 7;

// Middleware
app.use(cors({ origin: ['http://localhost:5173', /vercel\.app$/, /railway\.app$/] }));
app.use(express.json());
app.use('/uploads', express.static(join(__dirname, 'uploads')));

// File paths
const WORDS_FILE = join(__dirname, 'uploads', 'words.json');
const TOKEN_FILE = join(__dirname, 'uploads', 'token.json');

// Ensure uploads directory exists
import { mkdirSync } from 'fs';
try { mkdirSync(join(__dirname, 'uploads'), { recursive: true }); } catch {}

// Multer config for audio uploads
const storage = multer.diskStorage({
  destination: join(__dirname, 'uploads'),
  filename: (req, file, cb) => {
    const ext = file.originalname.split('.').pop();
    cb(null, `${uuidv4()}.${ext}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB

// Helper: load words
function loadWords() {
  if (!existsSync(WORDS_FILE)) return [];
  try { return JSON.parse(readFileSync(WORDS_FILE, 'utf-8')); } catch { return []; }
}

// Helper: save words
function saveWords(words) {
  writeFileSync(WORDS_FILE, JSON.stringify(words, null, 2));
}

// Helper: load token
function loadToken() {
  if (!existsSync(TOKEN_FILE)) return null;
  try { return JSON.parse(readFileSync(TOKEN_FILE, 'utf-8')); } catch { return null; }
}

// Helper: save token
function saveToken(tokenData) {
  writeFileSync(TOKEN_FILE, JSON.stringify(tokenData));
}

// Helper: auth middleware
function requireAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'No token' });
  const token = auth.slice(7);
  const tokenData = loadToken();
  if (!tokenData || tokenData.token !== token || new Date(tokenData.expires) < new Date()) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
  req.tokenData = tokenData;
  next();
}

// ============ ROUTES ============

// GET /api/words - List all words
app.get('/api/words', (req, res) => {
  const words = loadWords();
  res.json(words);
});

// POST /api/words - Create word
app.post('/api/words', requireAuth, (req, res) => {
  const { text } = req.body;
  if (!text || typeof text !== 'string') {
    return res.status(400).json({ error: 'text is required' });
  }
  const words = loadWords();
  const word = {
    id: uuidv4(),
    text: text.trim().toLowerCase(),
    audioUrl: null,
    segments: [],
    createdAt: new Date().toISOString()
  };
  words.push(word);
  saveWords(words);
  res.status(201).json(word);
});

// PUT /api/words/:id - Update word
app.put('/api/words/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const { text, segments } = req.body;
  const words = loadWords();
  const idx = words.findIndex(w => w.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Word not found' });
  if (text !== undefined) words[idx].text = text.trim().toLowerCase();
  if (segments !== undefined) words[idx].segments = segments;
  saveWords(words);
  res.json(words[idx]);
});

// DELETE /api/words/:id - Delete word
app.delete('/api/words/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  let words = loadWords();
  const idx = words.findIndex(w => w.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Word not found' });
  words.splice(idx, 1);
  saveWords(words);
  res.status(204).send();
});

// POST /api/words/:id/audio - Upload audio for word
app.post('/api/words/:id/audio', requireAuth, upload.single('audio'), (req, res) => {
  const { id } = req.params;
  if (!req.file) return res.status(400).json({ error: 'No audio file' });
  const words = loadWords();
  const idx = words.findIndex(w => w.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Word not found' });
  words[idx].audioUrl = `/uploads/${req.file.filename}`;
  saveWords(words);
  res.json({ audioUrl: words[idx].audioUrl });
});

// POST /api/teacher/login - Teacher login
app.post('/api/teacher/login', (req, res) => {
  const { password } = req.body;
  if (password !== TEACHER_PASSWORD) {
    return res.status(401).json({ error: 'Wrong password' });
  }
  const token = uuidv4();
  const expires = new Date();
  expires.setDate(expires.getDate() + TOKEN_EXPIRY_DAYS);
  saveToken({ token, expires: expires.toISOString() });
  res.json({ token, expires: expires.toISOString() });
});

// GET /api/teacher/verify - Verify token
app.get('/api/teacher/verify', (req, res) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'No token' });
  const token = auth.slice(7);
  const tokenData = loadToken();
  if (!tokenData || tokenData.token !== token || new Date(tokenData.expires) < new Date()) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
  res.json({ valid: true, expires: tokenData.expires });
});

// POST /api/teacher/logout - Logout
app.post('/api/teacher/logout', requireAuth, (req, res) => {
  try { require('fs').unlinkSync(TOKEN_FILE); } catch { }
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Phonics Reader backend running on port ${PORT}`);
});
