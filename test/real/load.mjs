import { routes } from '@gimble/express';
import express from 'express';

const server = express();
server.use(
  '/crm',
  routes({ handle: async () => new Response(null, { status: 204 }) }, () => undefined),
);
console.log('Loaded with import.');
