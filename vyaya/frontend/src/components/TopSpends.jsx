import { useMemo } from 'react';

export default function TopSpends({ transactions }) {
  const top5 = useMemo(() => {
    return [...(transactions || [])]
      .filter(t => t.type === 'EXPENSE')
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [transactions]);

  if (top5.length === 0) return null;

  const max = top5[0]?.amount || 1;

  return (
    <div className="top-spends card" style={{ marginBottom: '24px', borderLeft: '5px solid #8b5cf6' }}>
      <h3 style={{ marginTop: 0, marginBottom: '16px', fontSize: '15px' }}>💸 Top 5 Biggest Expenses</h3>
      <div className="ts-list">
        {top5.map((t, i) => (
          <div key={t.id} className="ts-row">
            <span className="ts-rank">#{i + 1}</span>
            <div className="ts-info">
              <div className="ts-meta">
                <span className="ts-desc">{t.description}</span>
                <span className="ts-cat">{t.category}</span>
                <span className="ts-date">{t.date}</span>
              </div>
              <div className="ts-bar-bg">
                <div className="ts-bar-fill" style={{ width: `${(t.amount / max) * 100}%` }} />
              </div>
            </div>
            <span className="ts-amount">₹{t.amount.toLocaleString('en-IN')}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
