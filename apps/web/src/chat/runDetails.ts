// « Détails techniques » (Réglages › Affichage, this browser): the line under each answer shows the model, the
// tokens, the rate and the cache share; on by default (Michael, 2026-11-30), off it keeps to the duration and the
// cost. Stored only when switched off ('0'); the '1' of earlier versions still reads as on.
import { useSyncExternalStore } from 'react';

const KEY = 'intendia-run-details';
const watchers = new Set<() => void>();
const read = (): boolean => {
  try { return localStorage.getItem(KEY) !== '0'; } catch { return true; }
};

export function setRunDetails(on: boolean): void {
  try {
    if (on) localStorage.removeItem(KEY); else localStorage.setItem(KEY, '0');
  } catch { /* private mode: the choice lasts for the page */ }
  for (const w of watchers) w();
}

export function useRunDetails(): boolean {
  return useSyncExternalStore((w) => { watchers.add(w); return () => { watchers.delete(w); }; }, read, () => true);
}
