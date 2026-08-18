import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { useApp } from '../../context/AppContext';
import type { Income, IncomeSource } from '../../types';

const SOURCES: { value: IncomeSource; label: string; emoji: string }[] = [
  { value: 'salary', label: 'Salary', emoji: '💼' },
  { value: 'freelance', label: 'Freelance', emoji: '💻' },
  { value: 'business', label: 'Business', emoji: '🏢' },
  { value: 'investment', label: 'Investment', emoji: '📈' },
  { value: 'gift', label: 'Gift', emoji: '🎁' },
  { value: 'other', label: 'Other', emoji: '💵' },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const AddIncomeModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { addTransaction } = useApp();

  const [amount, setAmount] = useState('');
  const [source, setSource] = useState<IncomeSource>('salary');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { setError('Please enter a valid amount'); return; }
    if (!description.trim()) { setError('Please add a description'); return; }

    const income: Income = {
      id: `inc-${Date.now()}`,
      type: 'income',
      amount: amt,
      source,
      description: description.trim(),
      date,
      note: note.trim() || undefined,
    };

    addTransaction(income);
    setAmount(''); setSource('salary'); setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setNote(''); setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Income">
      <form onSubmit={handleSubmit}>
        {error && (
          <div style={{
            background: 'var(--accent-blue-muted)',
            border: '1px solid rgba(96,165,250,0.3)',
            borderRadius: 'var(--radius-sm)',
            padding: '8px 12px',
            fontSize: 13,
            color: 'var(--accent-blue)',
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
              id="income-amount"
            />
          </div>
        </div>

        {/* Description */}
        <div style={{ marginBottom: 16 }}>
          <label className="form-label" htmlFor="income-desc">Description</label>
          <input
            id="income-desc"
            className="form-input"
            type="text"
            placeholder="What was this income from?"
            value={description}
            onChange={e => { setDescription(e.target.value); setError(''); }}
          />
        </div>

        {/* Source */}
        <div style={{ marginBottom: 16 }}>
          <label className="form-label">Source</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
            {SOURCES.map(s => (
              <button
                key={s.value}
                type="button"
                onClick={() => setSource(s.value)}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  gap: 4, padding: '10px 8px',
                  borderRadius: 'var(--radius-sm)',
                  border: `1px solid ${source === s.value ? 'var(--accent-blue)' : 'var(--border)'}`,
                  background: source === s.value ? 'var(--accent-blue-muted)' : 'var(--bg-base)',
                  cursor: 'pointer', transition: 'all 0.15s ease',
                  fontSize: 22,
                }}
              >
                <span>{s.emoji}</span>
                <span style={{ fontSize: 11, color: source === s.value ? 'var(--accent-blue)' : 'var(--text-disabled)', fontWeight: 500 }}>
                  {s.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Date */}
        <div style={{ marginBottom: 16 }}>
          <label className="form-label" htmlFor="income-date">Date</label>
          <input
            id="income-date"
            className="form-input"
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
          />
        </div>

        {/* Note */}
        <div style={{ marginBottom: 20 }}>
          <label className="form-label" htmlFor="income-note">Note (optional)</label>
          <textarea
            id="income-note"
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
          <button type="submit" className="btn btn-green" style={{ flex: 2 }}>
            Add Income
          </button>
        </div>
      </form>
    </Modal>
  );
};
