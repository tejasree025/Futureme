import React, { useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/ui/Modal';
import { ProgressBar } from '../components/ui/ProgressBar';
import { formatCurrencyFull } from '../utils/calculations';
import type { MoneyBucket } from '../types';

const ICONS = ['💰', '🛒', '🎯', '🚀', '🛡️', '🎭', '✈️', '📚', '💊', '🏠', '💡', '🎁'];
const COLORS = ['#34d399', '#60a5fa', '#f472b6', '#a78bfa', '#fbbf24', '#f87171', '#2dd4bf', '#fb923c'];

// ============================================
// BUCKET FORM MODAL
// ============================================
const BucketModal: React.FC<{
  isOpen: boolean; onClose: () => void;
  initial?: MoneyBucket | null;
  onSave: (b: MoneyBucket) => void;
}> = ({ isOpen, onClose, initial, onSave }) => {
  const [name, setName] = useState(initial?.name || '');
  const [icon, setIcon] = useState(initial?.icon || '💰');
  const [color, setColor] = useState(initial?.color || '#34d399');
  const [currentAmount, setCurrentAmount] = useState(String(initial?.currentAmount || ''));
  const [targetAmount, setTargetAmount] = useState(String(initial?.targetAmount || ''));
  const [description, setDescription] = useState(initial?.description || '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Bucket name is required'); return; }
    const cur = parseFloat(currentAmount) || 0;
    const tgt = parseFloat(targetAmount) || 0;

    onSave({
      id: initial?.id || `bucket-${Date.now()}`,
      name: name.trim(),
      icon,
      color,
      currentAmount: cur,
      targetAmount: tgt,
      description: description.trim() || undefined,
      isDefault: initial?.isDefault,
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initial ? 'Edit Bucket' : 'New Bucket'}>
      <form onSubmit={handleSubmit}>
        {error && <div style={{ background: 'var(--accent-red-muted)', padding: '8px 12px', borderRadius: 'var(--radius-sm)', fontSize: 13, color: 'var(--accent-red)', marginBottom: 16 }}>{error}</div>}

        <div style={{ marginBottom: 16 }}>
          <label className="form-label">Icon</label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {ICONS.map(ic => (
              <button key={ic} type="button" onClick={() => setIcon(ic)}
                style={{ fontSize: 22, padding: '5px 8px', border: `1px solid ${icon === ic ? 'var(--accent-purple)' : 'var(--border)'}`, borderRadius: 'var(--radius-sm)', background: icon === ic ? 'var(--accent-purple-muted)' : 'var(--bg-base)', cursor: 'pointer' }}>
                {ic}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label className="form-label">Color</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {COLORS.map(c => (
              <button key={c} type="button" onClick={() => setColor(c)}
                style={{ width: 28, height: 28, borderRadius: '50%', background: c, border: color === c ? '2px solid white' : '2px solid transparent', cursor: 'pointer', outline: color === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }} />
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label className="form-label" htmlFor="bucket-name">Bucket Name</label>
          <input id="bucket-name" className="form-input" type="text" placeholder="e.g. Daily Needs" value={name} onChange={e => setName(e.target.value)} autoFocus />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          <div>
            <label className="form-label">Current Amount (₹)</label>
            <input className="form-input" type="number" placeholder="0" value={currentAmount} onChange={e => setCurrentAmount(e.target.value)} min="0" />
          </div>
          <div>
            <label className="form-label">Target Amount (₹)</label>
            <input className="form-input" type="number" placeholder="10000" value={targetAmount} onChange={e => setTargetAmount(e.target.value)} min="0" />
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label className="form-label">Description (optional)</label>
          <input className="form-input" type="text" placeholder="What is this bucket for?" value={description} onChange={e => setDescription(e.target.value)} />
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn btn-ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
          <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>
            {initial ? 'Save Changes' : 'Create Bucket'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// ============================================
// BUCKET CARD
// ============================================
const BucketCard: React.FC<{
  bucket: MoneyBucket;
  onEdit: () => void;
  onDelete: () => void;
}> = ({ bucket, onEdit, onDelete }) => {
  const pct = bucket.targetAmount > 0
    ? Math.min((bucket.currentAmount / bucket.targetAmount) * 100, 100)
    : 0;

  return (
    <div className="card" style={{ borderLeft: `3px solid ${bucket.color}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 44, height: 44,
            background: `${bucket.color}20`,
            borderRadius: 'var(--radius-md)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22,
          }}>
            {bucket.icon}
          </div>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{bucket.name}</h3>
            {bucket.description && <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: 0 }}>{bucket.description}</p>}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="btn btn-ghost btn-icon" onClick={onEdit} style={{ padding: 6 }} aria-label="Edit bucket"><Edit2 size={13} /></button>
          {!bucket.isDefault && (
            <button className="btn btn-ghost btn-icon" onClick={onDelete} style={{ padding: 6, color: 'var(--accent-red)' }} aria-label="Delete bucket"><Trash2 size={13} /></button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
        <span style={{ fontSize: 22, fontWeight: 800, color: bucket.color, fontVariantNumeric: 'tabular-nums' }}>
          {formatCurrencyFull(bucket.currentAmount)}
        </span>
        {bucket.targetAmount > 0 && (
          <span style={{ fontSize: 13, color: 'var(--text-disabled)' }}>
            / {formatCurrencyFull(bucket.targetAmount)}
          </span>
        )}
      </div>

      {bucket.targetAmount > 0 && (
        <>
          <ProgressBar value={pct} color={bucket.color} height={5} />
          <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-disabled)', marginTop: 4 }}>
            {Math.round(pct)}%
          </div>
        </>
      )}
    </div>
  );
};

// ============================================
// BUCKETS PAGE
// ============================================
const Buckets: React.FC = () => {
  const { state, addBucket, updateBucket, deleteBucket } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editBucket, setEditBucket] = useState<MoneyBucket | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const totalInBuckets = state.buckets.reduce((s, b) => s + b.currentAmount, 0);

  const handleDelete = (id: string) => {
    if (confirmDelete === id) {
      deleteBucket(id);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete(null), 3000);
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0 }}>Money Buckets</h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>
            {state.buckets.length} buckets · {formatCurrencyFull(totalInBuckets)} total
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)} id="create-bucket-btn">
          <Plus size={16} />New Bucket
        </button>
      </div>

      {/* Visual overview */}
      {state.buckets.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <p style={{ fontSize: 12, color: 'var(--text-disabled)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>Distribution</p>
          {state.buckets.map(b => {
            const share = totalInBuckets > 0 ? (b.currentAmount / totalInBuckets) * 100 : 0;
            return (
              <div key={b.id} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{b.icon} {b.name}</span>
                  <span style={{ color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                    {formatCurrencyFull(b.currentAmount)} · {Math.round(share)}%
                  </span>
                </div>
                <ProgressBar value={share} color={b.color} height={4} />
              </div>
            );
          })}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
        {state.buckets.map(b => (
          <BucketCard
            key={b.id}
            bucket={b}
            onEdit={() => setEditBucket(b)}
            onDelete={() => handleDelete(b.id)}
          />
        ))}
      </div>

      {state.buckets.length === 0 && (
        <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🪣</div>
          <h2 style={{ fontSize: 20, color: 'var(--text-primary)', marginBottom: 8 }}>No buckets yet</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>Create virtual money buckets to organize your spending.</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>Create first bucket</button>
        </div>
      )}

      <BucketModal isOpen={showForm} onClose={() => setShowForm(false)} onSave={addBucket} />
      {editBucket && (
        <BucketModal
          isOpen={!!editBucket} onClose={() => setEditBucket(null)}
          initial={editBucket}
          onSave={b => { updateBucket(b); setEditBucket(null); }}
        />
      )}
    </div>
  );
};

export default Buckets;
