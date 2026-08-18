import React, { useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, Calendar, CheckCircle, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/ui/Modal';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Badge } from '../components/ui/Badge';
import { AddSavingModal } from '../components/modals/AddSavingModal';
import { formatCurrencyFull, formatCurrency, calculateGoalStats } from '../utils/calculations';
import type { SavingsGoal, GoalPriority } from '../types';

const priorityColors: Record<GoalPriority, string> = {
  critical: 'red', high: 'amber', medium: 'purple', low: 'gray',
};

// ============================================
// GOAL FORM (shared between add/edit)
// ============================================
const ICONS = ['💻', '🏖️', '🛡️', '📚', '🚗', '✈️', '🏠', '💍', '🎮', '🎸', '📸', '🎓', '💪', '🍕', '🏋️'];
const COLORS = ['#a78bfa', '#34d399', '#60a5fa', '#f472b6', '#fbbf24', '#f87171', '#2dd4bf', '#fb923c'];

interface GoalFormData {
  name: string;
  targetAmount: string;
  currentAmount: string;
  targetDate: string;
  priority: GoalPriority;
  icon: string;
  color: string;
  description: string;
}

const defaultForm = (): GoalFormData => ({
  name: '', targetAmount: '', currentAmount: '0',
  targetDate: (() => {
    const d = new Date(); d.setFullYear(d.getFullYear() + 1); return d.toISOString().split('T')[0];
  })(),
  priority: 'medium', icon: '🎯', color: '#a78bfa', description: '',
});

const GoalModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  initial?: SavingsGoal | null;
  onSave: (goal: SavingsGoal) => void;
}> = ({ isOpen, onClose, initial, onSave }) => {
  const [form, setForm] = useState<GoalFormData>(
    initial
      ? { name: initial.name, targetAmount: String(initial.targetAmount), currentAmount: String(initial.currentAmount), targetDate: initial.targetDate.split('T')[0], priority: initial.priority, icon: initial.icon, color: initial.color, description: initial.description || '' }
      : defaultForm()
  );
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { setError('Goal name is required'); return; }
    const target = parseFloat(form.targetAmount);
    const current = parseFloat(form.currentAmount);
    if (!target || target <= 0) { setError('Enter a valid target amount'); return; }
    if (current < 0) { setError('Current amount cannot be negative'); return; }

    const goal: SavingsGoal = {
      id: initial?.id || `goal-${Date.now()}`,
      name: form.name.trim(),
      targetAmount: target,
      currentAmount: current || 0,
      targetDate: form.targetDate,
      priority: form.priority,
      icon: form.icon,
      color: form.color,
      description: form.description.trim() || undefined,
      isCompleted: false,
      createdAt: initial?.createdAt || new Date().toISOString(),
    };
    onSave(goal);
    setForm(defaultForm());
    setError('');
    onClose();
  };

  const f = (key: keyof GoalFormData, val: string) => setForm(p => ({ ...p, [key]: val }));

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initial ? 'Edit Goal' : 'New Goal'} size="lg">
      <form onSubmit={handleSubmit}>
        {error && (
          <div style={{ background: 'var(--accent-red-muted)', border: '1px solid rgba(248,113,113,0.3)', borderRadius: 'var(--radius-sm)', padding: '8px 12px', fontSize: 13, color: 'var(--accent-red)', marginBottom: 16 }}>
            {error}
          </div>
        )}

        {/* Icon picker */}
        <div style={{ marginBottom: 16 }}>
          <label className="form-label">Icon</label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {ICONS.map(ic => (
              <button key={ic} type="button" onClick={() => f('icon', ic)}
                style={{ fontSize: 24, padding: '6px 8px', border: `1px solid ${form.icon === ic ? 'var(--accent-purple)' : 'var(--border)'}`, borderRadius: 'var(--radius-sm)', background: form.icon === ic ? 'var(--accent-purple-muted)' : 'var(--bg-base)', cursor: 'pointer' }}>
                {ic}
              </button>
            ))}
          </div>
        </div>

        {/* Color */}
        <div style={{ marginBottom: 16 }}>
          <label className="form-label">Color</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {COLORS.map(c => (
              <button key={c} type="button" onClick={() => f('color', c)}
                style={{ width: 28, height: 28, borderRadius: '50%', background: c, border: form.color === c ? '2px solid white' : '2px solid transparent', cursor: 'pointer', outline: form.color === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }} />
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          <div>
            <label className="form-label" htmlFor="goal-name">Goal Name</label>
            <input id="goal-name" className="form-input" type="text" placeholder="e.g. MacBook Pro" value={form.name} onChange={e => f('name', e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="goal-priority">Priority</label>
            <select id="goal-priority" className="form-select" value={form.priority} onChange={e => f('priority', e.target.value as GoalPriority)}>
              <option value="critical">🔴 Critical</option>
              <option value="high">🟠 High</option>
              <option value="medium">🟡 Medium</option>
              <option value="low">🟢 Low</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          <div>
            <label className="form-label" htmlFor="goal-target">Target Amount (₹)</label>
            <input id="goal-target" className="form-input" type="number" placeholder="70000" value={form.targetAmount} onChange={e => f('targetAmount', e.target.value)} min="1" />
          </div>
          <div>
            <label className="form-label" htmlFor="goal-current">Already Saved (₹)</label>
            <input id="goal-current" className="form-input" type="number" placeholder="0" value={form.currentAmount} onChange={e => f('currentAmount', e.target.value)} min="0" />
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label className="form-label" htmlFor="goal-date">Target Date</label>
          <input id="goal-date" className="form-input" type="date" value={form.targetDate} onChange={e => f('targetDate', e.target.value)} />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label className="form-label" htmlFor="goal-desc">Description (optional)</label>
          <textarea id="goal-desc" className="form-input" placeholder="What is this goal for?" value={form.description} onChange={e => f('description', e.target.value)} rows={2} style={{ resize: 'vertical', fontFamily: 'inherit' }} />
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn btn-ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
          <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>{initial ? 'Save Changes' : 'Create Goal'}</button>
        </div>
      </form>
    </Modal>
  );
};

// ============================================
// GOAL CARD
// ============================================
const GoalCard: React.FC<{
  goal: SavingsGoal;
  onEdit: () => void;
  onDelete: () => void;
  onAddSaving: () => void;
}> = ({ goal, onEdit, onDelete, onAddSaving }) => {
  const { state } = useApp();
  const stats = useMemo(() => calculateGoalStats(goal, state.transactions), [goal, state.transactions]);
  const pct = stats.percentComplete;

  const badgeVariant = priorityColors[goal.priority] as any;

  return (
    <div className="card animate-fade-in" style={{ borderLeft: `3px solid ${goal.color}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: 28 }}>{goal.icon}</div>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{goal.name}</h3>
            {goal.description && <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: 0 }}>{goal.description}</p>}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Badge variant={badgeVariant}>{goal.priority}</Badge>
          <button className="btn btn-ghost btn-icon" onClick={onEdit} aria-label="Edit goal" style={{ padding: 6 }}>
            <Edit2 size={14} />
          </button>
          <button className="btn btn-ghost btn-icon" onClick={onDelete} aria-label="Delete goal" style={{ padding: 6, color: 'var(--accent-red)' }}>
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Progress */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 18, fontWeight: 700, color: goal.color, fontVariantNumeric: 'tabular-nums' }}>
          {formatCurrencyFull(goal.currentAmount)}
        </span>
        <span style={{ fontSize: 14, color: 'var(--text-disabled)', fontVariantNumeric: 'tabular-nums' }}>
          / {formatCurrencyFull(goal.targetAmount)}
        </span>
      </div>
      <ProgressBar value={pct} color={goal.color} height={6} className="mb-3" />

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 12 }}>
        {[
          { label: '% done', value: `${Math.round(pct)}%`, color: goal.color },
          { label: 'Need/week', value: formatCurrency(Math.round(stats.requiredWeekly)), color: 'var(--text-primary)' },
          { label: 'Need/month', value: formatCurrency(Math.round(stats.requiredMonthly)), color: 'var(--text-primary)' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--bg-base)', borderRadius: 'var(--radius-sm)', padding: '8px 10px', textAlign: 'center' }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: s.color, fontVariantNumeric: 'tabular-nums' }}>{s.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text-disabled)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Timeline */}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Calendar size={12} />
          <span>Target: <strong style={{ color: 'var(--text-primary)' }}>{new Date(goal.targetDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</strong></span>
        </div>
        {stats.estimatedCompletionDate && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: stats.isOnTrack ? 'var(--accent-green)' : 'var(--accent-amber)' }}>
            {stats.isOnTrack ? <CheckCircle size={12} /> : <AlertCircle size={12} />}
            <span>Est: {stats.estimatedCompletionDate.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span>
          </div>
        )}
      </div>

      <button className="btn btn-green" onClick={onAddSaving} style={{ width: '100%', fontSize: 13 }} id={`add-saving-${goal.id}`}>
        + Add to this goal
      </button>
    </div>
  );
};

// ============================================
// GOALS PAGE
// ============================================
const Goals: React.FC = () => {
  const { state, addGoal, updateGoal, deleteGoal } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editGoal, setEditGoal] = useState<SavingsGoal | null>(null);
  const [savingGoalId, setSavingGoalId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const totalSaved = state.goals.reduce((s, g) => s + g.currentAmount, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.targetAmount, 0);

  const handleDelete = (id: string) => {
    if (confirmDelete === id) {
      deleteGoal(id);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete(null), 3000);
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0 }}>Goals</h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>
            {formatCurrencyFull(totalSaved)} saved of {formatCurrencyFull(totalTarget)} total
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)} id="create-goal-btn">
          <Plus size={16} />New Goal
        </button>
      </div>

      {/* Empty state */}
      {state.goals.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🎯</div>
          <h2 style={{ fontSize: 20, color: 'var(--text-primary)', marginBottom: 8 }}>No goals yet</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>Create your first savings goal to start tracking progress.</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>Create your first goal</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
          {state.goals.map(goal => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onEdit={() => setEditGoal(goal)}
              onDelete={() => handleDelete(goal.id)}
              onAddSaving={() => setSavingGoalId(goal.id)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <GoalModal isOpen={showForm} onClose={() => setShowForm(false)} onSave={addGoal} />
      {editGoal && (
        <GoalModal
          isOpen={!!editGoal} onClose={() => setEditGoal(null)}
          initial={editGoal}
          onSave={g => { updateGoal(g); setEditGoal(null); }}
        />
      )}
      {savingGoalId && (
        <AddSavingModal
          isOpen={!!savingGoalId}
          onClose={() => setSavingGoalId(null)}
          defaultGoalId={savingGoalId}
        />
      )}
    </div>
  );
};

export default Goals;
