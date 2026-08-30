import { useMemo } from 'react';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function SpendingHeatmap({ transactions }) {
  const heatmap = useMemo(() => {
    const totals = Array(7).fill(0);
    const counts = Array(7).fill(0);
    transactions
      .filter(t => t.type === 'EXPENSE')
      .forEach(t => {
        const day = new Date(t.date).getDay();
        totals[day] += t.amount;
        counts[day]++;
      });
    const max = Math.max(...totals, 1);
    return DAYS.map((label, i) => ({
      label,
      total: totals[i],
      count: counts[i],
      intensity: totals[i] / max
    }));
  }, [transactions]);

  const hasData = heatmap.some(d => d.total > 0);

  return (
    <div className="heatmap-panel card">
      <h3 className="heatmap-title">🔥 Spending by Day of Week</h3>
      {!hasData ? (
        <p className="empty-msg">Add expenses to see your spending pattern.</p>
      ) : (
        <div className="heatmap-strip">
          {heatmap.map(d => (
            <div key={d.label} className="heatmap-cell">
              <div
                className="heatmap-bar"
                style={{
                  height: `${Math.max(4, d.intensity * 80)}px`,
                  background: d.intensity > 0.7
                    ? '#e63946'
                    : d.intensity > 0.4
                    ? '#e76f51'
                    : d.intensity > 0.1
                    ? '#f4a261'
                    : '#e2e8f0'
                }}
                title={`₹${d.total.toLocaleString('en-IN')} across ${d.count} transaction(s)`}
              />
              <span className="heatmap-day">{d.label}</span>
              {d.total > 0 && (
                <span className="heatmap-amt">₹{d.total >= 1000 ? `${(d.total/1000).toFixed(1)}k` : d.total}</span>
              )}
            </div>
          ))}
        </div>
      )}
      <div className="heatmap-legend">
        <span className="legend-low">Low</span>
        <div className="legend-bar" />
        <span className="legend-high">High spend</span>
      </div>
    </div>
  );
}
