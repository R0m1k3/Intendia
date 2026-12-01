import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { Check, ChevronDown, Ellipsis, RefreshCw, Search } from 'lucide-react';
import { useState } from 'react';
import { api } from '../api';
import { Narrow, PageHeader } from '../components/Layout';
import { ModuleNotice, useModuleAvailability, type OpRef, type OptionalOp } from '../components/ModuleNotice';
import { Button, chipClass, cx, Input } from '../components/ui';
import { Menu, Popover } from '../components/Menu';
import { ICON, configKey } from '../config/common';
import { Hint } from '../components/Hint';
import { ProfileSelect } from '../components/ProfileSelect';
import { ConfigEnv } from '../config/Env';
import { GUARDRAILS } from '../config/guardrails';
import { ConfigForm } from '../config/Form';
import { ConfigHistory } from '../config/History';
import { ConfigMcp } from '../config/Mcp';
import { ConfigModelsTab } from '../config/Models';
import { ConfigProviders } from '../config/Providers';
import { ConfigPlatforms } from '../config/Platforms';
import { ConfigPlugins } from '../config/Plugins';
import { ConfigYaml } from '../config/Yaml';
import { RESTART_CONFIRM, RestartStrip, useRestart } from '../config/restart';
import { ask } from '../components/Dialog';
import { t } from '../i18n';
import type { TermId } from '../help/glossary';
import { CONFIG_TABS, type ConfigTab } from '../routes/search';

const REQUIRED: OpRef[] = [['config', 'get']];
const OPTIONAL: OptionalOp[] = [
  ['config', 'schema', t('Formulaire')], ['config', 'put', t('Enregistrer le formulaire')], ['config', 'raw', t('Éditeur YAML et historique')],
  ['config', 'putRaw', t('Enregistrer le YAML, restaurer')], ['config', 'modelInfo', t('Modèles')], ['config', 'setModel', t('Changer de modèle')],
  ['config', 'env', t('Variables')], ['config', 'putEnv', t('Définir une variable')], ['config', 'mcpServers', t('Serveurs MCP')],
  ['config', 'platforms', t('Messageries')], ['config', 'restartGateway', t('Redémarrer la passerelle')],
  ['config', 'oauthList', t('Abonnements')], ['config', 'oauthStart', t('Connecter un abonnement')], ['config', 'oauthPoll', t('Suivre une connexion')],
  ['config', 'oauthCancel', t('Annuler une connexion')], ['config', 'oauthDisconnect', t('Déconnecter un abonnement')],
  ['config', 'mcpCatalog', t('Catalogue MCP')], ['config', 'mcpAuth', t('Connexion OAuth MCP')],
  ['config', 'poolList', t('Clés d’API')], ['config', 'poolAdd', t('Ajouter une clé')], ['config', 'poolRemove', t('Retirer une clé')],
];

const PLUGINS_REQUIRED: OpRef[] = [['plugins', 'installed']];
const PLUGINS_OPTIONAL: OptionalOp[] = [
  ['plugins', 'catalog', t('Catalogue')], ['plugins', 'install', t('Installer')], ['plugins', 'enable', t('Activer')], ['plugins', 'disable', t('Désactiver')],
  ['plugins', 'remove', t('Désinstaller')],
];

export { CONFIG_TABS, type ConfigTab };
export interface ConfigSearch { profile?: string; tab?: ConfigTab; key?: string }

/** A tab shows when the config module has its operation (one of them, for a list); Plugins is its own module. */
const TAB: Record<Exclude<ConfigTab, 'plugins'>, { label: string; op: string | string[] }> = {
  modeles: { label: t('Modèles'), op: 'modelInfo' },
  fournisseurs: { label: t('Fournisseurs'), op: ['oauthList', 'poolList'] },
  reglages: { label: t('Réglages'), op: 'schema' },
  'garde-fous': { label: t('Garde-fous'), op: 'schema' },
  yaml: { label: t('YAML'), op: 'raw' },
  variables: { label: t('Variables'), op: 'env' },
  mcp: { label: t('MCP'), op: 'mcpServers' },
  plateformes: { label: t('Messageries'), op: 'platforms' },
  historique: { label: t('Historique'), op: 'raw' },
};

