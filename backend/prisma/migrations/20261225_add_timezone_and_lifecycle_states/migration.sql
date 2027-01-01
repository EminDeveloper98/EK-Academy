-- Additive migration only. Existing teacher availability is assigned UTC until IANA zones are configured.
ALTER TABLE "teachers"
ADD COLUMN IF NOT EXISTS "timezone" TEXT NOT NULL DEFAULT 'UTC';

ALTER TYPE "LessonStatus" ADD VALUE IF NOT EXISTS 'NO_SHOW';
ALTER TYPE "BookingStatus" ADD VALUE IF NOT EXISTS 'REJECTED';
