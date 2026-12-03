import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useRouterState, useSearch } from '@tanstack/react-router';
import { Brush, ChevronRight, Folder, FolderPlus, Hash, Inbox, MessageSquareText, PenLine, Pin, Plus, Search, UserRound, X } from 'lucide-react';
import { Lozenge } from '../components/marks';
import { NewChannel } from '../channels/NewChannel';
import { useEffect, useMemo, useState } from 'react';
import { api, type PendingApproval, type RecentSession, type SessionSource } from '../api';
import { ask } from '../components/Dialog';
import { Menu } from '../components/Menu';
import { NewWorkspace } from '../components/NewWorkspace';
import { NewAgent } from '../agents/NewAgent';
import { Empty, ListLabel, ListPane } from '../components/Panes';
import { Button, Chips, cx, ErrorText, SkeletonList } from '../components/ui';
import { FILTERS } from '../home/labels';
import { useCurrentInstance } from '../instance/current';
import { openBeside, updateChat } from '../chat/columns';
import { folderList, type FolderGroup, type ListFilter } from './folderList';
import { runMarks, withMarked, type RunMark } from './running';
import { afterRemoveRoute, useRemoveSession, type RemoveTarget } from './remove';
import { SessionRow } from './SessionRow';
import { invalidateSessionLists, SESSION_LIST_KEYS, showUndo } from './UndoBar';
import { useSeen } from './unread';
import { plural, t } from '../i18n';
import { useApprovals } from '../components/useApprovals';
import { waitingWhat } from '../components/Approvals';

/** Sessions read for the column (the server's maximum). */
const LIMIT = 200;
/** Sessions shown in a folder before « n de plus ». */
const FOLDER_ROWS = 6;

const VIEWS: { key: ListFilter; label: string }[] = [
  { key: 'all', label: t('Toutes') },
  { key: 'running', label: t('En cours') },
  { key: 'unread', label: t('Non lues') },
];

function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setV(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return v;
}

/** Folded folders of an instance, kept in this browser. */
function useFolded(inst: string | null): [ReadonlySet<string>, (key: string, folded: boolean) => void] {
  const storeKey = `intendia-tree-folded:${inst ?? ''}`;
  const read = () => {
    try { return new Set<string>(JSON.parse(localStorage.getItem(storeKey) ?? '[]') as string[]); } catch { return new Set<string>(); }
  };
  const [set, setSet] = useState<ReadonlySet<string>>(read);
  // biome-ignore lint/correctness/useExhaustiveDependencies: dependencies chosen on purpose (see the comment of this hook)
  useEffect(() => setSet(read()), [storeKey]);
  const toggle = (key: string, folded: boolean) => setSet((prev) => {
    const next = new Set(prev);
    if (folded) next.add(key); else next.delete(key);
    localStorage.setItem(storeKey, JSON.stringify([...next]));
    return next;
  });
  return [set, toggle];
}

/**
 * The sessions column, by folder (option C, 2026-12-02): what waits for you (the question, where, « Répondre »), the
 * pinned sessions, the channels, then one group per folder with its sessions (title, agent · time), then those out of
 * any folder (Telegram, CLI, crons…). A session shows once. A search shows a flat list. Unread = moved since last
 * opened in this browser.
 */
