import React, { useState, useMemo } from 'react';
import { Plus, Edit2, Check, X, AlertTriangle, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AddExpenseModal } from '../components/modals/AddExpenseModal';
import { formatCurrencyFull, getExpenses } from '../utils/calculations';
import type { ExpenseCategory } from '../types';

// ============================================
// CATEGORY META
// ============================================
const CATEGORIES: { key: ExpenseCategory; label: string; emoji: string; color: string }[] = [
  { key: 'food',          label: 'Food & Drinks',   emoji: '🍜', color: '#f97316' },
  { key: 'transport',     label: 'Transport',       emoji: '🚗', color: '#3b82f6' },
  { key: 'shopping',      label: 'Shopping',        emoji: '🛍️', color: '#ec4899' },
  { key: 'entertainment', label: 'Entertainment',   emoji: '🎬', color: '#8b5cf6' },
  { key: 'education',     label: 'Education',       emoji: '📚', color: '#06b6d4' },
  { key: 'health',        label: 'Health',          emoji: '💊', color: '#22c55e' },
  { key: 'subscriptions', label: 'Subscriptions',   emoji: '📱', color: '#f59e0b' },
  { key: 'utilities',     label: 'Utilities',       emoji: '⚡', color: '#64748b' },
  { key: 'travel',        label: 'Travel',          emoji: '✈️', color: '#14b8a6' },
  { key: 'other',         label: 'Other',           emoji: '📌', color: '#6b7280' },
];

