// Kept apart from the « Accès » page: the session page reads it too, without loading that page.
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import { compatPoll } from '../components/availability';

/** `socket.vault` of the instance's compatibility report: true, false, or undefined (not checked yet). */
export function useVaultAvailable(inst: string): boolean | undefined {
  const compat = useQuery({
    queryKey: ['compat'], queryFn: api.compat,
    refetchInterval: (q) => compatPoll(q.state.data?.reports.find((r) => r.instanceId === inst)),
  });
  const report = compat.data?.reports.find((r) => r.instanceId === inst);
  return report?.socket?.vault;
}
