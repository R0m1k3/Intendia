import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Server, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { api, type CustomProvider, type ProviderAccount, type ProviderKey, type ProvidersInfo } from '../api';
import { ask } from '../components/Dialog';
import { Button, ErrorText, Input, Panel } from '../components/ui';
import { configKey, ICON, type TabProps } from './common';
import { visibleAccounts } from './provider-names';
import { Catalog } from './providers/Catalog';
import { AccountRow, AddKey, KeyRow, type Refresh, useAccountActions } from './providers/parts';
import { t } from '../i18n';
import { T } from '../i18n/T';

/**
 * "Fournisseurs": the subscriptions (accounts connected by a device code) and API keys of an agent, kept by Hermes in
 * the profile's auth.json. A provider connected here is offered by the chat's model picker (same rule as before: the
 * providers Hermes reports as authenticated).
 */
/** `onVariable` absent (first-run steps): no link to the Variables tab. */
export function ConfigProviders({ inst, profile, can, onVariable, onSaved }: TabProps & { onVariable?: (key: string) => void }) {
  const info = useQuery({ queryKey: configKey(inst, profile, 'providers'), queryFn: () => api.configProviders(inst, profile) });
  const refresh = useRefreshProviders(inst, profile);
  const custom = useQuery({ queryKey: configKey(inst, profile, 'custom-providers'), queryFn: () => api.customProviders(inst, profile) });
  if (info.isPending) return <p className="text-sm text-ink-soft">{t('Lecture des fournisseurs…')}</p>;
  if (info.isError) return <ErrorText error={info.error} onRetry={() => void info.refetch()} />;
  return (
    <div className="space-y-6">
      <p className="text-sm text-ink-soft">
        {t('Un fournisseur connecté ici est proposé dans le chat de cet agent. Les clés et les jetons restent dans Hermes : Intendia ne les affiche jamais.')}
      </p>
      {info.data.catalog !== null ? (
        <Catalog inst={inst} profile={profile} info={info.data} catalog={info.data.catalog} can={can} refresh={refresh} onRestart={() => onSaved(true)}
          onVariable={onVariable} endpoints={custom.data?.endpoints ?? []} />
      ) : (
        <>
          <Accounts inst={inst} profile={profile} accounts={info.data.accounts} can={can} refresh={refresh} onRestart={() => onSaved(true)} />
          <Keys inst={inst} profile={profile} info={info.data} can={can} refresh={refresh} onVariable={onVariable} endpoints={custom.data?.endpoints ?? []} />
        </>
      )}
      <CustomEndpoints inst={inst} profile={profile} data={custom.data} error={custom.error} refresh={refresh} />
    </div>
  );
}

/** After a change: the list, the Modèles tab and the chat's model picker are read again. */
function useRefreshProviders(inst: string, profile: string) {
  const qc = useQueryClient();
  return () => Promise.all([
    qc.invalidateQueries({ queryKey: configKey(inst, profile, 'providers') }),
    qc.invalidateQueries({ queryKey: configKey(inst, profile, 'custom-providers') }),
    qc.invalidateQueries({ queryKey: configKey(inst, profile, 'env') }),
    qc.invalidateQueries({ queryKey: configKey(inst, profile, 'models') }),
    qc.invalidateQueries({ queryKey: ['chat-models', inst, profile] }),
  ]);
}

// ---------------------------------------------------------------- fallback: Hermes without the catalogue

function Accounts({ inst, profile, accounts, can, refresh, onRestart }: {
  inst: string; profile: string; accounts: ProviderAccount[] | null; can: (op: string) => boolean; refresh: Refresh; onRestart: () => void;
}) {
  const actions = useAccountActions(inst, profile, refresh);
  if (accounts === null) return <Panel title={t('Abonnements')}><p className="px-4 py-4 text-sm text-ink-soft">{t('Hermes ne donne pas cette information.')}</p></Panel>;
  return (
    <Panel title={t('Abonnements')} bodyClassName="divide-y divide-line/70 border-t border-line/70">
      {accounts.length === 0 && <p className="px-4 py-4 text-sm text-ink-soft">{t('Aucun fournisseur à abonnement.')}</p>}
      {visibleAccounts(accounts).map((a) => (
        <AccountRow key={a.id} inst={inst} profile={profile} account={a} actions={actions} can={can} refresh={refresh} onRestart={onRestart} />
      ))}
    </Panel>
  );
}

// ---------------------------------------------------------------- API keys

