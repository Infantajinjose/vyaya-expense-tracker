export default function DateRangeFilter({ startDate, endDate, onChange, onClear }) {
  return (
    <div className="date-range-filter">
      <span className="drf-label">📅 Filter by date:</span>
      <div className="drf-inputs">
        <input
          type="date"
          value={startDate}
          onChange={e => onChange('start', e.target.value)}
          placeholder="From"
        />
        <span className="drf-sep">→</span>
        <input
          type="date"
          value={endDate}
          onChange={e => onChange('end', e.target.value)}
          placeholder="To"
        />
        {(startDate || endDate) && (
          <button className="drf-clear-btn" onClick={onClear} title="Clear filter">✕ Clear</button>
        )}
      </div>
      {startDate && endDate && (
        <span className="drf-active-badge">Filter active</span>
      )}
    </div>
  );
}
