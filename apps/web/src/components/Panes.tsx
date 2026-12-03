import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { cx } from './ui';
import { t } from '../i18n';

/**
 * List + detail (the mockup's inbox layout). From 768 px: a sticky list column with its own scroll, the detail
 * flowing in `main` (the only element that scrolls the page). Phones: the list alone, or the detail alone once
 * something is selected in the address (`selected`).
 */
export function SplitView({ list, children, selected, listHidden = false, label, phoneBoth = false }: {
  list: ReactNode; children: ReactNode; selected: boolean; label?: string;
  /** true: no list column; 'narrow': none below 1280 px (the session page, whose chat needs the width). */
  listHidden?: boolean | 'narrow';
  /** Phones: the detail then the list below it (home page). */
  phoneBoth?: boolean;
}) {
  return (
    <div className={cx('flex min-h-[var(--content-h)] items-stretch', phoneBoth && 'max-md:flex-col-reverse max-md:justify-end')}>
      <aside
        aria-label={label}
        data-list-pane=""
        className={cx(
          'w-full min-w-0 shrink-0 border-line bg-paper md:sticky md:top-0 md:h-[var(--content-h)] md:w-[clamp(300px,28vw,400px)] md:overflow-y-auto',
          selected && !phoneBoth && 'max-md:hidden',
          listHidden === true && 'md:hidden',
          listHidden === 'narrow' && 'md:max-xl:hidden',
          // phones: the list takes the room left (a short list must not leave the empty home stretched above it)
          phoneBoth && 'max-md:flex-1 max-md:border-t',
        )}
      >
        {list}
      </aside>
      <div data-detail-pane="" className={cx('min-w-0 flex-1', !selected && !phoneBoth && 'max-md:hidden', phoneBoth && 'max-md:flex-none')}>{children}</div>
    </div>
  );
}

/** The list column: title (18 px), an action, optional search / filters, then the items. */
export function ListPane({ title, action, head, children, footer }: {
  title: ReactNode; action?: ReactNode; head?: ReactNode; children: ReactNode; footer?: ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col">
      <div className="flex flex-col gap-2.5 px-4 pb-2 pt-4">
        <div className="flex min-h-[34px] items-center gap-2">
          <h1 className="title-screen min-w-0 flex-1 truncate text-[19px] leading-tight">{title}</h1>
          {action}
        </div>
        {head}
      </div>
      <div className="flex flex-1 flex-col gap-0.5 px-2 pb-4 pt-1.5">{children}</div>
      {footer}
    </div>
  );
}

/** Day or section label inside a list column. */
export function ListLabel({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return <p className="flex items-center gap-2 px-3.5 pb-1.5 pt-4 text-sm font-semibold text-ink-soft">{icon}{children}</p>;
}

export function listItemClass(selected: boolean, className?: string): string {
  return cx(
    'grid w-full grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-0.5 rounded-lg px-3.5 py-2.5 text-left transition-colors',
    selected ? 'bg-sheet shadow-[0_1px_2px_rgb(46_52_64/0.08),0_0_0_1px_var(--color-line)]' : 'hover:bg-raised',
    className,
  );
}

/** The content of a list item: title, meta (mono, right), then sub-line and tag. */
export function ListItemBody({ title, meta, sub, tag, mono = false }: {
  title: ReactNode; meta?: ReactNode; sub?: ReactNode; tag?: ReactNode; mono?: boolean;
}) {
  return (
    <>
      <span className={cx('truncate font-medium', mono && 'font-mono text-sm')}>{title}</span>
      <span className="justify-self-end meta">{meta}</span>
      <span className={cx('truncate text-sm text-ink-soft', !tag && 'col-span-2')}>{sub}</span>
      {tag && <span className="justify-self-end">{tag}</span>}
    </>
  );
}

type LinkLike = { to: string; params?: Record<string, string>; search?: Record<string, unknown>; hash?: string };

/** A list item that is a link (the selection lives in the address). */
export function ListLink({ link, selected, className, children, ...rest }: {
  link: LinkLike; selected: boolean; className?: string; children: ReactNode;
} & Omit<ComponentProps<'a'>, 'href' | 'children'>) {
  return (
    <Link
      {...(link as { to: string })}
      {...rest}
      aria-current={selected ? 'true' : undefined}
      className={listItemClass(selected, className)}
    >
      {children}
    </Link>
  );
}

/** Detail header (64 px): title, a mono line of facts, actions; a back link to the list on phones. */
export function DetailHeader({ title, meta, actions, back, sticky = false, mono = false, sub }: {
  title: ReactNode; meta?: ReactNode; actions?: ReactNode; back?: LinkLike; sticky?: boolean; mono?: boolean; sub?: ReactNode;
}) {
  return (
    <header className={cx(
      'flex min-h-16 flex-wrap items-center gap-2 border-b border-line/60 bg-sheet/95 px-4 py-3 backdrop-blur-sm md:px-6',
      sticky && 'sticky top-0 z-20',
    )}>
      {back && (
        <Link {...(back as { to: string })} aria-label={t('Revenir à la liste')} className="-ml-1 grid size-[34px] place-items-center rounded-lg text-ink-soft hover:bg-raised md:hidden">
          <ArrowLeft className="size-4" strokeWidth={1.5} />
        </Link>
      )}
      <div className="min-w-0 flex-[1_1_260px]">
        <h2 className={cx('truncate text-[17px] font-semibold leading-snug tracking-[-0.01em]', mono && 'font-mono text-base')}>{title}</h2>
        {meta && <p className="mt-0.5 truncate meta">{meta}</p>}
        {sub && <p className="mt-0.5 text-sm text-ink-faint">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/** Detail body: padded column, 860 px reading width. */
export function DetailBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('flex max-w-[860px] flex-col gap-5 px-4 py-6 md:px-6', className)}>{children}</div>;
}

/** Facts grid (the mockup's `dl.kv`). */
export function Facts({ items }: { items: { label: string; value: ReactNode; mono?: boolean; className?: string }[] }) {
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(170px,100%),1fr))] gap-4">
      {items.map((it) => (
        <div key={it.label} className="min-w-0">
          <dt className="text-xs text-ink-faint">{it.label}</dt>
          <dd className={cx('mt-0.5 break-words', it.mono && 'font-mono text-sm', it.className)}>{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

// `Empty` lives in ui.tsx with the other states (ErrorState, SkeletonLines); kept exported here for the inbox panes.
export { Empty } from './ui';
