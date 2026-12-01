// Phones only: the pinned sessions at the top of the home page, above the examples (on a computer the list pane beside
// shows them). Same query as the list pane (AgentsPane, source « all », 200): no extra request once it has run.
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ChevronRight, Pin } from 'lucide-react';
import { api } from '../api';
import { t } from '../i18n';

export function PhonePinned({ inst }: { inst: string | null }) {
  const list = useQuery({ queryKey: ['sessions-list', inst, 'all', 200], queryFn: () => api.recentSessions(inst!, 200, 'all'), enabled: inst !== null, refetchOnWindowFocus: false });
  const pinned = (list.data?.sessions ?? []).filter((s) => s.pinned && s.kind === 'intendia' && s.workspace).slice(0, 5);
  if (pinned.length === 0) return null;
  return (
    <section className="w-full text-left md:hidden" aria-labelledby="phone-pinned" data-phone-pinned>
      <h2 id="phone-pinned" className="flex items-center gap-2 pb-1.5 text-sm font-semibold text-ink-soft">
        <Pin className="size-3.5 shrink-0 fill-current text-gold-ink" strokeWidth={1.75} />{t('Épinglées')}
      </h2>
      <ul className="divide-y divide-line border-y border-line">
        {pinned.map((s) => (
          <li key={s.id}>
            <Link to="/w/$slug/s/$sessionId" params={{ slug: s.workspace!, sessionId: s.id }} className="flex items-center gap-2 py-2.5 text-base">
              <span className="min-w-0 flex-1 truncate">{s.title}</span>
              <ChevronRight className="size-4 shrink-0 text-ink-faint" strokeWidth={1.5} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
