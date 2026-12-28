import { once } from 'node:events';
import { createServer, request as send, type Server } from 'node:http';
import { buffer } from 'node:stream/consumers';
import type { Caller, Server as Gimble } from '@gimble/server';
import express from 'express';
import * as fc from 'fast-check';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { routes } from '../../src/index.js';

const caller: Caller = { user: 'user-1', group: 'customer-1' };
const handle = vi.fn<Gimble['handle']>(async (request) => new Response(await request.arrayBuffer()));
let server: Server;

beforeAll(async () => {
  const app = express().use(
    '/crm',
    routes({ handle }, () => caller),
  );
  server = createServer(app).listen(0, '127.0.0.1');
  await once(server, 'listening');
});

afterAll(() => {
  server.closeAllConnections();
  server.close();
});

/** Sends the path as it is, which `fetch` would tidy first. */
async function post(path: string, { header, body }: { header: string; body: Uint8Array }) {
  const address = server.address();
  const port = typeof address === 'object' ? address?.port : undefined;
  const sent = send({ host: '127.0.0.1', port, path, method: 'POST', headers: { 'x-signature': header } });
  const answered = new Promise<Buffer>((resolve, reject) => {
    sent.on('error', reject).on('response', (answer) => {
      buffer(answer).then(resolve, reject);
    });
  });
  sent.end(body);
  return answered;
}

describe('routes', () => {
  it('passes any path, query, header and body on unchanged, always to localhost', async () => {
    const path = fc.tuple(fc.webPath(), fc.webQueryParameters()).map(([rest, query]) => `/crm${rest}?${query}`);
    const header = fc.string({ minLength: 1 }).map((text) => encodeURIComponent(text));
    const request = fc.record({ header, body: fc.uint8Array({ maxLength: 200 }) });
    await fc.assert(
      fc.property(path, request, async (at, given) => {
        handle.mockClear();
        const answer = await post(at, given);
        const got = handle.mock.calls[0]?.[0];
        expect(got?.url).toBe(new URL(`http://localhost${at}`).href);
        expect(got?.headers.get('x-signature')).toBe(given.header);
        expect(new Uint8Array(answer)).toEqual(new Uint8Array(given.body));
      }),
      { seed: 20261226, numRuns: 200 },
    );
  });
});
