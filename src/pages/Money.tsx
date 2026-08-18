import React, { useState, useMemo } from 'react';
import { Plus, Trash2, ArrowUpCircle, PiggyBank } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AddExpenseModal } from '../components/modals/AddExpenseModal';
import { AddIncomeModal } from '../components/modals/AddIncomeModal';
import { AddSavingModal } from '../components/modals/AddSavingModal';
import { formatCurrencyFull, getExpenses, getIncomes } from '../utils/calculations';
import type { Transaction, SpendingMood } from '../types';

// ============================================
// CATEGORY EMOJIS
// ============================================
const categoryEmoji: Record<string, string> = {
  food: '🍜', transport: '🚗', shopping: '🛍️', entertainment: '🎬',
  education: '📚', health: '💊', subscriptions: '📱', utilities: '⚡',
  travel: '✈️', other: '📌', salary: '💼', freelance: '💻',
  business: '🏢', investment: '📈', gift: '🎁',
};

const moodLabel: Record<SpendingMood, string> = {
  happy: '😊', normal: '😐', stressed: '😓', bored: '😴',
  angry: '😡', celebrating: '🎉',
};

// ============================================
// GROUP TRANSACTIONS BY DATE
// ============================================
function groupByDate(transactions: Transaction[]) {
  const grouped = new Map<string, Transaction[]>();
  [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .forEach(t => {
      const key = t.date;
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key)!.push(t);
    });
  return grouped;
}

function dateLabel(dateStr: string): string {
  const d = new Date(dateStr);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);
  d.setHours(0, 0, 0, 0);
  if (d.getTime() === today.getTime()) return 'TODAY';
  if (d.getTime() === yesterday.getTime()) return 'YESTERDAY';
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }).toUpperCase();
}

// ============================================
// TRANSACTION ROW
// ============================================
const TransactionRow: React.FC<{
  transaction: Transaction;
  onDelete: (id: string) => void;
}> = ({ transaction, onDelete }) => {
  const [expanded, setExpanded] = useState(false);
  const isIncome = transaction.type === 'income';
  const isSaving = transaction.type === 'saving';
  const isExpense = transaction.type === 'expense';

  const emoji = isExpense
    ? (categoryEmoji[(transaction as any).category] || '📌')
    : isSaving ? '💰' : (categoryEmoji[(transaction as any).source] || '💵');

  const color = isIncome ? 'var(--accent-green)' : isSaving ? 'var(--accent-blue)' : 'var(--text-primary)';
  const sign = isIncome || isSaving ? '+' : '-';

  return (
    <div
      onClick={() => setExpanded(e => !e)}
      style={{
        padding: '12px 16px',
        cursor: 'pointer',
        borderRadius: 'var(--radius-md)',
        transition: 'background 0.1s ease',
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = 'var(--bg-hover)'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Emoji */}
        <div style={{
          width: 36, height: 36, borderRadius: 'var(--radius-sm)',
          background: 'var(--bg-elevated)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, flexShrink: 0,
        }}>
          {emoji}
        </div>

        {/* Description */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {transaction.description}
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: 0 }}>
            {isExpense && (transaction as any).category}
            {isIncome && (transaction as any).source}
            {isSaving && 'savings'}
            {isExpense && (transaction as any).mood && (
              <span style={{ marginLeft: 6 }}>{moodLabel[(transaction as any).mood as SpendingMood]}</span>
            )}
          </p>
        </div>

        {/* Amount */}
        <p style={{ fontSize: 16, fontWeight: 700, color, margin: 0, flexShrink: 0 }}>
          {sign}{formatCurrencyFull(transaction.amount)}
        </p>
      </div>

      {/* Expanded detail */}
      {expanded && (
        <div style={{
          marginTop: 10, paddingTop: 10,
          borderTop: '1px solid var(--border)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            {(transaction as any).note && (
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '0 0 4px' }}>
                "{(transaction as any).note}"
              </p>
            )}
            <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: 0 }}>
              {new Date(transaction.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <button
            onClick={e => { e.stopPropagation(); onDelete(transaction.id); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 4,
              padding: '6px 12px', fontSize: 12,
              background: 'var(--accent-red-muted)',
              border: '1px solid rgba(248,113,113,0.2)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--accent-red)', cursor: 'pointer',
            }}
          >
            <Trash2 size={13} /> Delete
          </button>
        </div>
      )}
    </div>
  );
};

