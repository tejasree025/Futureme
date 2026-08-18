import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'green' | 'purple' | 'blue' | 'red' | 'amber' | 'pink' | 'gray';
  size?: 'sm' | 'md';
}

const variantStyles: Record<string, React.CSSProperties> = {
  green: { background: 'var(--accent-green-muted)', color: 'var(--accent-green)', border: '1px solid rgba(52,211,153,0.3)' },
  purple: { background: 'var(--accent-purple-muted)', color: 'var(--accent-purple)', border: '1px solid rgba(167,139,250,0.3)' },
  blue: { background: 'var(--accent-blue-muted)', color: 'var(--accent-blue)', border: '1px solid rgba(96,165,250,0.3)' },
  red: { background: 'var(--accent-red-muted)', color: 'var(--accent-red)', border: '1px solid rgba(248,113,113,0.3)' },
  amber: { background: 'var(--accent-amber-muted)', color: 'var(--accent-amber)', border: '1px solid rgba(251,191,36,0.3)' },
  pink: { background: 'var(--accent-pink-muted)', color: 'var(--accent-pink)', border: '1px solid rgba(244,114,182,0.3)' },
  gray: { background: 'var(--bg-hover)', color: 'var(--text-secondary)', border: '1px solid var(--border)' },
};

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'gray', size = 'sm' }) => {
  const style: React.CSSProperties = {
    ...variantStyles[variant],
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    padding: size === 'sm' ? '2px 8px' : '4px 10px',
    borderRadius: 'var(--radius-full)',
    fontSize: size === 'sm' ? '11px' : '12px',
    fontWeight: 500,
    whiteSpace: 'nowrap',
  };
  return <span style={style}>{children}</span>;
};
