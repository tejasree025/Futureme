import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { useApp } from '../../context/AppContext';
import type { Expense, SpendingMood, ExpenseCategory } from '../../types';

const CATEGORIES: { value: ExpenseCategory; label: string; emoji: string }[] = [
  { value: 'food', label: 'Food', emoji: '🍜' },
  { value: 'transport', label: 'Transport', emoji: '🚗' },
  { value: 'shopping', label: 'Shopping', emoji: '🛍️' },
  { value: 'entertainment', label: 'Entertainment', emoji: '🎭' },
  { value: 'education', label: 'Education', emoji: '📚' },
  { value: 'health', label: 'Health', emoji: '💊' },
  { value: 'subscriptions', label: 'Subscriptions', emoji: '🔄' },
  { value: 'utilities', label: 'Utilities', emoji: '💡' },
  { value: 'travel', label: 'Travel', emoji: '✈️' },
  { value: 'other', label: 'Other', emoji: '📦' },
];

const MOODS: { value: SpendingMood; label: string; emoji: string }[] = [
  { value: 'happy', label: 'Happy', emoji: '😊' },
  { value: 'normal', label: 'Normal', emoji: '😐' },
  { value: 'stressed', label: 'Stressed', emoji: '😭' },
  { value: 'bored', label: 'Bored', emoji: '😴' },
  { value: 'angry', label: 'Angry', emoji: '😡' },
  { value: 'celebrating', label: 'Celebrating', emoji: '🎉' },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const AddExpenseModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { addTransaction, state } = useApp();

  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [mood, setMood] = useState<SpendingMood | ''>('');
  const [note, setNote] = useState('');
  const [bucketId, setBucketId] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { setError('Please enter a valid amount'); return; }
    if (!description.trim()) { setError('Please add a description'); return; }

    const expense: Expense = {
      id: `exp-${Date.now()}`,
      type: 'expense',
      amount: amt,
      category,
      description: description.trim(),
      date,
      mood: mood || undefined,
      note: note.trim() || undefined,
      bucketId: bucketId || undefined,
    };

    addTransaction(expense);
    // Reset
    setAmount(''); setCategory('food'); setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setMood(''); setNote(''); setBucketId(''); setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Expense">
      <form onSubmit={handleSubmit}>
        {error && (
          <div style={{
            background: 'var(--accent-red-muted)',
            border: '1px solid rgba(248,113,113,0.3)',
            borderRadius: 'var(--radius-sm)',
            padding: '8px 12px',
            fontSize: 13,
            color: 'var(--accent-red)',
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
              color: 'var(--text-secondary)', fontSize: 16, fontWeight: 600,
            }}>₹</span>
            <input
              className="form-input"
              type="number"
              placeholder="0"
              value={amount}
              onChange={e => { setAmount(e.target.value); setError(''); }}
              style={{ paddingLeft: 28, fontSize: 20, fontWeight: 700 }}
              min="1"
              autoFocus
              id="expense-amount"
            />
          </div>
        </div>

        {/* Description */}
        <div style={{ marginBottom: 16 }}>
          <label className="form-label" htmlFor="expense-desc">Description</label>
          <input
            id="expense-desc"
            className="form-input"
            type="text"
            placeholder="What did you spend on?"
            value={description}
            onChange={e => { setDescription(e.target.value); setError(''); }}
          />
        </div>

        {/* Category */}
        <div style={{ marginBottom: 16 }}>
          <label className="form-label">Category</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
            {CATEGORIES.map(cat => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setCategory(cat.value)}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  gap: 2, padding: '8px 4px',
                  borderRadius: 'var(--radius-sm)',
                  border: `1px solid ${category === cat.value ? 'var(--accent-red)' : 'var(--border)'}`,
                  background: category === cat.value ? 'var(--accent-red-muted)' : 'var(--bg-base)',
                  cursor: 'pointer', transition: 'all 0.15s ease',
                  fontSize: 18,
                }}
              >
                <span>{cat.emoji}</span>
                <span style={{ fontSize: 10, color: category === cat.value ? 'var(--accent-red)' : 'var(--text-disabled)', fontWeight: 500 }}>
                  {cat.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Date */}
        <div style={{ marginBottom: 16 }}>
          <label className="form-label" htmlFor="expense-date">Date</label>
          <input
            id="expense-date"
            className="form-input"
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
          />
        </div>

        {/* Mood */}
        <div style={{ marginBottom: 16 }}>
          <label className="form-label">Mood (optional)</label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {MOODS.map(m => (
              <button
                key={m.value}
                type="button"
                onClick={() => setMood(mood === m.value ? '' : m.value)}
                style={{
                  padding: '6px 10px', borderRadius: 'var(--radius-full)',
                  border: `1px solid ${mood === m.value ? 'var(--accent-purple)' : 'var(--border)'}`,
                  background: mood === m.value ? 'var(--accent-purple-muted)' : 'var(--bg-base)',
                  cursor: 'pointer', fontSize: 18, transition: 'all 0.15s ease',
                  display: 'flex', alignItems: 'center', gap: 4,
                }}
                title={m.label}
              >
                {m.emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Bucket */}
        {state.buckets.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <label className="form-label" htmlFor="expense-bucket">Bucket (optional)</label>
            <select
              id="expense-bucket"
              className="form-select"
              value={bucketId}
              onChange={e => setBucketId(e.target.value)}
            >
              <option value="">Select bucket</option>
              {state.buckets.map(b => (
                <option key={b.id} value={b.id}>{b.icon} {b.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* Note */}
        <div style={{ marginBottom: 20 }}>
          <label className="form-label" htmlFor="expense-note">Note (optional)</label>
          <textarea
            id="expense-note"
            className="form-input"
            placeholder="Any notes..."
            value={note}
            onChange={e => setNote(e.target.value)}
            rows={2}
            style={{ resize: 'vertical', fontFamily: 'inherit' }}
          />
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn btn-ghost" onClick={onClose} style={{ flex: 1 }}>
            Cancel
          </button>
          <button type="submit" className="btn btn-danger" style={{ flex: 2, background: 'var(--accent-red)', color: '#fff' }}>
            Add Expense
          </button>
        </div>
      </form>
    </Modal>
  );
};
