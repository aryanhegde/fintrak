# Premium Fintrak implementation plan

**Goal:** Deliver the approved light redesign and reduce avoidable fetching work.
**Architecture:** Retain Next.js, Clerk, React Query, Hono, and Drizzle. Use shared visual tokens, page-local filters, and existing API response shapes.

- [x] Replace global typography/tokens and header; preserve navigation and profile controls.
- [x] Add concise overview totals, retry/loading states, a single date/account toolbar, and useful spending details.
- [x] Restyle chart panels, palettes, empty states, and geometry-matched loading placeholders.
- [x] Align transactions, categories, accounts, settings, and import flows with the new shell.
- [x] Remove proven redundant summary reads and cancel obsolete client requests; cover data/cache behavior with regression tests.
- [x] Run `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build`. Review desktop/mobile UI and record authentication or network limits accurately.

Each implementation owner has exclusive file scope. Review integrated diffs for filter/date correctness, error semantics, accessible controls, and layout regressions before completion.

## Validation

All 225 tests, TypeScript, ESLint, and the production build pass. Reviewed the actual overview components in an isolated local preview at desktop and 390px mobile widths, with empty and sample populated data. Verified the mobile navigation and single-month date picker, no horizontal overflow, and no browser console errors. The authenticated app was unavailable in the test browser, so live database latency was not benchmarked. Request serialization regressions prove the default account filter no longer generates a rejected query. Summary reads drop from five to four. No new dependencies or database migrations.
