import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildCatalog, type CatalogEntry } from '../src/hermes-config/provider-catalog.js';
import type { PublicAccount, PublicPoolKey } from '../src/hermes-config/providers.js';

/** `/api/model/options?include_unconfigured=true` of the reference Hermes 0.23 (names and states only). */
const OPTIONS = JSON.parse(readFileSync(join(import.meta.dirname, 'fixtures/model-options-0.23.json'), 'utf8')).providers;
const ENV = JSON.parse(readFileSync(join(import.meta.dirname, '../../../fixtures/hermes-0.23.1/dash/GET_api_env.json'), 'utf8')).body;

const account = (id: string, connected = false): PublicAccount => ({
  id, name: id, flow: 'device_code', cliCommand: null, docsUrl: `https://docs.example/${id}`, disconnectable: true, disconnectHint: null,
  connected, expiresAt: null,
});
const ACCOUNTS = ['nous', 'openai-codex', 'qwen-oauth', 'minimax-oauth', 'xai-oauth', 'anthropic', 'claude-code'].map((id) => account(id));
const key = (provider: string): PublicPoolKey => ({ provider, id: `k-${provider}`, label: provider, source: 'manual', lastStatus: null });

const build = (over: Partial<Parameters<typeof buildCatalog>[0]> = {}) =>
  buildCatalog({ options: OPTIONS, accounts: ACCOUNTS, keys: [], env: ENV, ...over });
const entry = (list: CatalogEntry[], id: string) => {
  const e = list.find((x) => x.id === id);
  if (!e) throw new Error(`no card ${id}`);
  return e;
};
const ids = (list: CatalogEntry[]) => list.map((e) => e.id);

describe('provider catalogue', () => {
  it('merges the subscriptions into the card of their brand', () => {
    const list = build();
    expect(ids(list)).not.toContain('openai-codex');
    expect(ids(list)).not.toContain('xai-oauth');
    expect(ids(list)).not.toContain('minimax-oauth');
    expect(entry(list, 'openai-api')).toMatchObject({ subscriptions: ['openai-codex'], acceptsKey: true, keyEnv: 'OPENAI_API_KEY' });
    expect(entry(list, 'xai').subscriptions).toEqual(['xai-oauth']);
    expect(entry(list, 'minimax').subscriptions).toEqual(['minimax-oauth']);
    expect(entry(list, 'anthropic')).toMatchObject({ subscriptions: ['anthropic', 'claude-code'], acceptsKey: true });
  });

  it('keeps an unknown subscription on its own card', () => {
    const list = build({ accounts: [...ACCOUNTS, account('foo-oauth')] });
    expect(entry(list, 'foo-oauth')).toMatchObject({ subscriptions: ['foo-oauth'], acceptsKey: false, docsUrl: 'https://docs.example/foo-oauth' });
  });

  it('leaves the subscription-only providers alone', () => {
    const list = build();
    expect(entry(list, 'nous')).toMatchObject({ subscriptions: ['nous'], acceptsKey: false });
    expect(entry(list, 'qwen-oauth')).toMatchObject({ subscriptions: ['qwen-oauth'], acceptsKey: false });
  });

  it('drops the custom and user defined providers', () => {
    const list = build({ options: [...OPTIONS, { slug: 'custom:mine', name: 'Mine', auth_type: 'api_key' }, { slug: 'lab', name: 'Lab', is_user_defined: true }] });
    expect(ids(list)).not.toContain('custom');
    expect(ids(list)).not.toContain('custom:mine');
    expect(ids(list)).not.toContain('lab');
  });

  it('marks a card configured by Hermes, by a connected subscription or by a key of its own slug', () => {
    const list = build({ accounts: [...ACCOUNTS.filter((a) => a.id !== 'openai-codex'), account('openai-codex', true)], keys: [key('alibaba')] });
    expect(entry(list, 'anthropic').configured).toBe(true); // authenticated in the fixture
    expect(entry(list, 'openai-api').configured).toBe(true);
    expect(entry(list, 'alibaba').configured).toBe(true);
    expect(entry(list, 'alibaba-cn').configured).toBe(false); // same variable, other slug
    expect(entry(list, 'gemini').configured).toBe(false);
  });

  it('takes the documentation link from the key variable', () => {
    expect(entry(build(), 'gemini').docsUrl).toBe('https://aistudio.google.com/app/apikey');
  });

  it('gives an address field to the local servers only', () => {
    const list = build();
    expect(entry(list, 'lmstudio')).toMatchObject({ baseUrlEnv: 'LM_BASE_URL', baseUrlSet: false });
    expect(entry(list, 'openai-api').baseUrlEnv).toBeNull();
  });

  it('lists the variables of a provider without a simple key', () => {
    expect(entry(build(), 'bedrock')).toMatchObject({ setupEnv: ['AWS_REGION', 'AWS_PROFILE'], acceptsKey: false, keyEnv: null });
  });

  it('takes a key when Hermes gives a key variable but no way of connecting', () => {
    const list = build({ options: [...OPTIONS, { slug: 'mistral', name: 'Mistral', key_env: 'MISTRAL_API_KEY' }] });
    expect(entry(list, 'mistral')).toMatchObject({ acceptsKey: true, keyEnv: 'MISTRAL_API_KEY', setupEnv: [] });
  });

  it('keeps the state and the models of a subscription row merged into its brand', () => {
    const options = OPTIONS.map((o: { slug: string }) => (o.slug === 'openai-codex' ? { ...o, authenticated: true, total_models: 9 } : o));
    const card = entry(build({ options, accounts: null }), 'openai-api');
    expect(card).toMatchObject({ configured: true, models: 9 });
  });

  it('counts the models only when Hermes knows them', () => {
    const list = build();
    expect(entry(list, 'anthropic').models).toBe(14);
    expect(entry(list, 'gemini').models).toBeNull();
  });

  it('works without the env list nor the accounts', () => {
    const list = build({ env: null, accounts: null, keys: null });
    expect(entry(list, 'gemini')).toMatchObject({ docsUrl: null, subscriptions: [] });
    expect(ids(list)).not.toContain('nous-x');
  });
});
