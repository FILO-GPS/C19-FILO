import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { backendDir, requireLocalDatabase } from './prisma-cli.mjs';

const envPath = join(backendDir, '.env');
if (existsSync(envPath)) process.loadEnvFile(envPath);
requireLocalDatabase('filo_dev');

const require = createRequire(import.meta.url);
const { buildSync } = require('esbuild');

const seedEntry = join(backendDir, 'prisma', 'seed.ts');
const bundled = buildSync({
  entryPoints: [seedEntry],
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  write: false,
});

const code = bundled.outputFiles[0]?.text;
if (!code) {
  throw new Error('Impossibile compilare backend/prisma/seed.ts.');
}

const result = spawnSync(process.execPath, ['--input-type=module'], {
  cwd: backendDir,
  input: code,
  stdio: ['pipe', 'inherit', 'inherit'],
});
process.exit(result.status ?? 1);