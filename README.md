# @gimble/express

<img src="https://bluerival.com/oss/gimble/_assets/_mascot/icon_center_300.png" alt="The gimble gibbon" width="180" align="right">

[![Release](https://github.com/BlueRival/gimble-express/actions/workflows/release.yml/badge.svg)](https://github.com/BlueRival/gimble-express/actions/workflows/release.yml)
[![codecov](https://codecov.io/gh/BlueRival/gimble-express/branch/main/graph/badge.svg)](https://codecov.io/gh/BlueRival/gimble-express)
[![Quality Gate Status](https://sonarqube.us/api/project_badges/measure?project=BlueRival_gimble-express&metric=alert_status)](https://sonarqube.us/summary/new_code?id=BlueRival_gimble-express)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/BlueRival/gimble-express/badge)](https://scorecard.dev/viewer/?uri=github.com/BlueRival/gimble-express)
[![Socket Badge](https://badge.socket.dev/npm/package/@gimble/express)](https://badge.socket.dev/npm/package/@gimble/express)

**Serves the pages for signing in to a CRM from an Express 5 application, for [gimble](https://github.com/BlueRival/gimble).**

[Documentation](https://bluerival.com/oss/gimble/express) &middot; [Change log](https://github.com/BlueRival/gimble-express/blob/main/CHANGELOG.md)

A customer clicks "Connect my CRM", signs in at the CRM, and has to land back in your application, as the same user, on
the right page. gimble puts one interface in front of many CRM systems. This package adds the two routes that such a
sign-in needs to your [Express](https://expressjs.com) application: one that sends the browser to the CRM, and one that
the CRM sends it back to.

## Setup

```sh
npm install @gimble/core @gimble/express express
```

```js
import { createCore } from '@gimble/core';
import { ExpressTransport } from '@gimble/express';
import express from 'express';

const app = express();
app.use(session);

const core = createCore({
  encryptionKey,
  storage,
  connectors,
  transport: new ExpressTransport({
    app,
    publicUrl: 'https://app.example.com/crm',
    subpath: null,
    userId: (request) => request.session.userId,
  }),
});
await core.start();
```

[The README of gimble](https://github.com/BlueRival/gimble/blob/main/README.md#createcore) says what the other settings
are, and how a sign-in starts.

| Option      | What it is                                                                                                                                                                    |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app`       | The Express application, or a `Router` of it.                                                                                                                                 |
| `publicUrl` | The address of the routes as a browser sees it. It has no query.                                                                                                              |
| `subpath`   | The path of the routes in `app`. `null`, the default, means the path of `publicUrl`. Give it when a proxy changes the path, or when `app` is a router that is mounted at one. |
| `userId`    | Says who sends a request: a text or a number, or `undefined` when nobody is signed in. It can be async.                                                                       |

- `core.start()` adds the routes. Call it after the middleware that `userId` needs, such as the session, and before a
  route that answers every address, such as a page for "not found".
- With the settings above, the address to register at a CRM is `https://app.example.com/crm/hubspot/return`, with the
  name of its connector in place of `hubspot`.
- An error, such as one that `userId` throws, goes to the error handler of the application.

## A router with its own middleware

When only a part of the application knows who is signed in, pass that part. The path at which the router is mounted is
gone from the requests it gets, so `subpath` says what is left of it:

```js
const router = express.Router();
router.use(session);
app.use('/crm', router);

const transport = new ExpressTransport({
  app: router,
  publicUrl: 'https://app.example.com/crm',
  subpath: '',
  userId: (request) => request.session.userId,
});
```

## Behind a proxy that changes the path

A browser opens `https://app.example.com/api/crm/...`, and the proxy takes `/api` away before it passes the request on:

```js
const transport = new ExpressTransport({
  app,
  publicUrl: 'https://app.example.com/api/crm',
  subpath: '/crm',
  userId: (request) => request.session.userId,
});
```

Home page: https://bluerival.com/oss/gimble/express

## License

Apache License 2.0. If you need a different license, write to oss@bluerival.com and we will discuss the details.

See [LICENSE](https://github.com/BlueRival/gimble-express/blob/main/LICENSE) and [NOTICE](https://github.com/BlueRival/gimble-express/blob/main/NOTICE). Versions up to 0.0.8 keep the MIT license
they were released under.
