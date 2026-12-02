import { describe, expect, it } from 'vitest';
import type { RecentSession, Workspace } from '../api';
import { folderList } from './folderList';
import type { RunMark } from './running';

const ws = (slug: string, profile: string | null = null): Workspace => ({ slug, name: slug.toUpperCase(), instanceId: 'i', profile, model: null, modelProvider: null, effort: null, createdAt: 1 });
const s = (id: string, at: number, extra: Partial<RecentSession> = {}): RecentSession => ({
  kind: 'intendia', instanceId: 'i', profile: 'default', id, source: 'intendia', title: id, sub: '', workspace: null, at, snippet: null, ...extra,
});
const mark = (state: RunMark['state']): RunMark => ({ state, at: 0, title: null, workspace: '', workspaceName: '', profile: 'default' });

describe('folderList', () => {
  const workspaces = [ws('shop'), ws('prix', 'veille'), ws('vide', 'veille')];
  const sessions = [
    s('a', 50, { workspace: 'shop' }),
    s('b', 40, { profile: 'veille', workspace: 'prix' }),
    s('c', 30, { kind: 'hermes', source: 'telegram', profile: 'veille' }),
    s('d', 20, { workspace: 'shop', pinned: true }),
    s('e', 10, { workspace: 'prix', pinned: true }),
    s('f', 5, { workspace: 'prix' }),
  ];
  const marks = new Map([['e', mark('waiting')], ['a', mark('running')]]);

  it('waiting, pinned, then every folder (empty ones too) and the rest; each session once', () => {
    const l = folderList({ sessions, workspaces, marks, isUnread: () => false });
    expect(l.needsYou.map((x) => x.id)).toEqual(['e']);
    expect(l.pinned.map((x) => x.id)).toEqual(['d']);
    expect(l.folders.map((f) => [f.workspace.slug, f.sessions.map((x) => x.id), f.total])).toEqual([
      ['shop', ['a'], 2], ['prix', ['b', 'f'], 3], ['vide', [], 0],
    ]);
    expect(l.others.map((x) => x.id)).toEqual(['c']);
  });

  it('a session of an unknown folder goes with the others', () => {
    const l = folderList({ sessions: [s('x', 1, { workspace: 'gone' })], workspaces, marks: new Map(), isUnread: () => false });
    expect(l.others.map((x) => x.id)).toEqual(['x']);
  });

  it('filters keep only matching sessions and drop empty folders', () => {
    const running = folderList({ sessions, workspaces, marks, isUnread: () => false, filter: 'running' });
    expect(running.needsYou.map((x) => x.id)).toEqual(['e']);
    expect(running.folders.map((f) => [f.workspace.slug, f.sessions.map((x) => x.id)])).toEqual([['shop', ['a']]]);
    const unread = folderList({ sessions, workspaces, marks, isUnread: (x) => x.id === 'c', filter: 'unread' });
    expect(unread.folders).toEqual([]);
    expect(unread.others.map((x) => x.id)).toEqual(['c']);
  });
});
