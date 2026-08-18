import React, { useMemo, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { formatCurrencyFull, getRawBalance, getAverageMonthlyExpense, getMonthlyIncome, getSavingsRate } from '../utils/calculations';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', fontSize: 13 }}>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 500 }}>{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color, margin: '2px 0' }}>
          <span style={{ fontWeight: 600 }}>{p.name}</span>: ₹{p.value?.toLocaleString('en-IN')}
        </p>
      ))}
    </div>
  );
};

const FutureMe: React.FC = () => {
  const { state } = useApp();
  const [months, setMonths] = useState(6);

  const avgIncome = useMemo(() => {
    const income = getMonthlyIncome(state.transactions);
    return income || state.settings.monthlyIncome;
  }, [state.transactions, state.settings]);

  const avgExpenses = useMemo(() => getAverageMonthlyExpense(state.transactions), [state.transactions]);
  const currentBalance = useMemo(() => getRawBalance(state.transactions), [state.transactions]);
  const savingsRate = useMemo(() => getSavingsRate(state.transactions), [state.transactions]);

  // Generate forecast data
  const forecastData = useMemo(() => {
    const now = new Date();
    const monthlyNet = avgIncome - avgExpenses;
    const rows = Array.from({ length: months + 1 }, (_, i) => {
      const date = new Date(now.getFullYear(), now.getMonth() + i);
      const label = date.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      return {
        month: label,
        current: Math.round(currentBalance + monthlyNet * i),
        save500: Math.round(currentBalance + (monthlyNet + 500) * i),
        save1000: Math.round(currentBalance + (monthlyNet + 1000) * i),
      };
    });
    return rows;
  }, [currentBalance, avgIncome, avgExpenses, months]);

  const lastPoint = forecastData[forecastData.length - 1];

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: 4 }}>Future Me</h1>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
          If you continue like this, here's where you'll be.
        </p>
      </div>

      {/* Current state summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: '1.5rem' }}>
        {[
          { label: 'Current Balance', value: formatCurrencyFull(currentBalance), color: 'var(--text-primary)' },
          { label: 'Avg Monthly Income', value: formatCurrencyFull(avgIncome), color: 'var(--accent-green)' },
          { label: 'Avg Monthly Spend', value: formatCurrencyFull(avgExpenses), color: 'var(--accent-red)' },
          { label: 'Savings Rate', value: `${savingsRate.toFixed(1)}%`, color: 'var(--accent-purple)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: s.color, marginBottom: 4, fontVariantNumeric: 'tabular-nums' }}>{s.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text-disabled)', fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Month selector */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' }}>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Forecast:</span>
        {[3, 6, 12].map(m => (
          <button
            key={m}
            onClick={() => setMonths(m)}
            className={`chip ${months === m ? 'selected' : ''}`}
          >
            {m} months
          </button>
        ))}
      </div>

      {/* Forecast chart */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <p style={{ fontSize: 12, color: 'var(--text-disabled)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16 }}>Balance Forecast — 3 Scenarios</p>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={forecastData} margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-disabled)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: 'var(--text-disabled)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }} />
            <Line type="monotone" dataKey="current" name="Current pace" stroke="var(--accent-blue)" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="save500" name="+₹500/mo more" stroke="var(--accent-purple)" strokeWidth={2} dot={false} strokeDasharray="5 3" />
            <Line type="monotone" dataKey="save1000" name="+₹1,000/mo more" stroke="var(--accent-green)" strokeWidth={2} dot={false} strokeDasharray="2 2" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Scenario comparison */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        {[
          { label: 'Current pace', key: 'current' as const, color: 'var(--accent-blue)', desc: 'If nothing changes' },
          { label: 'Save ₹500/mo more', key: 'save500' as const, color: 'var(--accent-purple)', desc: 'Small extra effort' },
          { label: 'Save ₹1,000/mo more', key: 'save1000' as const, color: 'var(--accent-green)', desc: 'Significant boost' },
        ].map(scenario => {
          const value = lastPoint[scenario.key];
          const diff = value - currentBalance;
          return (
            <div key={scenario.key} className="card" style={{ borderTop: `3px solid ${scenario.color}` }}>
              <p style={{ fontSize: 12, fontWeight: 600, color: scenario.color, marginBottom: 4 }}>{scenario.label}</p>
              <p style={{ fontSize: 11, color: 'var(--text-disabled)', marginBottom: 12 }}>{scenario.desc}</p>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums', marginBottom: 4 }}>
                {formatCurrencyFull(value)}
              </div>
              <p style={{ fontSize: 12, color: diff >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                {diff >= 0 ? '+' : ''}{formatCurrencyFull(diff)} in {months} months
              </p>
            </div>
          );
        })}
      </div>

      {/* Goal impact */}
      {state.goals.length > 0 && (
        <div style={{ marginTop: '1.5rem' }}>
          <p style={{ fontSize: 11, color: 'var(--text-disabled)', letterSpacing: '0.07em', textTransform: 'uppercase', fontWeight: 600, marginBottom: 12 }}>Goal Completion Estimates</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {state.goals.filter(g => !g.isCompleted).map(goal => {
              const remaining = goal.targetAmount - goal.currentAmount;
              const monthlyNet = avgIncome - avgExpenses;
              const monthsNeeded = monthlyNet > 0 ? remaining / monthlyNet : 999;
              const estimatedDate = new Date();
              estimatedDate.setMonth(estimatedDate.getMonth() + Math.ceil(monthsNeeded));
              const isReachable = monthsNeeded < 999;
              return (
                <div key={goal.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 22 }}>{goal.icon}</span>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{goal.name}</p>
                      <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: 0 }}>
                        ₹{remaining.toLocaleString('en-IN')} remaining
                      </p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    {isReachable ? (
                      <>
                        <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent-green)', margin: 0 }}>
                          {estimatedDate.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                        </p>
                        <p style={{ fontSize: 11, color: 'var(--text-disabled)', margin: 0 }}>estimated completion</p>
                      </>
                    ) : (
                      <p style={{ fontSize: 13, color: 'var(--accent-amber)' }}>Increase savings to reach</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default FutureMe;
