const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
app.use(express.json({ limit: '100kb' }));

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
});

// POST /api/contact — public, accepts form submissions
app.post('/api/contact', async (req, res) => {
  const { fname, lname, email, phone, package: pkg, message } = req.body || {};

  if (!fname || !lname || !email || !message) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  if (String(message).length > 5000) {
    return res.status(400).json({ error: 'Message too long' });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO submissions (fname, lname, email, phone, package, message)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [fname, lname, email, phone || null, pkg || null, message]
    );
    res.json({ ok: true, id: result.insertId });
  } catch (err) {
    console.error('DB insert error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

// GET /api/submissions — protected by Apache basic auth
app.get('/api/submissions', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, fname, lname, email, phone, package, message, created_at FROM submissions ORDER BY created_at DESC LIMIT 500'
    );
    res.json(rows);
  } catch (err) {
    console.error('DB query error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Shared validator for admin create / update
function validateSubmission(body) {
  const { fname, lname, email, message } = body || {};
  if (!fname || !lname || !email || !message) {
    return 'Missing required fields';
  }
  if (String(message).length > 5000) {
    return 'Message too long';
  }
  return null;
}

// POST /api/submissions — admin: create a submission by hand
app.post('/api/submissions', async (req, res) => {
  const err = validateSubmission(req.body);
  if (err) return res.status(400).json({ error: err });

  const { fname, lname, email, phone, package: pkg, message } = req.body;
  try {
    const [result] = await pool.execute(
      `INSERT INTO submissions (fname, lname, email, phone, package, message)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [fname, lname, email, phone || null, pkg || null, message]
    );
    res.json({ ok: true, id: result.insertId });
  } catch (e) {
    console.error('DB insert error:', e);
    res.status(500).json({ error: 'Database error' });
  }
});

// PUT /api/submissions/:id — admin: edit a submission
app.put('/api/submissions/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Invalid id' });
  }

  const err = validateSubmission(req.body);
  if (err) return res.status(400).json({ error: err });

  const { fname, lname, email, phone, package: pkg, message } = req.body;
  try {
    const [result] = await pool.execute(
      `UPDATE submissions
       SET fname = ?, lname = ?, email = ?, phone = ?, package = ?, message = ?
       WHERE id = ?`,
      [fname, lname, email, phone || null, pkg || null, message, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.json({ ok: true });
  } catch (e) {
    console.error('DB update error:', e);
    res.status(500).json({ error: 'Database error' });
  }
});

// DELETE /api/submissions/:id — admin: delete a submission
app.delete('/api/submissions/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Invalid id' });
  }

  try {
    const [result] = await pool.execute(
      'DELETE FROM submissions WHERE id = ?',
      [id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.json({ ok: true });
  } catch (e) {
    console.error('DB delete error:', e);
    res.status(500).json({ error: 'Database error' });
  }
});

// Health check (used internally)
app.get('/api/health', (req, res) => res.json({ ok: true }));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API listening on ${port}`));
