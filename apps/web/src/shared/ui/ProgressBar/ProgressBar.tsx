import { memo } from 'react';

const EMPTY_PROGRESS_VALUE = 0;
const PROGRESS_PERCENT_MULTIPLIER = 100;

interface ProgressBarProps {
  value: number;
  max: number;
  label?: string;
}

export const ProgressBar = memo(function ProgressBar({ value, max, label }: ProgressBarProps) {
  const percent = getProgressPercent(value, max);

  return (
    <div
      aria-label={label}
      aria-valuemax={max}
      aria-valuemin={EMPTY_PROGRESS_VALUE}
      aria-valuenow={value}
      className="progress"
      role="progressbar"
    >
      <div className="progress__bar" style={{ width: `${percent}%` }} />
    </div>
  );
});

function getProgressPercent(value: number, max: number): number {
  if (max <= EMPTY_PROGRESS_VALUE) {
    return EMPTY_PROGRESS_VALUE;
  }

  const percent = Math.round((value / max) * PROGRESS_PERCENT_MULTIPLIER);
  return Math.min(Math.max(percent, EMPTY_PROGRESS_VALUE), PROGRESS_PERCENT_MULTIPLIER);
}
