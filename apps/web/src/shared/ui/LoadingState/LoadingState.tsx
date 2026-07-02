import { memo } from 'react';

const DEFAULT_LOADING_LINES = 3;

interface LoadingStateProps {
  label?: string;
  lines?: number;
}

export const LoadingState = memo(function LoadingState({
  label = 'Загрузка',
  lines = DEFAULT_LOADING_LINES,
}: LoadingStateProps) {
  return (
    <div className="loading-state" aria-busy="true" aria-live="polite">
      <span className="loading-state__label">{label}</span>
      <div className="loading-state__lines" aria-hidden="true">
        {Array.from({ length: lines }).map((_, index) => (
          <span className="loading-state__line" key={index} />
        ))}
      </div>
    </div>
  );
});
