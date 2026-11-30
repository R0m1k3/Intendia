// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { setRunDetails } from './runDetails';

// read() is private: the stored value is what the hook reads
const stored = () => localStorage.getItem('intendia-run-details');

describe('« Détails techniques » setting', () => {
  beforeEach(() => localStorage.clear());
  it('on by default: nothing stored', () => {
    expect(stored()).toBeNull();
  });
  it('switched off is stored as 0, switched back on removes it', () => {
    setRunDetails(false);
    expect(stored()).toBe('0');
    setRunDetails(true);
    expect(stored()).toBeNull();
  });
});