/** The tabs of every day, always shown; the others are in « Plus », in two groups (a group without any available tab is not shown). */
const DAILY: readonly ConfigTab[] = ['modeles', 'fournisseurs', 'garde-fous'];
const MORE: readonly { key: string; label: string; tabs: readonly ConfigTab[] }[] = [
  { key: 'comportement', label: t('Comportement'), tabs: ['reglages', 'mcp', 'plugins', 'plateformes'] },
  { key: 'avance', label: t('Avancé'), tabs: ['yaml', 'variables', 'historique'] },
];
const tabLabel = (k: ConfigTab) => (k === 'plugins' ? t('Plugins') : TAB[k].label);

/** The « ? » next to the tabs: what this section is, in plain words (help/glossary.ts). */
const TAB_TERM: Partial<Record<ConfigTab, TermId>> = {
  modeles: 'fournisseur', fournisseurs: 'fournisseur', 'garde-fous': 'garde-fous', yaml: 'yaml', variables: 'variables', mcp: 'mcp', plateformes: 'passerelle',
};

const ICON_BTN = 'tap-area relative inline-grid size-9 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-raised hover:text-ink aria-expanded:bg-raised';

export function ConfigPage() {
  const { inst } = useParams({ strict: false }) as { inst: string };
  const search = useSearch({ strict: false }) as ConfigSearch;
  const profile = search.profile ?? 'default';
  return <ConfigView key={`${inst}:${profile}`} inst={inst} profile={profile} search={search} />;
}

function ConfigView({ inst, profile, search }: { inst: string; profile: string; search: ConfigSearch }) {
  const navigate = useNavigate();
  const instances = useQuery({ queryKey: ['instances'], queryFn: api.instances });
  const a = useModuleAvailability(inst, 'config', REQUIRED, OPTIONAL);
  const can = (op: string) => a.has('config', op);
  const pa = useModuleAvailability(inst, 'plugins', PLUGINS_REQUIRED, PLUGINS_OPTIONAL);
  const tabs = CONFIG_TABS.filter((k) => (k === 'plugins' ? pa.available : [TAB[k].op].flat().some(can)));
  const tab: ConfigTab | undefined = search.tab && tabs.includes(search.tab) ? search.tab : tabs[0];
  const [needRestart, setNeedRestart] = useState(false);
  // « Chercher un réglage » from the « Plus » menu: Enter opens Réglages with the text already searched. Not offered
  // on Réglages (its own search is there): a new `find` remounts the form and would drop its pending edits.
  const [find, setFind] = useState('');
  const restart = useRestart(inst, profile, () => setNeedRestart(false));
  const platforms = useQuery({
    queryKey: configKey(inst, profile, 'platforms'), queryFn: () => api.platforms(inst, profile).then((r) => r.platforms),
    enabled: a.available && can('platforms'),
  });
  const pendingPlatform = (platforms.data ?? []).some((p) => p.state === 'pending_restart');

  const list = instances.data?.instances ?? [];
  const current = list.find((i) => i.id === inst);
  const go = (next: Partial<ConfigSearch>) => void navigate({
    to: '/i/$inst/config', params: { inst },
    search: { profile: profile === 'default' ? undefined : profile, tab, ...next },
  });
  const props = { inst, profile, can, onSaved: (r: boolean) => { if (r) setNeedRestart(true); } };

  return (
    <Narrow>
      <PageHeader
        title={t('Configuration')}
        subtitle={current?.label}
        action={(
          <div className="flex items-center gap-1.5">
            <ProfileSelect inst={inst} value={profile}
              onChange={(p) => void navigate({ to: '/i/$inst/config', params: { inst }, search: { profile: p === 'default' ? undefined : p, tab } })} />
            {a.available && can('restartGateway') && (
              <Menu
                title={t('Actions de la configuration')}
                trigger={<Ellipsis className="size-4" strokeWidth={1.5} />}
                triggerClass={ICON_BTN}
                items={[{
                  label: restart.running ? t('Redémarrage…') : t('Redémarrer la passerelle'), disabled: restart.running,
                  icon: <RefreshCw className={cx('size-4', restart.running && 'animate-spin')} strokeWidth={1.5} />,
                  onSelect: async () => { if (await ask(RESTART_CONFIRM)) restart.start(); },
                }]}
              />
            )}
          </div>
        )}
      />
      <div className="space-y-5 px-4 pb-14 md:px-8">
        <div className="empty:hidden">
          <ModuleNotice instanceId={inst} module="config" title={t('La configuration')} required={REQUIRED} optional={OPTIONAL} explainMissing />
        </div>
        {(needRestart || pendingPlatform) && !restart.running && !restart.done && can('restartGateway') && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-warn-soft px-3.5 py-2.5 text-[13.5px] text-warn">
            <span>{pendingPlatform && !needRestart ? t('Une plateforme attend un redémarrage de la passerelle.') : t('Certains changements ne comptent qu’après un redémarrage de la passerelle.')}</span>
            <Button onClick={async () => { if (await ask(RESTART_CONFIRM)) restart.start(); }}><RefreshCw className={ICON} strokeWidth={1.5} />{t('Redémarrer')}</Button>
          </div>
        )}
        <RestartStrip state={restart} />
        {a.available && tab && (
          <>
            <ConfigTabs tabs={tabs} tab={tab} onTab={(k) => go({ tab: k, key: undefined })}
              onFind={tabs.includes('reglages') && tab !== 'reglages' ? (text) => { setFind(text); go({ tab: 'reglages', key: undefined }); } : undefined} />
            {tab === 'modeles' && <ConfigModelsTab {...props} onKey={(key) => go({ tab: 'variables', key })} onProviders={() => go({ tab: 'fournisseurs', key: undefined })} />}
            {tab === 'fournisseurs' && <ConfigProviders {...props} onVariable={(key) => go({ tab: 'variables', key })} />}
            {tab === 'reglages' && <ConfigForm key={find} {...props} initialQuery={find} />}
            {tab === 'garde-fous' && <ConfigForm {...props} preset={GUARDRAILS} />}
            {tab === 'yaml' && <ConfigYaml {...props} />}
            {tab === 'variables' && <ConfigEnv key={search.key ?? ''} {...props} focusKey={search.key} />}
            {tab === 'mcp' && <ConfigMcp {...props} />}
            {tab === 'plugins' && (
              <ConfigPlugins inst={inst} can={(op) => pa.has('plugins', op)} onVariable={(key) => go({ tab: 'variables', key })} onRestart={() => setNeedRestart(true)} />
            )}
            {tab === 'plateformes' && <ConfigPlatforms {...props} />}
            {tab === 'historique' && <ConfigHistory {...props} />}
          </>
        )}
      </div>
    </Narrow>
  );
}

