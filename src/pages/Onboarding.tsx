import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Plus, X, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Income, GoalPriority } from '../types';

// ============================================
// STEP INDICATOR
// ============================================
const StepDots: React.FC<{ total: number; current: number }> = ({ total, current }) => (
  <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: '2rem' }}>
    {Array.from({ length: total }, (_, i) => (
      <div key={i} style={{
        width: i === current ? 20 : 6, height: 6,
        borderRadius: 3,
        background: i === current ? 'var(--accent-purple)' : i < current ? 'var(--accent-purple-dim)' : 'var(--border)',
        transition: 'all 0.3s ease',
      }} />
    ))}
  </div>
);

// ============================================
// MINI GOAL FORM (inline, for onboarding)
// ============================================
interface QuickGoal {
  name: string;
  targetAmount: string;
  icon: string;
}

const GOAL_PRESETS = [
  { name: 'Emergency Fund', icon: '🛡️' },
  { name: 'Laptop', icon: '💻' },
  { name: 'Travel', icon: '✈️' },
  { name: 'Education', icon: '📚' },
  { name: 'Phone', icon: '📱' },
  { name: 'Custom', icon: '🎯' },
];

// ============================================
// ONBOARDING WIZARD
// ============================================
const Onboarding: React.FC = () => {
  const navigate = useNavigate();
  const { completeOnboarding, updateSettings, addGoal, addTransaction } = useApp();

  const [step, setStep] = useState(0);
  const TOTAL_STEPS = 5;

  // Step 1: Balance
  const [balance, setBalance] = useState('');
  const [balanceError, setBalanceError] = useState('');

  // Step 2: Income
  const [hasIncome, setHasIncome] = useState<boolean | null>(null);
  const [incomeAmount, setIncomeAmount] = useState('');
  const [incomeFrequency, setIncomeFrequency] = useState<'weekly' | 'monthly'>('monthly');

  // Step 3: Protected money
  const [protectedAmount, setProtectedAmount] = useState('');

  // Step 4: Goals
  const [goals, setGoals] = useState<QuickGoal[]>([]);
  const [addingGoal, setAddingGoal] = useState(false);
  const [newGoal, setNewGoal] = useState<QuickGoal>({ name: '', targetAmount: '', icon: '🎯' });

  // ============================================
  // NAVIGATION
  // ============================================
  const goNext = () => {
    if (step === 0) {
      const val = parseFloat(balance.replace(/,/g, ''));
      if (!balance || isNaN(val) || val < 0) {
        setBalanceError('Please enter a valid amount (can be 0 if starting fresh).');
        return;
      }
      setBalanceError('');
    }
    setStep(s => Math.min(s + 1, TOTAL_STEPS - 1));
  };

  const goBack = () => setStep(s => Math.max(s - 1, 0));

  // ============================================
  // FINISH
  // ============================================
  const handleFinish = () => {
    const balanceVal = parseFloat(balance.replace(/,/g, '')) || 0;
    const monthlyIncome = hasIncome && incomeAmount
      ? (incomeFrequency === 'weekly'
        ? parseFloat(incomeAmount) * 4.33
        : parseFloat(incomeAmount))
      : 0;
    const reserve = parseFloat(protectedAmount.replace(/,/g, '')) || 0;

    // Update settings with user's real data
    updateSettings({
      monthlyIncome: Math.round(monthlyIncome),
      emergencyReserve: reserve,
      name: '',
    });

    // Add opening balance as an income transaction
    if (balanceVal > 0) {
      const openingBalance: Income = {
        id: 'opening-' + Date.now(),
        type: 'income',
        amount: balanceVal,
        source: 'other',
        description: 'Opening balance',
        date: new Date().toISOString().split('T')[0],
        note: 'Set during onboarding',
        isRecurring: false,
      };
      addTransaction(openingBalance);
    }

    // Add user's goals
    goals.forEach(g => {
      const target = parseFloat(g.targetAmount.replace(/,/g, ''));
      if (g.name && target > 0) {
        addGoal({
          id: 'goal-' + Date.now() + Math.random().toString(36).slice(2),
          name: g.name,
          targetAmount: target,
          currentAmount: 0,
          targetDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          priority: 'medium' as GoalPriority,
          icon: g.icon,
          color: '#a78bfa',
          isCompleted: false,
          createdAt: new Date().toISOString(),
        });
      }
    });

    completeOnboarding();
    navigate('/', { replace: true });
  };


  // ============================================
  // FORMATTED NUMBER
  // ============================================
  const fmt = (v: string) => {
    const n = v.replace(/[^\d]/g, '');
    return n ? parseInt(n).toLocaleString('en-IN') : '';
  };

  const addGoalToList = () => {
    const target = parseFloat(newGoal.targetAmount.replace(/,/g, ''));
    if (!newGoal.name.trim() || !target || target <= 0) return;
    setGoals(g => [...g, newGoal]);
    setNewGoal({ name: '', targetAmount: '', icon: '🎯' });
    setAddingGoal(false);
  };

  // ============================================
  // RENDER
  // ============================================
  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-base)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1.5rem',
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <StepDots total={TOTAL_STEPS} current={step} />

        {/* ========== STEP 0: BALANCE ========== */}
        {step === 0 && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>🌙</div>
              <h2 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8, letterSpacing: '-0.02em' }}>
                Let's set up your money space
              </h2>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                This stays personal. Start with what you have right now.
              </p>
            </div>

            <label style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 8 }}>
              How much money do you have available right now?
            </label>
            <div style={{ position: 'relative', marginBottom: balanceError ? 8 : 20 }}>
              <span style={{
                position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                fontSize: 18, color: 'var(--text-disabled)', fontWeight: 600,
              }}>₹</span>
              <input
                type="text"
                inputMode="decimal"
                placeholder="0"
                value={balance}
                onChange={e => { setBalance(fmt(e.target.value)); setBalanceError(''); }}
                onKeyDown={e => e.key === 'Enter' && goNext()}
                autoFocus
                id="balance-input"
                style={{
                  width: '100%', height: 60, paddingLeft: 32, paddingRight: 14,
                  background: 'var(--bg-elevated)',
                  border: `1px solid ${balanceError ? 'var(--accent-red)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-primary)', fontSize: 24, fontWeight: 700,
                  outline: 'none', transition: 'border-color 0.15s',
                  letterSpacing: '-0.01em',
                }}
                onFocus={e => { if (!balanceError) e.target.style.borderColor = 'var(--accent-purple)'; }}
                onBlur={e => { if (!balanceError) e.target.style.borderColor = 'var(--border)'; }}
              />
            </div>
            {balanceError && (
              <p style={{ fontSize: 12, color: 'var(--accent-red)', marginBottom: 16 }}>{balanceError}</p>
            )}
            <p style={{ fontSize: 12, color: 'var(--text-disabled)', marginBottom: 24 }}>
              This is your starting point. You can update it anytime.
            </p>
          </div>
        )}

        {/* ========== STEP 1: INCOME ========== */}
        {step === 1 && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>💵</div>
              <h2 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8, letterSpacing: '-0.02em' }}>
                Do you receive money regularly?
              </h2>
            </div>

            <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
              {[true, false].map(val => (
                <button key={String(val)} onClick={() => setHasIncome(val)} style={{
                  flex: 1, height: 52,
                  background: hasIncome === val ? 'var(--accent-purple-muted)' : 'var(--bg-elevated)',
                  border: `1px solid ${hasIncome === val ? 'var(--accent-purple)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius-md)', cursor: 'pointer',
                  color: hasIncome === val ? 'var(--accent-purple)' : 'var(--text-secondary)',
                  fontSize: 15, fontWeight: 600, transition: 'all 0.15s',
                }}>
                  {val ? 'Yes' : 'No'}
                </button>
              ))}
            </div>

            {hasIncome === true && (
              <div>
                <label style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 8, display: 'block' }}>
                  How much do you usually receive?
                </label>
                <div style={{ position: 'relative', marginBottom: 14 }}>
                  <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 18, color: 'var(--text-disabled)', fontWeight: 600 }}>₹</span>
                  <input
                    type="text" inputMode="decimal"
                    placeholder="0"
                    value={incomeAmount}
                    onChange={e => setIncomeAmount(fmt(e.target.value))}
                    style={{
                      width: '100%', height: 52, paddingLeft: 32, paddingRight: 14,
                      background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)', color: 'var(--text-primary)',
                      fontSize: 20, fontWeight: 700, outline: 'none',
                    }}
                    onFocus={e => { e.target.style.borderColor = 'var(--accent-purple)'; }}
                    onBlur={e => { e.target.style.borderColor = 'var(--border)'; }}
                    id="income-input"
                  />
                </div>
                <label style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 8, display: 'block' }}>How often?</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {(['weekly', 'monthly'] as const).map(f => (
                    <button key={f} onClick={() => setIncomeFrequency(f)} style={{
                      flex: 1, height: 40,
                      background: incomeFrequency === f ? 'var(--accent-purple-muted)' : 'var(--bg-elevated)',
                      border: `1px solid ${incomeFrequency === f ? 'var(--accent-purple)' : 'var(--border)'}`,
                      borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                      color: incomeFrequency === f ? 'var(--accent-purple)' : 'var(--text-secondary)',
                      fontSize: 13, fontWeight: 600, transition: 'all 0.15s', textTransform: 'capitalize',
                    }}>
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========== STEP 2: PROTECTED MONEY ========== */}
        {step === 2 && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>🛡️</div>
              <h2 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8, letterSpacing: '-0.02em' }}>
                Is there money you don't want to touch?
              </h2>
            </div>

            <label style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600, marginBottom: 6, display: 'block' }}>
              Protected money
            </label>
            <div style={{ position: 'relative', marginBottom: 10 }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 18, color: 'var(--text-disabled)', fontWeight: 600 }}>₹</span>
              <input
                type="text" inputMode="decimal"
                placeholder="0"
                value={protectedAmount}
                onChange={e => setProtectedAmount(fmt(e.target.value))}
                style={{
                  width: '100%', height: 56, paddingLeft: 32, paddingRight: 14,
                  background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)', color: 'var(--text-primary)',
                  fontSize: 22, fontWeight: 700, outline: 'none',
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--accent-blue)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--border)'; }}
                id="protected-input"
              />
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-disabled)', lineHeight: 1.6 }}>
              Keep this amount aside for emergencies or things that matter. FutureMe will never count it as available spending money.
            </p>
            <p style={{ fontSize: 12, color: 'var(--text-disabled)', marginTop: 8 }}>Leave 0 to skip this for now.</p>
          </div>
        )}

        {/* ========== STEP 3: GOALS ========== */}
        {step === 3 && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>🎯</div>
              <h2 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8, letterSpacing: '-0.02em' }}>
                What are you saving for?
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Optional — you can add goals anytime.</p>
            </div>

            {/* Added goals */}
            {goals.map((g, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 14px', marginBottom: 8,
                background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 20 }}>{g.icon}</span>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{g.name}</p>
                    <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: 0 }}>₹{g.targetAmount}</p>
                  </div>
                </div>
                <button
                  onClick={() => setGoals(gs => gs.filter((_, j) => j !== i))}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-disabled)', padding: 4 }}
                >
                  <X size={14} />
                </button>
              </div>
            ))}

            {/* Inline goal form */}
            {addingGoal ? (
              <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--accent-purple)', borderRadius: 'var(--radius-md)', padding: 14, marginBottom: 8 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                  {GOAL_PRESETS.map(p => (
                    <button key={p.name} onClick={() => setNewGoal(g => ({ ...g, name: p.name === 'Custom' ? '' : p.name, icon: p.icon }))}
                      style={{
                        fontSize: 12, padding: '4px 10px',
                        background: newGoal.icon === p.icon ? 'var(--accent-purple-muted)' : 'var(--bg-base)',
                        border: `1px solid ${newGoal.icon === p.icon ? 'var(--accent-purple)' : 'var(--border)'}`,
                        borderRadius: 20, cursor: 'pointer',
                        color: newGoal.icon === p.icon ? 'var(--accent-purple)' : 'var(--text-secondary)',
                      }}>
                      {p.icon} {p.name}
                    </button>
                  ))}
                </div>
                <input
                  type="text" placeholder="Goal name"
                  value={newGoal.name}
                  onChange={e => setNewGoal(g => ({ ...g, name: e.target.value }))}
                  style={{ width: '100%', marginBottom: 8, padding: '8px 12px', background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontSize: 14, outline: 'none' }}
                  onFocus={e => { e.target.style.borderColor = 'var(--accent-purple)'; }}
                  onBlur={e => { e.target.style.borderColor = 'var(--border)'; }}
                />
                <div style={{ position: 'relative', marginBottom: 10 }}>
                  <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: 'var(--text-disabled)' }}>₹</span>
                  <input
                    type="text" inputMode="decimal" placeholder="Target amount"
                    value={newGoal.targetAmount}
                    onChange={e => setNewGoal(g => ({ ...g, targetAmount: fmt(e.target.value) }))}
                    style={{ width: '100%', paddingLeft: 26, paddingRight: 10, height: 38, background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontSize: 14, outline: 'none' }}
                    onFocus={e => { e.target.style.borderColor = 'var(--accent-purple)'; }}
                    onBlur={e => { e.target.style.borderColor = 'var(--border)'; }}
                  />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => { setAddingGoal(false); setNewGoal({ name: '', targetAmount: '', icon: '🎯' }); }}
                    style={{ flex: 1, height: 36, background: 'none', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 13 }}>
                    Cancel
                  </button>
                  <button onClick={addGoalToList}
                    style={{ flex: 1, height: 36, background: 'var(--accent-purple)', border: 'none', borderRadius: 'var(--radius-sm)', color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
                    Add Goal
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setAddingGoal(true)}
                style={{
                  width: '100%', height: 48,
                  background: 'transparent', border: '1px dashed var(--border)',
                  borderRadius: 'var(--radius-md)', cursor: 'pointer',
                  color: 'var(--text-secondary)', fontSize: 14,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  marginBottom: 8, transition: 'all 0.15s',
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--accent-purple)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)'; }}
              >
                <Plus size={16} /> Add a Goal
              </button>
            )}
          </div>
        )}

        {/* ========== STEP 4: SUMMARY ========== */}
        {step === 4 && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>✨</div>
              <h2 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8, letterSpacing: '-0.02em' }}>
                You're ready.
              </h2>
            </div>

            <div style={{ background: 'var(--bg-elevated)', borderRadius: 'var(--radius-lg)', padding: '1.25rem', marginBottom: 24 }}>
              {balance && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>You have</span>
                  <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>₹{balance}</span>
                </div>
              )}
              {hasIncome && incomeAmount && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: protectedAmount ? '1px solid var(--border)' : 'none' }}>
                  <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Receiving {incomeFrequency}</span>
                  <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent-green)' }}>₹{incomeAmount}</span>
                </div>
              )}
              {protectedAmount && parseFloat(protectedAmount.replace(/,/g, '')) > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: goals.length > 0 ? '1px solid var(--border)' : 'none' }}>
                  <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Protected</span>
                  <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent-blue)' }}>₹{protectedAmount}</span>
                </div>
              )}
              {goals.length > 0 && (
                <div style={{ padding: '10px 0' }}>
                  <span style={{ fontSize: 14, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>You're saving for</span>
                  {goals.map((g, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' }}>
                      <span>{g.icon}</span>
                      <span style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 500 }}>{g.name}</span>
                      <span style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--text-disabled)' }}>₹{g.targetAmount}</span>
                    </div>
                  ))}
                </div>
              )}
              {!balance && !hasIncome && !protectedAmount && goals.length === 0 && (
                <p style={{ textAlign: 'center', color: 'var(--text-disabled)', fontSize: 14 }}>
                  You can set everything up inside FutureMe.
                </p>
              )}
            </div>

            <p style={{ fontSize: 14, color: 'var(--text-secondary)', textAlign: 'center', marginBottom: 24, lineHeight: 1.6 }}>
              Let's see what Future Me can do. 🌱
            </p>
          </div>
        )}

        {/* ========== NAVIGATION ========== */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {step > 0 && (
            <button
              onClick={goBack}
              style={{
                width: 48, height: 52, flexShrink: 0,
                background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)', cursor: 'pointer',
                color: 'var(--text-secondary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <ArrowLeft size={18} />
            </button>
          )}

          {step < TOTAL_STEPS - 1 ? (
            <button
              onClick={goNext}
              style={{
                flex: 1, height: 52,
                background: 'var(--accent-purple)',
                border: 'none', borderRadius: 'var(--radius-md)',
                color: '#fff', fontSize: 15, fontWeight: 700,
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                transition: 'all 0.15s',
              }}
              id="onboard-next-btn"
            >
              Continue <ArrowRight size={18} />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              style={{
                flex: 1, height: 52,
                background: 'var(--accent-green)',
                border: 'none', borderRadius: 'var(--radius-md)',
                color: '#fff', fontSize: 15, fontWeight: 700,
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                transition: 'all 0.15s',
              }}
              id="enter-futureme-btn"
            >
              <Check size={18} /> Enter FutureMe
            </button>
          )}
        </div>

        {/* Skip option (steps 1-3 only) */}
        {step > 0 && step < TOTAL_STEPS - 1 && (
          <p style={{ textAlign: 'center', marginTop: 14 }}>
            <button
              onClick={goNext}
              style={{ background: 'none', border: 'none', color: 'var(--text-disabled)', cursor: 'pointer', fontSize: 13 }}
            >
              Skip for now
            </button>
          </p>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
