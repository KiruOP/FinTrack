import { useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSummary, useTransactions, useCategories } from '../hooks/useFinanceData';
import { SpendingPieChart, MonthlyTrendChart } from '../components/Charts';
import TransactionList from '../components/TransactionList';
import AddTransactionModal from '../components/AddTransactionModal';
import api from '../api/axios';

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 2,
  }).format(amount);
}

const today = new Date().toISOString().split('T')[0];
const firstOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

export default function Dashboard() {
  const { user } = useAuth();
  const categories = useCategories();

  const [filters, setFilters] = useState({
    startDate: firstOfMonth,
    endDate: today,
    category: '',
    type: '',
    page: 1,
  });

  const [showAddModal, setShowAddModal] = useState(false);

  const { summary, loading: summaryLoading, refetch: refetchSummary } = useSummary(filters);
  const { transactions, pagination, loading: txLoading, refetch: refetchTx } = useTransactions(filters);

  const handleRefetch = useCallback(() => {
    refetchSummary();
    refetchTx();
  }, [refetchSummary, refetchTx]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((f) => ({ ...f, [name]: value, page: 1 }));
  };

  const handleClearFilters = () => {
    setFilters({
      startDate: firstOfMonth,
      endDate: today,
      category: '',
      type: '',
      page: 1,
    });
  };

  const handleExport = async () => {
    const params = new URLSearchParams();
    if (filters.startDate) params.set('startDate', filters.startDate);
    if (filters.endDate) params.set('endDate', filters.endDate);
    if (filters.category) params.set('category', filters.category);
    if (filters.type) params.set('type', filters.type);

    const token = localStorage.getItem('token');
    const res = await fetch(`/api/transactions/export?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fintrack-export-${today}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // All expense categories for filter
  const allCategories = [...(categories.income || []), ...(categories.expense || [])];

  return (
    <div className="app-container">
      <main className="main-content">
        {/* Header */}
        <div className="dashboard-header">
          <h1>Dashboard</h1>
          <p>Track your income, expenses, and savings</p>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">
              <span className="stat-icon income">📥</span>
              Total Income
            </div>
            <div className="stat-value income">
              {summaryLoading ? '…' : formatCurrency(summary?.totalIncome ?? 0)}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">
              <span className="stat-icon expense">📤</span>
              Total Expenses
            </div>
            <div className="stat-value expense">
              {summaryLoading ? '…' : formatCurrency(summary?.totalExpense ?? 0)}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">
              <span className="stat-icon balance">💳</span>
              Net Balance
            </div>
            <div className={`stat-value balance`} style={{ color: (summary?.balance ?? 0) >= 0 ? 'var(--accent-blue)' : 'var(--accent-red)' }}>
              {summaryLoading ? '…' : formatCurrency(summary?.balance ?? 0)}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">
              <span className="stat-icon savings">📊</span>
              Savings Rate
            </div>
            <div className="stat-value savings">
              {summaryLoading ? '…' : `${summary?.savingsRate ?? 0}%`}
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="charts-grid">
          <div className="chart-container">
            <h3>💸 Spending by Category</h3>
            {summaryLoading ? (
              <div className="loading-spinner"><div className="spinner" /></div>
            ) : (
              <SpendingPieChart categoryBreakdown={summary?.categoryBreakdown} />
            )}
          </div>
          <div className="chart-container">
            <h3>📈 Monthly Trend</h3>
            {summaryLoading ? (
              <div className="loading-spinner"><div className="spinner" /></div>
            ) : (
              <MonthlyTrendChart monthlyTrend={summary?.monthlyTrend} />
            )}
          </div>
        </div>

        {/* Transactions Section */}
        <div className="section-card">
          <div className="section-header">
            <h2>Transactions</h2>
            <div className="section-actions">
              <button
                id="export-csv-btn"
                className="btn btn-icon"
                onClick={handleExport}
                title="Export to CSV"
              >
                ⬇ Export CSV
              </button>
              <button
                id="add-transaction-btn"
                className="btn btn-primary"
                onClick={() => setShowAddModal(true)}
                style={{ padding: '8px 16px' }}
              >
                + Add Transaction
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="filters-bar" style={{ marginBottom: 20 }}>
            <div className="filter-group">
              <label>From</label>
              <input
                type="date"
                id="filter-start"
                name="startDate"
                className="form-control"
                value={filters.startDate}
                onChange={handleFilterChange}
              />
            </div>
            <div className="filter-group">
              <label>To</label>
              <input
                type="date"
                id="filter-end"
                name="endDate"
                className="form-control"
                value={filters.endDate}
                onChange={handleFilterChange}
              />
            </div>
            <div className="filter-group">
              <label>Category</label>
              <select
                id="filter-category"
                name="category"
                className="form-control"
                value={filters.category}
                onChange={handleFilterChange}
              >
                <option value="">All Categories</option>
                {allCategories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <label>Type</label>
              <select
                id="filter-type"
                name="type"
                className="form-control"
                value={filters.type}
                onChange={handleFilterChange}
              >
                <option value="">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <div className="filter-group" style={{ justifyContent: 'flex-end' }}>
              <label>&nbsp;</label>
              <button className="btn btn-secondary" onClick={handleClearFilters} style={{ alignSelf: 'flex-end' }}>
                Clear
              </button>
            </div>
          </div>

          <TransactionList
            transactions={transactions}
            pagination={pagination}
            loading={txLoading}
            onRefetch={handleRefetch}
            onPageChange={(page) => setFilters((f) => ({ ...f, page }))}
          />
        </div>
      </main>

      {showAddModal && (
        <AddTransactionModal
          onClose={() => setShowAddModal(false)}
          categories={categories}
          onAdded={handleRefetch}
        />
      )}
    </div>
  );
}