/**
 * One row: the tabs of every day, then « Plus » (the other sections and the settings search), then the « ? » of
 * the section shown. A section opened from « Plus » takes the place of its label, filled like a selected tab.
 */
function ConfigTabs({ tabs, tab, onTab, onFind }: {
  tabs: ConfigTab[]; tab: ConfigTab; onTab: (k: ConfigTab) => void; onFind?: (text: string) => void;
}) {
  const [text, setText] = useState('');
  const daily = DAILY.filter((k) => tabs.includes(k));
  const groups = MORE.map((g) => ({ ...g, tabs: g.tabs.filter((k) => tabs.includes(k)) })).filter((g) => g.tabs.length);
  const inMore = !daily.includes(tab);
  const term = TAB_TERM[tab];
  return (
    <div className="flex flex-wrap items-center gap-1" data-config-tabs>
      <div className="flex flex-wrap gap-1" role="tablist" aria-label={t('Sections de la configuration')}>
        {daily.map((k) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => onTab(k)} className={chipClass(tab === k)}>{tabLabel(k)}</button>
        ))}
      </div>
      {groups.length > 0 && (
        <Popover
          title={t('Autres sections')} placement="below" align="start" width={260}
          triggerClass={cx(chipClass(inMore), 'gap-1')}
          trigger={<span data-config-more>{inMore ? tabLabel(tab) : t('Plus')}<ChevronDown className="ml-1 inline size-3.5 align-[-2px]" strokeWidth={1.75} aria-hidden /></span>}
        >
          {(close) => (
            <div className="space-y-1">
              {onFind && (
                <form className="relative p-1" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { onFind(text.trim()); close(); } }}>
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" strokeWidth={1.5} />
                  <Input className="pl-8" placeholder={t('Chercher un réglage')} aria-label={t('Chercher un réglage')} value={text} onChange={(e) => setText(e.target.value)} />
                </form>
              )}
              {groups.map((g) => (
                <div key={g.key} data-config-group={g.key}>
                  <p className="meta px-2.5 pb-0.5 pt-1.5" aria-hidden>{g.label}</p>
                  {g.tabs.map((k) => (
                    <button key={k} type="button" role="menuitemradio" aria-checked={tab === k} onClick={() => { close(); onTab(k); }}
                      className={cx('flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm hover:bg-raised focus:bg-raised focus:outline-none',
                        tab === k && 'font-medium')}>
                      {tabLabel(k)}
                      {tab === k && <Check className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}
        </Popover>
      )}
      {term && <Hint id={term} className="ml-1 touch:ml-2" />}
    </div>
  );
}
