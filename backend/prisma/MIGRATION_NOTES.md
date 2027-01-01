# Migration and database verification notes

No migration is applied by this repository phase because the configured PostgreSQL server is unavailable.

An additive migration is staged at `migrations/20261225_add_timezone_and_lifecycle_states/migration.sql`. It defaults teacher timezone to UTC and adds REJECTED/NO_SHOW states. It must not be applied or marked complete until it is tested against a disposable PostgreSQL database or an inventoried existing database.

Before a database migration is generated in a real environment:

- Export or inventory the existing Prisma schema and tables.
- Confirm the database contains no duplicate conversation pairs that would conflict with pair identity constraints.
- Back up existing data.
- Generate a baseline migration or incremental migration in a disposable clone.
- Add indexes and constraints incrementally.
- Never run destructive reset/drop commands against production.

This project is not production-ready until migration status, database connectivity, and PostgreSQL integration tests pass.
