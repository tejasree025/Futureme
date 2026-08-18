import React, { useState, useMemo } from 'react';
import { LogOut, Trash2, RefreshCw, ChevronRight, Shield, Settings2, BarChart3, UserCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../auth/AuthContext';
import { Modal } from '../components/ui/Modal';
import { DEMO_STATE } from '../data/mockData';
import {
  formatCurrencyFull, formatCurrency,
  getSavingsRate, detectMoneyLeaks, getSpendingByCategory,
} from '../utils/calculations';

// ============================================
// SAVINGS GARDEN (full version for Me page)
// ============================================
const GARDEN_STAGES = [
  { min: 0, emoji: '🌰', label: 'A seed', desc: 'Every journey starts somewhere.' },
  { min: 500, emoji: '🌱', label: 'Just sprouting', desc: 'Something small is growing.' },
  { min: 2000, emoji: '🪴', label: 'Growing nicely', desc: 'You\'re building a habit.' },
  { min: 5000, emoji: '🌿', label: 'Getting there', desc: 'Consistency is paying off.' },
  { min: 10000, emoji: '🌳', label: 'A real tree', desc: 'This is something to be proud of.' },
  { min: 25000, emoji: '🌲', label: 'Flourishing', desc: 'Future you is very happy.' },
  { min: 50000, emoji: '🌳✨', label: 'Something beautiful', desc: 'You\'ve built something real.' },
];

const SavingsGardenFull: React.FC<{ totalSaved: number }> = ({ totalSaved }) => {
  const stage = [...GARDEN_STAGES].reverse().find(s => totalSaved >= s.min) || GARDEN_STAGES[0];
  const nextStage = GARDEN_STAGES.find(s => s.min > totalSaved);
  const toNext = nextStage ? nextStage.min - totalSaved : 0;
  const pct = nextStage
    ? ((totalSaved - (GARDEN_STAGES[GARDEN_STAGES.indexOf(stage)] || { min: 0 }).min) / (nextStage.min - (stage.min))) * 100
    : 100;

  return (
    <div style={{ padding: '1.25rem', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', marginBottom: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
        <span style={{ fontSize: 40 }}>{stage.emoji}</span>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 2px' }}>{stage.label}</p>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>{stage.desc}</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent-green)', margin: 0 }}>{formatCurrencyFull(totalSaved)}</p>
          <p style={{ fontSize: 11, color: 'var(--text-disabled)', margin: 0 }}>total saved</p>
        </div>
      </div>
      {toNext > 0 && (
        <>
          <div style={{ height: 6, background: 'var(--bg-base)', borderRadius: 3, overflow: 'hidden', marginBottom: 6 }}>
            <div style={{ height: '100%', width: `${Math.min(pct, 100)}%`, background: 'var(--accent-green)', borderRadius: 3, transition: 'width 0.5s ease' }} />
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: 0 }}>
            {formatCurrency(toNext)} more to "{nextStage?.label}"
          </p>
        </>
      )}
    </div>
  );
};

// ============================================
// SETTING ROW
// ============================================
const SettingRow: React.FC<{
  label: string;
  value: string;
  onEdit: () => void;
}> = ({ label, value, onEdit }) => (
  <div
    onClick={onEdit}
    style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '14px 16px', cursor: 'pointer',
      borderBottom: '1px solid var(--border)',
      transition: 'background 0.1s',
    }}
    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = 'var(--bg-hover)'; }}
    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
  >
    <div>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>{label}</p>
      <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', margin: '2px 0 0' }}>{value}</p>
    </div>
    <ChevronRight size={16} color="var(--text-disabled)" />
  </div>
);

