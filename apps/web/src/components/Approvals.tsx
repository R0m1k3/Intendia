import { useQueryClient } from '@tanstack/react-query';
import { useParams, useRouterState } from '@tanstack/react-router';
import { Link } from '@tanstack/react-router';
import { BellRing, ChevronRight } from 'lucide-react';
import { Lozenge } from './marks';
import { usePhone } from './usePhone';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { toNotify, visibleApprovals } from './approvals';
import { canNotify, PendingItem } from './PendingItem';
import { plural, t } from '../i18n';
import { useApprovals } from './useApprovals';
import { useCurrentInstance } from '../instance/current';
import type { PendingApproval } from '../api';

const MAX_SHOWN = 3;

/** One line for what an agent waits for: its question, the command to allow, else the session. */
export function waitingWhat(a: PendingApproval): string {
  const asked = a.kind === 'clarify' ? a.question : (a.description ?? a.command);
  return asked?.trim() || a.title || a.workspaceName;
}
export const CENTRE_PATH = '/activite';

/**
 * Approvals asked on any instance, whatever the current one: a notification with the question, answered in place.
 * The tab hidden (and the browser allowed), a browser notification too, without the command (lock screen).
 */
export function Approvals() {
  const qc = useQueryClient();
  const { sessionId } = useParams({ strict: false }) as { sessionId?: string };
  const list = useApprovals(); // polled in a hidden tab too: that is when the browser notification is useful
  const [hidden, setHidden] = useState<Set<string>>(() => new Set());
  const notified = useRef(new Set<string>());
  const all = list.data?.approvals ?? [];
  const pathname = useRouterState({ select: (st) => st.location.pathname });
  const onCentre = pathname === CENTRE_PATH;
  const shown = visibleApprovals(all, { openSession: sessionId, hidden });
  const phone = usePhone();
  // phones, outside a session: the gilded line takes 3.25 rem above the bottom bar; sticky boxes (home) rise by as much
  // the session list (the phone's « Sessions » tab) has its own « Vous attend » group, for the current instance only:
  // there the line keeps what waits on the other instances
  const { id: inst } = useCurrentInstance();
  const onList = pathname === '/';
  const lined = onList ? shown.filter((a) => a.instanceId !== inst) : shown;
  const bar = phone && !sessionId && lined.length > 0 && !onCentre;
  useEffect(() => {
    if (!bar) return;
    document.documentElement.style.setProperty('--approval-bar', '3.25rem');
    return () => { document.documentElement.style.removeProperty('--approval-bar'); };
  }, [bar]);

  useEffect(() => {
    if (!canNotify() || Notification.permission !== 'granted') return;
    const fresh = toNotify(shown, notified.current);
    if (!document.hidden) return;
    for (const a of fresh) {
      const n = new Notification(a.kind === 'clarify' ? t('{instance} : Hermes vous pose une question', { instance: a.instanceLabel }) : t('{instance} : Hermes attend votre accord', { instance: a.instanceLabel }), { body: a.workspaceName, tag: a.key });
      n.onclick = () => { window.focus(); n.close(); };
    }
  }, [shown]);

  // on the Centre, no window in place (its « Vous attend » group has them), the browser notification above stays
  if (shown.length === 0 || onCentre) return null;
  const hide = (key: string) => setHidden((h) => new Set(h).add(key));
  // phones: one gilded line above the bottom bar, answered in the session (the cards would cover half the screen)
  if (phone) {
    // in a session its message box sits there: the « Sessions » tab of the bottom bar carries the lozenge instead
    if (sessionId || lined.length === 0) return null;
    // the home page's message box stands on top of this line (--approval-bar, set by the effect above)
    const first = lined[0]!;
    return createPortal(
      <Link to="/w/$slug/s/$sessionId" params={{ slug: first.workspace, sessionId: first.sessionId }} aria-live="polite" data-approval-bar=""
        className="fixed inset-x-2 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 flex min-h-11 items-center gap-2.5 rounded-md border border-gold bg-gold-soft px-3 text-sm shadow-[var(--shadow-card)]">
        <Lozenge />
        <span className="shrink-0 font-semibold text-gold-ink">{t('Vous attend')}</span>
        {/* what is asked (the command, the question), not the session's title: it says why to open it */}
        <span className="min-w-0 flex-1 truncate text-ink">{waitingWhat(first)}</span>
        {lined.length > 1 && <span className="shrink-0 text-xs text-ink-soft">+{lined.length - 1}</span>}
        <ChevronRight className="size-4 shrink-0 text-gold-ink" strokeWidth={1.75} />
      </Link>,
      document.body,
    );
  }
  return createPortal(
    <div aria-live="polite"
      className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 flex flex-col gap-2 md:inset-x-auto md:bottom-4 md:right-4 md:w-[400px]">
      {shown.slice(0, MAX_SHOWN).map((a) => (
        <PendingItem key={a.key} a={a} onLater={() => hide(a.key)} onDone={() => {
          hide(a.key);
          void qc.invalidateQueries({ queryKey: ['approvals'] });
          void qc.invalidateQueries({ queryKey: ['activity'] });
        }} />
      ))}
      {shown.length > MAX_SHOWN && (
        <p className="flex items-center gap-2 self-end rounded-lg bg-sheet px-3 py-1.5 text-xs text-ink-soft shadow-[var(--shadow-card)]">
          <BellRing className="size-3.5" strokeWidth={1.5} />
          {plural(shown.length - MAX_SHOWN, '{n} autre en attente', '{n} autres en attente')}
        </p>
      )}
    </div>,
    document.body,
  );
}
