import { useId, useState, type ComponentProps, type ReactNode } from 'react';
import { Bot, Brain, CalendarClock, GitBranch, HeartPulse, KanbanSquare, LineChart, type LucideIcon, MessagesSquare, Puzzle, RotateCw, ScrollText, SlidersHorizontal, TriangleAlert } from 'lucide-react';
import type { ModuleId, ModuleState } from '../api';
import { showCopy } from './Dialog';
import { toast } from './Toast';
import { explain } from '../errors/explain';
import { locale, t } from '../i18n';

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ');
}

type Variant = 'primary' | 'dark' | 'secondary' | 'ghost' | 'danger';
export function Button({ variant = 'secondary', className, ...p }: ComponentProps<'button'> & { variant?: Variant }) {
  // a px-* given by the caller replaces the default padding (both would be in the class list otherwise)
  const pad = /(^|\s)px-/.test(className ?? '') ? '' : 'px-3.5';
  return (
    <button
      {...p}
      className={cx(
        'inline-flex h-[34px] items-center justify-center gap-2 whitespace-nowrap rounded-lg text-[13.5px] font-medium [&>svg]:shrink-0 transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
        pad,
        // disabled: grey, not a washed-out orange that still reads as the action to take
        variant === 'primary' && 'border border-accent-strong bg-accent text-on-accent hover:bg-accent-strong disabled:border-line disabled:bg-raised disabled:text-ink-faint disabled:opacity-100',
        variant === 'dark' && 'border border-ink bg-ink text-sheet hover:opacity-90',
        variant === 'secondary' && 'border border-line bg-sheet text-ink hover:bg-paper',
        variant === 'ghost' && 'text-ink-soft hover:bg-raised hover:text-ink',
        variant === 'danger' && 'border border-line bg-sheet text-bad hover:border-bad/50 hover:bg-bad-soft',
        className,
      )}
    />
  );
}

/** Bar widths of `SkeletonLines`, in turn. */
const SKELETON_WIDTHS = ['92%', '76%', '84%', '60%'];
const BAR = 'skeleton block rounded bg-raised';

/** Placeholder of a text, a detail or a panel while it loads: bars of varied widths. */
export function SkeletonLines({ rows = 3, className }: { rows?: number; className?: string }) {
  return (
    <div role="status" aria-label={t('Chargement…')} className={cx('flex flex-col gap-2.5 py-1', className)}>
      {Array.from({ length: rows }, (_, i) => <span key={i} className={cx(BAR, 'h-3')} style={{ width: SKELETON_WIDTHS[i % SKELETON_WIDTHS.length] }} />)}
    </div>
  );
}

/** Placeholder of a list while it loads: rows with the height and padding of `ListItemBody` (title, sub-line). */
export function SkeletonList({ rows = 6, className }: { rows?: number; className?: string }) {
  return (
    <div role="status" aria-label={t('Chargement…')} className={cx('flex flex-col gap-0.5', className)}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-2 px-3.5 py-3">
          <span className={cx(BAR, 'h-3.5')} style={{ width: SKELETON_WIDTHS[i % SKELETON_WIDTHS.length] }} />
          <span className={cx(BAR, 'h-3 w-10')} />
          <span className={cx(BAR, 'col-span-2 h-3')} style={{ width: `${48 + ((i * 17) % 30)}%` }} />
        </div>
      ))}
    </div>
  );
}

/** Placeholder of a session's thread while its history loads: a user bubble, then two paragraphs of the agent. */
export function SkeletonThread() {
  return (
    <div role="status" aria-label={t('Chargement…')} data-skeleton-thread className="flex flex-col gap-7">
      <div className="flex justify-end">
        <span className="skeleton block h-11 w-[min(60%,340px)] rounded-2xl rounded-br-md bg-accent-soft" />
      </div>
      <div className="flex gap-3">
        <span className={cx(BAR, 'size-7 shrink-0 rounded-full')} />
        <div className="min-w-0 flex-1 space-y-5">
          <SkeletonLines rows={4} className="!py-0.5" />
          <SkeletonLines rows={3} className="!py-0" />
        </div>
      </div>
    </div>
  );
}

