// Runs the e2e suite as parallel shards in one machine: node scripts/e2e-shards.mjs [shards=3] [extra playwright args]
// Each shard gets its own server port (3101+), data folder (.e2e-data-<i>) and output folder (test-results/shard-<i>).
// The tests that rewrite client/dist/sw.js (shared by every local server) run afterwards, on their own.
// Exits non-zero if any run fails. Build first (npm run build).
import { spawn } from 'node:child_process';

const args = process.argv.slice(2);
const n = /^\d+$/.test(args[0] ?? '') ? Number(args.shift()) : 3;
const bin = process.platform === 'win32' ? 'npx.cmd' : 'npx';

function run(label, pwArgs, env) {
  return new Promise((resolve) => {
    const p = spawn(bin, ['playwright', 'test', '--trace', 'off', ...pwArgs, ...args], {
      env: { ...process.env, ...env },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const prefix = (chunk) =>
      String(chunk)
        .split('\n')
        .filter((l) => l.trim())
        .forEach((l) => console.log(`[${label}] ${l}`));
    p.stdout.on('data', prefix);
    p.stderr.on('data', prefix);
    p.on('exit', (code) => resolve(code ?? 1));
  });
}

const started = Date.now();
const codes = await Promise.all(
  Array.from({ length: n }, (_, k) => {
    const i = k + 1;
    return run(`${i}/${n}`, [`--shard=${i}/${n}`, `--output=test-results/shard-${i}`], {
      E2E_PORT: String(3100 + i),
      E2E_DATA_DIR: `.e2e-data-${i}`,
      E2E_SKIP_SW: '1',
    });
  }),
);
const sw = await run('sw', ['e2e/app-update.spec.ts', 'e2e/backfill.spec.ts', '--output=test-results/shard-sw'], {
  E2E_PORT: '3100',
});
const failed = [...codes, sw].filter((c) => c !== 0).length;
console.log(`\n${failed ? `${failed} run(s) failed` : 'All shards passed'} in ${Math.round((Date.now() - started) / 1000)} s`);
process.exit(failed ? 1 : 0);
