# EK-Academy Master Audit

Audit date: 2026-12-13

## Repository state

- Branch: `main`
- Git working tree: clean at inspection start
- Remote: `origin` at `https://github.com/EminDeveloper98/EK-Academy.git`
- Package layout: npm/Yarn mixed workspace setup at repository root; both `package-lock.json` and `yarn.lock` exist.
- Prisma migrations directory: absent (`backend/prisma/migrations` not found).

## Architecture overview

### Frontend

- Next.js 15 App Router, React 19, TypeScript, Tailwind CSS 4.
- Redux Toolkit for persisted authentication/client state.
- TanStack React Query for server-state calls.
- Axios API client, React Hook Form, Zod.
- Dashboard layouts are role-based at `/student`, `/teacher`, and `/admin`.

### Backend

- NestJS 11 modular monolith.
- Prisma 6 and PostgreSQL.
- JWT/Passport authentication.
- Global validation pipe, prefix `/api/v1`, CORS, Swagger, response interceptor, exception filter.
- Modules: auth, users, teachers, categories, languages, bookings, reviews, student, teacher, admin, messages, favorites.

## Baseline verification

- Backend tests: PASS (1 file, 1 test).
- Frontend tests: PASS (11 files, 38 tests), but React test output includes `act(...)` and mock `priority` warnings.
- Backend build: PASS.
- Frontend TypeScript check: PASS.
- Frontend production build: PASS; 14 routes generated.
- VS Code diagnostics: Tailwind canonical-class suggestions, not confirmed runtime/type failures.
- Backend lint was not executed as a mutating script during initial audit because its configured script contains `--fix`.

## Confirmed issues

