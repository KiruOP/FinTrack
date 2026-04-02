import { CATEGORY_ICONS } from './AddTransactionModal';
import api from '../api/axios';
import { useState } from 'react';

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(amount);
}

function formatDate(dateStr) {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function TransactionList({ transactions, pagination, loading, onRefetch, onPageChange }) {
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    setDeletingId(id);
    try {
      await api.delete(`/transactions/${id}`);
      onRefetch();
    } catch (err) {
      alert('Failed to delete. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner" />
      </div>
    );
  }

  if (!transactions.length) {
    return (
      <div className="no-data-message">
        <span>🧾</span>
        <span>No transactions found</span>
        <span style={{ fontSize: '0.75rem' }}>Add one using the button above</span>
      </div>
    );
  }

  return (
    <div>
      <div className="transactions-list">
        {transactions.map((tx) => (
          <div key={tx.id} className="transaction-item">
            <div className="transaction-left">
              <div className={`transaction-icon ${tx.type}`}>
                {CATEGORY_ICONS[tx.category] || (tx.type === 'income' ? '💵' : '💸')}
              </div>
              <div className="transaction-info">
                <div className="transaction-category">{tx.category}</div>
                {tx.description && (
                  <div className="transaction-desc">{tx.description}</div>
                )}
              </div>
            </div>
            <div className="transaction-right">
              <div className="transaction-date">{formatDate(tx.date)}</div>
              <div className={`transaction-amount ${tx.type}`}>
                {tx.type === 'income' ? '+' : '−'}{formatCurrency(tx.amount)}
              </div>
              <button
                className="btn btn-danger"
                onClick={() => handleDelete(tx.id)}
                disabled={deletingId === tx.id}
                aria-label="Delete transaction"
                title="Delete"
              >
                {deletingId === tx.id ? '…' : '✕'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => onPageChange(pagination.page - 1)}
            disabled={pagination.page === 1}
          >
            ← Prev
          </button>
          <span>
            Page {pagination.page} of {pagination.totalPages} &nbsp;·&nbsp; {pagination.total} total
          </span>
          <button
            onClick={() => onPageChange(pagination.page + 1)}
            disabled={pagination.page === pagination.totalPages}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
