# gimble-express

A package of gimble, published to npm as `@gimble/express`. It connects the routes of `createServer` to an Express 5 application and decides nothing itself. The core is
https://github.com/BlueRival/gimble, and the rules in its AGENTS.md hold here too.

## Rules

- The body of a request is passed on unread, because a CRM signs its bytes.
- Every rule about who may do what, what is encrypted and when something ends is the work of `createServer` in the core:
  https://github.com/BlueRival/gimble/blob/main/.agents/architecture.md, section 10.
- Never guess a specific of Express: read its documentation first. The source names the pages it was written from.
- No secrets or data of real people in code or tests.
- The major and minor version are those of the core that the package works with.

## Pull requests

- An AI agent directed by an owner or a release manager approves its own finished work and internal work with the label
  `release`, without asking anyone. It never approves, labels or merges a pull request from the public: that waits for an
  owner.
- Nobody bypasses a test. Only an owner approves skipping one, case by case.

## Checks

`npm run lint`, `npm test`, `npm run check:package`, `npm run metrics`.

## Read when

| Read                     | When                         |
| ------------------------ | ---------------------------- |
| `.agents/change-code.md` | Changing code                |
| `.agents/fix-bug.md`     | Fixing a bug                 |
| `.agents/release.md`     | Making or checking a release |
