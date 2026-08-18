import React, { useState, useMemo } from 'react';
import { Plus, ArrowUpCircle, PiggyBank, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AddExpenseModal } from '../components/modals/AddExpenseModal';
import { AddIncomeModal } from '../components/modals/AddIncomeModal';
import { AddSavingModal } from '../components/modals/AddSavingModal';
import {
  calculateSafeToSpend, formatCurrencyFull, formatCurrency,
  getRawBalance, getMonthlyExpenses, getMonthlySavings,
  getSavingsRate, getGreeting,
} from '../utils/calculations';
import type { SavingsGoal } from '../types';

// ============================================
// SAVINGS GARDEN
// ============================================
const SavingsGarden: React.FC<{ totalSaved: number }> = ({ totalSaved }) => {
  const stages = [
    { min: 0, emoji: '🌰', label: 'A seed' },
    { min: 500, emoji: '🌱', label: 'Just sprouting' },
    { min: 2000, emoji: '🪴', label: 'Growing nicely' },
    { min: 5000, emoji: '🌿', label: 'Getting there' },
    { min: 10000, emoji: '🌳', label: 'A real tree' },
    { min: 25000, emoji: '🌲', label: 'Flourishing' },
    { min: 50000, emoji: '🌳✨', label: 'Something beautiful' },
  ];

  const stage = [...stages].reverse().find(s => totalSaved >= s.min) || stages[0];
  const nextStage = stages.find(s => s.min > totalSaved);
  const toNext = nextStage ? nextStage.min - totalSaved : 0;

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 14,
      padding: '14px 16px',
      background: 'var(--accent-green-muted)',
      border: '1px solid rgba(52,211,153,0.2)',
      borderRadius: 'var(--radius-md)',
    }}>
      <span style={{ fontSize: 28 }}>{stage.emoji}</span>
      <div>
        <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent-green)', margin: 0 }}>
          {stage.label}
        </p>
        {toNext > 0 ? (
          <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: 0 }}>
            {formatCurrency(toNext)} more to next stage
          </p>
        ) : (
          <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: 0 }}>
            You've built something real.
          </p>
        )}
      </div>
      {totalSaved > 0 && (
        <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
          <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            {formatCurrency(totalSaved)}
          </p>
          <p style={{ fontSize: 11, color: 'var(--text-disabled)', margin: 0 }}>saved</p>
        </div>
      )}
    </div>
  );
};

// ============================================
// FEATURED GOAL CARD
// ============================================
const FeaturedGoal: React.FC<{ goal: SavingsGoal }> = ({ goal }) => {
  const pct = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
  const remaining = goal.targetAmount - goal.currentAmount;
  const completionStr = goal.targetDate
    ? new Date(goal.targetDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
    : null;

  return (
    <div style={{
      padding: '1.25rem',
      background: 'var(--bg-elevated)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
    }}>
      <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-disabled)', margin: '0 0 10px' }}>
        Saving for
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <span style={{ fontSize: 24 }}>{goal.icon}</span>
        <div>
          <p style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.02em' }}>
            {goal.name}
          </p>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>
            {formatCurrencyFull(goal.currentAmount)} / {formatCurrencyFull(goal.targetAmount)}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: 6, background: 'var(--bg-hover)', borderRadius: 3, marginBottom: 10, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: goal.color, borderRadius: 3, transition: 'width 0.6s ease' }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>
          {remaining > 0 ? `${formatCurrencyFull(remaining)} to go` : 'Complete! 🎉'}
        </p>
        {completionStr && remaining > 0 && (
          <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: 0 }}>
            ~{completionStr}
          </p>
        )}
      </div>
    </div>
  );
};

