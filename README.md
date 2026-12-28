# @gimble/express

<img src="https://bluerival.com/oss/gimble/_assets/_mascot/icon_center_300.png" alt="The gimble gibbon" width="180" align="right">

[![Release](https://github.com/BlueRival/gimble-express/actions/workflows/release.yml/badge.svg)](https://github.com/BlueRival/gimble-express/actions/workflows/release.yml)
[![codecov](https://codecov.io/gh/BlueRival/gimble-express/branch/main/graph/badge.svg)](https://codecov.io/gh/BlueRival/gimble-express)
[![Quality Gate Status](https://sonarqube.us/api/project_badges/measure?project=BlueRival_gimble-express&metric=alert_status)](https://sonarqube.us/summary/new_code?id=BlueRival_gimble-express)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/BlueRival/gimble-express/badge)](https://scorecard.dev/viewer/?uri=github.com/BlueRival/gimble-express)
[![Socket Badge](https://badge.socket.dev/npm/package/@gimble/express)](https://badge.socket.dev/npm/package/@gimble/express)

**Serves the sign-in routes of [gimble](https://github.com/BlueRival/gimble) in an Express 5 application.**

[Documentation](https://bluerival.com/oss/gimble/express) &middot; [Change log](https://github.com/BlueRival/gimble-express/blob/main/CHANGELOG.md)

Serves the sign-in routes of Gimble in an [Express](https://expressjs.com) 5 application. Gimble puts one interface in
front of many CRM systems. Its `createServer` holds the routes that link a CRM account; this package connects them to
Express and decides nothing itself.

## Status

An early preview, at version 0.0.x: its interface will change.

## Setup

```sh
npm install @gimble/server @gimble/express express
```

```ts
import { routes } from '@gimble/express';
import express from 'express';

const app = express();
app.use(
  '/crm',
  routes(server, async (request) => {
    const user = await signedInUser(request);
    return user && { user: user.id, group: user.customerId };
  }),
);
app.use(express.json());
```

- `server` is what [`createServer`](https://github.com/BlueRival/gimble/blob/main/README.md#createserver) returns. Mount the
  routes at the path of its `publicUrl`: `/crm` for `https://app.example.com/crm`.
- The function says who is signed in to your application, or gives `undefined` for nobody. `group` is the customer
  that the connections belong to.
- Add the routes before `express.json()` and other body parsers. A CRM signs the bytes of its requests, so they have to
  arrive unread. If another parser was first, the request fails with an error that says so.
- An error, such as one your function throws, goes to the error handler of your Express application.

The README of Gimble lists [the requests that the routes answer](https://github.com/BlueRival/gimble/blob/main/README.md#createserver).

Home page: https://bluerival.com/oss/gimble/express
