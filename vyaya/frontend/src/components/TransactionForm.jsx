import { useState, useEffect } from 'react';

const CATEGORIES = ['Food', 'Transport', 'Rent', 'Utilities', 'Entertainment', 'Health', 'Shopping', 'Salary', 'Freelance', 'Other'];

export default function TransactionForm({ onSubmit, editingTransaction, onCancelEdit }) {
  const [form, setForm] = useState({
    type: 'EXPENSE',
    category: 'Food',
    amount: '',
    description: '',
    date: new Date().toISOString().slice(0, 10)
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingTransaction) {
      setForm({
        type: editingTransaction.type,
        category: editingTransaction.category,
        amount: editingTransaction.amount,
        description: editingTransaction.description,
        date: editingTransaction.date
      });
    }
  }, [editingTransaction]);

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.amount || Number(form.amount) <= 0) {
      setError('Amount must be greater than 0');
      return;
    }
    if (!form.description.trim()) {
      setError('Description is required');
      return;
    }
    setSaving(true);
    try {
      await onSubmit({ ...form, amount: Number(form.amount) });
      setForm({ type: 'EXPENSE', category: 'Food', amount: '', description: '', date: new Date().toISOString().slice(0, 10) });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save transaction');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="transaction-form" onSubmit={handleSubmit}>
      <h3>{editingTransaction ? 'Edit Transaction' : 'Add Transaction'}</h3>

      <div className="form-row">
        <div className="form-field">
          <label>Type</label>
          <select value={form.type} onChange={handleChange('type')}>
            <option value="EXPENSE">Expense</option>
            <option value="INCOME">Income</option>
          </select>
        </div>
        <div className="form-field">
          <label>Category</label>
          <select value={form.category} onChange={handleChange('category')}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-field">
          <label>Amount (₹)</label>
          <input type="number" step="0.01" value={form.amount} onChange={handleChange('amount')} required />
        </div>
        <div className="form-field">
          <label>Date</label>
          <input type="date" value={form.date} onChange={handleChange('date')} required />
        </div>
      </div>

      <div className="form-field">
        <label>Description</label>
        <input type="text" value={form.description} onChange={handleChange('description')} placeholder="e.g. Groceries at DMart" required />
      </div>

      {error && <div className="error-msg">{error}</div>}

      <div className="form-actions">
        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : editingTransaction ? 'Update' : 'Add Transaction'}
        </button>
        {editingTransaction && (
          <button type="button" className="secondary-btn" onClick={onCancelEdit}>Cancel</button>
        )}
      </div>
    </form>
  );
}
