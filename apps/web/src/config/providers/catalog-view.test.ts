import { describe, expect, it } from 'vitest';
import type { CatalogEntry, ProviderAccount } from '../../api';
import { cardName, viewCatalog } from './catalog-view';

const entry = (id: string, name: string, over: Partial<CatalogEntry> = {}): CatalogEntry => ({
  id, name, subscriptions: [], keyEnv: null, acceptsKey: true, baseUrlEnv: null, baseUrlSet: false, setupEnv: [],
  docsUrl: null, models: null, configured: false, ...over,
});
const account = (id: string, name: string): ProviderAccount => ({
  id, name, flow: 'device_code', cliCommand: null, docsUrl: null, disconnectable: true, disconnectHint: null, connected: false, expiresAt: null,
});

const LIST = [
  entry('zai', 'Z.AI / GLM'),
  entry('openai-api', 'OpenAI API', { subscriptions: ['openai-codex'] }),
  entry('gemini', 'Google AI Studio'),
  entry('vertex', 'Google Vertex AI', { acceptsKey: false }),
  entry('anthropic', 'Anthropic', { configured: true, subscriptions: ['anthropic', 'claude-code'] }),
  entry('deepseek', 'DeepSeek', { configured: true }),
  entry('élan', 'Élan'),
];
const ACCOUNTS = [account('openai-codex', 'ChatGPT or Codex Subscription'), account('anthropic', 'Anthropic Account')];
const ids = (l: CatalogEntry[]) => l.map((e) => e.id);
const all = { query: '', only: 'all' as const };

describe('provider catalogue view', () => {
  it('shows the configured providers first, then by displayed name', () => {
    expect(ids(viewCatalog(LIST, ACCOUNTS, all))).toEqual(['anthropic', 'deepseek', 'élan', 'gemini', 'vertex', 'openai-api', 'zai']);
  });

  it('keeps only the configured ones on demand', () => {
    expect(ids(viewCatalog(LIST, ACCOUNTS, { query: '', only: 'configured' }))).toEqual(['anthropic', 'deepseek']);
  });

  it('finds a card by brand, Hermes name, slug or subscription, without case nor accents', () => {
    const find = (query: string) => ids(viewCatalog(LIST, ACCOUNTS, { query, only: 'all' }));
    expect(find('gemini')).toEqual(['gemini']);
    expect(find('Google')).toEqual(['gemini', 'vertex']);
    expect(find('chatgpt')).toEqual(['openai-api']);
    expect(find('claude')).toEqual(['anthropic']);
    expect(find('elan')).toEqual(['élan']);
    expect(find('  ')).toHaveLength(LIST.length);
  });

  it('names a card after its brand, the Hermes name below when it differs', () => {
    expect(cardName(LIST[1]!)).toEqual({ name: 'OpenAI', hermes: 'OpenAI API' });
    expect(cardName(LIST[2]!)).toEqual({ name: 'Google — Gemini (AI Studio)', hermes: 'Google AI Studio' });
    expect(cardName(entry('xai', 'xAI'))).toEqual({ name: 'xAI', hermes: null });
    expect(cardName(LIST[4]!)).toEqual({ name: 'Anthropic', hermes: null });
    expect(cardName(LIST[0]!)).toEqual({ name: 'Z.AI / GLM', hermes: null });
  });
});