export function AgentsPane({ openId, onBeside }: {
  openId: string | null;
  onBeside?: (slug: string, id: string) => void;
}) {
  // the source filter left the column: an address that names one (old « /sessions?source= » links) still applies it
  const asked = (useSearch({ strict: false }) as { source?: SessionSource }).source;
  const [source, setSource] = useState<SessionSource>(asked ?? 'all');
  useEffect(() => { if (asked) setSource(asked); }, [asked]);
  const [view, setView] = useState<ListFilter>('all');
  const [text, setText] = useState('');
  const q = useDebounced(text.trim(), 300);
  const searching = q.length >= 2;
  const { id: inst } = useCurrentInstance();
  const qc = useQueryClient();
  const navigate = useNavigate();

  const list = useQuery({
    queryKey: ['sessions-list', inst, source, LIMIT], queryFn: () => api.recentSessions(inst!, LIMIT, source),
    enabled: !searching && inst !== null, placeholderData: keepPreviousData, refetchOnWindowFocus: false,
  });
  const found = useQuery({
    queryKey: ['sessions-search', inst, source, q], queryFn: () => api.searchSessions(inst!, q, source),
    enabled: searching && inst !== null, refetchOnWindowFocus: false,
  });
  const agents = useQuery({ queryKey: ['agents', inst], queryFn: () => api.agents(inst!).then((r) => r.agents), enabled: inst !== null, staleTime: 60_000, retry: false });
  const workspaces = useQuery({ queryKey: ['workspaces'], queryFn: api.workspaces });
  const activity = useQuery({ queryKey: ['activity', inst], queryFn: () => api.activity(inst!), enabled: inst !== null, refetchInterval: 5_000, staleTime: 0 });
  const feed = useApprovals({ enabled: inst !== null });
  const marks: Map<string, RunMark> = inst ? runMarks(activity.data?.runs ?? [], feed.data?.approvals ?? [], inst, activity.data?.subagents ?? []) : new Map();
  const unused = useQuery({ queryKey: ['sessions-cleanup', inst], queryFn: () => api.cleanupInfo(inst!), enabled: inst !== null });
  const { isUnread, seen, seenAll } = useSeen(inst);
  const [folded, setFolded] = useFolded(inst);
  const [more, setMore] = useState<ReadonlySet<string>>(() => new Set());
  const [error, setError] = useState<unknown>(null);
  const [addingFolder, setAddingFolder] = useState(false);
  const [addingAgent, setAddingAgent] = useState(false);
  const [addingChannel, setAddingChannel] = useState(false);
  // channels are shared by every instance (their members may come from several)
  const channelList = useQuery({ queryKey: ['channels'], queryFn: api.channels, refetchInterval: 10_000, retry: false });
  const channelOpen = /^\/canaux\/([^/]+)/.exec(useRouterState({ select: (s) => s.location.pathname }))?.[1] ?? null;
  const rm = useRemoveSession();

  const rows = (searching ? found.data?.sessions : list.data?.sessions) ?? [];
  // the open session is read, and stays read while it moves
  const openAt = rows.find((s) => s.id === openId)?.at;
  useEffect(() => { if (openId && openAt) seen(openId, openAt); }, [openId, openAt, seen]);

  const mine = useMemo(() => (workspaces.data?.workspaces ?? []).filter((w) => w.instanceId === inst), [workspaces.data, inst]);
  // a session that works or waits shows even beyond the 200 loaded ones
  const loaded = inst ? withMarked(list.data?.sessions ?? [], marks, inst, source === 'all' || source === 'intendia') : [];
  const lists = folderList({ sessions: loaded, workspaces: mine, marks, isUnread, filter: view });
  // what each waiting session asks (the feed's first entry for it)
  const asked4 = new Map<string, PendingApproval>();
  for (const a of feed.data?.approvals ?? []) if (a.instanceId === inst && !asked4.has(a.sessionId)) asked4.set(a.sessionId, a);

  const removeRow = async (s: RecentSession) => {
    const target: RemoveTarget = { kind: s.kind, inst: s.instanceId, profile: s.profile, id: s.id, slug: s.workspace ?? undefined };
    setError(null);
    try {
      const res = await rm.remove(target);
      if (res && s.id === openId) await navigate({ ...afterRemoveRoute(res.chat, target), replace: true });
    } catch (err) {
      setError(err);
    }
  };
  const n = unused.data?.unused ?? 0;
  const cleanUp = async () => {
    if (!inst) return;
    const ok = await ask({
      title: t('Faire le ménage ?'), danger: true, confirmLabel: t('Supprimer'),
      message: plural(n, '{n} session jamais utilisée dans Intendia, créée il y a plus d’une heure. Les sessions des autres sources ne sont pas touchées.', '{n} sessions jamais utilisées dans Intendia, créées il y a plus d’une heure. Les sessions des autres sources ne sont pas touchées.'),
    });
    if (!ok) return;
    setError(null);
    try {
      const res = await api.cleanup(inst);
      if (res.ids.length) showUndo({ inst, ids: res.ids, undoUntil: res.undoUntil, label: plural(res.ids.length, '{n} session supprimée', '{n} sessions supprimées') });
    } catch (err) {
      setError(err);
    }
    await Promise.all(SESSION_LIST_KEYS.map((k) => qc.invalidateQueries({ queryKey: [...k] })));
  };

  /** A new session in a folder (with the folder's agent), opened beside the active chat (as « Nouvelle session »). */
  const newIn = async (slug: string) => {
    setError(null);
    try {
      const { session } = await api.createSession(slug);
      localStorage.setItem('intendia-last-workspace', slug);
      void invalidateSessionLists(qc);
      updateChat((c) => openBeside(c, { slug, id: session.id }));
      await navigate({ to: '/w/$slug/s/$sessionId', params: { slug, sessionId: session.id } });
    } catch (err) {
      setError(err);
    }
  };

  const row = (s: RecentSession, opts: { compact?: boolean; agent?: boolean } = {}) => {
    const waiting = asked4.get(s.id);
    const folder = (s.workspace && mine.find((w) => w.slug === s.workspace)?.name) || waiting?.workspaceName || '';
    return (
      <SessionRow key={`${s.instanceId}:${s.id}`} s={s} open={s.id === openId} onBeside={onBeside} compact={opts.compact ?? true}
        run={marks.get(s.id)?.state} subagents={marks.get(s.id)?.subagents} unread={s.id !== openId && isUnread(s)}
        agent={opts.agent ? s.profile : undefined}
        asks={waiting && marks.get(s.id)?.state === 'waiting' ? { what: waitingWhat(waiting), where: [folder, s.profile].filter(Boolean).join(' · ') } : undefined}
        onRemove={() => void removeRow(s)} busy={rm.pending.has(s.id)} />
    );
  };
  const forced = view !== 'all';
  const rowsOf = (key: string, items: RecentSession[]) => {
    const all = more.has(key) || forced;
    const shown = all ? items : items.slice(0, FOLDER_ROWS);
    return (
      <ul className="ml-7 flex flex-col gap-px">
        {shown.map((s) => row(s, { agent: true }))}
        {items.length > shown.length && (
          <li>
            <button type="button" onClick={() => setMore((m) => new Set(m).add(key))}
              className="w-full rounded-lg py-1.5 pl-[26px] pr-3 text-left text-sm text-ink-faint hover:bg-paper hover:text-ink">
              {plural(items.length - shown.length, '{n} de plus', '{n} de plus')}
            </button>
          </li>
        )}
      </ul>
    );
  };
  /** A folder's heading (folds it; « + » starts a session there), then its sessions. */
  const folderGroup = (key: string, name: string, count: number, items: RecentSession[], opts: { icon: React.ReactNode; slug?: string; foldedFirst?: boolean }) => {
    const open = forced || (opts.foldedFirst ? folded.has(`${key}:open`) : !folded.has(key));
    const toggle = () => (opts.foldedFirst ? setFolded(`${key}:open`, !open) : setFolded(key, open));
    return (
      <div key={key} role="group" aria-label={name} data-folder={opts.slug ?? 'others'} className="mt-2.5 first:mt-1">
        <div className="group/f flex items-center gap-1 rounded-md pr-1 hover:bg-paper">
          <button type="button" onClick={toggle} aria-expanded={open}
            className="flex min-w-0 flex-1 items-center gap-2 py-1.5 pl-2 text-left text-sm font-semibold text-ink touch:min-h-11">
            <ChevronRight className={cx('size-3.5 shrink-0 text-ink-faint transition-transform', open && 'rotate-90')} strokeWidth={1.75} />
            <span className="text-ink-soft">{opts.icon}</span>
            <span className="min-w-0 flex-1 truncate">{name}</span>
            <span className="meta shrink-0 font-normal" aria-hidden>{count}</span>
            <span className="sr-only">{plural(count, '{n} session', '{n} sessions')}</span>
          </button>
          {opts.slug && (
            <button type="button" onClick={() => void newIn(opts.slug!)} title={t('Nouvelle session dans {folder}', { folder: name })}
              aria-label={t('Nouvelle session dans {folder}', { folder: name })}
              className="flex size-7 shrink-0 items-center justify-center rounded-md text-ink-faint hover:bg-raised hover:text-ink touch:size-11 md:invisible md:group-hover/f:visible md:group-focus-within/f:visible">
              <Plus className="size-3.5" strokeWidth={1.75} />
            </button>
          )}
        </div>
        {open && (items.length > 0 ? rowsOf(key, items) : (
          <p className="py-1 pl-[54px] text-sm text-ink-faint">{count > 0 ? t('Ses sessions sont plus haut') : t('Aucune session')}</p>
        ))}
      </div>
    );
  };
  // « Vous attend » is the one gilded block of the list; « Épinglées » carries the gold pin
  const group = (label: string, items: RecentSession[], key: 'needs-you' | 'pinned') => items.length > 0 && (
    <div key={key} role="group" aria-label={label} data-group={key}
      className={cx(key === 'needs-you' && 'mx-0.5 mt-2 rounded-md border border-gold-line bg-gold-soft pb-1')}>
      <ListLabel icon={key === 'needs-you' ? <Lozenge /> : <Pin className="size-3.5 shrink-0 fill-current text-gold-ink" strokeWidth={1.75} />}>
        <span className={cx(key === 'needs-you' && 'text-gold-ink')}>{label}</span>
      </ListLabel>
      <ul className="flex flex-col gap-px">{items.map((s) => row(s, { agent: key === 'pinned' }))}</ul>
    </div>
  );

  const anyUnread = loaded.some((s) => s.id !== openId && isUnread(s));
  const searchRows = found.data?.sessions ?? [];
  const empty = lists.needsYou.length + lists.pinned.length + lists.folders.length + lists.others.length === 0;
  const nothing = !searching && list.isSuccess && empty;
  const note = 'px-3.5 py-2 text-xs';
  const sourceLabel = FILTERS.find((f) => f.key === source)?.label;

  return (
    <ListPane
      title={t('Sessions')}
      action={(
        <>
          {n > 0 && (
            <Button variant="ghost" className="h-8 px-2" onClick={() => void cleanUp()} title={t('Supprimer les sessions jamais utilisées')} aria-label={t('Ménage ({n})', { n })}>
              <Brush className="size-4" strokeWidth={1.5} /><span className="text-xs">{n}</span>
            </Button>
          )}
          {/* phones: the rail's « Nouvelle session » is not there, and the list is the first screen of the tab */}
          <Link to="/chat/nouvelle" preload={false} data-phone-new
            className="flex h-8 items-center gap-1.5 rounded-lg bg-accent px-3 text-sm font-medium text-on-accent hover:bg-accent-strong touch:h-11 md:hidden">
            <PenLine className="size-4" strokeWidth={1.75} />{t('Nouvelle session')}
          </Link>
          <Menu
            title={t('Créer')} align="end"
            triggerClass="flex size-8 items-center justify-center rounded-lg border border-transparent text-ink-soft md:border-line hover:bg-raised hover:text-ink aria-expanded:bg-raised"
            trigger={<><Plus className="size-4" strokeWidth={1.75} /><span className="sr-only">{t('Créer')}</span></>}
            items={[
              { label: t('Nouvelle session'), icon: <PenLine className="size-4" strokeWidth={1.5} />, onSelect: () => void navigate({ to: '/chat/nouvelle' }) },
              { label: t('Nouveau dossier…'), icon: <FolderPlus className="size-4" strokeWidth={1.5} />, onSelect: () => setAddingFolder(true) },
              { label: t('Nouvel agent…'), icon: <UserRound className="size-4" strokeWidth={1.5} />, onSelect: () => setAddingAgent(true) },
              { label: t('Nouveau canal…'), icon: <Hash className="size-4" strokeWidth={1.5} />, onSelect: () => setAddingChannel(true) },
            ]}
          />
        </>
      )}
      head={(
        <>
          <label className="flex h-9 items-center gap-2 rounded-lg border border-line px-2.5 text-ink-faint focus-within:border-accent">
            <Search className="size-4 shrink-0" strokeWidth={1.5} aria-hidden />
            <span className="sr-only">{t('Rechercher dans les sessions')}</span>
            <input
              type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('Rechercher un titre ou un mot')}
              className="w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-ink-faint"
            />
          </label>
          <div className="flex items-center gap-1">
            <Chips label={t('Afficher')} items={VIEWS} value={view} onChange={setView} className="min-w-0 flex-1" />
            {source !== 'all' && sourceLabel && (
              <button type="button" onClick={() => setSource('all')} data-source-chip={source}
                title={t('Voir toutes les sources')} aria-label={t('Source : {source}. Voir toutes les sources', { source: sourceLabel })}
                className="flex h-8 shrink-0 items-center gap-1 rounded-md bg-accent-soft px-2 text-sm text-accent-ink hover:bg-raised touch:h-11">
                {sourceLabel}<X className="size-3.5" strokeWidth={1.75} />
              </button>
            )}
          </div>
        </>
      )}
    >
      {addingAgent && inst && (
        <NewAgent inst={inst} agents={agents.data ?? []} onClose={() => setAddingAgent(false)}
          onCreated={(name, _source, modelError) => {
            setAddingAgent(false);
            void navigate({ to: '/i/$inst/agents/$name', params: { inst, name } });
            // Hermes made the agent but refused the model: say it, the card does not keep this error
            if (modelError) void ask({ title: t('Agent créé, modèle non appliqué'), message: t('Modèle non appliqué : {error}', { error: modelError }), confirmLabel: t('Compris') });
          }} />
      )}
      {addingChannel && (
        <NewChannel onClose={() => setAddingChannel(false)}
          onCreated={(id) => { setAddingChannel(false); void navigate({ to: '/canaux/$channelId', params: { channelId: id } }); }} />
      )}
      {addingFolder && (
        <div className="m-1.5 rounded-xl border border-line p-3">
          <NewWorkspace onCancel={() => setAddingFolder(false)} onCreated={() => { setAddingFolder(false); void qc.invalidateQueries({ queryKey: ['workspaces'] }); }} />
        </div>
      )}
      <ErrorText error={(searching ? found : list).error} />
      <ErrorText error={error} />
      {(searching ? found.data?.errors : list.data?.errors)?.map((e) => (
        <p key={e.instance} className={`${note} text-bad`} title={e.message}>{t('{instance} : injoignable', { instance: e.instance })}</p>
      ))}
      {searching ? (
        <>
          {(found.data?.partial ?? []).map((name) => (
            <p key={name} data-partial className={`${note} text-ink-soft`}>
              {t('Recherche dans le contenu indisponible sur {name} : seuls les titres des sessions Intendia y sont cherchés', { name })}
            </p>
          ))}
          <ul className="flex flex-col gap-0.5">{searchRows.map((s) => row(s, { compact: false }))}</ul>
          {found.isSuccess && searchRows.length === 0 && <p className="px-3.5 py-6 text-sm text-ink-faint">{t('Aucune session ne contient « {q} »', { q })}</p>}
          {found.isSuccess && searchRows.length >= 30 && <p className={`${note} text-ink-faint`}>{t('Les 30 premiers résultats : précisez la recherche pour en voir d’autres')}</p>}
          {found.isFetching && searchRows.length === 0 && <SkeletonList rows={6} />}
        </>
      ) : (
        <>
          {view === 'unread' && anyUnread && (
            <div className="flex justify-end px-1.5 pb-1">
              <Button variant="ghost" className="h-8 px-2 text-sm" onClick={seenAll}>{t('Tout marquer comme lu')}</Button>
            </div>
          )}
          {group(t('Vous attend'), lists.needsYou, 'needs-you')}
          {group(t('Épinglées'), lists.pinned, 'pinned')}
          {view === 'all' && (channelList.data?.channels.length ?? 0) > 0 && (
            <div role="group" aria-label={t('Canaux')} data-group="channels">
              <ListLabel>{t('Canaux')}</ListLabel>
              <ul className="flex flex-col gap-0.5">
                {channelList.data!.channels.map((ch) => (
                  <li key={ch.id}>
                    <Link to="/canaux/$channelId" params={{ channelId: ch.id }} data-channel-row={ch.id}
                      className={cx('flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm hover:bg-paper', channelOpen === ch.id && 'bg-accent-soft')}>
                      <Hash className="size-3.5 shrink-0 text-ink-faint" strokeWidth={2} />
                      <span className="min-w-0 flex-1 truncate">{ch.name}</span>
                      {ch.stopped ? <span className="text-xs text-warn">{t('arrêté')}</span>
                        : ch.busy ? <span className="size-1.5 rounded-full bg-accent" role="img" aria-label={t('En cours')} />
                          : <span className="meta">{ch.members.length}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {(lists.folders.length > 0 || lists.others.length > 0) && (
            <div role="group" aria-label={t('Dossiers')} data-group="folders" className="mt-2 border-t border-line pt-1">
              {lists.folders.map((f: FolderGroup) => folderGroup(`f:${f.workspace.slug}`, f.workspace.name, f.total, f.sessions,
                { icon: <Folder className="size-4" strokeWidth={1.5} />, slug: f.workspace.slug }))}
              {/* Telegram, terminal, crons, kanban…: often many, folded until opened */}
              {lists.others.length > 0 && folderGroup('o:others', t('Sans dossier'), lists.others.length, lists.others,
                { icon: <Inbox className="size-4" strokeWidth={1.5} />, foldedFirst: true })}
            </div>
          )}
          <ErrorText error={agents.error} />
          {nothing && (view === 'all' && source === 'all' ? (
            <Empty icon={<MessageSquareText strokeWidth={1.5} />} title={t('Aucune session pour l’instant')}
              actions={<Button variant="primary" onClick={() => void navigate({ to: '/chat/nouvelle' })}><PenLine className="size-4" strokeWidth={1.5} />{t('Nouvelle session')}</Button>} />
          ) : (
            <p className="px-3.5 py-6 text-sm text-ink-faint">{view === 'running' ? t('Aucun agent ne travaille') : view === 'unread' ? t('Tout est lu') : t('Aucune session de cette source')}</p>
          ))}
          {list.isPending && inst !== null && <SkeletonList rows={6} />}
          {inst && <Link to="/i/$inst/agents" params={{ inst }} className="mx-1.5 mt-3 flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-ink-faint hover:bg-paper hover:text-ink">
            <UserRound className="size-3.5" strokeWidth={1.5} />{t('Gérer les agents')}
          </Link>}
        </>
      )}
    </ListPane>
  );
}
