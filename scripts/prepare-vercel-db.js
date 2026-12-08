const { spawnSync } = require('node:child_process');
const path = require('node:path');

if (process.env.VERCEL_ENV === 'production' && process.env.ALLOW_DEMO_SEED === 'true') {
  const { DATABASE_URL_UNPOOLED, DATABASE_URL, POSTGRES_URL, DEMO_PASSWORD, VERCEL_PROJECT_PRODUCTION_URL } = process.env;
  const connection = DATABASE_URL_UNPOOLED || DATABASE_URL || POSTGRES_URL;
  if (!connection || !DEMO_PASSWORD || !VERCEL_PROJECT_PRODUCTION_URL) {
    throw new Error('Production demo setup requires a PostgreSQL connection, DEMO_PASSWORD and the Vercel production URL.');
  }
  const result = spawnSync(process.execPath, ['scripts/seed.js'], {
    cwd: path.join(__dirname, '../backend'),
    stdio: 'inherit',
    env: { ...process.env, DATABASE_URL: connection, DEMO_APP_URL: `https://${VERCEL_PROJECT_PRODUCTION_URL}` },
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}
