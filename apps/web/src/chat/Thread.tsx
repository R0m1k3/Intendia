import { isExpiredWake } from './goal';
import { thinkingState } from './thinking';
import { Link } from '@tanstack/react-router';
import { Check, ChevronDown, ChevronRight, Copy, FileText, GitBranch, KeyRound, Loader2, Pencil, RotateCcw, X } from 'lucide-react';
import { createContext, memo, useContext, useDeferredValue, useMemo, useRef, useState, type ReactNode } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { rawUrl, type RunStat, type SubagentsSummary } from '../api';
import { Button, copyText, cx } from '../components/ui';
import { useFilePaths } from '../files/FilePaths';
import { baseName, fileKind } from '../files/paths';
import { locale, t } from '../i18n';
import { rehypePaths } from '../files/rehypePaths';
import { splitAttachments } from './attachments';
import type { Entry } from './events';
import { AgentAvatar as FaceAvatar } from '../agents/look';
import { AGENT_INDENT } from './ApprovalCard';
import { Artifact } from './Artifact';
import { clock } from './clock';
import { splitArtifacts } from './artifacts';
import { RunFooter } from './RunFooter';
import { sameTurn, stepsLabel, toTurns, type Part, type ToolEntry, type Turn } from './turns';
import { Delivery } from './Delivery';
import { vaultHint } from './vault-hint';
import { duration, Subagents } from './Subagents';
import type { Stamp } from './timeline';

/** How the user is named in the thread. */
const USER = t('Vous');

/** « Afficher les heures »: stamps of the entries by key (chat/timeline.ts); null = normal display. */
const Times = createContext<Map<string, Stamp> | null>(null);
/** Instance and effective profile of the session when the credential vault can be managed (link « Ajouter un accès »). */
const VaultLink = createContext<{ inst: string; profile: string } | null>(null);

/**
 * Links to the "Accès" page for the browser_vault calls that could not ask for a login (one per site), shown under the
 * header of the steps whether the card is open or folded.
 */
function VaultLinks({ tools }: { tools: ToolEntry[] }) {
  const vault = useContext(VaultLink);
  if (!vault) return null;
  const seen = new Set<string>();
  const hints = tools.flatMap((tool) => {
    const h = vaultHint(tool.tool, tool.result);
    if (!h) return [];
    const k = h.origin ?? '';
    if (seen.has(k)) return [];
    seen.add(k);
    return [h];
  });
  if (!hints.length) return null;
  return (
    <div className="flex flex-col gap-1 px-1.5 pb-1 pt-1">
      {hints.map((h) => (
        <Link
          key={h.origin ?? ''} data-vault-link
          to="/i/$inst/acces" params={{ inst: vault.inst }}
          search={{ add: 'login', origin: h.origin ?? undefined, proposed: '1', profile: vault.profile === 'default' ? undefined : vault.profile }}
          className="inline-flex w-fit items-center gap-2 rounded-md px-1.5 py-1 text-sm font-medium text-accent-ink hover:bg-raised hover:text-ink"
        >
          <KeyRound className="size-3.5" strokeWidth={1.75} />
          {h.origin ? t('Ajouter un accès pour {host}', { host: new URL(h.origin).host }) : t('Ajouter un accès')}
        </Link>
      ))}
    </div>
  );
}
/** This page re-reads the session while sub-agents work in the background (their result shows up by itself). */
const LiveDeliveries = createContext(false);
/** the server's summary of background sub-agents (undefined: a session Intendia does not wake, as an external one) and the last delivery */
const WakeInfo = createContext<{ summary: SubagentsSummary | null | undefined; lastKey: string | null }>({ summary: undefined, lastKey: null });

/** « 14:03:27 · +12 s » for an entry, or null (times off, entry without a time). */
function useStamp(key: string): string | null {
  const times = useContext(Times);
  const s = times?.get(key);
  if (!s) return null;
  return `${clock(s.ts, true)}${s.gap !== null ? ` · +${duration(s.gap)}` : ''}`;
}

function StampLine({ k }: { k: string }) {
  const text = useStamp(k);
  return text ? <p className="meta" data-stamp>{text}</p> : null;
}

/**
 * Markdown of the assistant. Inside a session, paths of existing workspace files become chips that
 * open the preview (rehypePaths); every other link opens in a new tab.
 */
