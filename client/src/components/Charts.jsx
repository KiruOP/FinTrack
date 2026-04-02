import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
} from 'chart.js';
import { Pie, Line } from 'react-chartjs-2';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler
);

const CHART_COLORS = [
  '#6366f1', '#10b981', '#f59e0b', '#ef4444', '#3b82f6',
  '#8b5cf6', '#06b6d4', '#f97316', '#84cc16', '#ec4899',
  '#14b8a6', '#64748b',
];

const chartDefaults = {
  plugins: {
    legend: {
      labels: {
        color: '#94a3b8',
        font: { family: "'Inter', sans-serif", size: 12 },
        padding: 12,
        boxWidth: 12,
        boxHeight: 12,
      },
    },
    tooltip: {
      backgroundColor: '#1a2035',
      titleColor: '#f1f5f9',
      bodyColor: '#94a3b8',
      borderColor: '#2a3450',
      borderWidth: 1,
      padding: 10,
      titleFont: { family: "'Inter', sans-serif" },
      bodyFont: { family: "'Inter', sans-serif" },
    },
  },
};

export function SpendingPieChart({ categoryBreakdown }) {
  if (!categoryBreakdown || categoryBreakdown.length === 0) {
    return (
      <div className="no-data-message">
        <span>📊</span>
        <span>No expense data yet</span>
      </div>
    );
  }

  const data = {
    labels: categoryBreakdown.map((c) => c.category),
    datasets: [
      {
        data: categoryBreakdown.map((c) => c.total),
        backgroundColor: CHART_COLORS.slice(0, categoryBreakdown.length),
        borderColor: '#0a0e1a',
        borderWidth: 2,
        hoverOffset: 6,
      },
    ],
  };

  const options = {
    ...chartDefaults,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      ...chartDefaults.plugins,
      legend: {
        ...chartDefaults.plugins.legend,
        position: 'right',
      },
      tooltip: {
        ...chartDefaults.plugins.tooltip,
        callbacks: {
          label: (ctx) => {
            const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
            const pct = ((ctx.raw / total) * 100).toFixed(1);
            return ` ₹${ctx.raw.toLocaleString('en-IN', { maximumFractionDigits: 2 })} (${pct}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="chart-wrapper">
      <Pie data={data} options={options} />
    </div>
  );
}

export function MonthlyTrendChart({ monthlyTrend }) {
  if (!monthlyTrend || monthlyTrend.length === 0) {
    return (
      <div className="no-data-message">
        <span>📈</span>
        <span>No trend data yet</span>
      </div>
    );
  }

  const labels = monthlyTrend.map((m) => {
    const [year, month] = m.month.split('-');
    return new Date(year, parseInt(month) - 1).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
  });

  const data = {
    labels,
    datasets: [
      {
        label: 'Income',
        data: monthlyTrend.map((m) => m.income),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#10b981',
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Expenses',
        data: monthlyTrend.map((m) => m.expense),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#ef4444',
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const options = {
    ...chartDefaults,
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        grid: { color: 'rgba(42, 52, 80, 0.5)' },
        ticks: { color: '#64748b', font: { family: "'Inter', sans-serif", size: 11 } },
      },
      y: {
        grid: { color: 'rgba(42, 52, 80, 0.5)' },
        ticks: {
          color: '#64748b',
          font: { family: "'Inter', sans-serif", size: 11 },
          callback: (val) => '₹' + val.toLocaleString('en-IN'),
        },
        beginAtZero: true,
      },
    },
    plugins: {
      ...chartDefaults.plugins,
      tooltip: {
        ...chartDefaults.plugins.tooltip,
        callbacks: {
          label: (ctx) =>
            ` ${ctx.dataset.label}: ₹${ctx.raw.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`,
        },
      },
    },
  };

  return (
    <div className="chart-wrapper">
      <Line data={data} options={options} />
    </div>
  );
}
