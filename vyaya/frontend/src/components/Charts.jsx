import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line, Area, AreaChart
} from 'recharts';

const COLORS = ['#0f4c5c', '#e36414', '#2a9d8f', '#e63946', '#f4a261', '#264653', '#8ecae6', '#ffb703'];

const rupeeFmt = (v) => `₹${Number(v).toLocaleString('en-IN')}`;

export default function Charts({ byCategory, monthlyTrend, transactions }) {
  // ── Pie chart data ──────────────────────────────────────────────
  const pieData = (byCategory || []).map(c => ({ name: c.category, value: c.total }));

  // ── Bar chart: monthly trend ────────────────────────────────────
  // API returns [{ month, type, total }] — merge into per-month rows
  const trendMap = {};
  (monthlyTrend || []).forEach(row => {
    const m = row.month;
    if (!m) return;
    if (!trendMap[m]) trendMap[m] = { month: m, income: 0, expense: 0 };
    const t = (row.type || '').toString().toUpperCase();
    if (t === 'INCOME')  trendMap[m].income  += row.total || 0;
    if (t === 'EXPENSE') trendMap[m].expense += row.total || 0;
  });
  const trendData = Object.values(trendMap).sort((a, b) => a.month.localeCompare(b.month));

  // ── Area chart: running balance over time ───────────────────────
  const sorted = [...(transactions || [])]
    .filter(t => t.date)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  let running = 0;
  const balanceData = sorted.map(t => {
    running += t.type === 'INCOME' ? t.amount : -t.amount;
    return { date: t.date, balance: parseFloat(running.toFixed(2)) };
  });

  return (
    <>
      <div className="charts-grid">
        {/* Pie */}
        <div className="chart-panel">
          <h3>💰 Spending by Category</h3>
          {pieData.length === 0 ? (
            <p className="empty-msg">No expense data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%"
                  outerRadius={90} innerRadius={40}>
                  {pieData.map((entry, i) => (
                    <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => rupeeFmt(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Bar */}
        <div className="chart-panel">
          <h3>📊 Income vs Expense Trend</h3>
          {trendData.length === 0 ? (
            <p className="empty-msg">No transaction history yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={trendData} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={v => `₹${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} width={60} />
                <Tooltip formatter={(v) => rupeeFmt(v)} />
                <Legend />
                <Bar dataKey="income"  fill="#2a9d8f" name="Income"  radius={[4,4,0,0]} />
                <Bar dataKey="expense" fill="#e63946" name="Expense" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Running Balance Line Chart */}
      <div className="chart-panel" style={{ marginBottom: '24px' }}>
        <h3>📈 Running Balance Over Time</h3>
        {balanceData.length === 0 ? (
          <p className="empty-msg">Add transactions to see your balance trend.</p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={balanceData}>
              <defs>
                <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={v => `₹${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} width={60} />
              <Tooltip formatter={(v) => rupeeFmt(v)} />
              <Area type="monotone" dataKey="balance" stroke="#6366f1" strokeWidth={2}
                fill="url(#balGrad)" name="Balance" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </>
  );
}