/** Markdown of a message. Memoized on the text: parsing is the costly part of a thread. */
export const Md = memo(function Md({ text }: { text: string }) {
  const paths = useFilePaths();
  const rehype = useMemo(() => (paths?.found.size ? [rehypePaths(paths.found)] : []), [paths?.found]);
  return (
    <div className="md">
      <Markdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={rehype}
        components={{
          a: ({ node: _n, ...p }) => {
            const path = (p as { 'data-path'?: string })['data-path'];
            if (path && paths) {
              return (
                <button type="button" className="file-chip tap-area relative cursor-pointer text-left touch:my-[11px]" title={p.title} onClick={() => paths.open(path)}>
                  <FileText className="size-3.5 shrink-0" strokeWidth={1.5} />
                  <span>{path.slice(path.lastIndexOf('/') + 1)}</span>
                </button>
              );
            }
            return <a {...p} target="_blank" rel="noreferrer" />;
          },
        }}
      >
        {text}
      </Markdown>
    </div>
  );
});

function StepIcon({ state }: { state: ToolEntry['state'] }) {
  if (state === 'running') return <Loader2 className="size-3.5 shrink-0 animate-spin text-ink-faint" strokeWidth={1.75} />;
  if (state === 'failed') return <X className="size-3.5 shrink-0 text-bad" strokeWidth={2} />;
  return <Check className="size-3.5 shrink-0 text-ok" strokeWidth={2} />;
}

function Step({ e }: { e: ToolEntry }) {
  const [open, setOpen] = useState(false);
  const hasResult = Boolean(e.result);
  const stamp = useStamp(e.key);
  return (
    <li>
      <button
        type="button"
        onClick={() => hasResult && setOpen(!open)}
        aria-expanded={hasResult ? open : undefined}
        className={cx('flex w-full min-w-0 items-center gap-2 rounded-md px-1.5 py-[3px] text-left text-xs', hasResult && 'hover:bg-raised')}
      >
        {stamp && <span className="shrink-0 text-xs text-ink-faint" data-stamp>{stamp}</span>}
        <StepIcon state={e.state} />
        <span className="shrink-0 font-mono text-ink">{e.tool}</span>
        <span className="min-w-0 truncate text-ink-faint">{e.preview}</span>
        <span className="ml-auto shrink-0 text-ink-faint">
          {e.state === 'running' ? t('en cours') : e.duration !== null ? `${e.duration.toLocaleString(locale(), { maximumFractionDigits: 1 })} s` : ''}
        </span>
        {hasResult && <ChevronRight className={cx('size-3.5 shrink-0 text-ink-faint transition-transform duration-150', open && 'rotate-90')} strokeWidth={1.5} />}
      </button>
      {open && e.result && (
        <pre className={cx('mx-1.5 mb-2 mt-1 max-h-72 overflow-auto rounded-lg border border-line bg-sheet p-3 font-mono text-xs whitespace-pre-wrap', e.state === 'failed' && 'text-bad')}>
          {e.result}
        </pre>
      )}
    </li>
  );
}

/**
 * Consecutive tool calls of a reply, folded under « N étapes » once done (OpenBot-like): open at first only while one
 * runs, when one failed, or when the times are shown (the card is created again when they are turned on).
 */
function Steps({ tools }: { tools: ToolEntry[] }) {
  const times = useContext(Times) !== null;
  const failed = tools.some((tool) => tool.state === 'failed');
  const [open, setOpen] = useState(() => times || failed || tools.some((tool) => tool.state === 'running'));
  return (
    <div className="rounded-lg bg-paper px-1.5 py-1.5 text-ink-soft" data-steps>
      <button
        type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        className="flex w-full items-center gap-2 rounded-md px-1.5 py-[3px] text-left text-xs text-ink-faint hover:text-ink"
      >
        <ChevronDown className={cx('size-3.5 shrink-0 transition-transform duration-150', !open && '-rotate-90')} strokeWidth={1.75} />
        <span className={failed ? 'text-bad' : undefined}>{stepsLabel(tools)}</span>
      </button>
      <VaultLinks tools={tools} />
      {open && <ul className="flex flex-col gap-0.5">{tools.map((tool) => <Step key={tool.key} e={tool} />)}</ul>}
    </div>
  );
}

function PartView({ p }: { p: Part }) {
  const times = useContext(Times) !== null;
  if (p.kind === 'steps') return <Steps key={times ? `${p.key}:t` : p.key} tools={p.tools} />;
  return <>{times && <StampLine k={p.key} />}<PartBody p={p} /></>;
}

