import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  getRawBalance, getAverageMonthlyExpense, getMonthlyIncome,
  formatCurrencyFull, formatCurrency, calculateGoalStats,
} from '../utils/calculations';

// ============================================
// TIMELINE NODE
// ============================================
const TimelineNode: React.FC<{
  label: string;
  amount: number;
  isFirst?: boolean;
  isLast?: boolean;
  highlight?: boolean;
  sub?: string;
}> = ({ label, amount, isFirst, isLast, highlight, sub }) => {
  const color = amount > 0 ? 'var(--accent-green)' : 'var(--accent-red)';
  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
      {/* Line + dot */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 24 }}>
        {!isFirst && <div style={{ width: 2, flex: 1, background: 'var(--border)', minHeight: 16 }} />}
        <div style={{
          width: highlight ? 18 : 12,
          height: highlight ? 18 : 12,
          borderRadius: '50%',
          background: highlight ? 'var(--accent-purple)' : 'var(--border-strong)',
          border: highlight ? '3px solid var(--accent-purple-dim)' : 'none',
          flexShrink: 0,
        }} />
        {!isLast && <div style={{ width: 2, flex: 1, background: 'var(--border)', minHeight: 20 }} />}
      </div>

      {/* Content */}
      <div style={{ paddingBottom: 24, flex: 1 }}>
        <p style={{
          fontSize: 11, fontWeight: 700, letterSpacing: '0.07em',
          color: 'var(--text-disabled)', textTransform: 'uppercase', margin: '0 0 4px',
        }}>
          {label}
        </p>
        <p style={{
          fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em',
          color: highlight ? 'var(--text-primary)' : color,
          margin: 0,
        }}>
          {formatCurrencyFull(Math.abs(amount))}
        </p>
        {sub && <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: '2px 0 0' }}>{sub}</p>}
      </div>
    </div>
  );
};

// ============================================
// WHAT-IF SLIDER
// ============================================
const WhatIfSlider: React.FC<{
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  format?: (v: number) => string;
}> = ({ label, value, onChange, min, max, step, format }) => (
  <div style={{ marginBottom: 16 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
      <label style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{label}</label>
      <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-purple)' }}>
        {format ? format(value) : value}
      </span>
    </div>
    <input
      type="range" min={min} max={max} step={step} value={value}
      onChange={e => onChange(Number(e.target.value))}
      style={{ width: '100%', accentColor: 'var(--accent-purple)' }}
    />
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-disabled)', marginTop: 2 }}>
      <span>{format ? format(min) : min}</span>
      <span>{format ? format(max) : max}</span>
    </div>
  </div>
);

