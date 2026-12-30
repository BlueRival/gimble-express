const { ExpressTransport } = require('@gimble/express');
const express = require('express');

const transport = new ExpressTransport({
  app: express(),
  publicUrl: 'https://app.example.com/crm',
  subpath: null,
  userId: () => undefined,
});
if (transport.returnUrl('acme') !== 'https://app.example.com/crm/acme/return') throw new Error('Wrong address.');
console.log('Loaded with require.');