// ============================================
// QUICK INSIGHTS (brief patterns)
// ============================================
const QuickInsights: React.FC = () => {
  const { state } = useApp();
  const leaks = useMemo(() => detectMoneyLeaks(state.transactions), [state.transactions]);
  const categorySpend = useMemo(() => getSpendingByCategory(state.transactions), [state.transactions]);
  const topCat = categorySpend.length > 0 ? categorySpend[0] : null;
  const savingsRate = useMemo(() => getSavingsRate(state.transactions), [state.transactions]);

  const insights: { emoji: string; text: string }[] = [];

  if (topCat) insights.push({ emoji: '📌', text: `Biggest category: ${topCat.name} (${formatCurrencyFull(topCat.value)})` });
  if (savingsRate > 0) insights.push({ emoji: '💰', text: `Savings rate: ${savingsRate.toFixed(0)}%` });
  const smallLeaks = leaks.find(l => l.type === 'small_purchases');
  if (smallLeaks) insights.push({ emoji: '🔍', text: `${smallLeaks.count} small purchases added up to ${formatCurrencyFull(smallLeaks.monthlyImpact)}` });
  const deliveryLeak = leaks.find(l => l.type === 'food_delivery');
  if (deliveryLeak) insights.push({ emoji: '🛵', text: deliveryLeak.description });

  if (state.transactions.length < 5) {
    return (
      <p style={{ fontSize: 13, color: 'var(--text-disabled)', lineHeight: 1.6, padding: '0.5rem 0' }}>
        I need a little more history before I can spot patterns.
      </p>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {insights.map((ins, i) => (
        <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <span style={{ fontSize: 16, flexShrink: 0 }}>{ins.emoji}</span>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>{ins.text}</p>
        </div>
      ))}
    </div>
  );
};

// ============================================
// EDIT SETTING MODAL
// ============================================
const EditSettingModal: React.FC<{
  label: string;
  currentValue: string | number;
  type?: 'text' | 'number' | 'currency';
  onSave: (val: string) => void;
  onClose: () => void;
}> = ({ label, currentValue, type = 'text', onSave, onClose }) => {
  const [val, setVal] = useState(String(currentValue));

  const handleSave = () => {
    onSave(val);
    onClose();
  };

  const fmt = (v: string) => {
    if (type !== 'currency') return v;
    const n = v.replace(/[^\d]/g, '');
    return n ? parseInt(n).toLocaleString('en-IN') : '';
  };

  return (
    <Modal isOpen={true} title={`Edit ${label}`} onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ position: 'relative' }}>
          {type === 'currency' && (
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-disabled)', fontSize: 16 }}>₹</span>
          )}
          <input
            autoFocus
            type={type === 'currency' ? 'text' : type}
            value={val}
            onChange={e => setVal(type === 'currency' ? fmt(e.target.value) : e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSave()}
            style={{
              width: '100%',
              paddingLeft: type === 'currency' ? 30 : 14,
              paddingRight: 14, height: 48,
              background: 'var(--bg-elevated)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)', color: 'var(--text-primary)',
              fontSize: 18, fontWeight: 600, outline: 'none',
            }}
            onFocus={e => { e.target.style.borderColor = 'var(--accent-purple)'; }}
            onBlur={e => { e.target.style.borderColor = 'var(--border)'; }}
          />
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, height: 44, background: 'none', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)', cursor: 'pointer' }}>Cancel</button>
          <button onClick={handleSave} style={{ flex: 2, height: 44, background: 'var(--accent-purple)', border: 'none', borderRadius: 'var(--radius-md)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Save</button>
        </div>
      </div>
    </Modal>
  );
};

