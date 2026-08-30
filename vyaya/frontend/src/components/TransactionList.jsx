import { useState, useMemo } from 'react';

export default function TransactionList({ transactions, onEdit, onDelete }) {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [sortBy, setSortBy] = useState('date-desc');

  const filtered = useMemo(() => {
    let result = transactions;

    if (filterType !== 'ALL') {
      result = result.filter(t => t.type === filterType);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(t =>
        t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
      );
    }

    const sorted = [...result];
    switch (sortBy) {
      case 'date-desc': sorted.sort((a, b) => new Date(b.date) - new Date(a.date)); break;
      case 'date-asc': sorted.sort((a, b) => new Date(a.date) - new Date(b.date)); break;
      case 'amount-desc': sorted.sort((a, b) => b.amount - a.amount); break;
      case 'amount-asc': sorted.sort((a, b) => a.amount - b.amount); break;
      default: break;
    }
    return sorted;
  }, [transactions, search, filterType, sortBy]);

  return (
    <div className="transaction-list">
      <div className="list-controls">
        <input
          type="text"
          placeholder="Search description or category..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="ALL">All Types</option>
          <option value="INCOME">Income</option>
          <option value="EXPENSE">Expense</option>
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="date-desc">Newest first</option>
          <option value="date-asc">Oldest first</option>
          <option value="amount-desc">Highest amount</option>
          <option value="amount-asc">Lowest amount</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="empty-msg">No transactions found.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Description</th>
              <th>Type</th>
              <th>Amount</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(t => (
              <tr key={t.id} className={t.type === 'INCOME' ? 'row-income' : 'row-expense'}>
                <td>{t.date}</td>
                <td>{t.category}</td>
                <td>{t.description}</td>
                <td>{t.type}</td>
                <td>₹{t.amount.toLocaleString('en-IN')}</td>
                <td className="row-actions">
                  <button onClick={() => onEdit(t)}>Edit</button>
                  <button className="danger-btn" onClick={() => onDelete(t.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
