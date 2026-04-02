import { useState } from 'react';
import api from '../api/axios';

const CATEGORY_ICONS = {
  // Income
  'Salary': '💼', 'Freelance': '💻', 'Investments': '📈',
  'Gifts': '🎁', 'Refunds': '↩️', 'Other Income': '💵',
  // Expense
  'Food & Dining': '🍔', 'Transportation': '🚗', 'Housing': '🏠',
  'Utilities': '⚡', 'Healthcare': '🏥', 'Entertainment': '🎮',
  'Shopping': '🛍️', 'Education': '📚', 'Travel': '✈️',
  'Insurance': '🛡️', 'Subscriptions': '📺', 'Other Expense': '💸',
};

export default function AddTransactionModal({ onClose, categories, onAdded }) {
  const [form, setForm] = useState({
    type: 'expense',
    amount: '',
    category: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const currentCategories = categories[form.type] || [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({
      ...f,
      [name]: value,
      // Reset category when type changes
      ...(name === 'type' ? { category: '' } : {}),
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || parseFloat(form.amount) <= 0) {
      setError('Please enter a valid amount.');
      return;
    }
    if (!form.category) {
      setError('Please select a category.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await api.post('/transactions', {
        ...form,
        amount: parseFloat(form.amount),
      });
      onAdded();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add transaction.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content">
        <div className="modal-header">
          <h2>Add Transaction</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="add-transaction-form">
          {/* Type Toggle */}
          <div className="form-group full-width">
            <label>Transaction Type</label>
            <div className="type-toggle">
              <button
                type="button"
                className={`type-btn ${form.type === 'expense' ? 'active-expense' : ''}`}
                onClick={() => setForm((f) => ({ ...f, type: 'expense', category: '' }))}
              >
                📤 Expense
              </button>
              <button
                type="button"
                className={`type-btn ${form.type === 'income' ? 'active-income' : ''}`}
                onClick={() => setForm((f) => ({ ...f, type: 'income', category: '' }))}
              >
                📥 Income
              </button>
            </div>
          </div>

          {/* Amount */}
          <div className="form-group">
            <label htmlFor="tx-amount">Amount (₹)</label>
            <input
              id="tx-amount"
              type="number"
              name="amount"
              className="form-control"
              placeholder="0.00"
              value={form.amount}
              onChange={handleChange}
              min="0.01"
              step="0.01"
              required
            />
          </div>

          {/* Date */}
          <div className="form-group">
            <label htmlFor="tx-date">Date</label>
            <input
              id="tx-date"
              type="date"
              name="date"
              className="form-control"
              value={form.date}
              onChange={handleChange}
              required
            />
          </div>

          {/* Category */}
          <div className="form-group full-width">
            <label htmlFor="tx-category">Category</label>
            <select
              id="tx-category"
              name="category"
              className="form-control"
              value={form.category}
              onChange={handleChange}
              required
            >
              <option value="">Select category…</option>
              {currentCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_ICONS[cat] || ''} {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div className="form-group full-width">
            <label htmlFor="tx-description">Description <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
            <input
              id="tx-description"
              type="text"
              name="description"
              className="form-control"
              placeholder="Add a note…"
              value={form.description}
              onChange={handleChange}
              maxLength={200}
            />
          </div>

          <div className="form-group full-width">
            <button
              type="submit"
              id="add-transaction-submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Adding…' : `Add ${form.type === 'income' ? 'Income' : 'Expense'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export { CATEGORY_ICONS };
