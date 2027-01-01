export function validateEnvironment(environment: Record<string, unknown>) {
  const databaseUrl = typeof environment.DATABASE_URL === 'string' ? environment.DATABASE_URL.trim() : '';
  if (!/^postgres(ql)?:\/\//i.test(databaseUrl)) {
    throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL');
  }

  const jwtSecret = typeof environment.JWT_SECRET === 'string' ? environment.JWT_SECRET.trim() : '';
  const jwtRefreshSecret =
    typeof environment.JWT_REFRESH_SECRET === 'string' ? environment.JWT_REFRESH_SECRET.trim() : '';

  if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be set and contain at least 32 characters');
  }

  if (jwtRefreshSecret.length < 32) {
    throw new Error('JWT_REFRESH_SECRET must be set and contain at least 32 characters');
  }

  if (jwtSecret === jwtRefreshSecret) {
    throw new Error('JWT_SECRET and JWT_REFRESH_SECRET must be different');
  }

  return environment;
}
