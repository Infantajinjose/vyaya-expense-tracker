import { useState, useEffect } from 'react';
import api from '../api/client';

export default function BudgetStatus() {
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);

  const month = new Date().toISOString().slice(0, 7); // "2026-08"

  useEffect(() => {
    api.get(`/budgets/status?month=${month}`)
      .then(r => setStatuses(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [month]);

  if (loading) return null;
  if (statuses.length === 0) return (
    <div className="budget-status-card card" style={{ marginBottom: '24px', borderLeft: '5px solid #f97316' }}>
      <h3 style={{ marginTop: 0, fontSize: '15px' }}>🏦 Budget Status — {month}</h3>
      <p className="empty-msg" style={{ padding: '12px 0' }}>
        No budgets set for this month. Use the Budgets section to set category limits.
      </p>
    </div>
  );

  return (
    <div className="budget-status-card card" style={{ marginBottom: '24px', borderLeft: '5px solid #f97316' }}>
      <h3 style={{ marginTop: 0, marginBottom: '16px', fontSize: '15px' }}>🏦 Budget Status — {month}</h3>
      <div className="bsc-list">
        {statuses.map(s => {
          const pct = Math.min(100, s.percentUsed || 0);
          const over = s.overBudget;
          return (
            <div key={s.category} className="bsc-row">
              <div className="bsc-meta">
                <span className="bsc-cat">{s.category}</span>
                <span className={`bsc-badge ${over ? 'over' : pct >= 80 ? 'warn' : 'ok'}`}>
                  {over ? '🚨 Over budget' : pct >= 80 ? '⚠️ Almost full' : '✅ On track'}
                </span>
              </div>
              <div className="bsc-bar-bg">
                <div className={`bsc-bar-fill ${over ? 'over' : pct >= 80 ? 'warn' : 'ok'}`}
                  style={{ width: `${pct}%` }} />
              </div>
              <div className="bsc-numbers">
                <span>₹{Number(s.spent).toLocaleString('en-IN')} spent</span>
                <span>₹{Number(s.limit).toLocaleString('en-IN')} limit</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
