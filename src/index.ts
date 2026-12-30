// Written from https://expressjs.com/en/5x/api/request, https://expressjs.com/en/5x/api/response,
// https://expressjs.com/en/5x/api/router and https://expressjs.com/en/guide/error-handling.html.
import {
  type Next,
  type Returned,
  type Started,
  type Transport,
  type TransportOptions,
  UsageError,
} from '@gimble/core';
import type { IRouter, NextFunction, Request, Response } from 'express';
import { addressesOf, literally, withValues } from './addresses.js';

/** `app` is the application, or a router whose requests went through the middleware that knows the user. */
export type ExpressTransportOptions = TransportOptions<IRouter, Request>;

type Handler<Arrival> = (arrival: Arrival) => Promise<Next>;

/** Holds the one function that the core sets for an event. */
function eventOf<Arrival>(name: string) {
  let set: Handler<Arrival> | undefined;
  return {
    register: (handler: Handler<Arrival>) => {
      if (set !== undefined) throw new UsageError(`${name} has a function already. Make a transport for each core.`);
      set = handler;
    },
    arrive: async (arrival: Arrival): Promise<Next> => {
      if (set === undefined) throw new UsageError(`${name} has no function. Pass the transport to createCore.`);
      return set(arrival);
    },
  };
}

function answer(response: Response, next: Next): void {
  if ('refused' in next) {
    response.sendStatus(404);
    return;
  }
  response.set('cache-control', 'no-store').redirect(withValues(next.url, next.add));
}

/** The query as it was sent. How `request.query` reads it depends on the settings of the application. */
const valuesOf = ({ originalUrl }: Request) => Object.fromEntries(new URLSearchParams(/\?.*/s.exec(originalUrl)?.[0]));

/** Serves the pages for signing in to a CRM in an Express 5 application. Pass it to `createCore`. */
export class ExpressTransport implements Transport {
  readonly #options: ExpressTransportOptions;
  readonly #addresses: ReturnType<typeof addressesOf>;
  readonly #started = eventOf<Started>('onSignInStarted');
  readonly #returned = eventOf<Returned>('onSignInReturned');
  #isAdded = false;
  #isOpen = false;

  readonly onSignInStarted = this.#started.register;
  readonly onSignInReturned = this.#returned.register;

  constructor(options: ExpressTransportOptions) {
    this.#options = options;
    this.#addresses = addressesOf(options);
  }

  readonly signInUrl = (connector: string, id: string): string => this.#addresses.signInUrl(connector, id);
  readonly returnUrl = (connector: string): string => this.#addresses.returnUrl(connector);

  /** Adds the routes behind the middleware that the application has at this moment. */
  readonly start = async (): Promise<void> => {
    if (!this.#isAdded) this.#addRoutes();
    [this.#isAdded, this.#isOpen] = [true, true];
    return Promise.resolve();
  };

  readonly stop = async (): Promise<void> => {
    this.#isOpen = false;
    return Promise.resolve();
  };

  #addRoutes(): void {
    const { app, userId } = this.#options;
    const base = `${literally(this.#addresses.path)}/:connector`;
    app.get(
      `${base}/sign-in/:id`,
      this.#whileOpen<{ connector: string; id: string }>(async (request) => {
        const { connector, id } = request.params;
        return this.#started.arrive({ connector, id, userId: await userId(request) });
      }),
    );
    app.get(
      `${base}/return`,
      this.#whileOpen<{ connector: string }>(async (request) => {
        const { connector } = request.params;
        return this.#returned.arrive({ connector, userId: await userId(request), values: valuesOf(request) });
      }),
    );
  }

  /** Leaves a request to the application after `stop`, and a HEAD, which Express passes to the function for GET. */
  #whileOpen<Params>(arrive: (request: Request<Params>) => Promise<Next>) {
    return async (request: Request<Params>, response: Response, next: NextFunction) => {
      if (!this.#isOpen || request.method !== 'GET') next();
      else answer(response, await arrive(request));
    };
  }
}
