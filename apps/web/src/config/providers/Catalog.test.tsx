// @vitest-environment happy-dom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CatalogEntry, ProviderAccount, ProvidersInfo } from '../../api';
import { click, mount, settle, type, unmountAll } from '../../test/dom';

const state: { info: ProvidersInfo } = { info: null as unknown as ProvidersInfo };
vi.mock('../../api', async (orig) => {
  const real = await orig<typeof import('../../api')>();
  return {
    ...real,
    api: {
      ...real.api,
      configProviders: vi.fn(async () => state.info),
      customProviders: vi.fn(async () => ({ endpoints: [], writable: true })),
      pollConnect: vi.fn(async () => ({ status: 'pending', error: null, model: null })),
    },
  };
});
const { ConfigProviders } = await import('../Providers');

const entry = (id: string, name: string, over: Partial<CatalogEntry> = {}): CatalogEntry => ({
  id, name, subscriptions: [], keyEnv: null, acceptsKey: true, baseUrlEnv: null, baseUrlSet: false, setupEnv: [],
  docsUrl: null, models: null, configured: false, ...over,
});
const account = (id: string, name: string, connected = false): ProviderAccount => ({
  id, name, flow: 'device_code', cliCommand: null, docsUrl: null, disconnectable: true, disconnectHint: null, connected, expiresAt: null,
});
const INFO: ProvidersInfo = {
  accounts: [account('openai-codex', 'ChatGPT or Codex Subscription'), account('nous', 'Nous Portal')],
  keys: [{ provider: 'deepseek', id: 'k1', label: 'Perso', source: 'manual', lastStatus: null }],
  keyProviders: [{ slug: 'deepseek', name: 'DeepSeek' }, { slug: 'gemini', name: 'Google AI Studio' }, { slug: 'openai-api', name: 'OpenAI API' }],
  catalog: [
    entry('gemini', 'Google AI Studio', { keyEnv: 'GOOGLE_API_KEY', docsUrl: 'https://aistudio.google.com/app/apikey' }),
    entry('openai-api', 'OpenAI API', { subscriptions: ['openai-codex'], keyEnv: 'OPENAI_API_KEY' }),
    entry('nous', 'Nous Portal', { subscriptions: ['nous'], acceptsKey: false }),
    entry('deepseek', 'DeepSeek', { configured: true, keyEnv: 'DEEPSEEK_API_KEY', models: 2 }),
    entry('lmstudio', 'LM Studio', { baseUrlEnv: 'LM_BASE_URL', keyEnv: 'LM_API_KEY' }),
    entry('bedrock', 'AWS Bedrock', { acceptsKey: false, setupEnv: ['AWS_REGION', 'AWS_PROFILE'] }),
  ],
};

const render = () => mount(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <ConfigProviders inst="i1" profile="default" can={() => true} onSaved={() => {}} />
  </QueryClientProvider>,
);
const cards = (page: HTMLElement) => [...page.querySelectorAll<HTMLElement>('[data-provider-card]')].map((c) => c.dataset.providerCard);
const header = (page: HTMLElement, id: string) => page.querySelector<HTMLButtonElement>(`[data-provider-card="${id}"] button[aria-expanded]`)!;

beforeEach(() => { state.info = structuredClone(INFO); sessionStorage.clear(); });
afterEach(unmountAll);

describe('Fournisseurs catalogue', () => {
  it('lists every provider, the configured ones first', async () => {
    const page = await render();
    await settle();
    expect(cards(page)).toEqual(['deepseek', 'bedrock', 'gemini', 'lmstudio', 'nous', 'openai-api']);
    expect(page.querySelector('[data-provider-card="bedrock"]')!.textContent).toContain('Variables à renseigner');
    expect(page.querySelector('[data-provider-card="deepseek"]')!.textContent).toContain('Configuré');
  });

  it('filters the cards while typing', async () => {
    const page = await render();
    await settle();
    await type(page.querySelector<HTMLInputElement>('input[aria-label="Rechercher un fournisseur"]')!, 'gemini');
    expect(cards(page)).toEqual(['gemini']);
  });

  it('opens a card on its subscription and its key, the provider already chosen', async () => {
    const page = await render();
    await settle();
    const head = header(page, 'openai-api');
    expect(head.getAttribute('aria-expanded')).toBe('false');
    await click(head);
    expect(head.getAttribute('aria-expanded')).toBe('true');
    const card = page.querySelector('[data-provider-card="openai-api"]')!;
    expect([...card.querySelectorAll('button')].some((b) => b.textContent === 'Connecter')).toBe(true);
    await click([...card.querySelectorAll('button')].find((b) => b.textContent?.includes('Ajouter une clé'))!);
    expect(card.querySelector('input[aria-label="Clé d’API"]')).not.toBeNull();
    expect(card.querySelector('select')).toBeNull();
  });

  it('keeps open the card of a login in progress', async () => {
    sessionStorage.setItem('intendia:provider-connect:i1:default', JSON.stringify({
      provider: 'openai-codex', sessionId: 's1', userCode: 'ABCD-1234', verificationUrl: 'https://auth.example', pollInterval: 5, expiresIn: 900, startedAt: Date.now(),
    }));
    const page = await render();
    await settle();
    expect(header(page, 'openai-api').getAttribute('aria-expanded')).toBe('true');
    expect(page.querySelector('[data-provider-card="openai-api"]')!.textContent).toContain('ABCD-1234');
  });

  it('keeps the card of a login in progress open and listed, whatever the fold or the filter', async () => {
    sessionStorage.setItem('intendia:provider-connect:i1:default', JSON.stringify({
      provider: 'openai-codex', sessionId: 's1', userCode: 'ABCD-1234', verificationUrl: 'https://auth.example', pollInterval: 5, expiresIn: 900, startedAt: Date.now(),
    }));
    const page = await render();
    await settle();
    await click(header(page, 'openai-api'));
    expect(header(page, 'openai-api').getAttribute('aria-expanded')).toBe('true');
    await click([...page.querySelectorAll('button')].find((b) => b.textContent?.startsWith('Configurés'))!);
    expect(cards(page)).toContain('openai-api');
    expect(page.textContent).toContain('ABCD-1234');
  });

  it('still lists the keys of a provider without a card', async () => {
    state.info = { ...structuredClone(INFO), keys: [...INFO.keys!, { provider: 'custom:together', id: 'k2', label: 'Together', source: 'manual', lastStatus: null }] };
    const page = await render();
    await settle();
    const other = page.querySelector('[data-other-keys]')!;
    expect(other.textContent).toContain('Autres clés');
    expect(other.querySelector('[data-key="k2"]')).not.toBeNull();
    expect(other.querySelector('[data-key="k1"]')).toBeNull();
  });

  it('falls back to the subscription and key panels when Hermes gives no catalogue', async () => {
    state.info = { ...structuredClone(INFO), catalog: null };
    const page = await render();
    await settle();
    expect(cards(page)).toEqual([]);
    expect(page.textContent).toContain('Abonnements');
    expect(page.textContent).toContain('Clés d’API');
  });
});