| ID      | Severity | File/function                                                                                   | Problem                                                                                                                                                                                          | Why it matters                                                                            | Recommended solution                                                                                                             | Verification                                             |
| ------- | -------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| SEC-001 | P0       | `backend/src/modules/auth/dto/auth.dto.ts`, `auth.service.ts:register`                          | Public registration accepts `role`, including `ADMIN`, and creates that role.                                                                                                                    | Direct privilege escalation.                                                              | Remove role from public registration DTO; enforce STUDENT registration and a separate protected teacher/admin provisioning flow. | Registration tests for STUDENT, TEACHER, ADMIN attempts. |
| SEC-002 | P0       | `backend/src/modules/auth/jwt.strategy.ts`                                                      | JWT strategy has fallback secret `secret`.                                                                                                                                                       | Guessable fallback invalidates assurance of JWT signature security.                       | Fail startup when required secrets are absent; require separate access/refresh secrets.                                          | Startup tests and signing/verification tests.            |
| SEC-003 | P0       | `auth.service.ts`, `frontend/src/lib/api-client.ts`, auth actions/store                         | Access and refresh tokens are returned and persisted in localStorage; refresh is manually retried.                                                                                               | XSS can read bearer credentials and duplicate/failed refresh calls can race.              | Prefer HttpOnly cookies for refresh; retain access token securely, add refresh lock and revocation.                              | Auth E2E and 401 concurrency tests.                      |
| SEC-004 | P0       | `bookings.service.ts:updateStatus`                                                              | Booking confirmation updates booking and creates a lesson in separate operations.                                                                                                                | A partial failure can create no lesson or duplicate lesson state.                         | Use an interactive Prisma transaction and enforce status/lesson uniqueness.                                                      | Unit/integration and concurrent confirmation tests.      |
| SEC-005 | P0       | `bookings.service.ts:create`, Prisma schema                                                     | Booking creation has no overlap/availability validation and no database exclusion protection.                                                                                                    | Concurrent or conflicting requests can reserve the same time.                             | Validate schedule and active lessons/bookings; add transaction and database-level overlap protection where feasible.             | Concurrent integration tests.                            |
| SEC-006 | P1       | `admin.controller.ts`, `teacher.controller.ts`, `users.controller.ts`, `messages.controller.ts` | Public data is accepted as raw object shapes instead of DTOs.                                                                                                                                    | Weak validation and unintended fields can reach services.                                 | Create specialized DTOs and enforce whitelist/forbid behavior.                                                                   | Validation and payload tests.                            |
| SEC-007 | P1       | `admin.service.ts:updateUser` and deleteUser                                                    | Protected role/admin operations allow arbitrary role changes and destructive user deletion with no actor safeguards.                                                                             | Admin lockout or unauthorized role escalation and unintended data loss.                   | Restrict self-demotion/deletion, validate role transitions, use soft deactivation, audit changes.                                | Admin authorization tests.                               |
| SEC-008 | P1       | `reviews.service.ts:create`                                                                     | Review creation does not verify teacher existence, lesson/student/teacher relationship, completed status, or duplicate lesson review.                                                            | Invalid reviews and duplicate ratings.                                                    | Validate eligible completed lesson; enforce unique lesson review; transactionally recalculate rating.                            | Review regression tests.                                 |
| SEC-009 | P1       | `messages.service.ts`                                                                           | Sending accepts no recipient/content validation and conversation lookup has weak participant matching.                                                                                           | Empty/oversized messages, invalid recipients, potential wrong conversation selection.     | Add DTO validation and exact two-participant lookup transactionally.                                                             | Message API tests and IDOR tests.                        |
| SEC-010 | P1       | `messages.service.ts:getMessages` and conversations                                             | Access is membership-based, but pagination and duplicate conversation protections are absent.                                                                                                    | Large responses and possible duplicate conversation IDs.                                  | Add pagination, exact membership check, and database uniqueness strategy for pair conversations.                                 | Authorization/pagination tests.                          |
| SEC-011 | P1       | `favorites.service.ts:remove`                                                                   | Prisma delete throws when a favorite is absent.                                                                                                                                                  | Legitimate idempotent removal can return an error.                                        | Use deleteMany or prevalidated delete in transaction.                                                                            | Favorite API tests.                                      |
| SEC-012 | P1       | `teacher.service.ts:updateSchedule`                                                             | Deletes schedule then recreates outside a transaction.                                                                                                                                           | Partial failure can erase existing availability.                                          | Validate intervals/overlaps and replace schedule atomically in one transaction.                                                  | Failure and overlap tests.                               |
| SEC-013 | P1       | `teacher.service.ts:updateProfile`, `hourlyRate`                                                | Profile and schedule payloads are raw; no detailed validation constraints.                                                                                                                       | Invalid schedules, negative/precision-loss rates, unsafe URLs.                            | DTO validation and bounds.                                                                                                       | Validation tests.                                        |
| SEC-014 | P1       | `auth.service.ts:refreshTokens`                                                                 | Refresh operation has no inactive-user check and no concurrency/rotation protection.                                                                                                             | Revoked/deactivated users and refresh races may remain usable.                            | Check active state, rotate refresh token atomically, maintain session/version state.                                             | Refresh/revoke/concurrency tests.                        |
| SEC-015 | P1       | `main.ts`, `app.module.ts`                                                                      | No startup environment schema validation, Helmet, payload limits, or rate limiting.                                                                                                              | Misconfiguration and unauthenticated abuse can reach production.                          | Add validated config schema and security middleware/rate limits.                                                                 | Startup and security middleware tests.                   |
| SEC-016 | P1       | `bookings.controller.ts:cancel`                                                                 | No role guard at method level; cancel service only permits a teacher. It exposes a single cancel action for any JWT while implementation chooses teacher status.                                 | Student cancellation and other lifecycle rules are not explicitly supported.              | Define student/teacher/admin cancel rules and state-transition DTO/guard.                                                        | Booking lifecycle tests.                                 |
| SEC-017 | P1       | `admin.service.ts:toggleReviewVisibility`                                                       | Missing review returns `null` instead of a not-found response.                                                                                                                                   | Inconsistent API behavior and misleading successful response.                             | Throw NotFoundException and return an explicit updated review.                                                                   | API error tests.                                         |
| SEC-018 | P2       | `student.service.ts:getLessons`, frontend student lessons                                       | Student lessons API exists, but UI currently appears to display record count rather than a complete history.                                                                                     | Poor functional UX and incomplete lesson details.                                         | Render actual lesson data with teacher, date, time, duration, status, price, and actions.                                        | Component/E2E tests.                                     |
| SEC-019 | P2       | Prisma schema                                                                                   | No Prisma migration history and no database-enforced time-overlap constraints. `Review.lessonId` is already unique when non-null; that original audit phrase was incorrect.                      | Schema drift remains unmanaged and overlapping bookings are not excluded by the database. | Establish a baseline migration after database inventory; add overlap constraints only after data validation.                     | Migration validation against a safe database copy.       |
| SEC-020 | P2       | Frontend navigation                                                                             | Dashboard links include many pages that do not exist (`favorites`, `messages`, `reviews`, teacher profile/schedule/lessons/students/finance/messages/settings, admin teachers/reviews/settings). | Broken navigation and dead calls to action.                                               | Implement functional pages or remove unavailable links until implementation.                                                     | Route inventory/E2E navigation tests.                    |
| SEC-021 | P2       | `frontend/src/lib/api-client.ts`                                                                | Concurrent 401 responses may each attempt refresh and redirect independently.                                                                                                                    | Refresh race, duplicate token replacement, redirect loops.                                | Implement one-flight refresh and centralized logout/session handling.                                                            | Concurrent Axios tests.                                  |
| SEC-022 | P2       | Root scripts                                                                                    | Root `test` runs backend only; backend `lint` runs `--fix`; both lockfiles exist.                                                                                                                | CI misses frontend tests and lint can silently modify source.                             | Add separate check/test scripts and enforce one package manager/lockfile.                                                        | Dry-run scripts in clean checkout.                       |
| SEC-023 | P2       | `all-exceptions.filter.ts`                                                                      | Unknown exceptions are converted to generic 500 but request context/structured logging is absent.                                                                                                | Weak diagnosis and possible inconsistent error shape.                                     | Add structured logging and safe, stable error codes.                                                                             | Filter unit tests.                                       |
| SEC-024 | P2       | Backend and frontend dependencies/tests                                                         | No backend integration/E2E suite for auth, booking, review, messaging, or admin flows.                                                                                                           | Critical regressions are not detected.                                                    | Add test database and integration/E2E coverage.                                                                                  | CI test execution.                                       |

