import express from 'express';
import jwt from 'jsonwebtoken';
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'drip_ai_secret_2024';

// Demo user store (in-memory for demo)
const users = new Map();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (users.has(email)) return res.status(400).json({ success: false, message: 'Email already exists' });
    const user = { id: Date.now().toString(), name, email, password, cart: [], wishlist: [], orders: [] };
    users.set(email, user);
    const token = jwt.sign({ id: user.id, email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ success: true, token, user: { id: user.id, name, email } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = users.get(email);
    if (!user || user.password !== password) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ success: true, token, user: { id: user.id, name: user.name, email } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/profile', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: 'No token' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = [...users.values()].find(u => u.id === decoded.id);
    res.json({ success: true, user: { id: user.id, name: user.name, email: user.email } });
  } catch {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
});

export default router;