function Keys({ inst, profile, info, can, refresh, onVariable, endpoints }: {
  inst: string; profile: string; info: ProvidersInfo; can: (op: string) => boolean; refresh: Refresh; onVariable?: (key: string) => void;
  endpoints: CustomProvider[];
}) {
  if (info.keys === null) return <Panel title={t('Clés d’API')}><p className="px-4 py-4 text-sm text-ink-soft">{t('Hermes ne donne pas cette information.')}</p></Panel>;
  const names = new Map(info.keyProviders.map((p) => [p.slug, p.name]));
  const byProvider = new Map<string, ProviderKey[]>();
  for (const k of info.keys) byProvider.set(k.provider, [...(byProvider.get(k.provider) ?? []), k]);
  return (
    <Panel title={t('Clés d’API')} bodyClassName="divide-y divide-line/70 border-t border-line/70">
      {byProvider.size === 0 && <p className="px-4 py-4 text-sm text-ink-soft">{t('Aucune clé d’API enregistrée dans Hermes.')}</p>}
      {[...byProvider.entries()].map(([provider, keys]) => (
        <div key={provider} className="px-4 py-3" data-provider-keys={provider}>
          <h3 className="text-sm font-medium">{names.get(provider) ?? provider} <span className="font-mono text-xs font-normal text-ink-faint">{provider}</span></h3>
          <ul className="mt-1 divide-y divide-line/60">
            {keys.map((k) => (
              <KeyRow key={k.id} inst={inst} profile={profile} k={k} name={names.get(provider) ?? provider} canRemove={can('poolRemove')}
                canDeleteEnv={can('deleteEnv')} endpoints={endpoints} refresh={refresh} onVariable={onVariable} />
            ))}
          </ul>
        </div>
      ))}
      {can('poolAdd') && <div className="px-4 py-4"><AddKey inst={inst} profile={profile} providers={info.keyProviders} refresh={refresh} /></div>}
    </Panel>
  );
}

// ---------------------------------------------------------------- custom endpoints

/**
 * OpenAI-compatible servers (Ollama, vLLM, LM Studio, a proxy…) written in `providers.<slug>` of the config file,
 * their key in a variable of Hermes. Old `custom_providers` entries are shown, changed in the YAML tab.
 */
function CustomEndpoints({ inst, profile, data, error, refresh }: {
  inst: string; profile: string; data: { endpoints: CustomProvider[]; writable: boolean } | undefined; error: unknown; refresh: Refresh;
}) {
  const [left, setLeft] = useState<string | null>(null);
  const remove = useMutation({
    meta: { done: t('Supprimé') },
    mutationFn: (slug: string) => api.removeCustomProvider(inst, profile, slug),
    onSuccess: async (r) => { setLeft(r.keyLeft ?? null); await refresh(); },
  });
  if (error) return <Panel title={t('Endpoints personnalisés')}><div className="px-4 py-4"><ErrorText error={error} /></div></Panel>;
  if (!data) return null;
  return (
    <Panel title={t('Endpoints personnalisés')} bodyClassName="divide-y divide-line/70 border-t border-line/70">
      <p className="px-4 py-3 text-sm text-ink-soft">{t('Un serveur compatible OpenAI (Ollama, vLLM, LM Studio, un proxy…). Ses modèles sont proposés dans le chat.')}</p>
      {data.endpoints.length === 0 && <p className="px-4 py-3 text-sm text-ink-soft">{t('Aucun endpoint personnalisé.')}</p>}
      {data.endpoints.map((e) => (
        <div key={e.slug ?? `old:${e.name}:${e.baseUrl}`} className="flex flex-wrap items-center gap-3 px-4 py-3" data-endpoint={e.slug ?? e.name}>
          <Server className="size-4 text-ink-faint" strokeWidth={1.5} />
          <div className="min-w-0 flex-1">
            <span className="block text-sm font-medium">{e.name} {e.slug && <span className="font-mono text-xs font-normal text-ink-faint">{e.slug}</span>}</span>
            <span className="block truncate font-mono text-xs text-ink-faint" title={e.baseUrl}>{e.baseUrl}</span>
            <span className="block text-xs text-ink-faint">
              {e.model ? <><T k="Modèle : {model}" vars={{ model: <span className="font-mono">{e.model}</span> }} /> · </> : null}
              {e.key === null ? t('Sans clé') : e.key.kind === 'inline' ? t('Clé écrite dans le fichier')
                : e.key.set ? <T k="Clé dans {name}" vars={{ name: <span className="font-mono">{e.key.name}</span> }} />
                : <T k="Variable {name} absente" vars={{ name: <span className="font-mono">{e.key.name}</span> }} />}
              {e.legacy && ` · ${t('ancienne forme, à modifier dans l’onglet YAML')}`}
            </span>
          </div>
          {e.slug && data.writable && (
            <Button variant="ghost" className="h-8 px-2" aria-label={t('Supprimer l’endpoint {name}', { name: e.name })} disabled={remove.isPending}
              onClick={async () => {
                const ok = await ask({
                  title: t('Supprimer l’endpoint {name} ?', { name: e.name }),
                  message: t('Ses modèles ne seront plus proposés dans le chat.')
                    + (e.key?.kind === 'env' && e.key.name.startsWith('INTENDIA_') ? ` ${t('Sa clé ({name}) est supprimée aussi : restaurer la configuration depuis Historique ne la remettra pas.', { name: e.key.name })}` : ''),
                  confirmLabel: t('Supprimer'), danger: true,
                });
                if (ok) remove.mutate(e.slug!);
              }}>
              <Trash2 className={ICON} strokeWidth={1.5} />
            </Button>
          )}
        </div>
      ))}
      {!data.writable && data.endpoints.some((e) => e.slug) && <p className="px-4 py-3 text-xs text-ink-faint">{t('Modification impossible sur cette instance : utilisez l’onglet YAML.')}</p>}
      {(remove.error || left) && (
        <div className="px-4 py-3">
          <ErrorText error={remove.error} />
          {left && <p className="text-xs text-ink-soft">{t('Endpoint supprimé, mais la variable {name} n’a pas pu l’être : retirez-la dans l’onglet Variables.', { name: left })}</p>}
        </div>
      )}
      {data.writable && <div className="px-4 py-4"><AddEndpoint inst={inst} profile={profile} refresh={refresh} /></div>}
    </Panel>
  );
}