## Senior review corrections

The original audit is directionally correct, but its baseline section must distinguish exit codes from test counts. The P0/P1 inventory below is the verified finding set after source review.

### Verified baseline commands

| Check               | Exact command                                | Exit code | Result                              |
| ------------------- | -------------------------------------------- | --------: | ----------------------------------- |
| Backend tests       | `npm --prefix backend test -- --run`         |         0 | PASS — 1 file and 1 test passed     |
| Frontend tests      | `npm --prefix frontend test -- --run`        |         0 | PASS — 11 files and 38 tests passed |
| Backend build       | `npm --prefix backend run build`             |         0 | PASS                                |
| Frontend TypeScript | `npx tsc -p frontend/tsconfig.json --noEmit` |         0 | PASS                                |
| Frontend build      | `npm --prefix frontend run build`            |         0 | PASS — 14 routes generated          |

The frontend test suite emits React `act(...)` and mock `priority` warnings. These warnings do not change the suite exit code, but they indicate test-quality problems that should be corrected before an end-to-end readiness claim.

The root `npm test` behavior was not separately used in the baseline review. The root script is confirmed to invoke only `yarn workspace @ek-academy/backend test`, so frontend tests are not included in a root test invocation.

### P0/P1 detailed verification

#### SEC-001 — Public role privilege escalation

- **Status:** CONFIRMED P0.
- **Exact files:** `backend/src/modules/auth/dto/auth.dto.ts:1-38`, `backend/src/modules/auth/auth.service.ts:32-52`.
- **Vulnerable code:** `role?: Role` is accepted, and `const role = dto.role || Role.STUDENT` is stored directly in `user.create`.
- **Root cause:** The public registration contract trusts unauthenticated client input for authorization state.
- **Impact:** An unauthenticated caller can create an account with `Role.ADMIN` and receive admin identity in the JWT.
- **Fix:** Remove `role` from `RegisterDto`; always force `STUDENT` or require a separate protected teacher provisioning endpoint. Prevent `ADMIN` creation except by an existing protected administrator.
- **Test:** Unit/integration tests register with STUDENT, TEACHER, and ADMIN values; assert STUDENT-only public creation and rejection of privileged roles.

#### SEC-002 — Insecure JWT fallback

