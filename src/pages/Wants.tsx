import React, { useState, useMemo } from 'react';
import { Plus, ExternalLink, X, Clock, Sparkles, ShoppingCart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/ui/Modal';
import { formatCurrencyFull, formatCurrency, calculateSafeToSpend } from '../utils/calculations';
import type { WishlistItem, WishlistPriority, ExpenseCategory } from '../types';

// ============================================
// PRIORITY BADGE
// ============================================
const priorityColor: Record<WishlistPriority, string> = {
  high: 'var(--accent-red)', medium: 'var(--accent-amber)', low: 'var(--accent-green)',
};

// ============================================
// ADD WANT MODAL
// ============================================
const AddWantModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { addWishlist } = useApp();
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [priority, setPriority] = useState<WishlistPriority>('medium');
  const [link, setLink] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!name.trim()) { setError('Give it a name.'); return; }
    const p = parseFloat(price.replace(/,/g, ''));
    if (!p || p <= 0) { setError('Enter a valid price.'); return; }

    addWishlist({
      id: 'wish-' + Date.now(),
      name: name.trim(),
      price: p,
      category: 'shopping' as ExpenseCategory,
      priority,
      link: link || undefined,
      notes: notes || undefined,
      createdAt: new Date().toISOString(),
    });
    onClose();
  };

  const fmt = (v: string) => {
    const n = v.replace(/[^\d]/g, '');
    return n ? parseInt(n).toLocaleString('en-IN') : '';
  };

  return (
    <Modal isOpen={true} title="Add something you want" onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>What do you want?</label>
          <input
            autoFocus type="text" placeholder="e.g. Sony headphones, Standing desk..."
            value={name} onChange={e => setName(e.target.value)}
            style={{ width: '100%', padding: '10px 14px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', fontSize: 15, outline: 'none' }}
            onFocus={e => { e.target.style.borderColor = 'var(--accent-purple)'; }}
            onBlur={e => { e.target.style.borderColor = 'var(--border)'; }}
            id="want-name-input"
          />
        </div>
        <div>
          <label style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Price</label>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-disabled)', fontSize: 16 }}>₹</span>
            <input
              type="text" inputMode="decimal" placeholder="0"
              value={price} onChange={e => setPrice(fmt(e.target.value))}
              style={{ width: '100%', paddingLeft: 30, paddingRight: 14, height: 44, background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', fontSize: 16, fontWeight: 700, outline: 'none' }}
              onFocus={e => { e.target.style.borderColor = 'var(--accent-purple)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--border)'; }}
              id="want-price-input"
            />
          </div>
        </div>
        <div>
          <label style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>How much do you want it?</label>
          <div style={{ display: 'flex', gap: 6 }}>
            {(['high', 'medium', 'low'] as WishlistPriority[]).map(p => (
              <button key={p} onClick={() => setPriority(p)} style={{
                flex: 1, padding: '8px 0',
                background: priority === p ? `${priorityColor[p]}20` : 'var(--bg-elevated)',
                border: `1px solid ${priority === p ? priorityColor[p] : 'var(--border)'}`,
                borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                color: priority === p ? priorityColor[p] : 'var(--text-secondary)',
                fontSize: 13, fontWeight: 600, textTransform: 'capitalize',
              }}>
                {p}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Link <span style={{ color: 'var(--text-disabled)' }}>(optional)</span></label>
          <input
            type="url" placeholder="https://..."
            value={link} onChange={e => setLink(e.target.value)}
            style={{ width: '100%', padding: '10px 14px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', fontSize: 14, outline: 'none' }}
            onFocus={e => { e.target.style.borderColor = 'var(--accent-purple)'; }}
            onBlur={e => { e.target.style.borderColor = 'var(--border)'; }}
          />
        </div>
        <div>
          <label style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Notes <span style={{ color: 'var(--text-disabled)' }}>(optional)</span></label>
          <textarea
            rows={2} placeholder="Why do you want this?"
            value={notes} onChange={e => setNotes(e.target.value)}
            style={{ width: '100%', padding: '10px 14px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', fontSize: 14, outline: 'none', resize: 'none' }}
            onFocus={e => { e.target.style.borderColor = 'var(--accent-purple)'; }}
            onBlur={e => { e.target.style.borderColor = 'var(--border)'; }}
          />
        </div>
        {error && <p style={{ fontSize: 13, color: 'var(--accent-red)', margin: 0 }}>{error}</p>}
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, height: 44, background: 'none', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 14 }}>Cancel</button>
          <button onClick={handleSave} id="save-want-btn" style={{ flex: 2, height: 44, background: 'var(--accent-purple)', border: 'none', borderRadius: 'var(--radius-md)', color: '#fff', cursor: 'pointer', fontSize: 14, fontWeight: 700 }}>Add to Wants</button>
        </div>
      </div>
    </Modal>
  );
};

// ============================================
// SHOULD I BUY THIS PANEL
// ============================================
const ShouldIBuyPanel: React.FC<{ item: WishlistItem; onClose: () => void }> = ({ item, onClose }) => {
  const { state, addWaiting, addAvoided, deleteWishlist } = useApp();

  const safeToSpendData = useMemo(() =>
    calculateSafeToSpend(state.transactions, state.goals, state.settings),
    [state]
  );
  const safeToSpend = safeToSpendData.safePool;

  const canAfford = safeToSpend >= item.price;
  const goalImpact = state.goals.length > 0;

  const rec = canAfford && safeToSpend > item.price * 2
    ? { label: 'Comfortable', emoji: '🟢', color: 'var(--accent-green)', msg: `This fits your current plan. You'd still have ${formatCurrency(safeToSpend - item.price)} available.` }
    : canAfford
    ? { label: 'Think about it', emoji: '🟡', color: 'var(--accent-amber)', msg: `You can afford it, but it may affect your available spending${goalImpact ? ' and goals' : ''} this month.` }
    : { label: 'Wait', emoji: '🔴', color: 'var(--accent-red)', msg: `This purchase would exceed what you have safely available (${formatCurrency(safeToSpend)}).` };

  const handleWait = () => {
    const waitHours = item.price >= 5000 ? 72 : item.price >= 1000 ? 48 : 24;
    const waitUntil = new Date(Date.now() + waitHours * 60 * 60 * 1000).toISOString();
    addWaiting({
      id: 'wait-' + Date.now(),
      name: item.name,
      price: item.price,
      category: item.category,
      reason: '',
      addedAt: new Date().toISOString(),
      waitUntil,
      status: 'waiting',
      link: item.link,
    });
    onClose();
  };

  const handleNotBuying = () => {
    addAvoided({
      id: 'avoid-' + Date.now(),
      name: item.name,
      price: item.price,
      category: item.category,
      avoidedAt: new Date().toISOString(),
      reason: 'Decided not to buy',
    });
    deleteWishlist(item.id);
    onClose();
  };

  return (
    <Modal isOpen={true} title={`Should you buy ${item.name}?`} onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Price */}
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
            {formatCurrencyFull(item.price)}
          </p>
        </div>

        {/* Recommendation */}
        <div style={{
          padding: '16px', borderRadius: 'var(--radius-md)',
          background: `${rec.color}15`, border: `1px solid ${rec.color}30`,
          textAlign: 'center',
        }}>
          <p style={{ fontSize: 22, margin: '0 0 6px' }}>{rec.emoji}</p>
          <p style={{ fontSize: 16, fontWeight: 700, color: rec.color, margin: '0 0 6px' }}>{rec.label}</p>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>{rec.msg}</p>
        </div>

        {/* Breakdown */}
        <div style={{ background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', padding: '12px 14px' }}>
          {[
            { label: 'Safe to spend', value: formatCurrencyFull(safeToSpend), color: safeToSpend > 0 ? 'var(--accent-green)' : 'var(--accent-red)' },
            { label: 'This costs', value: formatCurrencyFull(item.price), color: 'var(--text-primary)' },
            { label: 'Left after', value: formatCurrencyFull(safeToSpend - item.price), color: (safeToSpend - item.price) >= 0 ? 'var(--text-primary)' : 'var(--accent-red)' },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{label}</span>
              <span style={{ fontSize: 13, fontWeight: 700, color }}>{value}</span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            onClick={onClose}
            style={{ height: 48, background: 'var(--accent-green)', border: 'none', borderRadius: 'var(--radius-md)', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
          >
            <ShoppingCart size={16} style={{ display: 'inline', marginRight: 6 }} />
            Buy it
          </button>
          <button
            onClick={handleWait}
            style={{ height: 48, background: 'var(--accent-amber-muted)', border: '1px solid rgba(251,191,36,0.3)', borderRadius: 'var(--radius-md)', color: 'var(--accent-amber)', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}
          >
            <Clock size={16} style={{ display: 'inline', marginRight: 6 }} />
            Think about it
          </button>
          <button
            onClick={handleNotBuying}
            style={{ height: 44, background: 'none', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)', fontSize: 14, cursor: 'pointer' }}
          >
            Not buying it — save the money
          </button>
        </div>
      </div>
    </Modal>
  );
};

// ============================================
// WANTS PAGE
// ============================================
const Wants: React.FC = () => {
  const { state, deleteWishlist } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [selected, setSelected] = useState<WishlistItem | null>(null);
  const [filter, setFilter] = useState<'all' | WishlistPriority>('all');

  const filtered = useMemo(() =>
    filter === 'all' ? state.wishlist : state.wishlist.filter(w => w.priority === filter),
    [state.wishlist, filter]
  );

  const totalWantsCost = useMemo(() =>
    state.wishlist.reduce((s, w) => s + w.price, 0),
    [state.wishlist]
  );

  const avoided = state.avoidedPurchases;
  const totalAvoided = useMemo(() => avoided.reduce((s, a) => s + a.price, 0), [avoided]);

  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--text-primary)', margin: '0 0 4px' }}>
            Wants
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: 0 }}>
            Things I want, but don't need right now.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          id="add-want-btn"
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 16px', height: 38,
            background: 'var(--accent-purple)', border: 'none',
            borderRadius: 'var(--radius-md)', cursor: 'pointer',
            color: '#fff', fontSize: 13, fontWeight: 600, flexShrink: 0,
          }}
        >
          <Plus size={15} /> Add
        </button>
      </div>

      {/* Avoided spending badge */}
      {totalAvoided > 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '12px 14px', marginBottom: '1.25rem',
          background: 'var(--accent-green-muted)',
          border: '1px solid rgba(52,211,153,0.2)',
          borderRadius: 'var(--radius-md)',
        }}>
          <span style={{ fontSize: 18 }}>🤝</span>
          <div>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent-green)', margin: 0 }}>
              You kept {formatCurrencyFull(totalAvoided)} for Future You
            </p>
            <p style={{ fontSize: 12, color: 'var(--text-disabled)', margin: 0 }}>
              {avoided.length} purchase{avoided.length !== 1 ? 's' : ''} you decided not to make
            </p>
          </div>
        </div>
      )}

      {/* EMPTY STATE */}
      {state.wishlist.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '3rem 1rem',
          background: 'var(--bg-elevated)',
          border: '1px dashed var(--border)',
          borderRadius: 'var(--radius-lg)',
        }}>
          <p style={{ fontSize: 22, margin: '0 0 10px' }}>💭</p>
          <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 6px' }}>Want something?</p>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: '0 0 20px', lineHeight: 1.6 }}>
            Save it here before deciding whether to buy it.
          </p>
          <button onClick={() => setShowAdd(true)} style={{
            padding: '10px 20px', background: 'var(--accent-purple)', border: 'none',
            borderRadius: 'var(--radius-md)', color: '#fff', cursor: 'pointer', fontSize: 14, fontWeight: 600,
            display: 'inline-flex', alignItems: 'center', gap: 6,
          }}>
            <Plus size={16} /> Add Something
          </button>
        </div>
      ) : (
        <>
          {/* Summary */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>
              {state.wishlist.length} item{state.wishlist.length !== 1 ? 's' : ''} · Total {formatCurrencyFull(totalWantsCost)}
            </p>
          </div>

          {/* Filter */}
          <div style={{ display: 'flex', gap: 6, marginBottom: '1.25rem' }}>
            {(['all', 'high', 'medium', 'low'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                padding: '5px 14px', fontSize: 12, fontWeight: 500,
                background: filter === f ? 'var(--accent-purple-muted)' : 'var(--bg-elevated)',
                border: `1px solid ${filter === f ? 'var(--accent-purple)' : 'var(--border)'}`,
                borderRadius: 20, cursor: 'pointer',
                color: filter === f ? 'var(--accent-purple)' : 'var(--text-secondary)',
                textTransform: 'capitalize',
              }}>
                {f === 'all' ? 'All' : f}
              </button>
            ))}
          </div>

          {/* Want cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map(item => (
              <div key={item.id} style={{
                padding: '14px 16px',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{
                        fontSize: 11, fontWeight: 600, padding: '2px 8px',
                        background: `${priorityColor[item.priority]}20`,
                        color: priorityColor[item.priority],
                        borderRadius: 10,
                      }}>
                        {item.priority}
                      </span>
                    </div>
                    <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 2px', letterSpacing: '-0.01em' }}>
                      {item.name}
                    </p>
                    {item.notes && (
                      <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '0 0 6px' }}>{item.notes}</p>
                    )}
                    <p style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.02em' }}>
                      {formatCurrencyFull(item.price)}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 6, marginLeft: 10 }}>
                    {item.link && (
                      <a href={item.link} target="_blank" rel="noopener noreferrer"
                        style={{ color: 'var(--text-disabled)', display: 'flex', alignItems: 'center' }}
                        onClick={e => e.stopPropagation()}>
                        <ExternalLink size={15} />
                      </a>
                    )}
                    <button onClick={() => deleteWishlist(item.id)} style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: 'var(--text-disabled)', padding: 2,
                    }}>
                      <X size={15} />
                    </button>
                  </div>
                </div>

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => setSelected(item)}
                    style={{
                      flex: 1, height: 36,
                      background: 'var(--accent-purple-muted)',
                      border: '1px solid rgba(167,139,250,0.3)',
                      borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                      color: 'var(--accent-purple)', fontSize: 13, fontWeight: 600,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                    }}
                  >
                    <Sparkles size={13} /> Should I buy this?
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Modals */}
      {showAdd && <AddWantModal onClose={() => setShowAdd(false)} />}
      {selected && <ShouldIBuyPanel item={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};

export default Wants;