function AddEndpoint({ inst, profile, refresh }: { inst: string; profile: string; refresh: Refresh }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [key, setKey] = useState('');
  const [model, setModel] = useState('');
  const add = useMutation({
    meta: { done: t('Ajouté') },
    mutationFn: () => api.addCustomProvider(inst, profile, {
      name: name.trim(), baseUrl: baseUrl.trim(), ...(key.trim() ? { apiKey: key.trim() } : {}), ...(model.trim() ? { model: model.trim() } : {}),
    }),
    // the key field is emptied after a success as after a failure: the value is never kept on screen
    onSettled: () => setKey(''),
    onSuccess: async () => { setName(''); setBaseUrl(''); setModel(''); setOpen(false); await refresh(); },
  });
  if (!open) return <Button onClick={() => setOpen(true)}><Plus className={ICON} strokeWidth={1.5} />{t('Ajouter un endpoint')}</Button>;
  const ready = name.trim() && /^https?:\/\/./.test(baseUrl.trim());
  return (
    <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); if (ready) add.mutate(); }}>
      <div className="flex flex-wrap gap-2">
        <Input className="w-48" placeholder={t('Nom (ex. Ollama maison)')} maxLength={64} value={name} onChange={(e) => setName(e.target.value)} aria-label={t('Nom de l’endpoint')} />
        <Input className="min-w-64 flex-1 font-mono text-[12.5px]" placeholder="http://127.0.0.1:11434/v1" maxLength={2048} value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)} aria-label={t('Adresse de l’endpoint')} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Input type="password" autoComplete="off" className="min-w-64 flex-1 font-mono text-[12.5px]" placeholder={t('Clé d’API (facultative)')} value={key}
          onChange={(e) => setKey(e.target.value)} aria-label={t('Clé d’API de l’endpoint')} />
        <Input className="w-56 font-mono text-[12.5px]" placeholder={t('Modèle (facultatif)')} maxLength={200} value={model} onChange={(e) => setModel(e.target.value)} aria-label={t('Modèle')} />
      </div>
      <p className="text-xs text-ink-faint">{t('La clé est gardée dans une variable d’Hermes, jamais dans le fichier de configuration.')}</p>
      <div className="flex gap-2">
        <Button variant="primary" type="submit" disabled={!ready || add.isPending}>{add.isPending ? t('Ajout…') : t('Ajouter')}</Button>
        <Button variant="ghost" type="button" onClick={() => { setOpen(false); setKey(''); add.reset(); }}>{t('Annuler')}</Button>
      </div>
      <ErrorText error={add.error} />
    </form>
  );
}
