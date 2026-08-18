import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { useApp } from '../../context/AppContext';
import type { Saving } from '../../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  defaultGoalId?: string;
}

export const AddSavingModal: React.FC<Props> = ({ isOpen, onClose, defaultGoalId }) => {
  const { addTransaction, updateGoal, state } = useApp();

  const [amount, setAmount] = useState('');
  const [goalId, setGoalId] = useState(defaultGoalId || '');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const activeGoals = state.goals.filter(g => !g.isCompleted);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { setError('Please enter a valid amount'); return; }
    if (!description.trim()) { setError('Please add a description'); return; }

    const saving: Saving = {
      id: `sav-${Date.now()}`,
      type: 'saving',
      amount: amt,
      goalId: goalId || undefined,
      description: description.trim(),
      date,
      note: note.trim() || undefined,
    };

    addTransaction(saving);

    // Update goal's current amount
    if (goalId) {
      const goal = state.goals.find(g => g.id === goalId);
      if (goal) {
        const updated = { ...goal, currentAmount: goal.currentAmount + amt };
        updateGoal(updated);
      }
    }

    setAmount(''); setGoalId(defaultGoalId || ''); setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setNote(''); setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Saving">
      <form onSubmit={handleSubmit}>
        {error && (
          <div style={{
            background: 'var(--accent-green-muted)',
            border: '1px solid rgba(52,211,153,0.3)',
            borderRadius: 'var(--radius-sm)',
            padding: '8px 12px',
            fontSize: 13,
            color: 'var(--accent-green)',
            marginBottom: 16,
          }}>
            {error}
          </div>
        )}

        {/* Amount */}
        <div style={{ marginBottom: 16 }}>
          <label className="form-label">Amount</label>
          <div style={{ position: 'relative' }}>
            <span style={{
              position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
              color: 'var(--accent-green)', fontSize: 16, fontWeight: 600,
            }}>₹</span>
            <input
              className="form-input"
              type="number"
              placeholder="0"
              value={amount}
              onChange={e => { setAmount(e.target.value); setError(''); }}
              style={{ paddingLeft: 28, fontSize: 20, fontWeight: 700, color: 'var(--accent-green)' }}
              min="1"
              autoFocus
              id="saving-amount"
            />
          </div>
        </div>

        {/* Description */}
        <div style={{ marginBottom: 16 }}>
          <label className="form-label" htmlFor="saving-desc">Description</label>
          <input
            id="saving-desc"
            className="form-input"
            type="text"
            placeholder="What are you saving for?"
            value={description}
            onChange={e => { setDescription(e.target.value); setError(''); }}
          />
        </div>

        {/* Goal selection */}
        <div style={{ marginBottom: 16 }}>
          <label className="form-label">Allocate to Goal (optional)</label>
          {activeGoals.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div
                onClick={() => setGoalId('')}
                style={{
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: `1px solid ${!goalId ? 'var(--accent-green)' : 'var(--border)'}`,
                  background: !goalId ? 'var(--accent-green-muted)' : 'var(--bg-base)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  fontSize: 13,
                  color: !goalId ? 'var(--accent-green)' : 'var(--text-secondary)',
                  fontWeight: 500,
                }}
              >
                General savings (no specific goal)
              </div>
              {activeGoals.map(goal => {
                const pct = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
                return (
                  <div
                    key={goal.id}
                    onClick={() => setGoalId(goal.id)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: `1px solid ${goalId === goal.id ? 'var(--accent-green)' : 'var(--border)'}`,
                      background: goalId === goal.id ? 'var(--accent-green-muted)' : 'var(--bg-base)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: goalId === goal.id ? 'var(--accent-green)' : 'var(--text-primary)' }}>
                        {goal.icon} {goal.name}
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        {Math.round(pct)}%
                      </span>
                    </div>
                    <div style={{ height: 3, background: 'var(--border)', borderRadius: 2 }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: goal.color, borderRadius: 2 }} />
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-disabled)', marginTop: 4 }}>
                      ₹{goal.currentAmount.toLocaleString('en-IN')} / ₹{goal.targetAmount.toLocaleString('en-IN')}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p style={{ fontSize: 13, color: 'var(--text-disabled)', fontStyle: 'italic' }}>
              No active goals. Create a goal first to allocate savings.
            </p>
          )}
        </div>

        {/* Date */}
        <div style={{ marginBottom: 16 }}>
          <label className="form-label" htmlFor="saving-date">Date</label>
          <input
            id="saving-date"
            className="form-input"
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
          />
        </div>

        {/* Note */}
        <div style={{ marginBottom: 20 }}>
          <label className="form-label" htmlFor="saving-note">Note (optional)</label>
          <textarea
            id="saving-note"
            className="form-input"
            placeholder="Any notes..."
            value={note}
            onChange={e => setNote(e.target.value)}
            rows={2}
            style={{ resize: 'vertical', fontFamily: 'inherit' }}
          />
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn btn-ghost" onClick={onClose} style={{ flex: 1 }}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>
            💰 Save Money
          </button>
        </div>
      </form>
    </Modal>
  );
};
