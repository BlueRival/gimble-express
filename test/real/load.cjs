const { routes } = require('@gimble/express');
const express = require('express');

const server = express();
server.use(
  '/crm',
  routes({ handle: async () => new Response(null, { status: 204 }) }, () => undefined),
);
console.log('Loaded with require.');
