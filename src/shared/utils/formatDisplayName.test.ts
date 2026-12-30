import { describe, expect, it } from '@jest/globals';

import { formatDisplayName } from './formatDisplayName';

describe('formatDisplayName', () => {
  it('normalizes whitespace and capitalization', () => {
    expect(formatDisplayName('  rKi   it   ridwan ')).toBe('Rki It Ridwan');
  });
});
