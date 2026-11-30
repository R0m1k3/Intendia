import type { PublicAccount, PublicPoolKey } from './providers.js';

/**
 * The catalogue of the Fournisseurs tab: one card per provider Hermes knows (`/api/model/options` with the
 * unconfigured ones), its subscriptions, whether it takes an API key, an address (local servers), its documentation
 * link and whether it is configured. Only names of variables and states: never a value.
 */
export interface CatalogEntry {
  /** Slug of `model/options` (the brand of the card). */
  id: string;
  name: string;
  /** Ids of the accounts (subscriptions) shown on this card, in Hermes's order. */
  subscriptions: string[];
  keyEnv: string | null;
  /** An API key can be added to the credential pool under `id`. */
  acceptsKey: boolean;
  /** Local servers only: the variable of their address. */
  baseUrlEnv: string | null;
  baseUrlSet: boolean;
  /** Providers without a simple key (Vertex, Bedrock): their variables, filled in the Variables tab. */
  setupEnv: string[];
  docsUrl: string | null;
  models: number | null;
  configured: boolean;
}

export interface CatalogOption {
  slug: string; name: string; auth_type?: string | null; key_env?: string | null;
  authenticated?: boolean; is_user_defined?: boolean; total_models?: number | null;
}
type EnvInfo = { is_set: boolean; provider?: string | null; url?: string | null };

/** Subscription rows of `model/options` (and accounts) shown on the card of their brand. */
const BRAND: Record<string, string> = {
  'openai-codex': 'openai-api',
  'xai-oauth': 'xai',
  'minimax-oauth': 'minimax',
  'claude-code': 'anthropic',
};
const LOCAL_SERVERS = new Set(['lmstudio']);

const isOAuth = (authType: string | null | undefined) => typeof authType === 'string' && authType.startsWith('oauth');
const isUrl = (v: string | null | undefined): v is string => typeof v === 'string' && /^https?:\/\//.test(v);

export function buildCatalog(input: {
  options: CatalogOption[];
  accounts: PublicAccount[] | null;
  keys: PublicPoolKey[] | null;
  env: Record<string, EnvInfo> | null;
}): CatalogEntry[] {
  const accounts = input.accounts ?? [];
  const env = Object.entries(input.env ?? {});
  const brandOf = (slug: string) => BRAND[slug] ?? slug;
  const rows = input.options.filter((o) => o.is_user_defined !== true && o.slug !== 'custom' && !o.slug.startsWith('custom:'));
  const bySlug = new Map(rows.map((o) => [o.slug, o]));

  const cards = new Map<string, CatalogEntry>();
  const card = (slug: string, name: string): CatalogEntry => {
    let c = cards.get(slug);
    if (!c) {
      c = { id: slug, name, subscriptions: [], keyEnv: null, acceptsKey: false, baseUrlEnv: null, baseUrlSet: false, setupEnv: [], docsUrl: null, models: null, configured: false };
      cards.set(slug, c);
    }
    return c;
  };

  for (const o of rows) {
    const brand = brandOf(o.slug);
    // a subscription row whose brand row exists is only a subscription of that card
    if (brand !== o.slug && bySlug.has(brand)) continue;
    const c = card(o.slug, o.name || o.slug);
    const vars = env.filter(([, v]) => v.provider === o.slug).map(([k]) => k);
    // no way of connecting given (older Hermes, fake) but a key variable: a key provider
    const keyLike = o.auth_type === 'api_key' || o.slug === 'anthropic' || (!o.auth_type && Boolean(o.key_env));
    c.keyEnv = keyLike ? o.key_env || null : null;
    c.acceptsKey = keyLike;
    if (!keyLike && !isOAuth(o.auth_type)) c.setupEnv = vars;
    if (LOCAL_SERVERS.has(o.slug)) {
      c.baseUrlEnv = vars.find((k) => k.endsWith('_BASE_URL')) ?? null;
      c.baseUrlSet = c.baseUrlEnv !== null && input.env?.[c.baseUrlEnv]?.is_set === true;
    }
    const keyUrl = c.keyEnv ? input.env?.[c.keyEnv]?.url : null;
    c.docsUrl = isUrl(keyUrl) ? keyUrl : (vars.map((k) => input.env?.[k]?.url).find(isUrl) ?? null);
    c.models = typeof o.total_models === 'number' && o.total_models > 0 ? o.total_models : null;
    if (o.authenticated === true) c.configured = true;
  }

  // a subscription row folded into its brand card: its state and its models stay on that card
  for (const o of rows) {
    const brand = brandOf(o.slug);
    const c = brand !== o.slug ? cards.get(brand) : undefined;
    if (!c) continue;
    if (o.authenticated === true) c.configured = true;
    if (typeof o.total_models === 'number' && o.total_models > (c.models ?? 0)) c.models = o.total_models;
  }

  for (const a of accounts) {
    const brand = brandOf(a.id);
    const c = cards.get(brand) ?? card(a.id, a.name);
    c.subscriptions.push(a.id);
    if (a.connected) c.configured = true;
    if (!c.docsUrl && a.docsUrl) c.docsUrl = a.docsUrl;
  }

  for (const k of input.keys ?? []) {
    const c = cards.get(k.provider);
    if (c) c.configured = true;
  }
  return [...cards.values()];
}
