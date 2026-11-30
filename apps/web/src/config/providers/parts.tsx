import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Copy, ExternalLink, KeyRound, Plus, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { api, ApiError, type ConnectPoll, type CustomProvider, type ProviderAccount, type ProviderKey } from '../../api';
import { ask } from '../../components/Dialog';
import { toast } from '../../components/Toast';
import { Button, copyText, cx, ErrorText, Input, Mark } from '../../components/ui';
import { configKey, ICON, SELECT } from '../common';
import { loadConnect, nextPollDelay, resumable, saveConnect, type PendingConnect } from '../connect-state';
import { displayName } from '../provider-names';
import { locale, t } from '../../i18n';
import { T } from '../../i18n/T';

/**
 * Pieces of the Fournisseurs tab shared by the catalogue cards and the fallback panels (Hermes without the list):
 * one subscription row (device-code login, Anthropic token, command to run), one API key row, the key form.
 */

export type Refresh = () => Promise<unknown>;

type Ended = { provider: string; status: string; error: string | null; model: string | null };

const ENDED_TEXT: Record<string, string> = {
  denied: t('La connexion a été refusée.'),
  expired: t('Le code a expiré ou la session n’existe plus. Recommencez.'),
  cancelled: t('Connexion annulée.'),
  error: t('La connexion a échoué.'),
};

/** Logins of one agent: one at a time, kept in the tab (`connect-state`) so that it resumes after a reload. */
export function useAccountActions(inst: string, profile: string, refresh: Refresh) {
  const [pending, setPending] = useState<PendingConnect | null>(() => {
    const saved = loadConnect(inst, profile);
    return resumable(saved) ? saved : null;
  });
  const [ended, setEnded] = useState<Ended | null>(null);
  const keep = (p: PendingConnect | null) => { setPending(p); saveConnect(inst, profile, p); };

  const start = useMutation({
    mutationFn: (provider: string) => api.connectProvider(inst, profile, provider),
    onSuccess: (s, provider) => {
      setEnded(null);
      keep({ provider, sessionId: s.sessionId, userCode: s.userCode, verificationUrl: s.verificationUrl, pollInterval: s.pollInterval, expiresIn: s.expiresIn, startedAt: Date.now() });
    },
  });
  const disconnect = useMutation({
    mutationFn: (provider: string) => api.disconnectProvider(inst, profile, provider),
    onSuccess: () => refresh(),
  });
  const finish = (provider: string, r: ConnectPoll) => {
    keep(null);
    setEnded({ provider, ...r });
    if (r.status === 'approved') void refresh();
  };
  return { pending, ended, start, disconnect, finish };
}
export type AccountActions = ReturnType<typeof useAccountActions>;

