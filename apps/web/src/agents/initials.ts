// Agent avatars: initials, and the legacy colours (only the colour picker of agents/look.tsx still offers them).

/** Avatar colours of the agents (white initial on them), picked from the name: same agent, same colour everywhere. */
export const AGENT_COLORS = ['#f26d0d', '#2f6fdb', '#1f8a5b', '#8b5cf6', '#d63a6f', '#0f8fa3', '#b7791f', '#5b6472'] as const;

export function agentColor(name: string): string {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return AGENT_COLORS[h % AGENT_COLORS.length] ?? AGENT_COLORS[0];
}

/** One or two letters for the avatar: « default » → « D », « veille-prix » → « VP ». */
export function agentInitials(name: string): string {
  const parts = name.split(/[-_.\s]+/).filter(Boolean);
  const letters = parts.length > 1 ? `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}` : name.slice(0, 1);
  return letters.toUpperCase();
}
