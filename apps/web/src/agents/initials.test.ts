import { expect, it } from 'vitest';
import { agentColor, agentInitials } from './initials';

it('avatar: stable colour, initials', () => {
  expect(agentColor('veille')).toBe(agentColor('veille'));
  expect(agentInitials('default')).toBe('D');
  expect(agentInitials('veille-prix')).toBe('VP');
});
