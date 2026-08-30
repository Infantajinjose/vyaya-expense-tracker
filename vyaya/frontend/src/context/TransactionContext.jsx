import { createContext, useContext, useReducer, useCallback } from 'react';
import api from '../api/client';

const TransactionContext = createContext(null);

const initialState = {
  transactions: [],
  summary: { totalIncome: 0, totalExpense: 0, balance: 0 },
  byCategory: [],
  monthlyTrend: [],
  loading: false,
  error: null
};

function reducer(state, action) {
  switch (action.type) {
    case 'LOADING':
      return { ...state, loading: true, error: null };
    case 'ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'SET_TRANSACTIONS':
      return { ...state, transactions: action.payload, loading: false };
    case 'SET_SUMMARY':
      return { ...state, summary: action.payload };
    case 'SET_BY_CATEGORY':
      return { ...state, byCategory: action.payload };
    case 'SET_MONTHLY_TREND':
      return { ...state, monthlyTrend: action.payload };
    case 'ADD_TRANSACTION':
      return { ...state, transactions: [action.payload, ...state.transactions] };
    case 'UPDATE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map(t =>
          t.id === action.payload.id ? action.payload : t
        )
      };
    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter(t => t.id !== action.payload)
      };
    default:
      return state;
  }
}

export function TransactionProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const fetchTransactions = useCallback(async (params = {}) => {
    dispatch({ type: 'LOADING' });
    try {
      const res = await api.get('/transactions', { params });
      dispatch({ type: 'SET_TRANSACTIONS', payload: res.data });
    } catch (err) {
      dispatch({ type: 'ERROR', payload: err.message });
    }
  }, []);

  const fetchSummary = useCallback(async (params = {}) => {
    try {
      const res = await api.get('/summary', { params });
      dispatch({ type: 'SET_SUMMARY', payload: res.data });
    } catch (err) {
      dispatch({ type: 'ERROR', payload: err.message });
    }
  }, []);

  const fetchByCategory = useCallback(async (params = {}) => {
    try {
      const res = await api.get('/summary/by-category', { params });
      dispatch({ type: 'SET_BY_CATEGORY', payload: res.data });
    } catch (err) {
      dispatch({ type: 'ERROR', payload: err.message });
    }
  }, []);

  const fetchMonthlyTrend = useCallback(async () => {
    try {
      const res = await api.get('/summary/monthly-trend');
      dispatch({ type: 'SET_MONTHLY_TREND', payload: res.data });
    } catch (err) {
      dispatch({ type: 'ERROR', payload: err.message });
    }
  }, []);

  const addTransaction = useCallback(async (transaction) => {
    const res = await api.post('/transactions', transaction);
    dispatch({ type: 'ADD_TRANSACTION', payload: res.data });
    return res.data;
  }, []);

  const updateTransaction = useCallback(async (id, transaction) => {
    const res = await api.put(`/transactions/${id}`, transaction);
    dispatch({ type: 'UPDATE_TRANSACTION', payload: res.data });
    return res.data;
  }, []);

  const deleteTransaction = useCallback(async (id) => {
    await api.delete(`/transactions/${id}`);
    dispatch({ type: 'DELETE_TRANSACTION', payload: id });
  }, []);

  const refreshAll = useCallback(async (params = {}) => {
    await Promise.all([
      fetchTransactions(params),
      fetchSummary(params),
      fetchByCategory(params),
      fetchMonthlyTrend()
    ]);
  }, [fetchTransactions, fetchSummary, fetchByCategory, fetchMonthlyTrend]);

  return (
    <TransactionContext.Provider value={{
      ...state,
      fetchTransactions,
      fetchSummary,
      fetchByCategory,
      fetchMonthlyTrend,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      refreshAll
    }}>
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions() {
  const ctx = useContext(TransactionContext);
  if (!ctx) throw new Error('useTransactions must be used within TransactionProvider');
  return ctx;
}
