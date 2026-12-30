import { UsageError } from '@gimble/core';
import { Router } from 'express';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { addressesOf, withValues } from '../../src/addresses.js';
import { ExpressTransport } from '../../src/index.js';

describe('the addresses', () => {
  it('are the same with and without a slash at the end of publicUrl', () => {
    const [plain, slashed] = ['https://a.example/crm', 'https://a.example/crm/'].map((publicUrl) =>
      addressesOf({ publicUrl, subpath: null }),
    );
    expect(plain?.signInUrl('acme', 'c-1')).toBe('https://a.example/crm/acme/sign-in/c-1');
    expect(slashed?.returnUrl('acme')).toBe(plain?.returnUrl('acme'));
    expect(slashed?.path).toBe('/crm');
    expect(addressesOf({ publicUrl: 'https://a.example', subpath: null }).path).toBe('');
  });

  it.each([
    'app.example.com/crm',
    '/crm',
    '',
    'ftp://a.example/crm',
    'https://a.example/crm?a=1',
    'https://a.example/#b',
  ])('refuse the publicUrl "%s"', (publicUrl) => {
    const make = () => new ExpressTransport({ app: Router(), publicUrl, subpath: null, userId: () => undefined });
    expect(make).toThrow(UsageError);
  });

  it('refuse a subpath that does not start with a slash', () => {
    expect(() => addressesOf({ publicUrl: 'https://a.example/crm', subpath: 'crm' })).toThrow(UsageError);
  });
});

describe('the values that are added to an address', () => {
  it('leave the address as it is, and arrive as they were given', async () => {
    const given = fc.dictionary(fc.string({ minLength: 1 }), fc.string(), { maxKeys: 3 });
    await fc.assert(
      fc.property(fc.webUrl({ withQueryParameters: true, withFragments: true }), given, (url, add) => {
        const [before = '', fragment] = url.split('#');
        const made = withValues(url, add);
        expect(made.startsWith(before)).toBe(true);
        expect(made.split('#')[1]).toBe(fragment);
        const added = [...new URL(made).searchParams].slice([...new URL(url).searchParams].length);
        expect(added).toEqual(Object.entries(add));
      }),
      { seed: 20261230, numRuns: 200 },
    );
  });
});
