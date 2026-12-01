import { cx } from './ui';

/**
 * The gold lozenge: the one mark of "what waits for you" (approvals, questions), drawn, never a glyph. Gold on white
 * uses `gold-ink` (AA), gold on iron uses `gold`.
 */
export function Lozenge({ className, onIron = false }: { className?: string; onIron?: boolean }) {
  return (
    <svg viewBox="0 0 10 10" aria-hidden className={cx('inline-block size-2.5 shrink-0', onIron ? 'text-gold' : 'text-gold-ink', className)}>
      <path d="M5 0.6 9.4 5 5 9.4 0.6 5z" fill="currentColor" />
    </svg>
  );
}
