# Removed unsafe legacy subscription suites

Removed `tests/subscription-api.test.ts`,
`tests/subscription-integration.test.ts`, and
`tests/subscription-system.test.ts` rather than leaving executable copies
outside test discovery.

They assume obsolete Vitest/Supertest infrastructure and perform unfiltered
deletes of shared subscription tables. They must not be run against shared
development or production databases. They were not run during this cleanup.
Their historical source remains in Git if needed for a future rewrite.

A replacement requires a separately provisioned disposable database,
fixture-scoped cleanup, up-to-date imports, and mocked billing providers.
Do not restore these files into any runnable test directory unchanged.
