import { useState } from 'react';

export default function SavingsGoal({ balance }) {
  const [goal, setGoal] = useState(() => {
    const saved = localStorage.getItem('vyaya_savings_goal');
    return saved ? Number(saved) : '';
  });
  const [inputVal, setInputVal] = useState('');
  const [editing, setEditing] = useState(!localStorage.getItem('vyaya_savings_goal'));

  const handleSet = () => {
    const val = Number(inputVal);
    if (!val || val <= 0) return;
    setGoal(val);
    localStorage.setItem('vyaya_savings_goal', val);
    setEditing(false);
    setInputVal('');
  };

  const handleClear = () => {
    setGoal('');
    localStorage.removeItem('vyaya_savings_goal');
    setEditing(true);
  };

  const pct = goal > 0 ? Math.min(100, Math.max(0, (balance / goal) * 100)) : 0;
  const achieved = balance >= goal && goal > 0;

  return (
    <div className="savings-goal-card">
      <div className="sg-header">
        <span className="sg-icon">🎯</span>
        <h3>Savings Goal</h3>
        {goal > 0 && !editing && (
          <button className="sg-edit-btn" onClick={() => setEditing(true)}>Edit</button>
        )}
      </div>

      {editing ? (
        <div className="sg-input-row">
          <input
            type="number"
            placeholder="Set your goal amount (₹)"
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSet()}
          />
          <button className="secondary-btn" onClick={handleSet}>Set Goal</button>
        </div>
      ) : (
        <div className="sg-progress-area">
          <div className="sg-labels">
            <span className="sg-current">₹{Number(balance).toLocaleString('en-IN')} saved</span>
            <span className="sg-target">Goal: ₹{Number(goal).toLocaleString('en-IN')}</span>
          </div>
          <div className="sg-bar-bg">
            <div
              className={`sg-bar-fill ${achieved ? 'achieved' : ''}`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="sg-footer">
            <span className={`sg-pct ${achieved ? 'achieved' : ''}`}>
              {achieved ? '🎉 Goal Achieved!' : `${pct.toFixed(1)}% complete`}
            </span>
            {!achieved && goal > 0 && (
              <span className="sg-remaining">
                ₹{(goal - balance).toLocaleString('en-IN')} to go
              </span>
            )}
            <button className="sg-clear-btn" onClick={handleClear}>Clear</button>
          </div>
        </div>
      )}
    </div>
  );
}
