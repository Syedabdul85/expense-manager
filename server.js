const express = require('express');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

// Open SQLite database
const dbPath = path.join(dataDir, 'expense_manager.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to open database:', err);
    process.exit(1);
  }
  console.log('Connected to SQLite database');
});

// Initialize database tables
db.serialize(() => {
  // Budgets table
  db.run(`CREATE TABLE IF NOT EXISTS budgets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL UNIQUE,
    limit_amount REAL NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );`);

  // Expenses table
  db.run(`CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL,
    amount REAL NOT NULL,
    description TEXT,
    date DATE NOT NULL,
    payment_method TEXT DEFAULT 'Cash',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );`);

  // Income table
  db.run(`CREATE TABLE IF NOT EXISTS income (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source TEXT NOT NULL,
    amount REAL NOT NULL,
    description TEXT,
    date DATE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );`);
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ===== BUDGET ENDPOINTS =====
app.get('/api/budgets', (req, res) => {
  const sql = 'SELECT * FROM budgets ORDER BY category';
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.post('/api/budgets', (req, res) => {
  const { category, limit_amount } = req.body;
  if (!category || !limit_amount) return res.status(400).json({ error: 'Category and limit_amount required' });
  
  const sql = 'INSERT INTO budgets (category, limit_amount) VALUES (?, ?)';
  db.run(sql, [category, parseFloat(limit_amount)], function (err) {
    if (err) {
      if (err.message.includes('UNIQUE')) return res.status(400).json({ error: 'Budget for this category already exists' });
      return res.status(500).json({ error: err.message });
    }
    db.get('SELECT * FROM budgets WHERE id = ?', [this.lastID], (err2, row) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.status(201).json(row);
    });
  });
});

app.put('/api/budgets/:id', (req, res) => {
  const { category, limit_amount } = req.body;
  const id = Number(req.params.id);
  
  const sql = 'UPDATE budgets SET category = ?, limit_amount = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
  db.run(sql, [category, parseFloat(limit_amount), id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Budget not found' });
    
    db.get('SELECT * FROM budgets WHERE id = ?', [id], (err2, row) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.json(row);
    });
  });
});

app.delete('/api/budgets/:id', (req, res) => {
  const id = Number(req.params.id);
  db.run('DELETE FROM budgets WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Budget not found' });
    res.status(204).end();
  });
});

// ===== EXPENSE ENDPOINTS =====
app.get('/api/expenses', (req, res) => {
  const category = req.query.category;
  let sql = 'SELECT * FROM expenses ORDER BY date DESC';
  let params = [];
  
  if (category) {
    sql = 'SELECT * FROM expenses WHERE category = ? ORDER BY date DESC';
    params = [category];
  }
  
  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.post('/api/expenses', (req, res) => {
  const { category, amount, description, date, payment_method } = req.body;
  if (!category || !amount || !date) return res.status(400).json({ error: 'Category, amount, and date required' });
  
  const sql = 'INSERT INTO expenses (category, amount, description, date, payment_method) VALUES (?, ?, ?, ?, ?)';
  db.run(sql, [category, parseFloat(amount), description || '', date, payment_method || 'Cash'], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    db.get('SELECT * FROM expenses WHERE id = ?', [this.lastID], (err2, row) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.status(201).json(row);
    });
  });
});

app.put('/api/expenses/:id', (req, res) => {
  const { category, amount, description, date, payment_method } = req.body;
  const id = Number(req.params.id);
  
  const sql = 'UPDATE expenses SET category = ?, amount = ?, description = ?, date = ?, payment_method = ? WHERE id = ?';
  db.run(sql, [category, parseFloat(amount), description, date, payment_method, id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Expense not found' });
    
    db.get('SELECT * FROM expenses WHERE id = ?', [id], (err2, row) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.json(row);
    });
  });
});

app.delete('/api/expenses/:id', (req, res) => {
  const id = Number(req.params.id);
  db.run('DELETE FROM expenses WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Expense not found' });
    res.status(204).end();
  });
});

// ===== INCOME ENDPOINTS =====
app.get('/api/income', (req, res) => {
  const sql = 'SELECT * FROM income ORDER BY date DESC';
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.post('/api/income', (req, res) => {
  const { source, amount, description, date } = req.body;
  if (!source || !amount || !date) return res.status(400).json({ error: 'Source, amount, and date required' });
  
  const sql = 'INSERT INTO income (source, amount, description, date) VALUES (?, ?, ?, ?)';
  db.run(sql, [source, parseFloat(amount), description || '', date], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    db.get('SELECT * FROM income WHERE id = ?', [this.lastID], (err2, row) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.status(201).json(row);
    });
  });
});

app.delete('/api/income/:id', (req, res) => {
  const id = Number(req.params.id);
  db.run('DELETE FROM income WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Income not found' });
    res.status(204).end();
  });
});

// ===== ANALYTICS ENDPOINTS =====
app.get('/api/analytics/summary', (req, res) => {
  let totalExpense = 0, totalIncome = 0;
  
  db.get('SELECT COALESCE(SUM(amount), 0) as total FROM expenses', [], (err, expRow) => {
    if (err) return res.status(500).json({ error: err.message });
    totalExpense = expRow.total;
    
    db.get('SELECT COALESCE(SUM(amount), 0) as total FROM income', [], (err2, incRow) => {
      if (err2) return res.status(500).json({ error: err2.message });
      totalIncome = incRow.total;
      
      res.json({
        totalExpense,
        totalIncome,
        balance: totalIncome - totalExpense
      });
    });
  });
});

app.get('/api/analytics/expenses-by-category', (req, res) => {
  const sql = 'SELECT category, SUM(amount) as total FROM expenses GROUP BY category ORDER BY total DESC';
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.get('/api/analytics/monthly-summary', (req, res) => {
  const sql = `
    SELECT 
      strftime('%Y-%m', date) as month,
      SUM(CASE WHEN (SELECT COUNT(*) FROM expenses e WHERE e.date = expenses.date) > 0 THEN amount ELSE 0 END) as expenses,
      COALESCE((SELECT SUM(amount) FROM income WHERE strftime('%Y-%m', date) = strftime('%Y-%m', expenses.date)), 0) as income
    FROM expenses
    GROUP BY month
    ORDER BY month DESC
    LIMIT 12
  `;
  
  // Simplified approach
  const simpleSql = `
    SELECT 
      strftime('%Y-%m', date) as month,
      SUM(amount) as total
    FROM expenses
    GROUP BY strftime('%Y-%m', date)
    ORDER BY month DESC
    LIMIT 12
  `;
  
  db.all(simpleSql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});