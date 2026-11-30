import type { CatalogEntry, ProviderAccount } from '../../api';
import { displayName } from '../provider-names';

/** Brand names of the cards whose Hermes name is a product or an API (« OpenAI API »). */
const BRAND_NAMES: Record<string, string> = {
  'openai-api': 'OpenAI',
  gemini: 'Google — Gemini (AI Studio)',
};

export function cardName(e: CatalogEntry): { name: string; hermes: string | null } {
  const name = BRAND_NAMES[e.id] ?? e.name;
  return { name, hermes: name === e.name ? null : e.name };
}

const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/** Configured cards first, then by displayed name; `query` searches the brand, Hermes and subscription names, and the slug. */
export function viewCatalog(
  list: readonly CatalogEntry[],
  accounts: readonly ProviderAccount[] | null,
  opts: { query: string; only: 'all' | 'configured' },
): CatalogEntry[] {
  const q = fold(opts.query.trim());
  const accountNames = new Map((accounts ?? []).map((a) => [a.id, a]));
  const words = (e: CatalogEntry) => [
    cardName(e).name, e.name, e.id,
    ...e.subscriptions.flatMap((id) => {
      const a = accountNames.get(id);
      return a ? [displayName(a.id, a.name).name, a.name] : [id];
    }),
  ];
  return list
    .filter((e) => opts.only === 'all' || e.configured)
    .filter((e) => q === '' || words(e).some((w) => fold(w).includes(q)))
    .sort((a, b) => Number(b.configured) - Number(a.configured) || cardName(a).name.localeCompare(cardName(b).name, 'fr'));
}
