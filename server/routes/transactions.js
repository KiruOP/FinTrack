const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const authenticate = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

const CATEGORIES = {
  income: ['Salary', 'Freelance', 'Investments', 'Gifts', 'Refunds', 'Other Income'],
  expense: ['Food & Dining', 'Transportation', 'Housing', 'Utilities', 'Healthcare', 'Entertainment', 'Shopping', 'Education', 'Travel', 'Insurance', 'Subscriptions', 'Other Expense']
};

// GET /api/transactions — list with optional filters
router.get('/', (req, res) => {
  try {
    const userId = req.user.id;
    const { startDate, endDate, category, type, page = 1, limit = 50 } = req.query;

    let query = 'SELECT * FROM transactions WHERE user_id = ?';
    const params = [userId];

    if (startDate) {
      query += ' AND date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      query += ' AND date <= ?';
      params.push(endDate);
    }
    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }
    if (type) {
      query += ' AND type = ?';
      params.push(type);
    }

    // Get total count
    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
    const { total } = db.prepare(countQuery).get(...params);

    // Add sorting and pagination
    query += ' ORDER BY date DESC, created_at DESC LIMIT ? OFFSET ?';
    const offset = (parseInt(page) - 1) * parseInt(limit);
    params.push(parseInt(limit), offset);

    const transactions = db.prepare(query).all(...params);

    res.json({
      transactions,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (err) {
    console.error('Get transactions error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// GET /api/transactions/summary — aggregated stats
router.get('/summary', (req, res) => {
  try {
    const userId = req.user.id;
    const { startDate, endDate } = req.query;

    let dateFilter = '';
    const params = [userId];

    if (startDate) {
      dateFilter += ' AND date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      dateFilter += ' AND date <= ?';
      params.push(endDate);
    }

    // Total income & expense
    const totals = db.prepare(`
      SELECT type, SUM(amount) as total
      FROM transactions
      WHERE user_id = ? ${dateFilter}
      GROUP BY type
    `).all(...params);

    const totalIncome = totals.find(t => t.type === 'income')?.total || 0;
    const totalExpense = totals.find(t => t.type === 'expense')?.total || 0;
    const balance = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome * 100).toFixed(1) : 0;

    // Spending by category (pie chart data)
    const categoryBreakdown = db.prepare(`
      SELECT category, SUM(amount) as total
      FROM transactions
      WHERE user_id = ? AND type = 'expense' ${dateFilter}
      GROUP BY category
      ORDER BY total DESC
    `).all(...params);

    // Income by category
    const incomeBreakdown = db.prepare(`
      SELECT category, SUM(amount) as total
      FROM transactions
      WHERE user_id = ? AND type = 'income' ${dateFilter}
      GROUP BY category
      ORDER BY total DESC
    `).all(...params);

    // Monthly trend (line chart data)
    const monthlyTrend = db.prepare(`
      SELECT 
        strftime('%Y-%m', date) as month,
        type,
        SUM(amount) as total
      FROM transactions
      WHERE user_id = ? ${dateFilter}
      GROUP BY month, type
      ORDER BY month ASC
    `).all(...params);

    // Reshape monthly trend
    const monthlyMap = {};
    monthlyTrend.forEach(row => {
      if (!monthlyMap[row.month]) {
        monthlyMap[row.month] = { month: row.month, income: 0, expense: 0 };
      }
      monthlyMap[row.month][row.type] = row.total;
    });

    res.json({
      totalIncome,
      totalExpense,
      balance,
      savingsRate: parseFloat(savingsRate),
      categoryBreakdown,
      incomeBreakdown,
      monthlyTrend: Object.values(monthlyMap)
    });
  } catch (err) {
    console.error('Summary error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// GET /api/transactions/categories
router.get('/categories', (req, res) => {
  res.json(CATEGORIES);
});

// GET /api/transactions/export — CSV export
router.get('/export', (req, res) => {
  try {
    const userId = req.user.id;
    const { startDate, endDate, category, type } = req.query;

    let query = 'SELECT * FROM transactions WHERE user_id = ?';
    const params = [userId];

    if (startDate) {
      query += ' AND date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      query += ' AND date <= ?';
      params.push(endDate);
    }
    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }
    if (type) {
      query += ' AND type = ?';
      params.push(type);
    }

    query += ' ORDER BY date DESC';

    const transactions = db.prepare(query).all(...params);

    // Build CSV
    const headers = ['Date', 'Type', 'Category', 'Amount', 'Description'];
    const rows = transactions.map(t => [
      t.date,
      t.type,
      t.category,
      t.amount.toFixed(2),
      `"${(t.description || '').replace(/"/g, '""')}"`
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv');
    res.send(csv);
  } catch (err) {
    console.error('Export error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// POST /api/transactions
router.post('/', (req, res) => {
  try {
    const userId = req.user.id;
    const { type, amount, category, description, date } = req.body;

    if (!type || !amount || !category || !date) {
      return res.status(400).json({ error: 'Type, amount, category, and date are required.' });
    }

    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ error: 'Type must be "income" or "expense".' });
    }

    if (parseFloat(amount) <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than 0.' });
    }

    const id = uuidv4();
    db.prepare(
      'INSERT INTO transactions (id, user_id, type, amount, category, description, date) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(id, userId, type, parseFloat(amount), category, description || '', date);

    const transaction = db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
    res.status(201).json(transaction);
  } catch (err) {
    console.error('Create transaction error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// DELETE /api/transactions/:id
router.delete('/:id', (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const transaction = db.prepare('SELECT * FROM transactions WHERE id = ? AND user_id = ?').get(id, userId);
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found.' });
    }

    db.prepare('DELETE FROM transactions WHERE id = ? AND user_id = ?').run(id, userId);
    res.json({ message: 'Transaction deleted.' });
  } catch (err) {
    console.error('Delete transaction error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;
