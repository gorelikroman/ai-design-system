import React from 'react';

export interface MainProgressBarProps {
  percentage?: number;
  className?: string;
  progressBarId?: string;
}

export const MainProgressBar: React.FC<MainProgressBarProps> = ({
  percentage = 0,
  className = '',
  progressBarId = '',
}) => {
  const clampedPercentage = Math.max(0, Math.min(100, percentage));

  return (
    <div
      id={progressBarId || undefined}
      className={`w-full overflow-hidden relative ${className}`}
      style={{
        height: 'var(--size-gap-8)',
        background: 'var(--mapped-surface-card)',
        borderRadius: 'var(--size-radius-full)',
      }}
    >
      <div
        className="h-full transition-all duration-300 ease-out"
        style={{
          width: `${clampedPercentage}%`,
          backgroundImage: 'linear-gradient(to right, var(--alias-primary-400), var(--alias-secondary-400))',
          borderRadius: 'var(--size-radius-full)',
        }}
      />
    </div>
  );
};