/**
 * The answer being typed: its Markdown is parsed again as it grows, at low priority, so a long answer never holds
 * back the page (typing in the composer, scrolling) between two tokens.
 */
function StreamedMd({ text }: { text: string }) {
  return <Md text={useDeferredValue(text)} />;
}

function PartBody({ p }: { p: Exclude<Part, { kind: 'steps' }> }) {
  switch (p.kind) {
    case 'assistant':
      // while it is typed, the path of an artefact line may be incomplete
      if (p.streaming) return <StreamedMd text={p.text} />;
      return <>{splitArtifacts(p.text).map((x, i) => (x.kind === 'md' ? <Md key={i} text={x.text} /> : <Artifact key={i} path={x.path} />))}</>;
    case 'reasoning':
      return (
        <details className="text-sm text-ink-faint">
          <summary className="cursor-pointer select-none">{t('Raisonnement')}</summary>
          <p className="mt-2 whitespace-pre-wrap">{p.text}</p>
        </details>
      );
    case 'note':
      return <p className={cx('text-xs', p.tone === 'bad' ? 'text-bad' : 'text-ink-faint')}>{p.text}</p>;
    case 'subagents':
      return <SubagentsPart p={p} />;
  }
}

/** Opens the session's side panel on its sub-agents (none: the card has no « Ouvrir » link). */
export const OpenSubagents = createContext<(() => void) | null>(null);

function SubagentsPart({ p }: { p: Extract<Part, { kind: 'subagents' }> }) {
  const live = useContext(LiveDeliveries);
  const open = useContext(OpenSubagents);
  return (
    <div className="relative">
      <Subagents nodes={p.nodes} openSince={p.openSince} live={live} />
      {open && (
        <button type="button" onClick={open} data-open-subagents
          className="absolute right-2 top-2 rounded-md px-1.5 py-0.5 text-xs text-ink-faint hover:bg-raised hover:text-ink">
          {t('Ouvrir dans le panneau')}
        </button>
      )}
    </div>
  );
}

function CopyReply({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button" title={t('Copier la réponse')} aria-label={t('Copier la réponse')}
      onClick={() => void copyText(text, t('Réponse')).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); })}
      className="flex size-7 items-center justify-center rounded-md text-ink-faint transition-[color,background-color,opacity] hover:bg-raised hover:text-ink focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:opacity-0"
    >
      {done ? <Check className="size-3.5" strokeWidth={2} /> : <Copy className="size-3.5" strokeWidth={1.5} />}
    </button>
  );
}

/** The face of the session's agent (its profile and colour, agents/look.tsx); none: the orange « H ». */
export const AgentFace = createContext<{ profile: string; color: string } | null>(null);

/** 28 px avatar: the agent's face (ringed initials), else its initial in the same ink ring; the user on grey. */
export function Avatar({ name, agent }: { name: string; agent: boolean }) {
  const face = useContext(AgentFace);
  if (agent && face) return <FaceAvatar name={face.profile} color={face.color} size={28} />;
  return (
    <span aria-hidden className={cx(
      'grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold uppercase',
      agent ? 'bg-accent-soft text-accent-ink' : 'bg-raised text-ink',
    )}>
      {Array.from(name)[0] ?? 'H'}
    </span>
  );
}

/** Name of a turn and its time, beside the avatar. */
function Who({ name, ts, extra, seconds = false }: { name: string; ts: number | null; extra?: string; seconds?: boolean }) {
  return (
    <span className="flex min-w-0 items-baseline gap-1.5 text-sm">
      <span className="truncate font-semibold">{name}</span>
      {(ts !== null || extra) && <span className="shrink-0 meta">{[clock(ts, seconds), extra].filter(Boolean).join(' · ')}</span>}
    </span>
  );
}

/** The agent's header: avatar, name, time of the turn. */
export function AgentHeader({ ts, name = 'Hermes' }: { ts: number | null; name?: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={name} agent />
      <Who name={name} ts={ts} />
    </div>
  );
}

