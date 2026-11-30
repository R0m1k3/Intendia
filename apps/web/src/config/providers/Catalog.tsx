import { useMutation } from '@tanstack/react-query';
import { ChevronRight, ExternalLink, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api, type CatalogEntry, type CustomProvider, type ProvidersInfo } from '../../api';
import { Button, cx, ErrorText, Input } from '../../components/ui';
import { plural, t } from '../../i18n';
import { visibleAccounts } from '../provider-names';
import { cardName, viewCatalog } from './catalog-view';
import { AccountRow, AddKey, KeyRow, type AccountActions, type Refresh, useAccountActions } from './parts';

/**
 * Every provider Hermes knows, one folding card each (configured first): its subscriptions, its API keys, the address
 * of a local server, the variables of a provider without a simple key. Like the Providers page of hermes-webui.
 */
export function Catalog({ inst, profile, info, catalog, can, refresh, onRestart, onVariable, endpoints }: {
  inst: string; profile: string; info: ProvidersInfo; catalog: CatalogEntry[]; can: (op: string) => boolean; refresh: Refresh;
  onRestart: () => void; onVariable?: (key: string) => void; endpoints: CustomProvider[];
}) {
  const [query, setQuery] = useState('');
  const [only, setOnly] = useState<'all' | 'configured'>('all');
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const actions = useAccountActions(inst, profile, refresh);
  const cardOf = (provider: string | undefined) => (provider === undefined ? undefined : catalog.find((e) => e.subscriptions.includes(provider)));
  // the card of a login in progress stays open and listed (its code on screen, its polling alive) whatever the filter
  const busy = cardOf(actions.pending?.provider);
  const endedOn = cardOf(actions.ended?.provider)?.id;
  useEffect(() => {
    if (endedOn) setOpen((s) => new Set(s).add(endedOn));
  }, [endedOn]);
  const found = viewCatalog(catalog, info.accounts, { query, only });
  const list = busy && !found.includes(busy) ? [busy, ...found] : found;
  const configured = catalog.filter((e) => e.configured).length;
  const toggle = (id: string) => setOpen((s) => {
    const next = new Set(s);
    if (!next.delete(id)) next.add(id);
    return next;
  });
  // keys of a provider without a card (custom:<name>, a slug a newer Hermes no longer lists): still shown, removable
  const ids = new Set(catalog.map((e) => e.id));
  const otherKeys = (info.keys ?? []).filter((k) => !ids.has(k.provider));
  return (
    <section className="card" aria-label={t('Fournisseurs')}>
      <div className="flex flex-wrap items-center gap-2 px-4 py-3">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" strokeWidth={1.5} />
          <Input className="w-full pl-8" placeholder={t('Rechercher (OpenAI, Gemini, Claude…)')} value={query}
            onChange={(e) => setQuery(e.target.value)} aria-label={t('Rechercher un fournisseur')} />
        </div>
        <div className="flex gap-1" role="group" aria-label={t('Afficher')}>
          <Button variant={only === 'all' ? 'primary' : 'ghost'} className="h-8" aria-pressed={only === 'all'} onClick={() => setOnly('all')}>
            {t('Tous ({n})', { n: catalog.length })}
          </Button>
          <Button variant={only === 'configured' ? 'primary' : 'ghost'} className="h-8" aria-pressed={only === 'configured'} onClick={() => setOnly('configured')}>
            {t('Configurés ({n})', { n: configured })}
          </Button>
        </div>
      </div>
      <div className="divide-y divide-line/70 border-t border-line/70">
        {list.length === 0 && <p className="px-4 py-4 text-sm text-ink-soft">{t('Aucun fournisseur ne correspond.')}</p>}
        {list.map((e) => (
          <ProviderCard key={e.id} entry={e} info={info} inst={inst} profile={profile} can={can} refresh={refresh} onRestart={onRestart}
            onVariable={onVariable} endpoints={endpoints} actions={actions}
            open={open.has(e.id) || e === busy}
            onToggle={() => { if (e !== busy) toggle(e.id); }} />
        ))}
      </div>
      {otherKeys.length > 0 && (
        <div className="border-t border-line/70 px-4 py-3" data-other-keys>
          <h3 className="text-sm font-medium">{t('Autres clés')}</h3>
          <ul className="mt-1 divide-y divide-line/60">
            {otherKeys.map((k) => (
              <KeyRow key={`${k.provider}/${k.id}`} inst={inst} profile={profile} k={k} name={k.provider} canRemove={can('poolRemove')}
                canDeleteEnv={can('deleteEnv')} endpoints={endpoints} refresh={refresh} onVariable={onVariable} />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function ProviderCard({ entry: e, info, inst, profile, can, refresh, onRestart, onVariable, endpoints, actions, open, onToggle }: {
  entry: CatalogEntry; info: ProvidersInfo; inst: string; profile: string; can: (op: string) => boolean; refresh: Refresh; onRestart: () => void;
  onVariable?: (key: string) => void; endpoints: CustomProvider[]; actions: AccountActions; open: boolean; onToggle: () => void;
}) {
  const { name, hermes } = cardName(e);
  const accounts = visibleAccounts((info.accounts ?? []).filter((a) => e.subscriptions.includes(a.id)));
  const keys = (info.keys ?? []).filter((k) => k.provider === e.id);
  const kinds = [
    ...(e.subscriptions.length ? [t('Abonnement')] : []),
    ...(e.acceptsKey ? [t('Clé d’API')] : []),
    ...(e.baseUrlEnv ? [t('Serveur local')] : []),
    ...(e.setupEnv.length ? [t('Variables à renseigner')] : []),
    ...(e.models ? [plural(e.models, '{n} modèle', '{n} modèles')] : []),
  ];
  const bodyId = `provider-card-${e.id}`;
  return (
    <div data-provider-card={e.id}>
      <button type="button" aria-expanded={open} aria-controls={bodyId} onClick={onToggle}
        className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-raised/60 touch:min-h-11">
        <div className="min-w-0 flex-1">
          <span className="block text-sm font-medium">{name}</span>
          <span className="block text-xs text-ink-faint">
            {hermes && <>{t('Dans Hermes : {name}', { name: hermes })} · </>}{kinds.join(' · ')}
          </span>
        </div>
        {e.configured && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ok-soft px-2 py-0.5 text-xs font-medium text-ok">
            <span aria-hidden className="size-1.5 rounded-full bg-dot-ok" />{t('Configuré')}
          </span>
        )}
        <ChevronRight aria-hidden className={cx('size-4 shrink-0 text-ink-faint transition-transform', open && 'rotate-90')} strokeWidth={1.5} />
      </button>
      {open && (
        <div id={bodyId} className="space-y-3 border-t border-line/50 bg-raised/30 py-3">
          {accounts.length > 0 && (
            <div className="-mt-3 divide-y divide-line/60">
              {accounts.map((a) => (
                <AccountRow key={a.id} inst={inst} profile={profile} account={a} actions={actions} can={can} refresh={refresh} onRestart={onRestart} />
              ))}
            </div>
          )}
          {(e.acceptsKey || keys.length > 0) && (
            <div className="px-4">
              {keys.length > 0 && (
                <ul className="mb-2 divide-y divide-line/60">
                  {keys.map((k) => (
                    <KeyRow key={k.id} inst={inst} profile={profile} k={k} name={name} canRemove={can('poolRemove')} canDeleteEnv={can('deleteEnv')}
                      endpoints={endpoints} refresh={refresh} onVariable={onVariable} />
                  ))}
                </ul>
              )}
              {e.acceptsKey && can('poolAdd') && <AddKey inst={inst} profile={profile} providers={[]} provider={e.id} refresh={refresh} />}
            </div>
          )}
          {e.baseUrlEnv && can('putEnv') && <BaseUrl inst={inst} profile={profile} variable={e.baseUrlEnv} set={e.baseUrlSet} refresh={refresh} />}
          {e.setupEnv.length > 0 && (
            <div className="px-4 text-sm text-ink-soft">
              <p>{t('Ce fournisseur ne prend pas une simple clé : renseignez ses variables.')}</p>
              <div className="mt-1 flex flex-wrap gap-2">
                {e.setupEnv.map((v) => onVariable
                  ? <Button key={v} variant="ghost" className="h-8 font-mono text-[12.5px]" onClick={() => onVariable(v)}>{v}</Button>
                  : <code key={v} className="rounded-md bg-raised px-2 py-1 font-mono text-[12.5px]">{v}</code>)}
              </div>
            </div>
          )}
          {e.docsUrl && (
            <a href={e.docsUrl} target="_blank" rel="noreferrer" className="mx-4 inline-flex items-center gap-1 text-xs text-ink-soft hover:text-ink">
              {e.acceptsKey ? t('Obtenir une clé') : t('Documentation')}<ExternalLink className="size-3" strokeWidth={1.5} />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

/** Address of a local server (LM Studio…), written to its variable in Hermes's `.env`. */
function BaseUrl({ inst, profile, variable, set, refresh }: { inst: string; profile: string; variable: string; set: boolean; refresh: Refresh }) {
  const [value, setValue] = useState('');
  const save = useMutation({
    meta: { done: t('Enregistré') },
    mutationFn: () => api.setEnv(inst, profile, variable, value.trim()),
    onSuccess: async () => { setValue(''); await refresh(); },
  });
  return (
    <form className="px-4" onSubmit={(ev) => { ev.preventDefault(); if (/^https?:\/\/\S+$/.test(value.trim())) save.mutate(); }}>
      <label className="block text-xs text-ink-soft" htmlFor={`base-${variable}`}>
        {set ? t('Adresse du serveur (enregistrée ; en saisir une autre pour la remplacer)') : t('Adresse du serveur')}
      </label>
      <div className="mt-1 flex flex-wrap gap-2">
        <Input id={`base-${variable}`} className="min-w-64 flex-1 font-mono text-[12.5px]" placeholder="http://localhost:1234/v1" value={value}
          onChange={(ev) => setValue(ev.target.value)} />
        <Button type="submit" disabled={!/^https?:\/\/\S+$/.test(value.trim()) || save.isPending}>{save.isPending ? t('Enregistrement…') : t('Enregistrer')}</Button>
      </div>
      <ErrorText error={save.error} />
    </form>
  );
}