/** One subscription: its state, Connecter / Déconnecter, the Anthropic token, or the command to run on Hermes's machine. */
export function AccountRow({ inst, profile, account: a, actions, can, refresh, onRestart }: {
  inst: string; profile: string; account: ProviderAccount; actions: AccountActions; can: (op: string) => boolean; refresh: Refresh; onRestart: () => void;
}) {
  const { pending, ended, start, disconnect, finish } = actions;
  const { name, hermes } = displayName(a.id, a.name);
  const isAnthropic = a.id === 'anthropic';
  return (
    <div className="px-4 py-3" data-account={a.id}>
      <div className="flex flex-wrap items-center gap-3">
        <Mark state={a.connected ? 'full' : 'unavailable'} />
        <div className="min-w-0 flex-1">
          <span className="block text-sm font-medium">{name}</span>
          {hermes && <span className="block text-[11.5px] text-ink-faint">{t('Dans Hermes : {name}', { name: hermes })}</span>}
          <span className="block text-xs text-ink-faint">
            {isAnthropic ? anthropicState(a)
              : a.connected ? t('Connecté') : a.flow === 'external' ? t('Non connecté — à faire sur la machine d’Hermes') : t('Non connecté')}
            {a.connected && a.expiresAt && <> · {t('jeton valable jusqu’au {date}', { date: formatDate(a.expiresAt) })}</>}
          </span>
        </div>
        {a.docsUrl && (
          <a href={a.docsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-ink-soft hover:text-ink">
            {t('Documentation')}<ExternalLink className="size-3" strokeWidth={1.5} />
          </a>
        )}
        {a.flow === 'device_code' && !a.connected && can('oauthStart') && pending?.provider !== a.id && (
          <Button className="h-8" disabled={pending !== null || start.isPending} onClick={() => start.mutate(a.id)}>
            {start.isPending && start.variables === a.id ? t('Connexion…|fournisseur') : t('Connecter')}
          </Button>
        )}
        {a.connected && a.disconnectable && can('oauthDisconnect') && (
          <Button variant="ghost" className="h-8" disabled={disconnect.isPending}
            onClick={async () => {
              if (await ask({ title: t('Déconnecter {name} ?', { name }), message: t('Le chat ne pourra plus utiliser ses modèles.'), confirmLabel: t('Déconnecter'), danger: true })) disconnect.mutate(a.id);
            }}>
            {t('Déconnecter')}
          </Button>
        )}
      </div>
      {isAnthropic && (
        <AnthropicToken inst={inst} profile={profile} account={a} canWrite={can('putEnv') && can('env')} canRemove={can('deleteEnv') && can('env')}
          refresh={refresh} onRestart={onRestart} />
      )}
      {!isAnthropic && a.flow === 'external' && !a.connected && a.cliCommand && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <code className="rounded-md bg-raised px-2 py-1 font-mono text-[12.5px]">{a.cliCommand}</code>
          <Button variant="ghost" className="h-7 px-2" aria-label={t('Copier la commande')} onClick={() => void copyText(a.cliCommand!, t('Commande'))}>
            <Copy className={ICON} strokeWidth={1.5} />
          </Button>
        </div>
      )}
      {a.connected && a.disconnectHint && !a.disconnectable && <p className="mt-1 text-xs text-ink-faint">{a.disconnectHint}</p>}
      {pending?.provider === a.id && (
        <Connecting key={pending.sessionId} inst={inst} profile={profile} pending={pending} name={name}
          onEnd={(r) => finish(a.id, r)} canCancel={can('oauthCancel')} />
      )}
      {ended?.provider === a.id && <EndedLine ended={ended} name={name} onRetry={can('oauthStart') ? () => start.mutate(a.id) : undefined} />}
      {start.isError && start.variables === a.id && <div className="mt-2"><ErrorText error={start.error} /></div>}
      {disconnect.isError && disconnect.variables === a.id && <div className="mt-2"><ErrorText error={disconnect.error} /></div>}
    </div>
  );
}

function anthropicState(a: ProviderAccount): string {
  if (a.via === 'token') return t('Jeton d’abonnement enregistré');
  if (a.via === 'hermes') return t('Connecté (connexion faite sur la machine d’Hermes)');
  if (a.via === 'api_key') return t('Pas d’abonnement : une clé d’API Anthropic est utilisée, payée à l’usage (voir Clés d’API)');
  return a.connected ? t('Connecté') : t('Non connecté');
}

const SETUP_COMMAND = 'claude setup-token';

/**
 * Anthropic: Hermes offers no browser login (on purpose). Its documented way without a terminal on its machine: the
 * user runs `claude setup-token` (Anthropic's own Claude Code client) on their computer and pastes the token, which
 * Hermes keeps in ANTHROPIC_TOKEN. The token is never shown again.
 */
