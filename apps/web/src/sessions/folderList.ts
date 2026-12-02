// The sessions column (AgentsPane), by folder (option C, 2026-12-02): what waits for the owner first, then the pinned
// sessions, then one group per folder (Intendia workspace), then the conversations outside any folder (Telegram,
// CLI, crons, kanban, API…). A session shows once: waiting beats pinned, pinned beats its folder. Pure: tested in
// folderList.test.ts.

import type { RecentSession, Workspace } from '../api';
import type { RunMark } from './running';

export type ListFilter = 'all' | 'running' | 'unread';

export interface FolderGroup {
  workspace: Workspace;
  sessions: RecentSession[];
  /** sessions of the folder, waiting and pinned ones included (the count shown beside its name) */
  total: number;
}

export interface FolderList {
  /** sessions waiting for the owner (approval or question) */
  needsYou: RecentSession[];
  pinned: RecentSession[];
  folders: FolderGroup[];
  /** sessions out of any folder */
  others: RecentSession[];
}

/**
 * Builds the column. `workspaces`: those of the instance. With `filter` `all`, every folder shows, empty ones too (a
 * new session starts there); `running` and `unread` keep only matching sessions and drop the folders left empty.
 */
export function folderList({ sessions, workspaces, marks, isUnread, filter = 'all' }: {
  sessions: readonly RecentSession[];
  workspaces: readonly Workspace[];
  marks: ReadonlyMap<string, RunMark>;
  isUnread: (s: RecentSession) => boolean;
  filter?: ListFilter;
}): FolderList {
  const keep = (s: RecentSession) => filter === 'all' || (filter === 'running' ? marks.has(s.id) : isUnread(s));
  const shown = sessions.filter(keep);
  const needsYou = shown.filter((s) => marks.get(s.id)?.state === 'waiting');
  const pinned = shown.filter((s) => s.pinned && !needsYou.includes(s));
  const above = new Set([...needsYou, ...pinned]);

  const groups = new Map<string, FolderGroup>();
  if (filter === 'all') for (const ws of workspaces) groups.set(ws.slug, { workspace: ws, sessions: [], total: 0 });
  const others: RecentSession[] = [];
  for (const s of shown) {
    const ws = s.kind === 'intendia' && s.workspace ? workspaces.find((w) => w.slug === s.workspace) : undefined;
    if (!ws) {
      if (!above.has(s)) others.push(s);
      continue;
    }
    let g = groups.get(ws.slug);
    if (!g) {
      g = { workspace: ws, sessions: [], total: 0 };
      groups.set(ws.slug, g);
    }
    g.total += 1;
    if (!above.has(s)) g.sessions.push(s);
  }
  // folders with recent activity first (the newest session, wherever it shows), then by name
  const last = new Map<string, number>();
  for (const s of shown) if (s.workspace && (last.get(s.workspace) ?? 0) < s.at) last.set(s.workspace, s.at);
  // filtered: a folder whose matching sessions all show above has nothing left to say
  const folders = [...groups.values()].filter((g) => filter === 'all' || g.sessions.length > 0).sort((a, b) =>
    (last.get(b.workspace.slug) ?? 0) - (last.get(a.workspace.slug) ?? 0) || a.workspace.name.localeCompare(b.workspace.name));
  return { needsYou, pinned, folders, others };
}