// ============================================
// ME PAGE
// ============================================
const Me: React.FC = () => {
  const { state, dispatch, resetAllData, updateSettings } = useApp();
  const { user, logout, deleteAccount, isFirebaseReady } = useAuth();

  const [editField, setEditField] = useState<null | { label: string; key: string; value: string | number; type: 'text' | 'number' | 'currency' }>(null);
  const [showLogout, setShowLogout] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [showDemoWarning, setShowDemoWarning] = useState(false);

  const totalSaved = useMemo(() => state.goals.reduce((s, g) => s + g.currentAmount, 0), [state.goals]);
  const savingsRate = useMemo(() => getSavingsRate(state.transactions), [state.transactions]);

  const handleSaveSetting = (key: string, val: string) => {
    if (key === 'name') { updateSettings({ name: val }); return; }
    const num = parseFloat(val.replace(/,/g, ''));
    if (isNaN(num)) return;
    if (key === 'monthlyIncome') updateSettings({ monthlyIncome: num });
    if (key === 'emergencyReserve') updateSettings({ emergencyReserve: num });
    if (key === 'savingsGoalPercentage') updateSettings({ savingsGoalPercentage: num });
  };

  const handleLoadDemo = () => {
    dispatch({ type: 'LOAD_DEMO_DATA', payload: DEMO_STATE });
    setShowDemoWarning(false);
  };

  const handleLogout = async () => {
    if (isFirebaseReady) await logout();
    setShowLogout(false);
  };

  const handleDeleteAccount = async () => {
    resetAllData();
    if (isFirebaseReady) await deleteAccount();
    setShowDelete(false);
  };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--text-primary)', margin: '0 0 4px' }}>
          Me
        </h1>
        {user?.phoneNumber && (
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: 0 }}>
            {user.phoneNumber}
          </p>
        )}
      </div>

      {/* Savings Garden */}
      <SavingsGardenFull totalSaved={totalSaved} />

      {/* Quick stats */}
      {state.transactions.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: '1rem' }}>
          <div style={{ padding: '12px 14px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
            <p style={{ fontSize: 11, color: 'var(--text-disabled)', margin: '0 0 2px' }}>SAVINGS RATE</p>
            <p style={{ fontSize: 20, fontWeight: 800, color: savingsRate >= 20 ? 'var(--accent-green)' : 'var(--accent-amber)', margin: 0 }}>{savingsRate.toFixed(0)}%</p>
          </div>
          <div style={{ padding: '12px 14px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
            <p style={{ fontSize: 11, color: 'var(--text-disabled)', margin: '0 0 2px' }}>GOALS</p>
            <p style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>{state.goals.length}</p>
          </div>
        </div>
      )}

      {/* Patterns / Insights */}
      <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <BarChart3 size={16} color="var(--accent-purple)" />
          <p style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-disabled)', margin: 0 }}>Patterns</p>
        </div>
        <QuickInsights />
      </div>

      {/* Settings */}
      <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', marginBottom: '1.5rem', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
          <Settings2 size={16} color="var(--accent-purple)" />
          <p style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-disabled)', margin: 0 }}>Settings</p>
        </div>
        <SettingRow label="Your name" value={state.settings.name || 'Not set'} onEdit={() => setEditField({ label: 'name', key: 'name', value: state.settings.name, type: 'text' })} />
        <SettingRow label="Monthly income" value={state.settings.monthlyIncome > 0 ? formatCurrencyFull(state.settings.monthlyIncome) : 'Not set'} onEdit={() => setEditField({ label: 'monthly income', key: 'monthlyIncome', value: state.settings.monthlyIncome, type: 'currency' })} />
        <SettingRow label="Protected money" value={state.settings.emergencyReserve > 0 ? formatCurrencyFull(state.settings.emergencyReserve) : 'Not set'} onEdit={() => setEditField({ label: 'protected money', key: 'emergencyReserve', value: state.settings.emergencyReserve, type: 'currency' })} />
        <SettingRow label="Savings goal" value={`${state.settings.savingsGoalPercentage}% of income`} onEdit={() => setEditField({ label: 'savings goal %', key: 'savingsGoalPercentage', value: state.settings.savingsGoalPercentage, type: 'number' })} />
      </div>

      {/* Data actions */}
      <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', marginBottom: '1.5rem', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
          <Shield size={16} color="var(--accent-purple)" />
          <p style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-disabled)', margin: 0 }}>Data</p>
        </div>

        {/* Load demo data */}
        <button
          onClick={() => setShowDemoWarning(true)}
          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', background: 'none', border: 'none', borderBottom: '1px solid var(--border)', cursor: 'pointer', color: 'var(--text-primary)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-hover)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
        >
          <div style={{ textAlign: 'left' }}>
            <p style={{ fontSize: 14, fontWeight: 600, margin: 0 }}>Load demo data</p>
            <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: '2px 0 0' }}>For exploring — replaces your current data</p>
          </div>
          <RefreshCw size={16} color="var(--text-disabled)" />
        </button>

        {/* Reset */}
        <button
          onClick={() => setShowReset(true)}
          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent-red)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-hover)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
        >
          <div style={{ textAlign: 'left' }}>
            <p style={{ fontSize: 14, fontWeight: 600, margin: 0 }}>Reset all my data</p>
            <p style={{ fontSize: 12, color: 'var(--accent-red)', opacity: 0.7, margin: '2px 0 0' }}>Permanently clears all transactions, goals, and settings</p>
          </div>
          <Trash2 size={16} />
        </button>
      </div>

      {/* Account */}
      <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '2rem' }}>
        <button
          id="logout-btn"
          onClick={() => setShowLogout(true)}
          style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', background: 'none', border: 'none', borderBottom: '1px solid var(--border)', cursor: 'pointer', color: 'var(--text-secondary)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-hover)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
        >
          <LogOut size={16} />
          <span style={{ fontSize: 14, fontWeight: 500 }}>Log out</span>
        </button>
        <button
          onClick={() => setShowDelete(true)}
          style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent-red)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-hover)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
        >
          <UserCircle size={16} />
          <span style={{ fontSize: 14, fontWeight: 500 }}>Delete my account</span>
        </button>
      </div>

      {/* EDIT MODAL */}
      {editField && (
        <EditSettingModal
          label={editField.label}
          currentValue={editField.value}
          type={editField.type}
          onSave={val => handleSaveSetting(editField.key, val)}
          onClose={() => setEditField(null)}
        />
      )}

      {/* LOGOUT CONFIRM */}
      {showLogout && (
        <Modal isOpen={true} title="Log out?" onClose={() => setShowLogout(false)}>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: '0 0 20px' }}>
            Your data stays safe. Log back in to access it.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setShowLogout(false)} style={{ flex: 1, height: 44, background: 'none', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)', cursor: 'pointer' }}>Cancel</button>
            <button onClick={handleLogout} style={{ flex: 1, height: 44, background: 'var(--accent-red)', border: 'none', borderRadius: 'var(--radius-md)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Log out</button>
          </div>
        </Modal>
      )}

      {/* DEMO DATA WARNING */}
      {showDemoWarning && (
        <Modal isOpen={true} title="Load demo data?" onClose={() => setShowDemoWarning(false)}>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: '0 0 6px' }}>
            This will replace your current data with example data for exploring FutureMe.
          </p>
          <p style={{ fontSize: 13, color: 'var(--accent-amber)', margin: '0 0 20px' }}>
            ⚠️ Your existing data will be lost.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setShowDemoWarning(false)} style={{ flex: 1, height: 44, background: 'none', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)', cursor: 'pointer' }}>Cancel</button>
            <button onClick={handleLoadDemo} style={{ flex: 1, height: 44, background: 'var(--accent-amber)', border: 'none', borderRadius: 'var(--radius-md)', color: '#000', fontWeight: 700, cursor: 'pointer' }}>Load Demo</button>
          </div>
        </Modal>
      )}

      {/* RESET CONFIRM */}
      {showReset && (
        <Modal isOpen={true} title="Reset all data?" onClose={() => setShowReset(false)}>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: '0 0 20px' }}>
            This permanently removes all your transactions, goals, and settings. This cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setShowReset(false)} style={{ flex: 1, height: 44, background: 'none', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)', cursor: 'pointer' }}>Cancel</button>
            <button onClick={() => { resetAllData(); setShowReset(false); }} style={{ flex: 1, height: 44, background: 'var(--accent-red)', border: 'none', borderRadius: 'var(--radius-md)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Reset Everything</button>
          </div>
        </Modal>
      )}

      {/* DELETE ACCOUNT CONFIRM */}
      {showDelete && (
        <Modal isOpen={true} title="Delete your account?" onClose={() => setShowDelete(false)}>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: '0 0 6px' }}>
            Delete your FutureMe account?
          </p>
          <p style={{ fontSize: 13, color: 'var(--accent-red)', margin: '0 0 20px' }}>
            This permanently removes your account and all financial data.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setShowDelete(false)} style={{ flex: 1, height: 44, background: 'none', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)', cursor: 'pointer' }}>Cancel</button>
            <button onClick={handleDeleteAccount} style={{ flex: 1, height: 44, background: 'var(--accent-red)', border: 'none', borderRadius: 'var(--radius-md)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Delete Everything</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Me;