- **Status:** CONFIRMED P0.
- **Exact file:** `backend/src/modules/auth/jwt.strategy.ts:8-20`.
- **Vulnerable code:** `config.get<string>('JWT_SECRET') || 'secret'`.
- **Root cause:** No startup validation exists for authentication secrets.
- **Impact:** Deployments missing configuration accept and sign with a publicly predictable fallback.
- **Fix:** Remove the fallback, validate required access/refresh secrets and expiration settings in `ConfigModule`, and fail application startup when absent or too weak.
- **Test:** Startup tests for missing/weak secrets; access and refresh signing/verification tests.

#### SEC-003 — Tokens persisted in browser storage

- **Status:** CONFIRMED P0 architectural/security issue.
- **Exact files:** `frontend/src/lib/api-client.ts:8-44`, `frontend/src/store/features/auth/authActions.ts:6-19`, `backend/src/modules/auth/auth.service.ts:76-107`.
- **Vulnerable code:** `localStorage.setItem('accessToken', ...)`, `localStorage.setItem('refreshToken', ...)`, and refresh-token/body handling.
- **Root cause:** The browser receives bearer credentials and stores both token types in JavaScript-accessible storage.
- **Impact:** Script execution through XSS can expose credentials; concurrent refresh attempts can replace or reuse rotating tokens inconsistently.
- **Fix:** Prefer HttpOnly, Secure, SameSite refresh cookies and a consistent access-token lifecycle. Implement one-flight refresh, revocation, logout, and redirect-loop protection.
- **Test:** Login/refresh/logout browser tests, concurrent 401 tests, refresh-reuse tests, and CSP/XSS risk review.

#### SEC-004 — Non-atomic booking confirmation

- **Status:** CONFIRMED P0.
- **Exact file:** `backend/src/modules/bookings/bookings.service.ts:105-145`.
- **Vulnerable code:** `booking.update(...)` is followed by `lesson.create(...)` and a second `booking.update(...)`.
- **Root cause:** Three independent database operations are not protected by a transaction.
- **Impact:** Partial failure can leave a confirmed booking without a lesson, or leave a lesson-created state without the booking link.
- **Fix:** Perform status transition and lesson creation/linking in one Prisma interactive transaction; prevent duplicate confirmation and enforce lesson/booking linkage.
- **Test:** Inject failures after each operation and assert rollback; concurrently confirm the same booking twice.

#### SEC-005 — Missing booking overlap protection

- **Status:** CONFIRMED P0.
- **Exact files:** `backend/src/modules/bookings/bookings.service.ts:28-52`, `backend/prisma/schema.prisma:Booking model`, `backend/prisma/schema.prisma:Lesson model`.
- **Vulnerable code:** The service validates end/start/past time but has no schedule, lesson, or blocking-booking query before `booking.create`.
- **Root cause:** Availability is only validated in application code and there is no database overlap invariant.
- **Impact:** Concurrent or conflicting requests can reserve overlapping teacher times.
- **Fix:** Validate schedule, active lessons, and blocking bookings in a transaction and add PostgreSQL-enforced overlap protection where migration-compatible.
- **Test:** Two simultaneous identical bookings; overlapping and adjacent ranges; existing PENDING/CONFIRMED/SCHEDULED conflicts; past and invalid ranges.

#### SEC-006 — Raw externally supplied objects

- **Status:** CONFIRMED P1.
- **Exact files:** `backend/src/modules/admin/admin.controller.ts:28-34`, `backend/src/modules/teacher/teacher.controller.ts:29-51`, `backend/src/modules/users/users.controller.ts:20-27`, `backend/src/modules/messages/messages.controller.ts:26-32`.
- **Vulnerable code:** Controllers type `@Body() body` with inline TypeScript object types rather than class-validator DTO classes.
- **Root cause:** TypeScript interfaces do not exist at runtime and no DTO metadata is supplied to `ValidationPipe`.
- **Impact:** Unvalidated fields, missing fields, negative values, invalid IDs, oversized strings, and unexpected properties may reach services.
- **Fix:** Create specialized DTO classes with `@IsString`, enums, bounds, length limits, and nested schedule DTOs.
- **Test:** Send missing, extra, wrong-type, negative, oversized, and malformed values to each endpoint.

#### SEC-007 — Unsafe admin account operations

