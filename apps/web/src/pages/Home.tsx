import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { useCallback, useState } from 'react';
import { api } from '../api';
import { configKey } from '../config/common';
import { Panel } from '../components/ui';
import { Ask } from '../home/Ask';
import { Examples, FirstSteps } from '../home/Start';
import { usePhone } from '../components/usePhone';
import { useCurrentInstance } from '../instance/current';
import { InstancePick } from '../chat/InstancePick';
import { t } from '../i18n';

/**
 * Screen of the session list when no session is open: an empty chat, the box to write at the bottom like in a session
 * (Michael, 2026-11-12: no status or cron cards here; the instance state is on /etat, the crons on /crons).
 * Phones: the « Sessions » tab opens on the list (below, InboxLayout); this page then only keeps what blocks the work
 * (no model, no instance, no folder). The full page comes back with ?nouvelle=1 (« Demander à Hermes », a failed
 * « Nouvelle session »).
 */
export function HomePage() {
  const instances = useQuery({ queryKey: ['instances'], queryFn: api.instances });
  const { id, instance, select } = useCurrentInstance();
  const [attached, setAttached] = useState(0);
  // an example request picked on the empty page: put in the message box (n: the same one can be picked again)
  const [example, setExample] = useState<{ text: string; n: number } | null>(null);
  // same key as the layout's rail: no extra request
  const overview = useQuery({ queryKey: ['crons-overview'], queryFn: () => api.cronsOverview(), staleTime: 60_000 });
  const workspaces = useQuery({ queryKey: ['workspaces'], queryFn: api.workspaces });
  const search = useSearch({ from: '/app/inbox/' });
  const navigate = useNavigate();
  const list = instances.data?.instances ?? [];
  const ws = (workspaces.data?.workspaces ?? []).filter((w) => w.instanceId === id);
  const pickable = list.map((i) => ({ id: i.id, label: i.label, workspaces: (workspaces.data?.workspaces ?? []).filter((w) => w.instanceId === i.id).length }));
  const phone = usePhone();
  // phones keep ?nouvelle=1 while writing: without it the page folds back to the list
  const writing = !phone || search.nouvelle === 1;
  const focused = useCallback(() => { if (!phone) void navigate({ to: '/', search: {}, replace: true }); }, [navigate, phone]);
  // no main model on the current instance: the setup was skipped (model/info only: never writes; error → nothing)
  const info = useQuery({ queryKey: configKey(id ?? '', 'default', 'model-info'), queryFn: () => api.modelInfo(id!), enabled: Boolean(id), retry: false, staleTime: 60_000 });

  return (
    <div data-home className={writing ? 'flex min-h-[calc(100dvh-3.75rem-env(safe-area-inset-bottom))] flex-col md:min-h-[var(--content-h)]' : 'flex flex-col'}>
      {id && info.isSuccess && !info.data.model && (
        <div className="px-4 pt-4 md:px-8" data-finish-setup>
          <div className="mx-auto flex max-w-[920px] flex-wrap items-center gap-3 rounded-xl border border-warn/40 bg-warn-soft/40 px-4 py-3 text-sm">
            <span className="min-w-0 flex-1">{instance && list.length > 1 ? t('L’agent de {label} n’a pas de modèle principal : il ne pourra pas répondre.', { label: instance.label }) : t('L’agent n’a pas de modèle principal : il ne pourra pas répondre.')}</span>
            <Link to="/installation/fournisseur" search={{ inst: id }}
              className="inline-flex h-[34px] items-center rounded-lg border border-accent-strong bg-accent px-3.5 text-sm font-medium text-on-accent transition-colors hover:bg-accent-strong">
              {t('Terminer l’installation')}
            </Link>
          </div>
        </div>
      )}
      <div className={writing ? 'flex flex-1 flex-col items-center justify-center px-4 py-10 text-center max-md:justify-start max-md:py-5' : 'flex flex-col items-center px-4 py-5 text-center empty:hidden'}>
        {/* where the first message goes; outside the branches below, so it stays when the instance has no workspace */}
        {writing && workspaces.isSuccess && pickable.length > 1 && (
          <div className="mb-5"><InstancePick value={id} instances={pickable} allowEmpty disabled={attached > 0} onPick={select} /></div>
        )}
        {instances.isSuccess && list.length === 0 ? (
          <Panel>
            <p className="text-sm text-ink-soft">{t('Intendia n’est relié à aucune instance Hermes pour l’instant')}</p>
            <Link
              to={instances.data.declarative ? '/reglages' : '/installation'}
              className="mt-4 inline-flex h-[34px] items-center rounded-lg border border-accent-strong bg-accent px-3.5 text-sm font-medium text-on-accent transition-colors hover:bg-accent-strong"
            >
              {t('Ajouter une instance')}
            </Link>
          </Panel>
        ) : workspaces.isSuccess && list.length > 0 && ws.length === 0 ? (
          <Panel>
            <p className="text-base">{instance && list.length > 1 ? t('Commencez par un dossier sur {label}', { label: instance.label }) : t('Commencez par un dossier')}</p>
            <p className="mt-1 text-sm text-ink-soft">{t('Un dossier partagé avec l’agent, ses consignes et ses sessions de travail')}</p>
            <Link to="/w" className="mt-4 inline-flex h-[34px] items-center rounded-lg border border-accent-strong bg-accent px-3.5 text-sm font-medium text-on-accent transition-colors hover:bg-accent-strong">
              {t('Créer un dossier')}
            </Link>
          </Panel>
        ) : !writing ? null : (
          <div className="flex w-full max-w-[680px] flex-col items-center" data-start>
            <h1 className="title-engraved text-balance text-[26px] leading-tight max-md:mt-7">{t('Que voulez-vous faire ?')}</h1>
            <p className="mt-2 text-sm text-ink-soft">
              {instance && list.length > 1 ? t('Nouvelle session sur {label} : écrivez votre demande en bas, ou partez d’un exemple.', { label: instance.label }) : t('Écrivez votre demande en bas, ou partez d’un exemple.')}
            </p>
            <Examples onPick={(text) => setExample({ text, n: Date.now() })} />
            <FirstSteps facts={{
              model: info.isSuccess ? Boolean(info.data.model) : null,
              folders: ws.length,
              sessions: ws.reduce((n, w) => n + (w.sessionCount ?? 0), 0),
              schedules: overview.data ? overview.data.crons.filter((c) => c.instanceId === id).length : null,
            }} />
          </div>
        )}
      </div>
      {writing && list.length > 0 && ws.length > 0 && (
        <div className="sticky bottom-0 bg-sheet px-4 pt-3 pb-[calc(1rem+var(--approval-bar,0px))] md:bg-transparent md:bg-linear-to-t md:from-sheet md:from-70% md:to-transparent md:px-8 md:pt-4 md:pb-4">
          <div className="mx-auto max-w-[920px]">
            <Ask key={id} workspaces={ws} focus={search.nouvelle === 1} onFocused={focused} onAttachmentsChange={setAttached} example={example} onExampleUsed={() => setExample(null)} />
          </div>
        </div>
      )}
    </div>
  );
}
