# Change log

## 0.1.1 - 2027-01-01

- SECURITY.md says that version 0 is strictly for non-production use, and that all our software is used at your own risk and has no warranty.
- SECURITY.md no longer promises a time for an answer or a fix for version 0.

## 0.1.0 - 2026-12-31

- Works with `@gimble/core` 0.1. Older versions of the core need an older version of this package.

## 0.0.9 - 2026-12-30

- Changed: the license is now the Apache License 2.0, which includes a patent grant. It was MIT. Versions up to 0.0.8 keep the MIT license.

## 0.0.8 - 2026-12-30

- Breaking: `ExpressTransport` replaces the earlier exports, and needs `@gimble/core` 0.0.208 or later.

## 0.0.7 - 2026-12-29

- README: the section "Status" is gone.

## 0.0.6 - 2026-12-29

- The package now needs `@gimble/core`, the new name of `@gimble/server`. Install `@gimble/core` and change your imports to it.

## 0.0.5 - 2026-12-28

- Changed: works with `createServer` of `@gimble/server` 0.0.196 or newer. The function that finds the caller gives `{ user, group }`.

## 0.0.4 - 2026-12-27

- Internal: coverage has a floor of 90 percent of each kind, and the number of tests is no longer recorded.

## 0.0.3 - 2026-12-26

- Internal: the install test installs exactly what the lock file names.

## 0.0.2 - 2026-12-26

- Internal: a lint rule that no longer applies is gone.

## 0.0.1 - 2026-12-25

- Added: `routes`, which serves the sign-in routes of gimble in an Express 5 application.
