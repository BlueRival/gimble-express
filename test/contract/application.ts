import { once } from 'node:events';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import express, { type Express } from 'express';

const portOf = (address: AddressInfo | string | null) => (typeof address === 'object' ? address?.port : undefined);

/** An Express application for a test. It listens on a free port of this computer when it is told to. */
export function application() {
  const app: Express = express();
  // Express answers with the message of an error, and prints it unless its `env` is `test`.
  app.set('env', 'test');
  const open: Server[] = [];
  return {
    app,
    listen: async () => {
      const server = createServer(app).listen(0, '127.0.0.1');
      open.push(server);
      await once(server, 'listening');
      return `http://127.0.0.1:${String(portOf(server.address()))}`;
    },
    close: async () => {
      for (const server of open.splice(0)) {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
      }
    },
  };
}