- **Status:** CONFIRMED P1.
- **Exact files:** `backend/src/modules/admin/admin.controller.ts:28-39`, `backend/src/modules/admin/admin.service.ts:89-103`, `backend/src/modules/admin/admin.service.ts:106-109`.
- **Vulnerable code:** `updateUser` passes `isActive` and `role` directly to Prisma, and `deleteUser` calls `user.delete` with no actor safeguards.
- **Root cause:** The admin module lacks self-lockout, last-admin, role-transition, and soft-delete safeguards.
- **Impact:** An administrator can unintentionally or maliciously deactivate the final admin or cause destructive account cascades.
- **Fix:** Add actor identity, reject self-demotion/deactivation/deletion, enforce a last-active-admin invariant, audit changes, and prefer deactivation over deletion.
- **Test:** Final-admin, self-update, role escalation, account deactivation, and deletion authorization tests.

#### SEC-008 — Review eligibility and uniqueness

- **Status:** CONFIRMED P1.
- **Exact file:** `backend/src/modules/reviews/reviews.service.ts:8-27`.
- **Vulnerable code:** `review.create` receives arbitrary `teacherId`/`lessonId` values after only checking that the caller has a Student record.
- **Root cause:** No completed lesson, student ownership, teacher relationship, or duplicate lesson checks precede creation.
- **Impact:** Users can create fake reviews or repeated reviews for the same lesson and distort ratings.
- **Fix:** Require a COMPLETED lesson owned by the student and matching teacher, reject duplicate lesson reviews, and recalculate rating in a transaction.
- **Test:** Wrong student, wrong teacher, scheduled/cancelled/completed lesson, duplicate lesson, and aggregate recalculation tests.

#### SEC-009 — Message input and recipient validation

- **Status:** CONFIRMED P1.
- **Exact files:** `backend/src/modules/messages/messages.controller.ts:26-32`, `backend/src/modules/messages/messages.service.ts:67-112`.
- **Vulnerable code:** Inline `recipientId/content` objects and direct `message.create({ data: { senderId, content } })`.
- **Root cause:** No recipient existence, empty-content, length, or sender/recipient distinction validation exists.
- **Impact:** Empty or oversized messages, notifications for nonexistent users, and self-conversation misuse may occur.
- **Fix:** Add a SendMessageDto and validate recipient existence, distinct sender/recipient, trimmed nonempty content, and maximum length.
- **Test:** Empty, whitespace, oversized, missing recipient, nonexistent recipient, and self-message tests.

#### SEC-010 — Conversation authorization, pagination, and duplicate prevention

- **Status:** CONFIRMED P1.
- **Exact files:** `backend/src/modules/messages/messages.service.ts:41-65`, `backend/src/modules/messages/messages.service.ts:115-128`.
- **Vulnerable code:** `getMessages` performs membership lookup before retrieval, while `findConversation` uses a manual two-member search and there is no pagination or pair constraint.
- **Root cause:** Authorization is present for direct message reads, but conversation creation and pagination are not constrained by a database invariant.
- **Impact:** Large conversation responses and concurrent sends can create duplicate pair conversations; direct guessed-ID reads remain protected by membership checks.
- **Fix:** Enforce exact two-participant lookup, add pagination/cursor ordering, and introduce a database-safe pair identity mechanism or transaction lock.
- **Test:** Cross-user IDOR attempt, concurrent duplicate conversation attempts, participant membership, and page-boundary tests.

#### SEC-011 — Non-idempotent favorite removal

- **Status:** CONFIRMED P1.
- **Exact file:** `backend/src/modules/favorites/favorites.service.ts:25-33`.
- **Vulnerable code:** `favorite.delete({ where: { teacherId_studentId: ... } })`.
- **Root cause:** Prisma `delete` throws if the compound record does not exist.
- **Impact:** Repeated or stale remove requests return a database not-found error instead of an idempotent success.
- **Fix:** Use `deleteMany` for the exact owner/teacher pair or check membership transactionally.
- **Test:** Remove an existing favorite, remove twice, remove another student's favorite, and verify ownership enforcement.

#### SEC-012 — Schedule replacement is non-atomic

- **Status:** CONFIRMED P1.
- **Exact file:** `backend/src/modules/teacher/teacher.service.ts:96-112`.
- **Vulnerable code:** `schedule.deleteMany` is executed before `schedule.createMany` without `$transaction`.
- **Root cause:** Schedule replacement is a destructive multi-step operation.
- **Impact:** Any create failure can leave the teacher with no availability data.
- **Fix:** Validate all intervals and overlaps first, then delete and recreate in one interactive or array Prisma transaction.
- **Test:** Inject create failure and assert original schedule remains; overlap, invalid interval, and day-of-week tests.

