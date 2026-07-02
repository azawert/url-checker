import { memo, type ButtonHTMLAttributes, type ReactNode } from 'react';

import { cn } from '../../lib/cn';

type ButtonVariant = 'primary' | 'secondary' | 'danger';
type ButtonSize = 'sm' | 'md';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
}

export const Button = memo(function Button({
  variant = 'secondary',
  size = 'md',
  leftSlot,
  rightSlot,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn('button', `button--${variant}`, `button--${size}`, className)}
      type={type}
      {...props}
    >
      {leftSlot ? <span className="button__slot">{leftSlot}</span> : null}
      <span className="button__label">{children}</span>
      {rightSlot ? <span className="button__slot">{rightSlot}</span> : null}
    </button>
  );
});
