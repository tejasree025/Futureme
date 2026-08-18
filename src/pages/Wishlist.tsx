import React, { useState } from 'react';
import { Plus, ExternalLink, Heart, X, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { formatCurrencyFull } from '../utils/calculations';
import type { WishlistItem, WishlistPriority, ExpenseCategory } from '../types';

const priorityMap: Record<WishlistPriority, string> = { high: 'red', medium: 'amber', low: 'gray' };

// ============================================
// WISHLIST FORM MODAL
// ============================================
const WishlistFormModal: React.FC<{
  isOpen: boolean; onClose: () => void;
  onSave: (item: WishlistItem) => void;
}> = ({ isOpen, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('shopping');
  const [priority, setPriority] = useState<WishlistPriority>('medium');
  const [link, setLink] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Item name is required'); return; }
    const p = parseFloat(price);
    if (!p || p <= 0) { setError('Enter a valid price'); return; }

    onSave({
      id: `wish-${Date.now()}`,
      name: name.trim(),
      price: p,
      category,
      priority,
      link: link.trim() || undefined,
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString(),
    });
    setName(''); setPrice(''); setCategory('shopping'); setPriority('medium'); setLink(''); setNotes(''); setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add to Wishlist">
      <form onSubmit={handleSubmit}>
        {error && <div style={{ background: 'var(--accent-red-muted)', border: '1px solid rgba(248,113,113,0.3)', borderRadius: 'var(--radius-sm)', padding: '8px 12px', fontSize: 13, color: 'var(--accent-red)', marginBottom: 16 }}>{error}</div>}

        <div style={{ marginBottom: 16 }}>
          <label className="form-label" htmlFor="wish-name">Item Name</label>
          <input id="wish-name" className="form-input" type="text" placeholder="What do you want?" value={name} onChange={e => { setName(e.target.value); setError(''); }} autoFocus />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label className="form-label">Price (₹)</label>
          <input className="form-input" type="number" placeholder="0" value={price} onChange={e => setPrice(e.target.value)} min="1" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          <div>
            <label className="form-label">Category</label>
            <select className="form-select" value={category} onChange={e => setCategory(e.target.value as ExpenseCategory)}>
              <option value="shopping">🛍️ Shopping</option>
              <option value="education">📚 Education</option>
              <option value="entertainment">🎭 Entertainment</option>
              <option value="health">💊 Health</option>
              <option value="travel">✈️ Travel</option>
              <option value="other">📦 Other</option>
            </select>
          </div>
          <div>
            <label className="form-label">Priority</label>
            <select className="form-select" value={priority} onChange={e => setPriority(e.target.value as WishlistPriority)}>
              <option value="high">🔴 High</option>
              <option value="medium">🟡 Medium</option>
              <option value="low">🟢 Low</option>
            </select>
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label className="form-label" htmlFor="wish-link">Link (optional)</label>
          <input id="wish-link" className="form-input" type="url" placeholder="https://..." value={link} onChange={e => setLink(e.target.value)} />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label className="form-label" htmlFor="wish-notes">Notes (optional)</label>
          <textarea id="wish-notes" className="form-input" placeholder="Why do you want this?" value={notes} onChange={e => setNotes(e.target.value)} rows={2} style={{ resize: 'vertical', fontFamily: 'inherit' }} />
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn btn-ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
          <button type="submit" className="btn btn-primary" style={{ flex: 2, background: 'var(--accent-pink)', color: '#fff' }}>Add to Wishlist</button>
        </div>
      </form>
    </Modal>
  );
};

// ============================================
// SAVE FOR IT MODAL
// ============================================
const SaveForItModal: React.FC<{
  item: WishlistItem;
  isOpen: boolean;
  onClose: () => void;
}> = ({ item, isOpen, onClose }) => {
  const { state } = useApp();
  const weeklyPlans = [250, 500, 1000, 2000].map(w => ({
    weekly: w,
    weeks: Math.ceil(item.price / w),
  }));

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Save for: ${item.name}`}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Price</span>
          <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent-pink)' }}>{formatCurrencyFull(item.price)}</span>
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-disabled)' }}>Choose a weekly saving plan:</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
        {weeklyPlans.map(plan => (
          <div key={plan.weekly} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '14px 16px', borderRadius: 'var(--radius-md)',
            background: 'var(--bg-base)', border: '1px solid var(--border)',
            cursor: 'pointer', transition: 'all 0.15s ease',
          }}
            onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--accent-pink)'; (e.currentTarget as HTMLDivElement).style.background = 'var(--accent-pink-muted)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLDivElement).style.background = 'var(--bg-base)'; }}
          >
            <div>
              <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent-pink)' }}>₹{plan.weekly.toLocaleString()}/week</span>
              <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: 0 }}>{plan.weeks} weeks to reach goal</p>
            </div>
            <ChevronRight size={16} color="var(--text-disabled)" />
          </div>
        ))}
      </div>

      {state.goals.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>Or link to a goal:</p>
          {state.goals.slice(0, 3).map(g => (
            <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13, color: 'var(--text-primary)' }}>
              <span>{g.icon} {g.name}</span>
              <span style={{ color: 'var(--text-disabled)' }}>{Math.round((g.currentAmount / g.targetAmount) * 100)}% done</span>
            </div>
          ))}
        </div>
      )}

      <button className="btn btn-ghost" onClick={onClose} style={{ width: '100%' }}>Close</button>
    </Modal>
  );
};

// ============================================
// WISHLIST CARD
// ============================================
const WishlistCard: React.FC<{
  item: WishlistItem;
  onDelete: () => void;
  onSaveForIt: () => void;
}> = ({ item, onDelete, onSaveForIt }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="card"
      style={{ transition: 'all 0.2s ease', transform: hovered ? 'translateY(-2px)' : '' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {item.name}
          </h3>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
            <Badge variant={priorityMap[item.priority] as any}>{item.priority}</Badge>
            <span style={{ fontSize: 12, color: 'var(--text-disabled)' }}>{item.category}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4, flexShrink: 0, marginLeft: 8 }}>
          {item.link && (
            <a href={item.link} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-icon" style={{ padding: 6 }} aria-label="View link">
              <ExternalLink size={14} />
            </a>
          )}
          <button className="btn btn-ghost btn-icon" onClick={onDelete} style={{ padding: 6, color: 'var(--accent-red)' }} aria-label="Remove from wishlist">
            <X size={14} />
          </button>
        </div>
      </div>

      <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--accent-pink)', fontVariantNumeric: 'tabular-nums', marginBottom: 8 }}>
        {formatCurrencyFull(item.price)}
      </div>

      {item.notes && (
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12, fontStyle: 'italic' }}>
          "{item.notes}"
        </p>
      )}

      <div style={{ display: 'flex', gap: 8 }}>
        <button
          className="btn"
          onClick={onSaveForIt}
          style={{ flex: 1, background: 'var(--accent-pink-muted)', color: 'var(--accent-pink)', border: '1px solid rgba(244,114,182,0.3)', fontSize: 13, fontWeight: 600 }}
          id={`save-for-it-${item.id}`}
        >
          <Heart size={14} /> Save for it
        </button>
      </div>

      <p style={{ fontSize: 11, color: 'var(--text-disabled)', marginTop: 10 }}>
        Added {new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
      </p>
    </div>
  );
};

// ============================================
// WISHLIST PAGE
// ============================================
const Wishlist: React.FC = () => {
  const { state, addWishlist, deleteWishlist } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [saveForItem, setSaveForItem] = useState<WishlistItem | null>(null);
  const [filter, setFilter] = useState<WishlistPriority | 'all'>('all');

  const filtered = state.wishlist.filter(w =>
    filter === 'all' ? true : w.priority === filter
  );

  const totalWishValue = state.wishlist.reduce((s, w) => s + w.price, 0);

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0 }}>Wishlist</h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>
            {state.wishlist.length} items · {formatCurrencyFull(totalWishValue)} total value
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)} style={{ background: 'var(--accent-pink)' }} id="add-wish-btn">
          <Plus size={16} />Add Item
        </button>
      </div>

      {/* Filter */}
      {state.wishlist.length > 0 && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          {(['all', 'high', 'medium', 'low'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`chip ${filter === f ? 'selected' : ''}`}
            >
              {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>💝</div>
          <h2 style={{ fontSize: 20, color: 'var(--text-primary)', marginBottom: 8 }}>Wishlist is empty</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>Start adding things you want to save for.</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)} style={{ background: 'var(--accent-pink)' }}>Add your first wish</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
          {filtered.map(item => (
            <WishlistCard
              key={item.id}
              item={item}
              onDelete={() => deleteWishlist(item.id)}
              onSaveForIt={() => setSaveForItem(item)}
            />
          ))}
        </div>
      )}

      <WishlistFormModal isOpen={showForm} onClose={() => setShowForm(false)} onSave={addWishlist} />
      {saveForItem && (
        <SaveForItModal item={saveForItem} isOpen={!!saveForItem} onClose={() => setSaveForItem(null)} />
      )}
    </div>
  );
};

export default Wishlist;