/** One file joined to a user message: thumbnail for an existing image, chip for another file, grey label otherwise. */
function Joined({ written }: { written: string }) {
  const paths = useFilePaths()!;
  const rel = paths.found.get(written);
  const name = baseName(written);
  if (rel && fileKind(name) === 'image') {
    return (
      <button type="button" onClick={() => paths.open(rel)} title={name} className="overflow-hidden rounded-xl border border-line transition-opacity hover:opacity-90">
        <img src={rawUrl(paths.slug, rel)} alt={name} loading="lazy" className="block h-24 w-auto max-w-[16rem] object-cover" />
      </button>
    );
  }
  if (rel) {
    return (
      <button type="button" className="file-chip tap-area relative cursor-pointer text-left touch:my-[11px]" title={rel} onClick={() => paths.open(rel)}>
        <FileText className="size-3.5 shrink-0" strokeWidth={1.5} /><span>{name}</span>
      </button>
    );
  }
  return (
    <span className="file-chip text-ink-faint" title={written}>
      <FileText className="size-3.5 shrink-0" strokeWidth={1.5} /><span>{name}</span>
    </span>
  );
}

/** The user's message: the text in a bubble, the files joined to it below (thumbnails), as the composer showed them. */
function UserMessage({ text }: { text: string }) {
  const paths = useFilePaths();
  const split = useMemo(() => (paths?.mounts ? splitAttachments(text, paths.mounts) : { text, files: [] }), [text, paths?.mounts]);
  return (
    <>
      {split.text && <p data-user-text className="text-base leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">{split.text}</p>}
      {split.files.length > 0 && (
        <div className={cx('flex flex-wrap gap-2', split.text && 'mt-2')} data-joined>
          {split.files.map((f) => <Joined key={f} written={f} />)}
        </div>
      )}
    </>
  );
}

/**
 * History actions of the thread (session page); absent while a run goes on or messages wait in the queue. Each
 * replaces the session by a truncated copy, except the branch (a new session next to it).
 */
export interface ThreadActions {
  canEdit: (key: string) => boolean;
  edit: (key: string, text: string) => void;
  /** Agent turn offering "Réessayer" (the last one, after a stored user message), or null. */
  retryTurn: string | null;
  retry: () => void;
  canBranch: (turnKey: string) => boolean;
  branch: (turnKey: string) => void;
  busy: boolean;
}

const TURN_BUTTON = 'flex size-7 items-center justify-center rounded-md text-ink-faint transition-[color,background-color,opacity] hover:bg-raised hover:text-ink focus-visible:opacity-100 group-hover:opacity-100 disabled:opacity-40 [@media(hover:hover)]:opacity-0';

function TurnButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return <button type="button" title={label} aria-label={label} className={TURN_BUTTON} onClick={onClick} disabled={disabled}>{children}</button>;
}

/** The text of a user message edited in place; "Envoyer" restarts the conversation from there. */
function EditMessage({ text, onCancel, onSend, busy }: { text: string; onCancel: () => void; onSend: (value: string) => void; busy: boolean }) {
  const [value, setValue] = useState(text);
  const ok = value.trim().length > 0 && value !== text;
  return (
    <div className="min-w-0 flex-1" data-edit-message>
      <textarea
        // biome-ignore lint/a11y/noAutofocus: the field opens when the user chooses to edit the message
        aria-label={t('Modifier le message')} autoFocus value={value} onChange={(e) => setValue(e.target.value)} rows={Math.min(8, Math.max(2, value.split('\n').length))}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onCancel();
          if (e.key === 'Enter' && !e.shiftKey && ok && !busy) { e.preventDefault(); onSend(value); }
        }}
        className="w-full resize-y rounded-2xl border border-line bg-sheet px-4 py-2.5 text-sm outline-none focus:border-accent"
      />
      <p className="mt-1 text-xs text-ink-faint">{t('La suite de la conversation sera retirée (Annuler pendant 10 s ; « Créer une branche » d’abord pour la garder).')}</p>
      <div className="mt-2 flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel} disabled={busy}>{t('Annuler')}</Button>
        <Button onClick={() => onSend(value)} disabled={!ok || busy}>{t('Envoyer')}</Button>
      </div>
    </div>
  );
}

function DeliveryTurn({ turn, clock: at }: { turn: Extract<Turn, { kind: 'delegation' }>; clock: string }) {
  const wake = useContext(WakeInfo);
  const summary = wake.summary === undefined ? undefined : turn.entry.key === wake.lastKey ? wake.summary : null;
  return <Delivery entry={turn.entry} clock={at} footers={turn.footers} summary={summary} />;
}

/** What the page lets the user do on one turn, as plain values: they tell whether the turn must be redrawn. */
interface TurnRights { edit: boolean; retry: boolean; branch: boolean; busy: boolean }
/** The page's actions behind stable functions (the latest ones are called). */
type TurnActs = Pick<ThreadActions, 'edit' | 'retry' | 'branch'>;
interface TurnProps { turn: Turn; agent?: string; rights: TurnRights | null; acts: TurnActs }