// ============================================
// FUTURE PAGE
// ============================================
const Future: React.FC = () => {
  const { state } = useApp();

  // What-if controls
  const [extraSaving, setExtraSaving] = useState(0);
  const [lessSpending, setLessSpending] = useState(0);

  const balance = useMemo(() => getRawBalance(state.transactions), [state.transactions]);
  const avgExpense = useMemo(() => getAverageMonthlyExpense(state.transactions), [state.transactions]);
  const income = useMemo(() => {
    const declared = state.settings.monthlyIncome;
    const actual = getMonthlyIncome(state.transactions);
    return Math.max(declared, actual);
  }, [state.transactions, state.settings.monthlyIncome]);

  const hasData = state.transactions.length > 0 || balance > 0;

  // Monthly net (adjusted by what-if)
  const adjustedExpense = Math.max(0, avgExpense - lessSpending);
  const monthlyNet = income - adjustedExpense + extraSaving;

  // Forecast points
  const points = useMemo(() => [
    { label: 'Today', months: 0 },
    { label: '1 month', months: 1 },
    { label: '3 months', months: 3 },
    { label: '6 months', months: 6 },
    { label: '12 months', months: 12 },
  ].map(p => ({
    ...p,
    amount: balance + monthlyNet * p.months,
    sub: p.months === 0 ? 'Your current balance' : monthlyNet >= 0 ? `+${formatCurrency(monthlyNet * p.months)} net` : `${formatCurrency(monthlyNet * p.months)} net`,
  })), [balance, monthlyNet]);

  // Goal projections
  const goalProjections = useMemo(() =>
    state.goals.filter(g => !g.isCompleted).map(g => {
      const stats = calculateGoalStats(g, state.transactions);
      const completionStr = stats.estimatedCompletionDate
        ? (stats.estimatedCompletionDate instanceof Date
          ? stats.estimatedCompletionDate.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
          : String(stats.estimatedCompletionDate))
        : null;
      return { goal: g, stats, completionStr };
    }),
    [state.goals, state.transactions]
  );

  const noData = !hasData && income === 0;

  return (
    <div style={{ maxWidth: 480, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--text-primary)', margin: '0 0 4px' }}>
          Future
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: 0 }}>
          Where your money is headed.
        </p>
      </div>

      {/* No data state */}
      {noData ? (
        <div style={{ textAlign: 'center', padding: '3rem 1rem', background: 'var(--bg-elevated)', border: '1px dashed var(--border)', borderRadius: 'var(--radius-lg)' }}>
          <p style={{ fontSize: 22, margin: '0 0 10px' }}>🔭</p>
          <p style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
            Add some transactions or set your income to see where you're headed.
          </p>
        </div>
      ) : (
        <>
          {/* TIMELINE */}
          <div style={{
            padding: '1.5rem',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '1.5rem',
          }}>
            {points.map((p, i) => (
              <TimelineNode
                key={p.label}
                label={p.label}
                amount={p.amount}
                sub={p.sub}
                isFirst={i === 0}
                isLast={i === points.length - 1}
                highlight={i === 0}
              />
            ))}
          </div>

          {/* WHAT-IF SIMULATOR */}
          <div style={{
            padding: '1.25rem',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '1.5rem',
          }}>
            <p style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-disabled)', margin: '0 0 16px' }}>
              What if...
            </p>
            <WhatIfSlider
              label="I save extra each month"
              value={extraSaving}
              onChange={setExtraSaving}
              min={0} max={10000} step={500}
              format={v => v === 0 ? 'nothing extra' : `+${formatCurrency(v)}`}
            />
            <WhatIfSlider
              label="I spend less each month"
              value={lessSpending}
              onChange={setLessSpending}
              min={0} max={Math.max(5000, avgExpense)} step={500}
              format={v => v === 0 ? 'same as now' : `-${formatCurrency(v)}`}
            />
            {(extraSaving > 0 || lessSpending > 0) && (
              <div style={{
                padding: '12px 14px', marginTop: 8,
                background: 'var(--accent-purple-muted)',
                border: '1px solid rgba(167,139,250,0.2)',
                borderRadius: 'var(--radius-sm)',
              }}>
                <p style={{ fontSize: 13, color: 'var(--accent-purple)', margin: 0 }}>
                  You'd gain <strong>{formatCurrencyFull(extraSaving + lessSpending)}</strong> per month more than before.
                  That's <strong>{formatCurrencyFull((extraSaving + lessSpending) * 12)}</strong> in a year.
                </p>
              </div>
            )}
          </div>

          {/* GOALS TIMELINE */}
          {goalProjections.length > 0 && (
            <div style={{
              padding: '1.25rem',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
            }}>
              <p style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-disabled)', margin: '0 0 16px' }}>
                Goal dates
              </p>
              {goalProjections.map(({ goal, completionStr }) => {
                const pct = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);

                return (
                  <div key={goal.id} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '10px 0',
                    borderBottom: '1px solid var(--border)',
                  }}>
                    <span style={{ fontSize: 20 }}>{goal.icon}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 4px' }}>
                        {goal.name}
                      </p>
                      <div style={{ height: 4, background: 'var(--bg-base)', borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: goal.color, borderRadius: 2 }} />
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: 0 }}>
                        {completionStr || 'Set a target date'}
                      </p>
                      <p style={{ fontSize: 11, color: 'var(--text-disabled)', margin: 0 }}>
                        {Math.round(pct)}% done
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {goalProjections.length === 0 && (
            <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-disabled)', fontSize: 13 }}>
              <a href="/goals" style={{ color: 'var(--accent-purple)', textDecoration: 'none' }}>
                Add goals → to see them on your future timeline
              </a>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Future;
