import React, { useMemo } from 'react';
import { TrendingUp, TrendingDown, Calendar, Target, Shield, Flame, Info } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProgressBar } from '../ui/ProgressBar';
import { Badge } from '../ui/Badge';
import {
  formatCurrencyFull,
  formatCurrency,
  getGreeting,
  getFullDate,
  getRawBalance,
  getMonthlyExpenses,
  getMonthlySavings,
  getMonthlyIncome,
  calculateSafeToSpend,
} from '../../utils/calculations';

// ============================================
// GREETING HEADER
// ============================================
export const GreetingHeader: React.FC = () => {
  const { state } = useApp();
  const greeting = getGreeting();
  const dateStr = getFullDate();



  return (
    <div style={{ marginBottom: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: 4 }}>
            {greeting}, {state.settings.name} 👋
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{dateStr}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {state.streak.currentStreak > 0 && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '6px 12px',
              background: 'var(--accent-amber-muted)',
              border: '1px solid rgba(251,191,36,0.3)',
              borderRadius: 'var(--radius-full)',
            }}>
              <Flame size={14} color="var(--accent-amber)" />
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent-amber)' }}>
                {state.streak.currentStreak} day streak
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================
// BALANCE HERO CARD
// ============================================
export const BalanceCard: React.FC = () => {
  const { state } = useApp();

  const balance = useMemo(() => getRawBalance(state.transactions), [state.transactions]);
  const monthlyIncome = useMemo(() => getMonthlyIncome(state.transactions), [state.transactions]);
  const monthlyExpenses = useMemo(() => getMonthlyExpenses(state.transactions), [state.transactions]);
  const monthlySavings = useMemo(() => getMonthlySavings(state.transactions), [state.transactions]);

  const lastMonthExpenses = 32800;
  const expenseChange = ((monthlyExpenses - lastMonthExpenses) / lastMonthExpenses) * 100;

  const stats = [
    {
      label: 'Monthly Income',
      value: formatCurrencyFull(monthlyIncome),
      change: null,
      color: 'var(--accent-green)',
      icon: TrendingUp,
    },
    {
      label: 'Monthly Spent',
      value: formatCurrencyFull(monthlyExpenses),
      change: expenseChange,
      color: 'var(--accent-red)',
      icon: TrendingDown,
    },
    {
      label: 'Saved this month',
      value: formatCurrencyFull(monthlySavings),
      change: null,
      color: 'var(--accent-purple)',
      icon: Target,
    },
  ];

  return (
    <div style={{
      background: 'linear-gradient(135deg, #1a2235 0%, #1e2940 100%)',
      border: '1px solid var(--border-strong)',
      borderRadius: 'var(--radius-xl)',
      padding: '1.75rem',
      marginBottom: '1.5rem',
    }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <p style={{ fontSize: 12, color: 'var(--text-disabled)', letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 600, marginBottom: 6 }}>
          Current Balance
        </p>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
          <span style={{
            fontSize: 40, fontWeight: 800, color: 'var(--text-primary)',
            letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums',
          }}>
            {formatCurrencyFull(balance)}
          </span>
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
          Your money is{' '}
          <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>looking good</span>
          {' '}this month.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 12,
      }}>
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} style={{
              background: 'rgba(255,255,255,0.04)',
              borderRadius: 'var(--radius-md)',
              padding: '12px',
              border: '1px solid rgba(255,255,255,0.06)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <Icon size={12} color={stat.color} />
                <span style={{ fontSize: 11, color: 'var(--text-disabled)', fontWeight: 500 }}>
                  {stat.label}
                </span>
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: stat.color, fontVariantNumeric: 'tabular-nums' }}>
                {stat.value}
              </div>
              {stat.change !== null && (
                <div style={{ fontSize: 11, color: stat.change > 0 ? 'var(--accent-red)' : 'var(--accent-green)', marginTop: 2, fontWeight: 500 }}>
                  {stat.change > 0 ? '↑' : '↓'} {Math.abs(stat.change).toFixed(1)}% vs last month
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================
// FUTURE ME FUND CARD
// ============================================
export const FutureMeFundCard: React.FC = () => {
  const { state } = useApp();

  // Use the primary goal (highest priority incomplete goal)
  const primaryGoal = state.goals
    .filter(g => !g.isCompleted)
    .sort((a, b) => {
      const order = { critical: 0, high: 1, medium: 2, low: 3 };
      return order[a.priority] - order[b.priority];
    })[0];

  if (!primaryGoal) {
    return (
      <div className="card" style={{ marginBottom: '1.5rem', textAlign: 'center', padding: '2rem' }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>🎯</div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>No active goals yet.</p>
        <p style={{ color: 'var(--text-disabled)', fontSize: 13 }}>Create your first savings goal to track progress.</p>
      </div>
    );
  }

  const totalSaved = state.goals.reduce((sum, g) => sum + g.currentAmount, 0);
  const totalTarget = state.goals.reduce((sum, g) => sum + g.targetAmount, 0);
  const pct = Math.min((totalSaved / totalTarget) * 100, 100);

  const targetDate = new Date(primaryGoal.targetDate);
  const targetMonthYear = targetDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  // Estimate at current rate
  const thisMonthSavings = getMonthlySavings(state.transactions);
  const monthlyContrib = thisMonthSavings || 8500; // fallback
  const remainingForPrimary = primaryGoal.targetAmount - primaryGoal.currentAmount;
  const monthsNeeded = monthlyContrib > 0 ? remainingForPrimary / monthlyContrib : 999;
  const estimatedDate = new Date();
  estimatedDate.setMonth(estimatedDate.getMonth() + Math.ceil(monthsNeeded));

  return (
    <div style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-xl)',
      padding: '1.5rem',
      marginBottom: '1.5rem',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
        <div>
          <p style={{ fontSize: 11, color: 'var(--text-disabled)', letterSpacing: '0.07em', textTransform: 'uppercase', fontWeight: 600, marginBottom: 4 }}>
            Future Me Fund
          </p>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            {primaryGoal.icon} {primaryGoal.name}
          </h2>
        </div>
        <Badge variant="purple">{primaryGoal.priority}</Badge>
      </div>

      {/* Amounts */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 12 }}>
        <span style={{ fontSize: 28, fontWeight: 800, color: 'var(--accent-purple)', fontVariantNumeric: 'tabular-nums' }}>
          {formatCurrencyFull(primaryGoal.currentAmount)}
        </span>
        <span style={{ fontSize: 16, color: 'var(--text-disabled)' }}>
          / {formatCurrencyFull(primaryGoal.targetAmount)}
        </span>
      </div>

      {/* Progress */}
      <ProgressBar
        value={(primaryGoal.currentAmount / primaryGoal.targetAmount) * 100}
        color="var(--accent-purple)"
        height={8}
        className="mb-3"
      />

      {/* Stats row */}
      <div style={{ display: 'flex', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
        <div>
          <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--accent-purple)' }}>
            {Math.round((primaryGoal.currentAmount / primaryGoal.targetAmount) * 100)}%
          </span>
          <span style={{ fontSize: 12, color: 'var(--text-disabled)', marginLeft: 4 }}>complete</span>
        </div>
        <div style={{ width: 1, background: 'var(--border)' }} />
        <div>
          <Calendar size={12} color="var(--text-disabled)" style={{ display: 'inline', marginRight: 4 }} />
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Target: <strong style={{ color: 'var(--text-primary)' }}>{targetMonthYear}</strong></span>
        </div>
        <div>
          <TrendingUp size={12} color="var(--accent-green)" style={{ display: 'inline', marginRight: 4 }} />
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Est: <strong style={{ color: 'var(--accent-green)' }}>
              {estimatedDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </strong>
          </span>
        </div>
      </div>

      {/* All goals total */}
      {state.goals.length > 1 && (
        <div style={{
          marginTop: 16,
          padding: '10px 14px',
          background: 'var(--bg-base)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>All goals combined</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
              {formatCurrency(totalSaved)} / {formatCurrency(totalTarget)}
            </span>
          </div>
          <ProgressBar value={pct} color="var(--accent-green)" height={4} />
        </div>
      )}
    </div>
  );
};

// ============================================
// SAFE TO SPEND WIDGET
// ============================================
export const SafeToSpendWidget: React.FC = () => {
  const { state } = useApp();

  const breakdown = useMemo(
    () => calculateSafeToSpend(state.transactions, state.goals, state.settings),
    [state.transactions, state.goals, state.settings]
  );

  const [showBreakdown, setShowBreakdown] = React.useState(false);

  return (
    <div style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-xl)',
      padding: '1.5rem',
      marginBottom: '1.5rem',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <div>
          <p style={{ fontSize: 11, color: 'var(--text-disabled)', letterSpacing: '0.07em', textTransform: 'uppercase', fontWeight: 600, marginBottom: 4 }}>
            Safe to spend today
          </p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 36, fontWeight: 800, color: 'var(--accent-green)', letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>
              {formatCurrencyFull(breakdown.safePerDay)}
            </span>
            <span style={{ fontSize: 14, color: 'var(--text-disabled)' }}>/day</span>
          </div>
        </div>
        <Shield size={20} color="var(--accent-green)" style={{ opacity: 0.7, marginTop: 4 }} />
      </div>

      <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 12 }}>
        You can spend around{' '}
        <strong style={{ color: 'var(--accent-green)' }}>{formatCurrencyFull(breakdown.safePerDay)}</strong>
        {' '}today and still stay on track.
        {' '}<span style={{ color: 'var(--text-disabled)' }}>({breakdown.remainingDays} days remaining this month)</span>
      </p>

      {/* Why button */}
      <button
        className="btn btn-ghost btn-sm"
        onClick={() => setShowBreakdown(!showBreakdown)}
        style={{ marginBottom: showBreakdown ? 12 : 0 }}
        id="safe-spend-why"
      >
        <Info size={13} />
        {showBreakdown ? 'Hide' : 'Why?'}
      </button>

      {showBreakdown && (
        <div style={{
          background: 'var(--bg-base)',
          borderRadius: 'var(--radius-md)',
          padding: '14px',
          border: '1px solid var(--border)',
          fontSize: 13,
        }}>
          <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 10 }}>How we calculated this:</p>
          {[
            { label: 'Current balance', value: breakdown.currentBalance, sign: '' },
            { label: 'Reserved for goals', value: breakdown.reservedForGoals, sign: '−' },
            { label: 'Emergency reserve', value: breakdown.emergencyReserve, sign: '−' },
            { label: 'Expected remaining expenses', value: breakdown.plannedExpenses, sign: '−' },
          ].map((row, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, color: row.sign ? 'var(--accent-red)' : 'var(--text-secondary)' }}>
              <span>{row.sign} {row.label}</span>
              <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>
                {row.sign}{formatCurrencyFull(row.value)}
              </span>
            </div>
          ))}
          <div style={{ height: 1, background: 'var(--border)', margin: '8px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: 'var(--accent-green)' }}>
            <span>= Safe pool</span>
            <span>{formatCurrencyFull(breakdown.safePool)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, color: 'var(--text-secondary)', fontSize: 12 }}>
            <span>÷ {breakdown.remainingDays} days remaining</span>
            <span style={{ fontWeight: 600, color: 'var(--accent-green)' }}>= {formatCurrencyFull(breakdown.safePerDay)}/day</span>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================
// RECENT ACTIVITY
// ============================================
const categoryEmojis: Record<string, string> = {
  food: '🍜', transport: '🚗', shopping: '🛍️', entertainment: '🎭',
  education: '📚', health: '💊', subscriptions: '🔄', utilities: '💡',
  travel: '✈️', other: '📦',
};

export const RecentActivity: React.FC = () => {
  const { state } = useApp();

  const recent = [...state.transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  if (recent.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
        <p style={{ color: 'var(--text-disabled)', fontSize: 14 }}>No transactions yet.</p>
      </div>
    );
  }

  return (
    <div>
      <p style={{ fontSize: 11, color: 'var(--text-disabled)', letterSpacing: '0.07em', textTransform: 'uppercase', fontWeight: 600, marginBottom: 12 }}>
        Recent Activity
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {recent.map(t => {
          const isIncome = t.type === 'income';
          const isSaving = t.type === 'saving';
          const emoji = t.type === 'expense'
            ? categoryEmojis[(t as any).category] || '📦'
            : isSaving ? '💰' : '💵';
          const color = isIncome ? 'var(--accent-green)' : isSaving ? 'var(--accent-purple)' : 'var(--accent-red)';
          const sign = isIncome ? '+' : isSaving ? '→' : '−';

          return (
            <div
              key={t.id}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                transition: 'background 0.15s ease',
                cursor: 'default',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-surface)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <div style={{
                width: 36, height: 36, borderRadius: 'var(--radius-sm)',
                background: isIncome ? 'var(--accent-green-muted)' : isSaving ? 'var(--accent-purple-muted)' : 'rgba(255,255,255,0.05)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, flexShrink: 0,
              }}>
                {emoji}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {t.description}
                </p>
                <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: 0 }}>
                  {new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  {t.type === 'expense' && (t as any).category && (
                    <> · {(t as any).category}</>
                  )}
                </p>
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color, fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                {sign}₹{t.amount.toLocaleString('en-IN')}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================
// SAVINGS GARDEN
// ============================================
export const SavingsGarden: React.FC = () => {
  const { state } = useApp();
  const totalSaved = state.goals.reduce((sum, g) => sum + g.currentAmount, 0);

  const stages = [
    { min: 0, max: 999, emoji: '🌱', label: 'Seed', desc: 'Just started!' },
    { min: 1000, max: 2999, emoji: '🌿', label: 'Sprout', desc: 'Growing steadily' },
    { min: 3000, max: 4999, emoji: '🪴', label: 'Small Plant', desc: 'Taking shape' },
    { min: 5000, max: 9999, emoji: '🌳', label: 'Tree', desc: 'Looking strong' },
    { min: 10000, max: 49999, emoji: '🌸', label: 'Flowering Tree', desc: 'In full bloom' },
    { min: 50000, max: Infinity, emoji: '🌲', label: 'Forest', desc: 'Truly thriving' },
  ];

  const stage = stages.find(s => totalSaved >= s.min && totalSaved <= s.max) || stages[0];

  return (
    <div style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-xl)',
      padding: '1.5rem',
      textAlign: 'center',
    }}>
      <p style={{ fontSize: 11, color: 'var(--text-disabled)', letterSpacing: '0.07em', textTransform: 'uppercase', fontWeight: 600, marginBottom: 12 }}>
        Savings Garden
      </p>
      <div style={{ fontSize: 56, marginBottom: 8, lineHeight: 1.2 }} className="animate-pulse-glow">
        {stage.emoji}
      </div>
      <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent-green)', marginBottom: 2 }}>
        {stage.label}
      </div>
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
        {stage.desc}
      </div>
      <div style={{ fontSize: 13, color: 'var(--text-disabled)' }}>
        Total saved: <strong style={{ color: 'var(--text-primary)' }}>{formatCurrencyFull(totalSaved)}</strong>
      </div>
    </div>
  );
};

// ============================================
// STREAK CARD
// ============================================
export const StreakCard: React.FC = () => {
  const { state } = useApp();
  const { currentStreak, longestStreak } = state.streak;

  const milestones = [3, 7, 14, 30, 60, 100];
  const nextMilestone = milestones.find(m => m > currentStreak) || 100;
  const prevMilestone = milestones.slice().reverse().find(m => m <= currentStreak) || 0;
  const progress = prevMilestone === nextMilestone
    ? 100
    : ((currentStreak - prevMilestone) / (nextMilestone - prevMilestone)) * 100;

  return (
    <div style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-xl)',
      padding: '1.5rem',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <Flame size={18} color="var(--accent-amber)" />
        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>Saving Streak</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 8 }}>
        <span style={{ fontSize: 32, fontWeight: 800, color: 'var(--accent-amber)' }}>{currentStreak}</span>
        <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>days</span>
      </div>
      <ProgressBar value={progress} color="var(--accent-amber)" height={4} className="mb-2" />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-disabled)' }}>
        <span>{currentStreak} days</span>
        <span>Next milestone: {nextMilestone} days 🎯</span>
      </div>
      <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-secondary)' }}>
        Best streak: <strong style={{ color: 'var(--accent-amber)' }}>{longestStreak} days</strong>
      </div>
    </div>
  );
};
