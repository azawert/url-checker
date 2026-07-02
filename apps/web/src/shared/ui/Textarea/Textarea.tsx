import { memo, type TextareaHTMLAttributes } from 'react';

import { cn } from '../../lib/cn';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export const Textarea = memo(function Textarea({
  invalid = false,
  className,
  ...props
}: TextareaProps) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={cn('textarea', invalid && 'textarea--invalid', className)}
      {...props}
    />
  );
});
