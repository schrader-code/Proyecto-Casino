// ─────────────────────────────────────────────
// 🌐 IMPORTS AND CONFIG
// ─────────────────────────────────────────────
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
const PORT = 3000;

// ─────────────────────────────────────────────
// ⚙️ MIDDLEWARE
// ─────────────────────────────────────────────
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public')); // Serves frontend files from /public

// ─────────────────────────────────────────────
// 🛢️ DATABASE CONNECTION
// ─────────────────────────────────────────────
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '', // leave blank if no password
  database: 'casino'
});

db.connect((err) => {
  if (err) {
    console.error('❌ Database connection failed:', err);
    return;
  }
  console.log('✅ Connected to MySQL database');
});

// ─────────────────────────────────────────────
// 🔐 LOGIN ROUTE
// ─────────────────────────────────────────────
app.post('/login', (req, res) => {
  const { name, password } = req.body;

  db.query('SELECT * FROM users WHERE name = ? AND password = ?', [name, password], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (results.length === 0) return res.status(401).json({ error: '❌ Invalid credentials' });

    const user = results[0];
    res.json({
      message: '✅ Login successful',
      user: {
        id: user.id,
        name: user.name,
        balance: user.balance,
        user_type: user.user_type
      }
    });
  });
});

// ─────────────────────────────────────────────
// 📝 REGISTER ROUTE
// ─────────────────────────────────────────────
app.post('/register', (req, res) => {
  const { name, password } = req.body;

  db.query('SELECT * FROM users WHERE name = ?', [name], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (results.length > 0) return res.status(400).json({ error: '❌ Username already taken' });

    db.query(
      'INSERT INTO users (name, password, balance, user_type) VALUES (?, ?, ?, ?)',
      [name, password, 100.00, 'player'],
      (err2) => {
        if (err2) return res.status(500).json({ error: '❌ Failed to create user' });
        res.json({ message: '✅ Account created' });
      }
    );
  });
});

// ─────────────────────────────────────────────
// 💰 UPDATE USER BALANCE
// ─────────────────────────────────────────────
app.put('/user/:id/balance', (req, res) => {
  const { id } = req.params;
  const { amount } = req.body;

  db.query('UPDATE users SET balance = balance + ? WHERE id = ?', [amount, id], (err) => {
    if (err) return res.status(500).json({ error: '❌ Failed to update balance' });

    db.query('SELECT balance FROM users WHERE id = ?', [id], (err2, results) => {
      if (err2) return res.status(500).json({ error: '❌ Failed to fetch updated balance' });
      res.json({ newBalance: results[0].balance });
    });
  });
});

// ─────────────────────────────────────────────
// 🚀 SERVER START
// ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
