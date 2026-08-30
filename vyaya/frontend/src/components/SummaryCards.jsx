export default function SummaryCards({ summary }) {
  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

  return (
    <div className="summary-cards">
      <div className="card income-card">
        <span className="card-label">Total Income</span>
        <span className="card-value">{fmt(summary.totalIncome)}</span>
      </div>
      <div className="card expense-card">
        <span className="card-label">Total Expense</span>
        <span className="card-value">{fmt(summary.totalExpense)}</span>
      </div>
      <div className={`card balance-card ${summary.balance < 0 ? 'negative' : ''}`}>
        <span className="card-label">Balance</span>
        <span className="card-value">{fmt(summary.balance)}</span>
      </div>
    </div>
  );
}
