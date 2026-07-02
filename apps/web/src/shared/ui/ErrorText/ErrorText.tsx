import { memo, type HTMLAttributes } from 'react';

import { cn } from '../../lib/cn';

interface ErrorTextProps extends HTMLAttributes<HTMLParagraphElement> {
  compact?: boolean;
}

export const ErrorText = memo(function ErrorText({
  compact = false,
  className,
  children,
  ...props
}: ErrorTextProps) {
  return (
    <p
      className={cn('error-text', compact && 'error-text--compact', className)}
      role="alert"
      {...props}
    >
      {children}
    </p>
  );
});
