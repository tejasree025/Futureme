import React from 'react';

interface ProgressBarProps {
  value: number;       // 0–100
  color?: string;      // CSS color
  height?: number;
  showLabel?: boolean;
  animated?: boolean;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  color = 'var(--accent-purple)',
  height = 6,
  showLabel = false,
  animated = true,
  className = '',
}) => {
  const clamped = Math.min(Math.max(value, 0), 100);

  return (
    <div className={className}>
      {showLabel && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{Math.round(clamped)}%</span>
        </div>
      )}
      <div
        className="progress-track"
        style={{ height }}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="progress-fill"
          style={{
            width: `${clamped}%`,
            background: color,
            transition: animated ? 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)' : 'none',
          }}
        />
      </div>
    </div>
  );
};