export function Input({ className, ...p }: ComponentProps<'input'>) {
  return (
    <input
      {...p}
      className={cx(
        'h-9 w-full rounded-lg border border-line bg-sheet px-3 text-sm transition-colors placeholder:text-ink-faint hover:border-ink-faint/60 focus:border-ink focus:outline-none',
        className,
      )}
    />
  );
}

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the control is passed as children, inside this label
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-faint">{hint}</span>}
    </label>
  );
}

export function Panel({ title, action, children, className, bodyClassName }: {
  title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; bodyClassName?: string;
}) {
  return (
    <section className={cx('card', className)}>
      {(title || action) && (
        <header className="flex min-h-12 items-center justify-between gap-4 px-4 py-3">
          <h2 className="text-[15px] font-semibold">{title}</h2>
          {action}
        </header>
      )}
      <div className={bodyClassName ?? (title || action ? 'border-t border-line/70 p-4' : 'p-4')}>{children}</div>
    </section>
  );
}

/* State dot: full, half, empty, so the state reads without colour. */
const MARK: Record<ModuleState, { label: string; text: string; box: string }> = {
  full: { label: t('Complet'), text: 'text-ok', box: 'border-dot-ok bg-dot-ok shadow-[0_0_0_3px_var(--color-ok-soft)]' },
  readonly: { label: t('Lecture seule'), text: 'text-warn', box: 'border-warn bg-[linear-gradient(to_right,var(--color-warn)_50%,transparent_50%)]' },
  unavailable: { label: t('Indisponible'), text: 'text-bad', box: 'border-bad' },
};

export function Mark({ state, className }: { state: ModuleState | null; className?: string }) {
  return (
    <span
      aria-hidden
      className={cx(
        'inline-block size-2.5 shrink-0 rounded-full border-[1.5px]',
        state ? MARK[state].box : 'border-ink-faint/50',
        className,
      )}
    />
  );
}

/** Mark + label. `quiet` keeps the label muted when the state is the expected one. */
export function StateMark({ state, quiet = false }: { state: ModuleState; quiet?: boolean }) {
  const m = MARK[state];
  return (
    <span className={cx('inline-flex items-center gap-2 text-xs', quiet && state === 'full' ? 'text-ink-faint' : m.text)}>
      <Mark state={state} />
      {m.label}
    </span>
  );
}

export function worst(states: ModuleState[]): ModuleState {
  if (states.includes('unavailable')) return 'unavailable';
  if (states.includes('readonly')) return 'readonly';
  return 'full';
}

export const MODULE_META: Record<ModuleId, { icon: LucideIcon; label: string; does: string }> = {
  health: { icon: HeartPulse, label: t('Santé'), does: t('Version, santé et capacités') },
  chat: { icon: MessagesSquare, label: t('Chat'), does: t('Conversations avec l’agent') },
  sessions: { icon: ScrollText, label: t('Sessions'), does: t('Historique et reprise') },
  crons: { icon: CalendarClock, label: t('Planning'), does: t('Planifications') },
  skills: { icon: Puzzle, label: t('Skills'), does: t('Skills et toolsets') },
  config: { icon: SlidersHorizontal, label: t('Configuration'), does: t('Configuration et modèles') },
  agents: { icon: Bot, label: t('Agents'), does: t('Agents de l’instance') },
  kanban: { icon: KanbanSquare, label: t('Tâches'), does: t('Tableau de tâches') },
  git: { icon: GitBranch, label: t('Git'), does: t('Statut, diff et commits des dépôts des dossiers') },
  monitor: { icon: LineChart, label: t('Coûts et journaux'), does: t('Utilisation, journaux et métriques du serveur') },
  memory: { icon: Brain, label: t('Mémoire'), does: t('Mémoire de l’agent et ce qu’il a appris') },
  plugins: { icon: Puzzle, label: t('Plugins'), does: t('Plugins d’Hermes : installés et catalogue') },
};

/**
 * Label of a module of the compat report in the interface language: `ModuleReport.label` stays French on the
 * server, so the web picks its own by id (`files` is a server module outside `ModuleId`); unknown id: the server's.
 */
export function moduleLabel(m: { id: string; label: string }): string {
  if (m.id === 'files') return t('Fichiers');
  return (MODULE_META as Record<string, { label: string } | undefined>)[m.id]?.label ?? m.label;
}

