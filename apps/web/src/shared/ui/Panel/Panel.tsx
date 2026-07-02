import { memo, type HTMLAttributes, type ReactNode } from 'react';

import { cn } from '../../lib/cn';

interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
}

export const Panel = memo(function Panel({
  title,
  subtitle,
  actions,
  className,
  children,
  ...props
}: PanelProps) {
  return (
    <section className={cn('panel', className)} {...props}>
      {title || subtitle || actions ? (
        <header className="panel__header">
          <div className="panel__heading">
            {title ? <h2 className="panel__title">{title}</h2> : null}
            {subtitle ? <p className="panel__subtitle">{subtitle}</p> : null}
          </div>
          {actions ? <div className="panel__actions">{actions}</div> : null}
        </header>
      ) : null}

      <div className="panel__body">{children}</div>
    </section>
  );
});