// ============================================
// MONEY PAGE — Journal Style
// ============================================
const Money: React.FC = () => {
  const { state, deleteTransaction } = useApp();
  const [showExpense, setShowExpense] = useState(false);
  const [showIncome, setShowIncome] = useState(false);
  const [showSaving, setShowSaving] = useState(false);
  const [filter, setFilter] = useState<'all' | 'expense' | 'income' | 'saving'>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return state.transactions;
    return state.transactions.filter(t => t.type === filter);
  }, [state.transactions, filter]);

  const grouped = useMemo(() => groupByDate(filtered), [filtered]);

  const thisMonthExpenses = useMemo(() => {
    const now = new Date();
    return getExpenses(state.transactions)
      .filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((s, t) => s + t.amount, 0);
  }, [state.transactions]);

  const thisMonthIncome = useMemo(() => {
    const now = new Date();
    return getIncomes(state.transactions)
      .filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((s, t) => s + t.amount, 0);
  }, [state.transactions]);

  const isEmpty = state.transactions.length === 0;

  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--text-primary)', margin: '0 0 4px' }}>
          Money
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: 0 }}>
          Your financial journal
        </p>
      </div>

      {/* This month snapshot — only if data exists */}
      {(thisMonthExpenses > 0 || thisMonthIncome > 0) && (
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: '1.5rem',
        }}>
          <div style={{ padding: '12px 14px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
            <p style={{ fontSize: 11, color: 'var(--text-disabled)', margin: '0 0 2px' }}>SPENT THIS MONTH</p>
            <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent-red)', margin: 0 }}>{formatCurrencyFull(thisMonthExpenses)}</p>
          </div>
          <div style={{ padding: '12px 14px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
            <p style={{ fontSize: 11, color: 'var(--text-disabled)', margin: '0 0 2px' }}>IN THIS MONTH</p>
            <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent-green)', margin: 0 }}>{formatCurrencyFull(thisMonthIncome)}</p>
          </div>
        </div>
      )}

      {/* Add buttons */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem' }}>
        {[
          { label: 'Expense', icon: <Plus size={15} />, color: 'var(--accent-red)', bg: 'var(--accent-red-muted)', action: () => setShowExpense(true) },
          { label: 'Income', icon: <ArrowUpCircle size={15} />, color: 'var(--accent-green)', bg: 'var(--accent-green-muted)', action: () => setShowIncome(true) },
          { label: 'Saving', icon: <PiggyBank size={15} />, color: 'var(--accent-blue)', bg: 'var(--accent-blue-muted)', action: () => setShowSaving(true) },
        ].map(({ label, icon, color, bg, action }) => (
          <button key={label} onClick={action} style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            height: 40, background: bg, border: `1px solid ${color}25`,
            borderRadius: 'var(--radius-md)', cursor: 'pointer',
            color, fontSize: 13, fontWeight: 600,
          }}>
            {icon} {label}
          </button>
        ))}
      </div>

      {/* Filter tabs */}
      {!isEmpty && (
        <div style={{ display: 'flex', gap: 6, marginBottom: '1.25rem' }}>
          {(['all', 'expense', 'income', 'saving'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: '5px 14px', fontSize: 12, fontWeight: 500,
              background: filter === f ? 'var(--accent-purple-muted)' : 'var(--bg-elevated)',
              border: `1px solid ${filter === f ? 'var(--accent-purple)' : 'var(--border)'}`,
              borderRadius: 20, cursor: 'pointer',
              color: filter === f ? 'var(--accent-purple)' : 'var(--text-secondary)',
              textTransform: 'capitalize',
            }}>
              {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1) + 's'}
            </button>
          ))}
        </div>
      )}

      {/* EMPTY STATE */}
      {isEmpty ? (
        <div style={{
          textAlign: 'center', padding: '3rem 1rem',
          background: 'var(--bg-elevated)',
          border: '1px dashed var(--border)',
          borderRadius: 'var(--radius-lg)',
        }}>
          <p style={{ fontSize: 22, margin: '0 0 10px' }}>📖</p>
          <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 6px' }}>
            Nothing here yet.
          </p>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: '0 0 20px', lineHeight: 1.6 }}>
            Your money story starts with your first transaction.
          </p>
          <button
            onClick={() => setShowExpense(true)}
            style={{
              padding: '10px 20px', fontSize: 14, fontWeight: 600,
              background: 'var(--accent-purple)', border: 'none',
              borderRadius: 'var(--radius-md)', color: '#fff', cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', gap: 6,
            }}
          >
            <Plus size={16} /> Add Expense
          </button>
        </div>
      ) : grouped.size === 0 ? (
        <p style={{ textAlign: 'center', color: 'var(--text-disabled)', fontSize: 14, padding: '2rem 0' }}>
          No {filter === 'all' ? '' : filter} transactions yet.
        </p>
      ) : (
        /* JOURNAL TIMELINE */
        <div>
          {Array.from(grouped.entries()).map(([date, txns]) => (
            <div key={date} style={{ marginBottom: '1.25rem' }}>
              {/* Date heading */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10,
                marginBottom: 4,
              }}>
                <p style={{
                  fontSize: 11, fontWeight: 700, letterSpacing: '0.08em',
                  color: 'var(--text-disabled)', margin: 0, flexShrink: 0,
                }}>
                  {dateLabel(date)}
                </p>
                <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                <p style={{ fontSize: 11, color: 'var(--text-disabled)', margin: 0, flexShrink: 0 }}>
                  {formatCurrencyFull(txns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0))}
                </p>
              </div>

              {/* Transactions */}
              <div>
                {txns.map(t => (
                  <TransactionRow key={t.id} transaction={t} onDelete={deleteTransaction} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {showExpense && <AddExpenseModal isOpen={showExpense} onClose={() => setShowExpense(false)} />}
      {showIncome && <AddIncomeModal isOpen={showIncome} onClose={() => setShowIncome(false)} />}
      {showSaving && <AddSavingModal isOpen={showSaving} onClose={() => setShowSaving(false)} />}
    </div>
  );
};

export default Money;