/** The folded technical text of an error (original message, HTTP status, code). */
function ErrorDetail({ detail }: { detail?: string }) {
  const [open, setOpen] = useState(false);
  if (!detail) return null;
  return (
    <>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="underline decoration-dotted underline-offset-2 opacity-80 hover:opacity-100">
        {open ? t('Masquer le détail') : t('Détail technique')}
      </button>
      {open && <span className="block w-full select-text break-words font-mono text-xs opacity-90" data-error-detail>{detail}</span>}
    </>
  );
}

/**
 * An error, explained (errors/explain.ts): what happened, what to do, a page that helps, the technical text folded.
 * `onRetry` (reads only) adds a « Réessayer » button on its right.
 */
export function ErrorText({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  if (!error) return null;
  const e = explain(error);
  return (
    <div role="alert" className={cx('flex items-start gap-2 rounded-lg bg-bad-soft text-sm text-bad', onRetry ? 'py-1 pl-3 pr-1' : 'px-3 py-2')} data-error-text>
      <div className={cx('min-w-0 flex-1', onRetry && 'py-1')}>
        <p>{e.text}</p>
        {(e.todo || e.link || e.detail) && (
          <p className="mt-0.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-[13px]">
            {e.todo && <span className="opacity-90">{e.todo}</span>}
            {e.link && <a href={e.link.to} className="font-medium underline underline-offset-2">{e.link.label}</a>}
            <ErrorDetail detail={e.detail} />
          </p>
        )}
      </div>
      {onRetry && (
        <Button type="button" variant="ghost" className="h-7 shrink-0 px-2 text-bad" onClick={onRetry}>
          <RotateCw className="size-3.5" strokeWidth={1.5} />{t('Réessayer')}
        </Button>
      )}
    </div>
  );
}

/** Empty state of a detail or a full page: icon tile on orange-pale, title, text, actions. */
export function Empty({ icon, title, children, actions }: { icon: ReactNode; title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2.5 px-6 py-16 text-center">
      <span aria-hidden className="grid size-11 place-items-center rounded-xl bg-accent-soft text-ink [&>svg]:size-5">{icon}</span>
      <h2 className="text-base font-semibold">{title}</h2>
      {children && <p className="max-w-[46ch] text-ink-faint">{children}</p>}
      {actions && <div className="mt-2 flex flex-wrap justify-center gap-2">{actions}</div>}
    </div>
  );
}

/** A page or a panel that could not load: the explained error in the middle, with « Réessayer ». */
export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  if (!error) return null;
  const e = explain(error);
  return (
    <div role="alert" className="flex flex-col items-center gap-2.5 px-6 py-16 text-center" data-error-state>
      <span aria-hidden className="grid size-11 place-items-center rounded-xl bg-bad-soft text-bad"><TriangleAlert className="size-5" strokeWidth={1.5} /></span>
      <h2 className="text-base font-semibold">{e.text}</h2>
      {e.todo && <p className="max-w-[52ch] text-ink-soft">{e.todo}</p>}
      <div className="mt-1 flex flex-wrap justify-center gap-2">
        {onRetry && <Button type="button" onClick={onRetry}><RotateCw className="size-4" strokeWidth={1.5} />{t('Réessayer')}</Button>}
        {e.link && <a href={e.link.to} className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-sm font-medium hover:bg-raised">{e.link.label}</a>}
      </div>
      {e.detail && <p className="flex max-w-[64ch] flex-col items-center gap-1 text-[13px] text-ink-faint"><ErrorDetail detail={e.detail} /></p>}
    </div>
  );
}

/**
 * The mark: a black chat bubble carrying an orange wing (Hermes, the messenger) on an orange squircle
 * (accent → accent-strong). Same drawing as `public/favicon.svg`; the gradient id is per instance (several marks on one page).
 */
export function LogoMark({ className }: { className?: string }) {
  const id = `logo${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff9445" />
          <stop offset="1" stopColor="#f26d0d" />
        </linearGradient>
      </defs>
      <path d="M16 0C27.4 0 32 4.6 32 16S27.4 32 16 32 0 27.4 0 16 4.6 0 16 0z" fill={`url(#${id})`} />
      <g transform="translate(-1 -.5)">
        <path d="M12.5 7.5h9A5.5 5.5 0 0 1 27 13v3.5a5.5 5.5 0 0 1-5.5 5.5h-4.3l-4.2 3.5c-.5.4-1.2.1-1.2-.6V22A5.5 5.5 0 0 1 7 16.5V13a5.5 5.5 0 0 1 5.5-5.5z" fill="#0e0e10" />
        <path d="M7 24.5C7 15 13.5 8.2 25.5 6.8c.5 0 .8.4.7.9-.7 3-2.6 4.6-5.6 5 1 .4 1.1 1.6.2 2.4-1.5 1.5-3.3 2.2-5.4 2.3.9.5.8 1.7-.1 2.4-1.8 1.5-3.8 2.2-6 2.2-.6 1.6-1.5 2.4-2.3 2.5z" transform="translate(7.04 5.36) scale(.6)" fill="#ff8a33" />
      </g>
    </svg>
  );
}

/** The mark, then the name. */
export function Wordmark({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className={cx('shrink-0', size === 'lg' ? 'size-8' : 'size-6')} />
      <span className={cx('font-semibold', size === 'lg' ? 'text-lg' : 'text-base')}>Intendia</span>
    </span>
  );
}

/** Small mono label on a grey ground (`cron · H1`, `default`, `ok`). */
export function Tag({ children, className, title }: { children: ReactNode; className?: string; title?: string }) {
  return (
    <span title={title} className={cx('inline-block whitespace-nowrap rounded px-1.5 py-px font-mono text-[11px] leading-[18px] text-ink-soft bg-raised', className)}>
      {children}
    </span>
  );
}

/** Rounded filter chips; the active one is filled with ink. `role="radiogroup"`, each chip a radio. */
export function Chips<K extends string>({ items, value, onChange, label, className, role = 'radio', disabled }: {
  items: readonly { key: K; label: ReactNode; count?: number; disabled?: boolean; title?: string }[]; value: K | null;
  onChange: (k: K) => void; label: string; className?: string; role?: 'radio' | 'tab'; disabled?: boolean;
}) {
  return (
    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: the role is "tablist" or "radiogroup" (both accept aria-label), chosen by a prop
    <div role={role === 'tab' ? 'tablist' : 'radiogroup'} aria-label={label} className={cx('flex flex-wrap gap-1.5', className)}>
      {items.map((it) => (
        <button
          key={it.key} type="button" role={role} disabled={disabled || it.disabled} title={it.title}
          {...(role === 'tab' ? { 'aria-selected': value === it.key } : { 'aria-checked': value === it.key })}
          onClick={() => onChange(it.key)}
          className={chipClass(value === it.key)}
        >
          {it.label}
          {it.count !== undefined && <span className="ml-1.5 font-mono text-[11px] opacity-70">{it.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function chipClass(on: boolean): string {
  return cx(
    'inline-flex h-7 items-center whitespace-nowrap rounded-full border px-2.5 text-[12.5px] transition-colors disabled:cursor-not-allowed disabled:opacity-50',
    on ? 'border-ink bg-ink text-sheet' : 'border-line bg-sheet text-ink-soft hover:bg-paper hover:text-ink',
  );
}

export function timeAgo(ts: number): string {
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 60) return t('à l’instant');
  if (s < 3600) return t('il y a {n} min', { n: Math.round(s / 60) });
  if (s < 86400) return t('il y a {n} h', { n: Math.round(s / 3600) });
  return new Date(ts).toLocaleString(locale(), { dateStyle: 'short', timeStyle: 'short' });
}

export function host(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

/** Copies to the clipboard; where the browser refuses (plain http, old browser), shows the text to copy by hand. */
export async function copyText(text: string, label: string): Promise<void> {
  // navigator.clipboard is undefined outside secure contexts (plain http): reading .writeText would throw
  try {
    if (!navigator.clipboard?.writeText) throw new Error('clipboard unavailable');
    await navigator.clipboard.writeText(text);
    toast(t('Copié'));
  } catch {
    await showCopy(label, text);
  }
}

/** A settings section: title and explanation on the left third (≥ 768 px), content on the right; rule above but the first. */
export function Section({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-line py-7 first:border-t-0 first:pt-2 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-8">
      <div>
        <h2 className="text-[15px] font-semibold">{title}</h2>
        {description && <p className="mt-1 text-[13px] leading-relaxed text-ink-faint">{description}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
