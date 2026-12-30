import type { Next, Returned, Started } from '@gimble/core';
import { transportChecks } from '@gimble/core/testkit';
import { type NextFunction, type Request, type Response, Router } from 'express';
import * as fc from 'fast-check';
import { afterEach, describe, expect, it } from 'vitest';
import { ExpressTransport, type ExpressTransportOptions } from '../../src/index.js';
import { application } from './application.js';

describe('the rules of a transport', () => {
  it.each(transportChecks)('$name', async ({ run }) => {
    await run(async ({ publicUrl, subpath, userId }) => {
      const { app, listen, close } = application();
      const find = async (request: Request) => userId(request.get('x-user'));
      return { transport: new ExpressTransport({ app, publicUrl, subpath, userId: find }), listen, close };
    });
  });
});

const publicUrl = 'https://app.example.com/crm';
const opened: ReturnType<typeof application>[] = [];

/** Starts an application with the transport of `make`. The core answers with `next` and notes what it gets. */
async function started(
  make: (app: ReturnType<typeof application>['app']) => Partial<ExpressTransportOptions>,
  next: Next = { url: 'https://login.example.com/', add: {} },
) {
  const { app, listen, close } = application();
  opened.push({ app, listen, close });
  const transport = new ExpressTransport({ app, publicUrl, subpath: null, userId: () => 'user-1', ...make(app) });
  const [starts, returns]: [Started[], Returned[]] = [[], []];
  transport.onSignInStarted(async (arrival) => {
    starts.push(arrival);
    return next;
  });
  transport.onSignInReturned(async (arrival) => {
    returns.push(arrival);
    return next;
  });
  await transport.start();
  const address = await listen();
  return {
    get: async (path: string) => fetch(address + path, { redirect: 'manual' }),
    starts,
    returns,
    transport,
    app,
  };
}

afterEach(async () => {
  for (const { close } of opened.splice(0)) await close();
});

describe('the Express transport', () => {
  it('reads the user in a router whose middleware ran first', async () => {
    const seen: string[] = [];
    const { get, starts } = await started((app) => {
      const router = Router();
      router.use((request: Request, _response: Response, next: NextFunction) => {
        seen.push(request.originalUrl);
        next();
      });
      app.use('/crm', router);
      return { app: router, subpath: '', userId: () => `user-${String(seen.length)}` };
    });
    await get('/crm/acme/sign-in/c-1');
    expect([seen, starts]).toEqual([['/crm/acme/sign-in/c-1'], [{ connector: 'acme', id: 'c-1', userId: 'user-1' }]]);
  });

  it('sends the browser to a page of the application that is given without a host', async () => {
    const { get } = await started(() => ({}), { url: '/settings?tab=crm#links', add: { connectionId: 'c-1' } });
    expect((await get('/crm/acme/return')).headers.get('location')).toBe('/settings?tab=crm&connectionId=c-1#links');
  });

  it('leaves every other address, and every address after stop, to the application', async () => {
    const { get, starts, transport, app } = await started(() => ({}));
    app.use((_request, response) => {
      response.send('of the application');
    });
    const others = ['/crm', '/crm/acme', '/crm/acme/sign-in', '/crm/acme/sign-in/c-1/more', '/acme/return'];
    for (const path of others) expect(await (await get(path)).text()).toBe('of the application');
    await transport.stop();
    expect(await (await get('/crm/acme/sign-in/c-1')).text()).toBe('of the application');
    expect(starts).toEqual([]);
  });

  it('passes on no values when the CRM gave none', async () => {
    const { get, returns } = await started(() => ({}));
    await get('/crm/acme/return');
    expect(returns).toEqual([{ connector: 'acme', userId: 'user-1', values: {} }]);
  });

  it('says what to do when no core uses it', async () => {
    const { app, listen, close } = application();
    opened.push({ app, listen, close });
    await new ExpressTransport({ app, publicUrl, subpath: null, userId: () => undefined }).start();
    const answer = await fetch(`${await listen()}/crm/acme/return`);
    expect([answer.status, await answer.text()]).toEqual([
      500,
      expect.stringContaining('Pass the transport to createCore'),
    ]);
  });

  it('has each route once when it is started again', async () => {
    const { get, starts, transport } = await started(() => ({}));
    await transport.stop();
    await transport.start();
    await get('/crm/acme/sign-in/c-1');
    expect(starts).toHaveLength(1);
  });

  it('gets the values of a CRM whatever the parser for queries is, and whatever they hold', async () => {
    const { get, returns, app } = await started(() => ({}));
    app.set('query parser', false);
    const values = fc.dictionary(fc.string({ unit: 'grapheme' }), fc.string({ unit: 'grapheme' }), { maxKeys: 4 });
    await fc.assert(
      fc.property(values, async (given) => {
        returns.length = 0;
        await get(`/crm/acme/return?${new URLSearchParams(Object.entries(given)).toString()}`);
        expect(returns[0]?.values).toEqual({ ...given });
      }),
      { seed: 20261230, numRuns: 100 },
    );
  });
});