function AnthropicToken({ inst, profile, account, canWrite, canRemove, refresh, onRestart }: {
  inst: string; profile: string; account: ProviderAccount; canWrite: boolean; canRemove: boolean; refresh: Refresh; onRestart: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [token, setToken] = useState('');
  const [left, setLeft] = useState<string[]>([]);
  const save = useMutation({
    mutationFn: async () => {
      try {
        return await api.setAnthropicToken(inst, profile, token);
      } catch (err) {
        if (!(err instanceof ApiError) || err.status !== 409 || (err.data as { code?: string } | undefined)?.code !== 'api_key_present') throw err;
        const ok = await ask({
          title: t('Supprimer la clé d’API Anthropic ?'),
          message: t('Une clé d’API Anthropic (ANTHROPIC_API_KEY) est définie et Hermes la préfère au jeton. Elle sera supprimée : ce n’est pas annulable.'),
          confirmLabel: t('Supprimer la clé et enregistrer'), danger: true,
        });
        if (!ok) return null;
        return api.setAnthropicToken(inst, profile, token, true);
      }
    },
    onSuccess: (r) => {
      // null: the replacement of the API key was declined, nothing was saved
      if (r === null) return;
      toast(t('Enregistré'));
      setToken(''); setOpen(false); setLeft([]);
      if (r.restartNeeded) onRestart();
      void refresh();
    },
  });
  const remove = useMutation({
    meta: { done: t('Supprimé') },
    mutationFn: () => api.removeAnthropicToken(inst, profile),
    onSuccess: (r) => { setLeft(r.left); if (r.restartNeeded) onRestart(); void refresh(); },
  });

  const leftLine = left.length > 0 && (
    <p className="text-xs text-bad" data-token-left>
      {t('Pas supprimé : {list}. Cette variable est sans doute définie hors du fichier .env d’Hermes (environnement du conteneur, gestionnaire de secrets) : retirez-la là-bas, puis redémarrez la passerelle.', { list: left.join(', ') })}
    </p>
  );
  if (account.via === 'token') {
    return (
      <div className="mt-2 space-y-2">
        {leftLine}
        {canRemove && (
          <Button variant="ghost" className="h-8" disabled={remove.isPending}
            onClick={async () => {
              if (await ask({ title: t('Retirer le jeton d’abonnement ?'), message: t('Le chat ne pourra plus utiliser votre abonnement Claude. Redémarrez ensuite la passerelle : elle garde le jeton jusque-là.'), confirmLabel: t('Retirer'), danger: true })) remove.mutate();
            }}>
            {t('Retirer le jeton')}
          </Button>
        )}
        {remove.isError && <ErrorText error={remove.error} />}
      </div>
    );
  }
  if (account.connected && account.via !== 'api_key') {
    return left.length > 0 ? <div className="mt-2">{leftLine}</div> : null;
  }
  return (
    <div className="mt-2 space-y-2">
      {leftLine}
      {!open && canWrite && (
        <Button className="h-8" onClick={() => setOpen(true)}>{t('Connecter avec un jeton d’abonnement')}</Button>
      )}
      {open && (
        <form className="space-y-3 rounded-xl border border-line bg-raised/50 p-4" data-anthropic-token
          onSubmit={(e) => { e.preventDefault(); if (token.trim()) save.mutate(); }}>
          <ol className="list-decimal space-y-2 pl-5 text-sm">
            <li>
              {t('Sur votre ordinateur, avec Claude Code installé, lancez :')}
              <span className="ml-2 inline-flex items-center gap-1">
                <code className="rounded-md bg-sheet px-2 py-0.5 font-mono text-[12.5px]">{SETUP_COMMAND}</code>
                <Button type="button" variant="ghost" className="h-7 px-2" aria-label={t('Copier la commande')} onClick={() => void copyText(SETUP_COMMAND, t('Commande'))}>
                  <Copy className={ICON} strokeWidth={1.5} />
                </Button>
              </span>
              <span className="block text-xs text-ink-faint">{t('Une page de connexion à votre compte Claude s’ouvre dans le navigateur ; à la fin, la commande affiche un jeton qui commence par sk-ant-oat.')}</span>
            </li>
            <li>
              {t('Collez ce jeton ici :')}
              <Input type="password" autoComplete="off" spellCheck={false} aria-label={t('Jeton d’abonnement Anthropic')} placeholder="sk-ant-oat…"
                className="mt-1 w-full font-mono" value={token} onChange={(e) => setToken(e.target.value)} />
            </li>
          </ol>
          <p className="text-xs text-ink-soft">
            {t('Hermes indique qu’Anthropic décompte cet usage de l’abonnement en crédits d’usage supplémentaire (Extra Usage). Le jeton de claude setup-token est un jeton longue durée ; Intendia le donne à Hermes et ne l’affiche plus jamais.')}
          </p>
          {save.isError && <ErrorText error={save.error} />}
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" disabled={!token.trim() || save.isPending}>{save.isPending ? t('Enregistrement…') : t('Enregistrer le jeton')}</Button>
            <Button type="button" variant="ghost" onClick={() => { setOpen(false); setToken(''); save.reset(); }}>{t('Annuler')}</Button>
          </div>
        </form>
      )}
      {account.cliCommand && (
        <p className="text-xs text-ink-faint"><T k="Ou, sur la machine d’Hermes : {command}" vars={{ command: <code className="font-mono">{account.cliCommand}</code> }} /></p>
      )}
    </div>
  );
}

/** A login waiting for its validation on the provider's site; polls Intendia until Hermes says how it ended. */
function Connecting({ inst, profile, pending, name, onEnd, canCancel }: {
  inst: string; profile: string; pending: PendingConnect; name: string; onEnd: (r: ConnectPoll) => void; canCancel: boolean;
}) {
  const [problem, setProblem] = useState<unknown>(null);
  const [cancelling, setCancelling] = useState(false);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  useEffect(() => {
    let stop = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = async () => {
      if (!resumable(pending)) { onEndRef.current({ status: 'expired', error: null, model: null }); return; }
      try {
        const r = await api.pollConnect(inst, profile, pending.provider, pending.sessionId);
        if (stop) return;
        setProblem(null);
        if (r.status !== 'pending') { onEndRef.current(r); return; }
      } catch (err) {
        if (stop) return;
        setProblem(err);
      }
      timer = setTimeout(() => void tick(), nextPollDelay(pending.pollInterval));
    };
    timer = setTimeout(() => void tick(), nextPollDelay(pending.pollInterval));
    // leaving the tab only stops the polling: the login goes on in Hermes and is resumed on return
    return () => { stop = true; clearTimeout(timer); };
  }, [inst, profile, pending]);

  const cancel = async () => {
    setCancelling(true);
    try {
      await api.cancelConnect(inst, profile, pending.sessionId);
      onEndRef.current({ status: 'cancelled', error: null, model: null });
    } catch (err) {
      setProblem(err);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="mt-3 space-y-3 rounded-xl border border-line bg-raised/50 p-4" data-connecting={pending.provider}>
      <p className="text-sm">{t('Ouvrez la page de validation de {name}, connectez-vous et saisissez ce code :', { name })}</p>
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-lg border border-line bg-sheet px-3 py-1.5 font-mono text-xl tracking-widest" data-user-code>{pending.userCode}</span>
        <Button variant="ghost" className="h-8 px-2" aria-label={t('Copier le code')} onClick={() => void copyText(pending.userCode, t('Code'))}>
          <Copy className={ICON} strokeWidth={1.5} />
        </Button>
        <a href={pending.verificationUrl} target="_blank" rel="noreferrer"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-accent px-3 text-sm font-medium text-on-accent hover:bg-accent-strong">
          {t('Ouvrir la page de validation')}<ExternalLink className={ICON} strokeWidth={1.5} />
        </a>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-ink-faint">{t('En attente de la validation… Vous pouvez quitter cet onglet, la connexion continue.')}</span>
        {canCancel && <Button variant="ghost" className="h-8" disabled={cancelling} onClick={() => void cancel()}>{t('Annuler')}</Button>}
      </div>
      {problem !== null && <ErrorText error={problem} />}
    </div>
  );
}

function EndedLine({ ended, name, onRetry }: { ended: Ended; name: string; onRetry?: () => void }) {
  if (ended.status === 'approved') {
    return (
      <p className="mt-2 rounded-lg bg-ok-soft px-3 py-2 text-sm text-ok" role="status">
        {t('{name} est connecté : ses modèles sont proposés dans le chat.', { name })}
        {ended.model && <> <T k="Hermes a aussi choisi le modèle principal : {model}." vars={{ model: <span className="font-mono">{ended.model}</span> }} /></>}
      </p>
    );
  }
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg bg-bad-soft px-3 py-2 text-sm text-bad" role="status">
      <span className="flex-1">{ENDED_TEXT[ended.status] ?? t('La connexion s’est arrêtée ({status}).', { status: ended.status })}{ended.error && <> {ended.error}</>}</span>
      {onRetry && <Button className="h-7" onClick={onRetry}>{t('Recommencer')}</Button>}
    </div>
  );
}

function formatDate(v: string): string {
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? v : d.toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' });
}

export function KeyRow({ inst, profile, k, name, canRemove, canDeleteEnv, endpoints, refresh, onVariable }: {
  inst: string; profile: string; k: ProviderKey; name: string; canRemove: boolean; canDeleteEnv: boolean; endpoints: CustomProvider[];
  refresh: Refresh; onVariable?: (key: string) => void;
}) {
  const qc = useQueryClient();
  const remove = useMutation({ meta: { done: t('Supprimé') }, mutationFn: () => api.removeProviderKey(inst, profile, k.provider, k.id), onSuccess: () => refresh() });
  const variable = k.source.startsWith('env:') ? k.source.slice(4) : null;
  // the variable is deleted from Hermes's .env; still listed after a reload = set outside Hermes (container env)
  const [tried, setTried] = useState(false);
  const dropEnv = useMutation({
    mutationFn: () => api.deleteEnv(inst, profile, variable!),
    onSettled: async () => { setTried(true); await refresh(); },
  });
  const askDropEnv = async () => {
    if (!variable) return;
    const users = endpoints.filter((e) => e.key?.kind === 'env' && e.key.name === variable).map((e) => e.name);
    const main = qc.getQueryData<{ main: { provider: string } }>(configKey(inst, profile, 'models'))?.main.provider;
    const still = [...users.map((u) => t('l’endpoint {name}', { name: u })), ...(main === k.provider ? [t('le modèle principal')] : [])];
    const ok = await ask({
      title: t('Retirer la clé {label} ?', { label: k.label }),
      message: t('La variable {name} sera supprimée du fichier .env d’Hermes. Ce n’est pas annulable : il faudra ressaisir la clé.', { name: variable })
        + (still.length ? ` ${t('Elle sert encore à : {list}.', { list: still.join(', ') })}` : ''),
      confirmLabel: t('Retirer'), danger: true,
    });
    if (ok) dropEnv.mutate();
  };
  return (
    <li className="py-2" data-key={k.id}>
      <div className="flex flex-wrap items-center gap-3">
        <KeyRound className="size-4 text-ink-faint" strokeWidth={1.5} />
        <div className="min-w-0 flex-1">
          <span className="block truncate text-sm">{k.label}</span>
          <span className="block text-xs text-ink-faint">
            {variable ? <T k="Clé de la variable {name}" vars={{ name: <span className="font-mono">{variable}</span> }} /> : k.source === 'manual' ? t('Ajoutée à la main') : k.source}
            {k.lastStatus && <> · {t('dernier état : {status}', { status: k.lastStatus })}</>}
          </span>
        </div>
        {variable && onVariable && <Button variant="ghost" className="h-8" onClick={() => onVariable(variable)}>{t('Voir la variable')}</Button>}
        {variable && canDeleteEnv && (
          <Button variant="ghost" className="h-8 px-2" aria-label={t('Retirer la clé {label}', { label: k.label })} disabled={dropEnv.isPending} onClick={() => void askDropEnv()}>
            <Trash2 className={ICON} strokeWidth={1.5} />
          </Button>
        )}
        {k.source === 'manual' && canRemove && (
          <Button variant="ghost" className="h-8 px-2" aria-label={t('Retirer la clé {label}', { label: k.label })} disabled={remove.isPending}
            onClick={async () => {
              if (await ask({ title: t('Retirer la clé {label} ?', { label: k.label }), message: t('Hermes ne pourra plus l’utiliser pour {name}.', { name }), confirmLabel: t('Retirer'), danger: true })) remove.mutate();
            }}>
            <Trash2 className={ICON} strokeWidth={1.5} />
          </Button>
        )}
      </div>
      {tried && !dropEnv.isError && (
        <p className="mt-1 text-xs text-ink-soft">{t('Cette variable est définie hors d’Hermes (environnement du conteneur) : retirez-la là où elle est posée.')}</p>
      )}
      <ErrorText error={remove.error ?? dropEnv.error} />
    </li>
  );
}

/** `provider` given (a catalogue card): no provider list, the key goes to that provider. */
export function AddKey({ inst, profile, providers, provider: fixed, refresh }: {
  inst: string; profile: string; providers: { slug: string; name: string }[]; provider?: string; refresh: Refresh;
}) {
  const [open, setOpen] = useState(false);
  const [chosen, setProvider] = useState('');
  const provider = fixed ?? chosen;
  const [label, setLabel] = useState('');
  const [key, setKey] = useState('');
  const add = useMutation({
    meta: { done: t('Ajouté') },
    mutationFn: () => api.addProviderKey(inst, profile, { provider, apiKey: key.trim(), label: label.trim() || undefined }),
    // the key field is emptied after a success as after a failure: the value is never kept on screen
    onSettled: () => setKey(''),
    onSuccess: async () => { setLabel(''); setOpen(false); await refresh(); },
  });
  if (!open) return <Button onClick={() => setOpen(true)}><Plus className={ICON} strokeWidth={1.5} />{t('Ajouter une clé d’API')}</Button>;
  return (
    <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); if (provider && key.trim()) add.mutate(); }}>
      <div className="flex flex-wrap gap-2">
        {fixed === undefined && (
          <select className={cx(SELECT, 'w-56')} value={provider} onChange={(e) => setProvider(e.target.value)} aria-label={t('Fournisseur')}>
            <option value="">{t('Fournisseur…')}</option>
            {providers.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
          </select>
        )}
        <Input className="w-48" placeholder={t('Libellé (facultatif)')} maxLength={80} value={label} onChange={(e) => setLabel(e.target.value)} aria-label={t('Libellé')} />
        <Input type="password" autoComplete="off" className="min-w-64 flex-1 font-mono text-[12.5px]" placeholder={t('Clé d’API')} value={key}
          onChange={(e) => setKey(e.target.value)} aria-label={t('Clé d’API')} />
      </div>
      <div className="flex gap-2">
        <Button variant="primary" type="submit" disabled={!provider || !key.trim() || add.isPending}>{add.isPending ? t('Ajout…') : t('Ajouter')}</Button>
        <Button variant="ghost" type="button" onClick={() => { setOpen(false); setKey(''); add.reset(); }}>{t('Annuler')}</Button>
      </div>
      <ErrorText error={add.error} />
    </form>
  );
}
