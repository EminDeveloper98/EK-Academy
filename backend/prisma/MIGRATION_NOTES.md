# Migration and database verification notes

No migration is applied by this repository phase because the configured PostgreSQL server is currently unreachable.

Before a database migration is generated in a real environment:

- Export or inventory the existing Prisma schema and tables.
- Confirm the database contains no duplicate conversation pairs that would conflict with pair identity constraints.
- Back up existing data.
- Generate a baseline migration or incremental migration in a disposable clone.
- Add indexes and constraints incrementally.
- Never run destructive reset/drop commands against production.

This project is not production-ready until migration status, database connectivity, and PostgreSQL integration tests pass.
