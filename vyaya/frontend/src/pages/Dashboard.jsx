import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTransactions } from '../context/TransactionContext';
import SummaryCards from '../components/SummaryCards';
import Charts from '../components/Charts';
import TransactionForm from '../components/TransactionForm';
import TransactionList from '../components/TransactionList';
import MachineInsights from '../components/MachineInsights';
import SavingsGoal from '../components/SavingsGoal';
import DateRangeFilter from '../components/DateRangeFilter';
import SpendingHeatmap from '../components/SpendingHeatmap';
import BudgetStatus from '../components/BudgetStatus';
import TopSpends from '../components/TopSpends';
import ToastContainer, { useToast } from '../components/Toast';
import api from '../api/client';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const {
    transactions, summary, byCategory, monthlyTrend,
    refreshAll, addTransaction, updateTransaction, deleteTransaction
  } = useTransactions();

  const [editingTransaction, setEditingTransaction] = useState(null);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('vyaya_dark') === '1');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const { toasts, addToast } = useToast();

  const dateParams = useCallback(() => {
    return startDate && endDate ? { startDate, endDate } : {};
  }, [startDate, endDate]);

  useEffect(() => {
    refreshAll(dateParams());
  }, [refreshAll, startDate, endDate]);

  useEffect(() => {
    document.body.classList.toggle('dark', darkMode);
    localStorage.setItem('vyaya_dark', darkMode ? '1' : '0');
  }, [darkMode]);

  const handleFormSubmit = async (data) => {
    try {
      if (editingTransaction) {
        await updateTransaction(editingTransaction.id, data);
        setEditingTransaction(null);
        addToast('Transaction updated successfully!', 'success');
      } else {
        await addTransaction(data);
        addToast('Transaction added successfully!', 'success');
      }
      refreshAll(dateParams());
    } catch (err) {
      addToast('Failed to save transaction.', 'error');
      throw err;
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this transaction?')) {
      await deleteTransaction(id);
      refreshAll(dateParams());
      addToast('Transaction deleted.', 'info');
    }
  };

  const handleExportCsv = async () => {
    const res = await api.get('/transactions/export/csv', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'vyaya_transactions.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    addToast('CSV exported!', 'success');
  };

  const handleDateChange = (field, val) => {
    if (field === 'start') setStartDate(val);
    else setEndDate(val);
  };

  const handleDateClear = () => {
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="dashboard">
      <ToastContainer toasts={toasts} />

      <header className="dashboard-header">
        <div>
          <h1 className="brand">Vyaya</h1>
          <p className="welcome-msg">Welcome back, {user?.name}</p>
        </div>
        <div className="header-actions">
          <button className="secondary-btn" onClick={() => setDarkMode(d => !d)}>
            {darkMode ? '☀️ Light' : '🌙 Dark'}
          </button>
          <button className="secondary-btn" onClick={handleExportCsv}>Export CSV</button>
          <button className="danger-btn" onClick={logout}>Logout</button>
        </div>
      </header>

      {/* Date Range Filter */}
      <DateRangeFilter
        startDate={startDate}
        endDate={endDate}
        onChange={handleDateChange}
        onClear={handleDateClear}
      />

      <SummaryCards summary={summary} />

      {/* Savings Goal */}
      <SavingsGoal balance={summary.balance} />

      <Charts byCategory={byCategory} monthlyTrend={monthlyTrend} transactions={transactions} />

      {/* Budget Status */}
      <BudgetStatus />

      {/* Top 5 Spends */}
      <TopSpends transactions={transactions} />

      {/* Spending Heatmap */}
      <SpendingHeatmap transactions={transactions} />

      <MachineInsights />

      <div className="main-grid">
        <TransactionForm
          onSubmit={handleFormSubmit}
          editingTransaction={editingTransaction}
          onCancelEdit={() => setEditingTransaction(null)}
        />
        <TransactionList
          transactions={transactions}
          onEdit={setEditingTransaction}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}