// ============================================
// PERSONALIZED STATUS MESSAGE
// ============================================
const StatusMessage: React.FC<{ savingsRate: number; safeToSpend: number }> = ({ savingsRate, safeToSpend }) => {
  let msg = '';
  let color = 'var(--text-secondary)';

  if (safeToSpend <= 0) {
    msg = "You're in tight territory. Watch your spending closely today.";
    color = 'var(--accent-red)';
  } else if (savingsRate >= 30) {
    msg = "You're in great shape. Your future self is grateful.";
    color = 'var(--accent-green)';
  } else if (savingsRate >= 15) {
    msg = "You're on track. Consistent is the game.";
    color = 'var(--text-secondary)';
  } else {
    msg = "Your goals may need a little more attention this month.";
    color = 'var(--accent-amber)';
  }

  return (
    <p style={{ fontSize: 14, color, lineHeight: 1.6, textAlign: 'center', fontStyle: 'italic', margin: 0 }}>
      {msg}
    </p>
  );
};

// ============================================
// HOME PAGE
// ============================================
const Home: React.FC = () => {
  const { state } = useApp();
  const [showExpense, setShowExpense] = useState(false);
  const [showIncome, setShowIncome] = useState(false);
  const [showSaving, setShowSaving] = useState(false);

  const balance = useMemo(() => getRawBalance(state.transactions), [state.transactions]);
  const safeToSpendData = useMemo(() => calculateSafeToSpend(state.transactions, state.goals, state.settings), [state]);
  const safeToSpend = safeToSpendData.safePool;
  const monthlyExpenses = useMemo(() => getMonthlyExpenses(state.transactions), [state.transactions]);
  const monthlySaved = useMemo(() => getMonthlySavings(state.transactions), [state.transactions]);
  const savingsRate = useMemo(() => getSavingsRate(state.transactions), [state.transactions]);
  const totalSaved = useMemo(() => state.goals.reduce((s, g) => s + g.currentAmount, 0), [state.goals]);
  const featuredGoal = useMemo(() => {
    if (state.goals.length === 0) return null;
    return state.goals.sort((a, b) => {
      const aScore = (a.targetAmount - a.currentAmount) / a.targetAmount;
      const bScore = (b.targetAmount - b.currentAmount) / b.targetAmount;
      return bScore - aScore;
    })[0];
  }, [state.goals]);

  const hasAnyData = state.transactions.length > 0;
  const greeting = getGreeting ? getGreeting() : (new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening');
  const name = state.settings.name;

  return (
    <div style={{ maxWidth: 480, margin: '0 auto' }}>
      {/* Greeting */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{
          fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em',
          color: 'var(--text-primary)', margin: '0 0 4px',
        }}>
          {greeting}{name ? `, ${name}` : ''} 👋
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: 0 }}>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>

      {/* Balance — only if there's data */}
      {hasAnyData ? (
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-disabled)', margin: '0 0 4px' }}>
            You have
          </p>
          <p style={{
            fontSize: 42, fontWeight: 800, letterSpacing: '-0.03em',
            color: balance >= 0 ? 'var(--text-primary)' : 'var(--accent-red)',
            margin: '0 0 6px', lineHeight: 1,
          }}>
            {formatCurrencyFull(Math.abs(balance))}
          </p>
          {balance < 0 && (
            <p style={{ fontSize: 13, color: 'var(--accent-red)', margin: 0 }}>in the red</p>
          )}
          {safeToSpend > 0 && (
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '4px 0 0' }}>
              <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>{formatCurrency(safeToSpend)}</span> safe to spend today
            </p>
          )}
        </div>
      ) : (
        <div style={{ textAlign: 'center', marginBottom: '2rem', padding: '1.5rem' }}>
          <p style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
            Add your first transaction to see your balance.
          </p>
        </div>
      )}

      {/* Quick Actions */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: '1.5rem',
      }}>
        {[
          { label: 'Spend', icon: <Plus size={18} />, color: 'var(--accent-red)', bg: 'var(--accent-red-muted)', action: () => setShowExpense(true) },
          { label: 'Save', icon: <PiggyBank size={18} />, color: 'var(--accent-green)', bg: 'var(--accent-green-muted)', action: () => setShowSaving(true) },
          { label: 'Got Money', icon: <ArrowUpCircle size={18} />, color: 'var(--accent-blue)', bg: 'var(--accent-blue-muted)', action: () => setShowIncome(true) },
          { label: 'My Future', icon: <Sparkles size={18} />, color: 'var(--accent-purple)', bg: 'var(--accent-purple-muted)', action: () => window.location.href = '/future' },
        ].map(({ label, icon, color, bg, action }) => (
          <button
            key={label}
            onClick={action}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '14px 16px',
              background: bg, border: `1px solid ${color}20`,
              borderRadius: 'var(--radius-md)', cursor: 'pointer',
              color, fontSize: 14, fontWeight: 600,
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.filter = 'brightness(1.1)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.filter = ''; }}
          >
            {icon} {label}
          </button>
        ))}
      </div>

      {/* Status message — only with data */}
      {hasAnyData && (
        <div style={{ marginBottom: '1.5rem' }}>
          <StatusMessage savingsRate={savingsRate} safeToSpend={safeToSpend} />
        </div>
      )}

      {/* Featured Goal */}
      {featuredGoal && (
        <div style={{ marginBottom: '1.5rem' }}>
          <FeaturedGoal goal={featuredGoal} />
        </div>
      )}

      {/* Empty state — no goals */}
      {state.goals.length === 0 && (
        <div style={{
          padding: '1.5rem', textAlign: 'center',
          background: 'var(--bg-elevated)',
          border: '1px dashed var(--border)',
          borderRadius: 'var(--radius-lg)', marginBottom: '1.5rem',
        }}>
          <p style={{ fontSize: 15, color: 'var(--text-secondary)', margin: '0 0 12px', lineHeight: 1.6 }}>
            Nothing you're saving for yet.
          </p>
          <a href="/goals" style={{
            fontSize: 13, color: 'var(--accent-purple)', fontWeight: 600,
            textDecoration: 'none',
            padding: '8px 16px',
            background: 'var(--accent-purple-muted)',
            borderRadius: 20, display: 'inline-block',
          }}>
            Create a Goal →
          </a>
        </div>
      )}

      {/* Savings Garden */}
      {(totalSaved > 0 || state.goals.length > 0) && (
        <SavingsGarden totalSaved={totalSaved} />
      )}

      {/* Quick stats — only with spending data */}
      {monthlyExpenses > 0 && (
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginTop: '1.5rem',
        }}>
          {[
            { label: 'Spent this month', value: formatCurrency(monthlyExpenses), color: 'var(--accent-red)' },
            { label: 'Saved this month', value: formatCurrency(monthlySaved), color: 'var(--accent-green)' },
          ].map(({ label, value, color }) => (
            <div key={label} style={{
              padding: '12px 14px', background: 'var(--bg-elevated)',
              border: '1px solid var(--border)', borderRadius: 'var(--radius-md)',
            }}>
              <p style={{ fontSize: 11, color: 'var(--text-disabled)', margin: '0 0 4px' }}>{label}</p>
              <p style={{ fontSize: 18, fontWeight: 700, color, margin: 0 }}>{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* First-time empty nudge */}
      {!hasAnyData && (
        <div style={{
          textAlign: 'center', padding: '2rem 1rem',
          color: 'var(--text-disabled)', fontSize: 13,
        }}>
          <p style={{ margin: 0, lineHeight: 1.8 }}>
            Use the buttons above to record your spending,<br />income, or add to a savings goal.
          </p>
        </div>
      )}

      {/* Modals */}
      {showExpense && <AddExpenseModal isOpen={showExpense} onClose={() => setShowExpense(false)} />}
      {showIncome && <AddIncomeModal isOpen={showIncome} onClose={() => setShowIncome(false)} />}
      {showSaving && <AddSavingModal isOpen={showSaving} onClose={() => setShowSaving(false)} />}
    </div>
  );
};

export default Home;