#### SEC-013 — Teacher profile and schedule lack validated DTOs

- **Status:** CONFIRMED P1.
- **Exact files:** `backend/src/modules/teacher/teacher.controller.ts:29-51`, `backend/src/modules/teacher/teacher.service.ts:96-125`.
- **Vulnerable code:** Inline raw schedule/profile shapes; profile passes `hourlyRate` directly to Prisma Decimal.
- **Root cause:** No runtime validation for schedule ranges, day values, URL format, text bounds, or monetary bounds.
- **Impact:** Invalid intervals and unsafe or unreasonable profile values can be persisted.
- **Fix:** Add schedule/profile DTOs with day 0-6, valid HH:mm ranges, hourly-rate bounds/precision, URL, headline, bio, and video limits.
- **Test:** Invalid day/time, reversed/overlap intervals, negative/precision-loss rates, malformed URL, and oversized text tests.

#### SEC-014 — Refresh does not revoke inactive users or rotate safely

- **Status:** CONFIRMED P1.
- **Exact file:** `backend/src/modules/auth/auth.service.ts:76-106`.
- **Vulnerable code:** `refreshTokens` validates the refresh token and hash but never checks `!user.isActive`; it replaces the stored hash without detecting concurrent refresh ownership.
- **Root cause:** Refresh revocation is not tied to active status or an atomic session operation.
- **Impact:** A deactivated account or reused refresh token can remain capable of minting access tokens.
- **Fix:** Check `isActive`, verify role/current state, rotate in a transaction with a refresh-token identifier/version, and reject reused or concurrently superseded tokens.
- **Test:** Deactivate then refresh; successful one-time rotation; replayed old refresh token; simultaneous refresh attempts.

#### SEC-015 — Missing production security middleware/configuration

- **Status:** CONFIRMED P1.
- **Exact files:** `backend/src/main.ts:1-36`, `backend/src/app.module.ts:1-31`.
- **Vulnerable code:** No environment validation, Helmet middleware, payload limits, or rate-limit module configured.
- **Root cause:** The bootstrap relies on required secrets and CORS settings without fail-fast startup validation.
- **Impact:** Misconfiguration and unauthenticated endpoint flooding are more likely in production.
- **Fix:** Add validated environment configuration, Helmet, payload limits, request ID/logging, and configurable auth/message/admin rate limits.
- **Test:** Startup configuration tests, oversized payload tests, CORS tests, login/registration/rate-limit tests.

#### SEC-016 — Cancel endpoint lacks explicit role transition rules

- **Status:** CONFIRMED P1.
- **Exact files:** `backend/src/modules/bookings/bookings.controller.ts:28-35`, `backend/src/modules/bookings/bookings.service.ts:105-145`.
- **Vulnerable code:** `/cancel` calls `updateStatus(..., 'CANCELLED')`, and the service only looks for a Teacher profile; no cancellation ownership/role policy is stated in the DTO or guard.
- **Root cause:** A generic update-status service conflates teacher and student lifecycle permissions.
- **Impact:** Student cancellation requirements are absent and state-transition rules are ambiguous; unrelated JWT roles cannot normally pass the service's Teacher-profile check, but the endpoint still lacks explicit role enforcement.
- **Fix:** Define explicit cancel methods/DTO transitions for student and teacher as required, with ownership, status, and time rules enforced server-side.
- **Test:** Student-owned, student-other, teacher-owned, teacher-other, duplicate cancellation, and terminal-state cancellation tests.

#### SEC-017 — Missing review moderation record response

- **Status:** CONFIRMED P1.
- **Exact file:** `backend/src/modules/admin/admin.service.ts:158-162`.
- **Vulnerable code:** `if (!review) return null` before update.
- **Root cause:** Missing entities are represented as successful nullable data instead of HTTP not-found errors.
- **Impact:** Clients can treat absent moderation targets as success and API behavior is inconsistent.
- **Fix:** Throw `NotFoundException` for missing reviews and return the updated record consistently.
- **Test:** Missing review ID and successful hide/restore response tests.

## Phase 2 — Security and authentication status