// ============================================
// BUDGET BAR CARD
// ============================================
const BudgetCard: React.FC<{
  category: typeof CATEGORIES[0];
  spent: number;
  budget: number | undefined;
  onSetBudget: (cat: ExpenseCategory, amount: number) => void;
}> = ({ category, spent, budget, onSetBudget }) => {
  const [editing, setEditing] = useState(false);
  const [inputVal, setInputVal] = useState('');

  const pct = budget ? Math.min((spent / budget) * 100, 100) : 0;
  const over = budget ? spent > budget : false;
  const nearLimit = budget ? pct >= 80 && pct < 100 : false;

  const statusColor = over
    ? 'var(--accent-red)'
    : nearLimit
    ? 'var(--accent-amber)'
    : 'var(--accent-green)';

  const barColor = over ? '#ef4444' : nearLimit ? '#f59e0b' : category.color;

  const handleSave = () => {
    const n = parseFloat(inputVal.replace(/,/g, ''));
    if (n > 0) {
      onSetBudget(category.key, n);
    }
    setEditing(false);
  };

  const fmt = (v: string) => {
    const n = v.replace(/[^\d]/g, '');
    return n ? parseInt(n).toLocaleString('en-IN') : '';
  };

  return (
    <div style={{
      padding: '14px 16px',
      background: 'var(--bg-elevated)',
      border: `1px solid ${over ? 'rgba(239,68,68,0.3)' : nearLimit ? 'rgba(245,158,11,0.3)' : 'var(--border)'}`,
      borderRadius: 'var(--radius-lg)',
      transition: 'border-color 0.2s',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{
            fontSize: 20, width: 36, height: 36,
            background: `${category.color}18`,
            borderRadius: 'var(--radius-sm)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            {category.emoji}
          </span>
          <div>
            <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
              {category.label}
            </p>
            <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: 0 }}>
              {spent > 0 ? `${formatCurrencyFull(spent)} spent` : 'Nothing spent yet'}
            </p>
          </div>
        </div>

        {/* Budget amount / edit button */}
        <div style={{ textAlign: 'right' }}>
          {editing ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-disabled)', fontSize: 13 }}>₹</span>
                <input
                  autoFocus
                  type="text" inputMode="decimal"
                  value={inputVal}
                  onChange={e => setInputVal(fmt(e.target.value))}
                  onKeyDown={e => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') setEditing(false); }}
                  placeholder="0"
                  style={{
                    width: 100, height: 32, paddingLeft: 22, paddingRight: 8,
                    background: 'var(--bg-base)', border: '1px solid var(--accent-purple)',
                    borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)',
                    fontSize: 13, fontWeight: 600, outline: 'none',
                  }}
                />
              </div>
              <button onClick={handleSave} style={{ width: 28, height: 28, borderRadius: 'var(--radius-sm)', background: 'var(--accent-green)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                <Check size={13} />
              </button>
              <button onClick={() => setEditing(false)} style={{ width: 28, height: 28, borderRadius: 'var(--radius-sm)', background: 'var(--bg-base)', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-disabled)' }}>
                <X size={13} />
              </button>
            </div>
          ) : budget ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div>
                <p style={{ fontSize: 14, fontWeight: 700, color: statusColor, margin: 0 }}>
                  {over ? `+${formatCurrencyFull(spent - budget)}` : `${formatCurrencyFull(budget - spent)} left`}
                </p>
                <p style={{ fontSize: 11, color: 'var(--text-disabled)', margin: 0 }}>
                  of {formatCurrencyFull(budget)}
                </p>
              </div>
              <button
                onClick={() => { setInputVal(budget.toLocaleString('en-IN')); setEditing(true); }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-disabled)', padding: 2 }}
              >
                <Edit2 size={13} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => { setInputVal(''); setEditing(true); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 4,
                padding: '5px 10px', fontSize: 12, fontWeight: 500,
                background: 'var(--bg-base)', border: '1px dashed var(--border)',
                borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                color: 'var(--text-disabled)',
              }}
            >
              <Plus size={12} /> Set budget
            </button>
          )}
        </div>
      </div>

      {/* Progress bar */}
      {budget ? (
        <>
          <div style={{ height: 6, background: 'var(--bg-base)', borderRadius: 3, overflow: 'hidden', marginBottom: 4 }}>
            <div style={{
              height: '100%',
              width: `${pct}%`,
              background: barColor,
              borderRadius: 3,
              transition: 'width 0.4s ease',
            }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: 'var(--text-disabled)' }}>{Math.round(pct)}% used</span>
            {over && (
              <span style={{ fontSize: 11, color: 'var(--accent-red)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}>
                <AlertTriangle size={11} /> Over budget
              </span>
            )}
            {nearLimit && (
              <span style={{ fontSize: 11, color: 'var(--accent-amber)', fontWeight: 600 }}>
                ⚠️ Getting close
              </span>
            )}
          </div>
        </>
      ) : spent > 0 ? (
        <div style={{ height: 4, background: `${category.color}30`, borderRadius: 3, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: '100%', background: `${category.color}60`, borderRadius: 3 }} />
        </div>
      ) : null}
    </div>
  );
};

// ============================================
// BUDGET SUMMARY STRIP
// ============================================
const BudgetSummary: React.FC<{
  totalBudget: number;
  totalSpent: number;
  overCount: number;
  onTrackCount: number;
}> = ({ totalBudget, totalSpent, overCount, onTrackCount }) => {
  if (totalBudget === 0) return null;
  const pct = Math.min((totalSpent / totalBudget) * 100, 100);
  const over = totalSpent > totalBudget;

  return (
    <div style={{
      padding: '14px 16px',
      background: over ? 'rgba(239,68,68,0.08)' : 'var(--bg-elevated)',
      border: `1px solid ${over ? 'rgba(239,68,68,0.25)' : 'var(--border)'}`,
      borderRadius: 'var(--radius-lg)',
      marginBottom: '1.25rem',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
        <div>
          <p style={{ fontSize: 11, color: 'var(--text-disabled)', margin: '0 0 2px', fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase' }}>
            Total this month
          </p>
          <p style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.03em', color: over ? 'var(--accent-red)' : 'var(--text-primary)', margin: 0 }}>
            {formatCurrencyFull(totalSpent)}
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: '2px 0 0' }}>
            of {formatCurrencyFull(totalBudget)} total budget
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          {overCount > 0 && (
            <p style={{ fontSize: 12, color: 'var(--accent-red)', fontWeight: 600, margin: '0 0 2px' }}>
              {overCount} over budget
            </p>
          )}
          {onTrackCount > 0 && (
            <p style={{ fontSize: 12, color: 'var(--accent-green)', fontWeight: 600, margin: 0 }}>
              {onTrackCount} on track ✓
            </p>
          )}
        </div>
      </div>
      <div style={{ height: 8, background: 'var(--bg-base)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: over ? '#ef4444' : pct >= 80 ? '#f59e0b' : '#34d399',
          borderRadius: 4,
          transition: 'width 0.4s ease',
        }} />
      </div>
    </div>
  );
};

// ============================================
// BUDGET PAGE
// ============================================
const Budget: React.FC = () => {
  const { state, updateSettings } = useApp();
  const [showAddExpense, setShowAddExpense] = useState(false);

  const budgets = state.settings.budgets || {};

  // Compute this month's spending per category
  const now = new Date();
  const spentByCategory = useMemo(() => {
    const expenses = getExpenses(state.transactions).filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const map: Partial<Record<ExpenseCategory, number>> = {};
    for (const e of expenses) {
      map[e.category] = (map[e.category] || 0) + e.amount;
    }
    return map;
  }, [state.transactions]);

  // Summary stats
  const { totalBudget, totalSpent, overCount, onTrackCount } = useMemo(() => {
    let totalBudget = 0, totalSpent = 0, overCount = 0, onTrackCount = 0;
    for (const cat of CATEGORIES) {
      const b = budgets[cat.key];
      const s = spentByCategory[cat.key] || 0;
      if (b) {
        totalBudget += b;
        totalSpent += s;
        if (s > b) overCount++;
        else onTrackCount++;
      }
    }
    return { totalBudget, totalSpent, overCount, onTrackCount };
  }, [budgets, spentByCategory]);

  // Which categories have any activity (spent or budget set)
  const activeCategories = CATEGORIES.filter(c => budgets[c.key] || (spentByCategory[c.key] || 0) > 0);
  const inactiveCategories = CATEGORIES.filter(c => !budgets[c.key] && !(spentByCategory[c.key] || 0));

  const setBudget = (cat: ExpenseCategory, amount: number) => {
    updateSettings({ budgets: { ...budgets, [cat]: amount } });
  };

  const noBudgetsSet = Object.keys(budgets).length === 0;

  return (
    <div style={{ maxWidth: 540, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--text-primary)', margin: '0 0 4px' }}>
            Budget
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: 0 }}>
            Set limits. Stay conscious.
          </p>
        </div>
        <button
          id="add-expense-budget-btn"
          onClick={() => setShowAddExpense(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 16px', height: 38,
            background: 'var(--accent-purple)', border: 'none',
            borderRadius: 'var(--radius-md)', cursor: 'pointer',
            color: '#fff', fontSize: 13, fontWeight: 600, flexShrink: 0,
          }}
        >
          <Plus size={15} /> Add Expense
        </button>
      </div>

      {/* Month label */}
      <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-disabled)', letterSpacing: '0.07em', textTransform: 'uppercase', margin: '0 0 12px' }}>
        {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
      </p>

      {/* Summary strip */}
      <BudgetSummary
        totalBudget={totalBudget}
        totalSpent={totalSpent}
        overCount={overCount}
        onTrackCount={onTrackCount}
      />

      {/* No budgets CTA */}
      {noBudgetsSet && (
        <div style={{
          padding: '1.5rem', marginBottom: '1.5rem',
          background: 'var(--accent-purple-muted)',
          border: '1px solid rgba(167,139,250,0.2)',
          borderRadius: 'var(--radius-lg)',
          textAlign: 'center',
        }}>
          <p style={{ fontSize: 20, margin: '0 0 8px' }}>🎯</p>
          <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 6px' }}>
            Set your first budget limit
          </p>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
            Tap "Set budget" on any category below to add a monthly spending limit.
          </p>
        </div>
      )}

      {/* Categories with activity or budgets set */}
      {activeCategories.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: '1.5rem' }}>
          {activeCategories.map(cat => (
            <BudgetCard
              key={cat.key}
              category={cat}
              spent={spentByCategory[cat.key] || 0}
              budget={budgets[cat.key]}
              onSetBudget={setBudget}
            />
          ))}
        </div>
      )}

      {/* Inactive categories (no spend, no budget) */}
      {inactiveCategories.length > 0 && (
        <>
          {activeCategories.length > 0 && (
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-disabled)', margin: '0 0 10px' }}>
              Other categories
            </p>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {inactiveCategories.map(cat => (
              <BudgetCard
                key={cat.key}
                category={cat}
                spent={0}
                budget={undefined}
                onSetBudget={setBudget}
              />
            ))}
          </div>
        </>
      )}

      {/* Tips */}
      {!noBudgetsSet && totalBudget > 0 && (
        <div style={{
          marginTop: '1.5rem',
          padding: '14px 16px',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Zap size={14} color="var(--accent-amber)" />
            <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-disabled)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Tip</p>
          </div>
          {overCount > 0 ? (
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
              You're over in {overCount} {overCount === 1 ? 'category' : 'categories'} this month.
              Consider cutting back or adjusting your budget for next month.
            </p>
          ) : totalSpent / totalBudget > 0.7 ? (
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
              You've used {Math.round((totalSpent / totalBudget) * 100)}% of your total budget with{' '}
              {new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate()} days left.
              Slow down a little to stay on track.
            </p>
          ) : (
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
              You're doing well. {formatCurrencyFull(totalBudget - totalSpent)} left across all budgets.
              Keep it up!
            </p>
          )}
        </div>
      )}

      {/* Modals */}
      {showAddExpense && <AddExpenseModal isOpen={showAddExpense} onClose={() => setShowAddExpense(false)} />}
    </div>
  );
};

export default Budget;
