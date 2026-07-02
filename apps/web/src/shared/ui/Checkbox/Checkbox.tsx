import { memo, type InputHTMLAttributes, type ReactNode } from 'react';

import { cn } from '../../lib/cn';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  description?: ReactNode;
}

export const Checkbox = memo(function Checkbox({
  label,
  description,
  className,
  ...props
}: CheckboxProps) {
  return (
    <label className={cn('checkbox', className)}>
      <input className="checkbox__control" type="checkbox" {...props} />
      <span className="checkbox__body">
        <span className="checkbox__label">{label}</span>
        {description ? <span className="checkbox__description">{description}</span> : null}
      </span>
    </label>
  );
});