Status: Core changes implemented; only selected unit/type checks passed. End-to-end cookie/CSRF behavior, production startup, cross-process refresh rotation, and backend production build are NOT VERIFIED.

Implementation locations:

- `backend/src/common/config/environment.ts`
- `backend/src/modules/auth/dto/auth.dto.ts`
- `backend/src/modules/auth/auth.service.ts`
- `backend/src/modules/auth/auth.controller.ts`
- `backend/src/modules/auth/jwt.strategy.ts`
- `backend/src/app.module.ts`
- `backend/src/main.ts`
- `frontend/src/lib/api-client.ts`
- `frontend/src/store/features/auth/authActions.ts`
- `frontend/src/app/(auth)/login/login-form.tsx`
- `frontend/src/app/(auth)/register/register-form.tsx`

SEC-001: Public role trust removed; public registration now creates STUDENT and nested Student records. Unit test added.
SEC-002: JWT fallback removed and startup validation requires different access/refresh secrets of at least 32 characters. Startup in a live app environment is not verified.
SEC-003: Refresh tokens are set as HttpOnly, Secure-in-production, SameSite=Strict cookies. Access tokens remain in localStorage. Frontend refresh is single-flight; browser end-to-end/CSRF behavior is not verified.
SEC-014: Refresh rejects inactive users and serializes refresh operations within one process. It is not safe against multi-process races yet; refreshTokenVersion is not currently used.
SEC-015: Helmet, 1 MB JSON limit, environment validation, global throttling, and stricter auth endpoint throttling were added. Distributed rate-limit storage remains unconfigured.

Remaining Phase 2 follow-up:

- True cross-process refresh-token rotation requires database/session identifiers and should be completed with Prisma migration work.
- CSRF policy should be revalidated after frontend origin and cookie deployment configuration is finalized.
- Rate-limit storage should use Redis in horizontally scaled production deployments.

## Phase 3 — Database and Prisma

Status: Schema improvements FIXED AND VALIDATED; database migration/application BLOCKED pending database availability and safe baseline strategy.

- Added lookup indexes for booking teacher/status/time and student/status/time; reviews by teacher/visibility/date; favorites by student/date; conversations by update time; participants by user; messages by conversation/date and sender/date; notifications by user/read/date.
- Preserved existing `Review.lessonId @unique`; it already prevents more than one review per non-null lesson. The original issue table overstated this gap and has been corrected.
- Prisma Client generation succeeded using Prisma 6.19.3.
- Prisma schema validation succeeded.
- Backend TypeScript check exited 0; backend tests passed (2 files, 3 tests) after correcting a stale ConfigService test mock.
- No migration files exist. A read-only `prisma migrate status` could not connect to the configured local PostgreSQL endpoint (`localhost:51218`, database `template1`, P1001). No schema changes were applied to any database.
- Safe migration generation/application remains blocked: existing data/schema cannot be inspected while the database is unavailable, and adding a migration baseline without that inventory risks destructive drift or an unusable fresh install.
- Prisma still warns that `package.json#prisma` configuration is deprecated; no major Prisma upgrade was attempted.

## Phase 4 — Booking and lesson lifecycle

Status: APPLICATION-LEVEL CONFLICT PROTECTION AND ATOMIC TRANSITIONS FIXED AND UNIT-TESTED; PostgreSQL integration/concurrency verification BLOCKED because the configured database is unreachable.

- Booking creation and teacher status transitions now run in interactive Prisma transactions.
- PostgreSQL transaction advisory locks serialize booking operations per teacher across application processes that use this code path.
- Active pending/confirmed bookings and scheduled lessons are checked with half-open overlap comparisons (`start < otherEnd && end > otherStart`); cancelled bookings do not block availability.
- Booking confirmation creates and links the lesson atomically and allows only the pending-to-confirmed transition.
- Teacher cancellation handles pending or confirmed bookings and cancels a linked scheduled lesson atomically; terminal/repeated transitions return conflict.
- Booking endpoints now enforce STUDENT create and TEACHER confirm/cancel role metadata in addition to service ownership checks.
- Booking message has a 1000-character validation cap.
- Unit tests cover overlapping booking rejection, create+notification transaction flow, atomic lesson confirmation, and linked lesson cancellation.
- Schedule-based availability validation remains NOT VERIFIED/DEFERRED: schedule stores day/time strings without a timezone, so mapping UTC booking timestamps to teacher-local availability would be unsafe until timezone semantics are defined.
- Database exclusion constraint is NOT APPLIED: there is no migration history and the local database was unreachable. The advisory lock protects this service's transaction path but cannot constrain out-of-band database writes.
- Backend typecheck: exit code 0; backend tests: 3 files, 7 tests passed. Nest CLI build remains blocked by local package resolution; see progress log.

