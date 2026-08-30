import React, { useState, useEffect } from 'react';
import api from '../api/client';

export default function MachineInsights() {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        const res = await api.get('/insights');
        setInsights(res.data);
      } catch (err) {
        console.error("Failed to fetch insights", err);
      } finally {
        setLoading(false);
      }
    };
    fetchInsights();
  }, []);

  if (loading) return <div className="machine-insights loading">Analyzing data patterns...</div>;

  return (
    <div className="machine-insights card" style={{ marginTop: '2rem', padding: '1.5rem', backgroundColor: '#1a1f2b', borderRadius: '12px', borderLeft: '4px solid #6366f1', color: '#e2e8f0' }}>
      <h3 style={{ marginTop: 0, marginBottom: '1rem', color: '#818cf8', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
        Intelligent Insights Engine
      </h3>
      {insights.length === 0 ? (
        <p>Not enough data to analyze patterns.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {insights.map((insight, idx) => (
            <li key={idx} style={{ 
              padding: '12px 16px', 
              borderRadius: '8px', 
              backgroundColor: insight.type === 'warning' ? 'rgba(239, 68, 68, 0.1)' : insight.type === 'prediction' ? 'rgba(99, 102, 241, 0.1)' : 'rgba(34, 197, 94, 0.1)',
              border: `1px solid ${insight.type === 'warning' ? 'rgba(239, 68, 68, 0.3)' : insight.type === 'prediction' ? 'rgba(99, 102, 241, 0.3)' : 'rgba(34, 197, 94, 0.3)'}`,
              color: insight.type === 'warning' ? '#fca5a5' : insight.type === 'prediction' ? '#a5b4fc' : '#86efac'
            }}>
              {insight.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