const sameRights = (a: TurnRights | null, b: TurnRights | null) =>
  a === b || (a !== null && b !== null && a.edit === b.edit && a.retry === b.retry && a.branch === b.branch && a.busy === b.busy);

/** One turn. Redrawn only when what it shows changed: during a streamed answer, the turns above stay as they are. */
const TurnView = memo(function TurnView({ turn, agent, rights, acts }: TurnProps) {
  const [editing, setEditing] = useState(false);
  const times = useContext(Times);
  if (turn.kind === 'delegation') return <DeliveryTurn turn={turn} clock={clock(turn.entry.ts, Boolean(times))} />;
  if (turn.kind === 'user' && (turn.entry.relaunch || turn.entry.wake)) {
    // sent by Intendia's server (goal loop, wake after sub-agents), not by the user: a quiet line, no bubble
    const r = turn.entry.relaunch;
    return (
      <div className="flex flex-col items-center gap-1" data-turn="user" {...(r ? { 'data-relaunch': `${r.n}/${r.max}` } : { 'data-wake': '' })} data-key={turn.key}>
        <div className="flex items-center gap-2 text-xs text-ink-faint" title={turn.entry.text}>
          <span className="h-px w-8 bg-line" />
          <span>{r ? t('Relance automatique {n}/{max}', { n: r.n, max: r.max }) : isExpiredWake(turn.entry.text) ? t('Reprise automatique · sous-agents plus attendus') : t('Reprise automatique · sous-agents terminés')}</span>
          <span className="h-px w-8 bg-line" />
        </div>
        {turn.footers.length > 0 && <div className="flex flex-col items-center">{turn.footers.map((r) => <RunFooter key={r.runId} r={r} />)}</div>}
      </div>
    );
  }
  if (turn.kind === 'user') {
    const editable = Boolean(rights?.edit);
    if (editing && rights) {
      return (
        <div className="flex gap-3" data-turn="user" data-key={turn.key}>
          <Avatar name={USER} agent={false} />
          <EditMessage text={turn.entry.text} busy={rights.busy} onCancel={() => setEditing(false)} onSend={(v) => { setEditing(false); acts.edit(turn.key, v); }} />
        </div>
      );
    }
    // the user's turn on the right, in a bubble; the agent's on the left (reading a conversation at a glance)
    return (
      <div className="group flex justify-end" data-turn="user" data-key={turn.key}>
        <div className="flex min-w-0 max-w-[85%] flex-col items-end">
          {/* min-h: the height of the edit button, so the thread does not move when it comes and goes with a run */}
          <div className="flex min-h-7 min-w-0 items-center gap-1.5">
            {editable && <TurnButton label={t('Modifier le message')} onClick={() => setEditing(true)} disabled={rights?.busy}><Pencil className="size-3.5" strokeWidth={1.5} /></TurnButton>}
            {turn.entry.steer && <span data-steer className="text-xs font-medium text-accent-ink" title={t('Donné à l’agent pendant son travail, après ses outils en cours')}>{t('Réorientation')}</span>}
            <Who name={USER} ts={turn.entry.ts} seconds={Boolean(times)} />
          </div>
          <div className="mt-1 min-w-0 max-w-full rounded-[20px] rounded-tr-md bg-bubble px-4 py-2.5 text-on-iron"><UserMessage text={turn.entry.text} /></div>
          {turn.footers.length > 0 && <div className="mt-1 flex flex-col items-end">{turn.footers.map((r) => <RunFooter key={r.runId} r={r} />)}</div>}
        </div>
      </div>
    );
  }
  return (
    <div data-turn="agent" data-key={turn.key} className="group rounded-lg">
      <AgentHeader ts={turn.ts} name={agent} />
      <div className={cx('mt-1.5 space-y-2.5 text-base', AGENT_INDENT)}>
        {turn.parts.map((p) => <PartView key={p.key} p={p} />)}
        {(turn.footers.length > 0 || (turn.text && !turn.streaming) || rights) && (
          <div className="space-y-0.5">
            {turn.footers.map((r) => <RunFooter key={r.runId} r={r} />)}
            <div className="flex items-center gap-0.5">
              {turn.text && !turn.streaming && <CopyReply text={turn.text} />}
              {rights?.retry && (
                <TurnButton label={t('Réessayer')} onClick={acts.retry} disabled={rights.busy}><RotateCcw className="size-3.5" strokeWidth={1.5} /></TurnButton>
              )}
              {rights?.branch && (
                <TurnButton label={t('Créer une branche')} onClick={() => acts.branch(turn.key)} disabled={rights.busy}><GitBranch className="size-3.5" strokeWidth={1.5} /></TurnButton>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}, (a, b) => a.agent === b.agent && a.acts === b.acts && sameRights(a.rights, b.rights) && sameTurn(a.turn, b.turn));

/** Shown at the end of the thread while a run is going on: what the agent is doing, with three moving dots. */
export function ThinkingIndicator({ entries, agent }: { entries: Entry[]; agent?: string }) {
  const th = thinkingState(entries);
  const line = (
    <div role="status" aria-live="polite" data-thinking className={cx('flex items-center gap-2.5 text-sm text-ink-soft', th.inTurn ? AGENT_INDENT : cx('mt-2', AGENT_INDENT))}>
      <span aria-hidden className="thinking-dots"><span /><span /><span /></span>
      <span className="thinking-label">{th.label}</span>
    </div>
  );
  if (th.inTurn) return <div className="mt-3">{line}</div>;
  return <div className="mt-6"><AgentHeader ts={null} name={agent} />{line}</div>;
}

/** Turns at the end of the thread always laid out; the ones above are `turn-far` (styles.css). */
const RECENT_TURNS = 20;

/** The conversation as turns (see toTurns); `footers` = run lines keyed by entry (placeRunStats). */
export function Thread({ entries, footers, agent, actions, times, liveDeliveries = false, subagents, vault, hasOlder, loadingOlder, onLoadOlder }: {
  entries: Entry[]; footers?: Map<string, RunStat[]>; agent?: string; actions?: ThreadActions;
  /** older messages than those shown exist (pages of 500): a button at the top loads the previous page */
  hasOlder?: boolean;
  loadingOlder?: boolean;
  onLoadOlder?: () => void;
  /** instance and effective profile when the vault can be managed: a browser_vault call without login gets a link */
  vault?: { inst: string; profile: string };
  /** the server's summary (route of the messages); absent = a session Intendia does not wake */
  subagents?: SubagentsSummary | null;
  /** the page re-reads the session while sub-agents work in the background */
  liveDeliveries?: boolean;
  /** « Afficher les heures » (chat/timeline.ts); absent = normal display */
  times?: Map<string, Stamp>;
}) {
  const turns = useMemo(() => toTurns(entries, footers), [entries, footers]);
  const lastKey = useMemo(() => entries.filter((e) => e.kind === 'delegation').at(-1)?.key ?? null, [entries]);
  const wake = useMemo(() => ({ summary: subagents, lastKey }), [subagents, lastKey]);
  // the page builds new actions at each render: the turns get stable functions that call the latest ones
  const latest = useRef(actions);
  latest.current = actions;
  const acts = useMemo<TurnActs>(() => ({
    edit: (key, text) => latest.current?.edit(key, text),
    retry: () => latest.current?.retry(),
    branch: (key) => latest.current?.branch(key),
  }), []);
  const rightsOf = (turn: Turn): TurnRights | null => (actions ? {
    edit: turn.kind === 'user' && !turn.entry.relaunch && !turn.entry.wake && actions.canEdit(turn.key),
    retry: actions.retryTurn === turn.key,
    branch: turn.kind === 'agent' && actions.canBranch(turn.key),
    busy: actions.busy,
  } : null);
  // long sessions: the browser skips the layout and painting of the turns far above until they are scrolled to
  const far = turns.length - RECENT_TURNS;
  return (
    <Times.Provider value={times ?? null}>
      <VaultLink.Provider value={vault ?? null}>
      <LiveDeliveries.Provider value={liveDeliveries}>
      <WakeInfo.Provider value={wake}>
        {hasOlder && onLoadOlder && (
          <div className="mb-6 flex justify-center">
            <Button data-load-older variant="secondary" disabled={loadingOlder} onClick={onLoadOlder}>
              {loadingOlder && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {t('Charger les messages précédents')}
            </Button>
          </div>
        )}
        <div className="space-y-7">
          {turns.map((turn, i) => (
            <div key={turn.key} className={i < far ? 'turn-far' : undefined}>
              <TurnView turn={turn} agent={agent} rights={rightsOf(turn)} acts={acts} />
            </div>
          ))}
        </div>
      </WakeInfo.Provider>
      </LiveDeliveries.Provider>
      </VaultLink.Provider>
    </Times.Provider>
  );
}