## Pasted master prompt remediation status

Status: IN PROGRESS. Independent implementation and verification remain; database, deployment, and external security claims are not complete.

- Final source unit tests: backend 32/32, frontend 38/38.
- Backend lint/build: PASS.
- Frontend lint/build: PASS.
- Playwright discovery: 3 tests PASS; real browser execution BLOCKED by unavailable test PostgreSQL.
- Prisma schema: PASS.
- Migration baseline: CREATED but not applied or integration-tested.
- Production dependency audit: remaining findings require review; no forced major upgrade was applied.

- Backend unit tests: 32 passed across 9 files.
- Frontend unit tests: 38 passed across 11 files.
- Root lint and build: passed.
- Prisma schema validation: passed with DATABASE_URL set.
- Migration SQL: staged additively but not applied or tested against PostgreSQL.

### Confirmed fixes completed in this continuation

- Frontend Vitest toolchain aligned to Vitest 3.2.6 and jsdom 22.1.0; frontend suite has passed 38/38 in the recovered environment.
- Next.js patched to 15.5.31 and ESLint Next config aligned to 15.5.31.
- Demo seed credentials are environment-gated and production seeding is disabled.
- Demo schedule, education, lesson, review, favorite, and notification seed operations were made replaceable or idempotent where a uniqueness key exists.
- The accidental `frontend/src/app/student/lessons/page.tsx.tmp` file was removed.
- npm is the authoritative package manager; `yarn.lock` was removed and added to `.gitignore`.
- Next.js output tracing root is explicitly set to the frontend workspace root.
- Public remote image pattern is restricted to DiceBear rather than any HTTPS host.
- A `/api/v1/health` endpoint and backend health unit test were added.
- A GitHub Actions CI workflow was added for install, Prisma validation, type checks, lint, tests, and builds.

### External blockers

- PostgreSQL migration status and migration deployment are still blocked without a live test database.
- Live refresh rotation, CSRF, cookie domain/path/Secure behavior, and Redis-backed distributed rate limiting remain unverified.
- Playwright/E2E critical journeys are added as test configuration/specs (3 discovered). Real execution is BLOCKED by Docker/PostgreSQL infrastructure; attempted execution failed on Prisma P1001 because `127.0.0.1:54329` was unreachable.
- Dependency vulnerabilities remain and forced upgrades are not applied because they are breaking or incompatible with the current React test stack.

## Full remediation status

Status: SUBSTANTIAL IMPLEMENTATION COMPLETE; PRODUCTION-READY DECLARATION BLOCKED by unavailable PostgreSQL and unexecuted external deployment/E2E checks.

### Verified

- Backend unit suite: 9 files, 32 tests passed in the latest observed run.
- Frontend unit suite: 11 files, 38 tests passed in the latest observed run.
- Root test command: passed both workspace suites.
- Backend and frontend lint: passed.
- Backend and frontend TypeScript checks: passed.
- Backend TypeScript build and frontend Next.js production build: passed.
- Prisma schema: valid; Prisma Client generated.
- Public role escalation, JWT fallback, refresh cookie handling, booking role guards, atomic confirmation/cancellation, teacher DTOs/schedule transaction, student lesson history, messaging DTO/pagination, review eligibility, and admin safeguards were implemented.

### Blocked or not verified

- PostgreSQL migrations and migration status because the configured server is unreachable.
- Real concurrent booking integration tests against PostgreSQL.
- Cross-process refresh-token replay protection and distributed rate-limit storage.
- Live Cookie/SameSite/Secure/CSRF behavior in a deployed origin configuration.
- Playwright end-to-end critical journeys.
- Production secret provisioning and infrastructure health checks.
- Dependency vulnerability audit and final infrastructure backup/deployment verification.

No destructive database command was executed. The project should not be labeled production-ready until these external checks pass.
