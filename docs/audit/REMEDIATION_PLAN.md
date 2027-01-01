# EK-Academy Remediation Plan

## Execution principles

- One logical phase at a time.
- Preserve the working tree and existing features.
- Fix backend security/data invariants before UI completion.
- Add or update tests before and after meaningful fixes.
- No destructive database operation or lockfile replacement without verification.

## Proposed implementation phases

1. **Complete repository audit and documentation** — inventory architecture, baseline quality, confirmed issues, and route/API coverage.
2. **Security and authentication** — registration role restriction, environment validation, JWT secrets, refresh lifecycle, CSRF-safe cookie decisions, and rate limiting.
3. **Database and Prisma** — migration baseline, indexes, constraints, and safe transaction patterns.
4. **Booking and lesson lifecycle** — availability, overlap protection, atomic confirmation/cancellation, and duplicate prevention.
5. **Teacher module** — DTOs, atomic profile/schedule updates, dashboard correctness, and route completion.
6. **Student module** — complete dashboards, lesson history, favorites, reviews, settings, and notifications.
7. **Messages module** — recipient/conversation validation, pagination, authorization, and duplicate prevention.
8. **Reviews module** — eligibility, lesson relationships, duplicate prevention, transactional rating recalculation.
9. **Admin module** — specialized DTOs, pagination, search/filter, audit-safe role/deletion behavior, moderation.
10. **Frontend routes and navigation** — implement or remove unavailable links; loading/error/empty states and accessibility.
11. **Frontend architecture/state** — align authentication persistence with backend token strategy, React Query usage, and 401 handling.
12. **API contract consistency** — verify every frontend request against backend method, payload, response, pagination, and nullability.
13. **DTO validation and error handling** — cover remaining raw request objects and standardized errors.
14. **Testing** — unit/integration/component/E2E coverage for critical journeys and security scenarios.
15. **Performance and code quality** — query efficiency, pagination, indexes, bundle and rendering checks.
16. **Dependencies and project configuration** — package-manager lockfile strategy, scripts, environment validation, lint checks.
17. **Documentation** — setup, environment, database, API, testing, deployment, and backup guidance.
18. **Production readiness** — final security, database, build, route, and deployment verification.

## Priority order

### P0 before feature work

- SEC-001 public privilege escalation
- SEC-002 insecure JWT fallback
- SEC-003 token storage/lifecycle
- SEC-004 booking confirmation transaction
- SEC-005 booking overlap/race protection

### P1 after P0

- Raw request DTO validation and role guards
- Review/message/admin/teacher business invariants
- Database migration baseline and indexes
- Missing frontend route implementations
- 401 refresh concurrency

### P2/P3 after core correctness

- Test depth and CI
- Performance optimization
- Package manager and script cleanup
- Documentation and accessibility polish

## Remediation acceptance gates

1. Relevant code inspected and callers identified.
2. Security and business rules fixed at backend boundaries.
3. Tests added and relevant existing tests pass.
4. TypeScript checks pass.
5. Lint passes with no file mutation.
6. Relevant builds pass.
7. No introduced regressions.
8. Audit/progress files updated.

## Execution status

- Phase 1 audit and senior verification: complete.
- Phase 2 security/auth: core changes implemented; integration and production deployment checks remain unverified.
- Phase 3 database/Prisma: additive model indexes and Prisma Client validation complete. Migration generation/application is blocked because the configured local PostgreSQL server is unavailable and there is no migration history to baseline safely.
- Phase 4 booking lifecycle: application-level advisory locking, conflict checks, atomic confirmation/cancellation, role guards, and unit tests implemented. PostgreSQL integration/concurrency tests remain blocked.
- Package cleanup: npm is authoritative, the Yarn lockfile is removed, and Next 15.5.31 with Vitest 3.2.6 is installed.
- Remaining database/timezone/migration work requires a live PostgreSQL test database.
- Continue code-only work while leaving database mutation blocked. Do not run `db push`, migration deployment, reset, or destructive schema commands until the database is available and its existing schema/data can be inventoried.

## Explicitly deferred decisions

- HttpOnly refresh-cookie migration will require environment and CORS verification and is not a cosmetic change.
- PostgreSQL exclusion constraints require confirmation of PostgreSQL version and migration strategy.
- Real-time messaging is not assumed; REST remains the implementation target unless requirements are expanded.
- Payment/finance fields will not be invented; only data already supported by the schema may be shown.

## Senior audit review status

A senior verification review completed on 2026-12-13:

- P0/P1 findings were matched against exact source lines and confirmed or refined.
- The 13 HeroSection diagnostics were verified as Tailwind canonicalization suggestions, not compile or runtime defects.
- Backend tests, frontend tests, backend build, frontend type check, and frontend build each returned exit code 0 in separate verification runs.
- Git status showed only the untracked `docs/` directory; no application source file was modified.

Autonomous execution has been authorized. No further approval is required between safe phases.
