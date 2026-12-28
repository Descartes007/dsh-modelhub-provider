import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const testDir = path.join(root, 'test');
const argv = process.argv.slice(2);
const flags = argv.filter((item) => item.startsWith('-'));
const chosen = argv.filter((item) => !item.startsWith('-'));
const files = chosen.length
  ? chosen
  : fs.readdirSync(testDir).filter((name) => name.endsWith('.test.js')).sort().map((name) => path.join(testDir, name));
for (const file of files) {
  if (!/\.test\.[cm]?js$/.test(file) || !fs.existsSync(file)) {
    console.error(`Not a test file: ${file}`);
    process.exit(2);
  }
}

const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'modelhub-provider-test-'));
const env = {};
for (const [key, value] of Object.entries(process.env)) {
  if (/^(HOME|USERPROFILE|APPDATA|LOCALAPPDATA|XDG_.*|DSH_HOME|NODE_TEST_CONTEXT|npm_.*)$/i.test(key)) continue;
  env[key] = value;
}
env.HOME = sandbox;
env.USERPROFILE = sandbox;
env.APPDATA = path.join(sandbox, 'AppData', 'Roaming');
env.LOCALAPPDATA = path.join(sandbox, 'AppData', 'Local');
const pathKey = Object.keys(env).find((key) => key.toUpperCase() === 'PATH') ?? 'PATH';
env[pathKey] = [path.dirname(process.execPath), env[pathKey]].filter(Boolean).join(path.delimiter);

let failed = false;
let leaked = [];
try {
  const result = spawnSync(process.execPath, ['--test', ...flags, ...files], { env, stdio: 'inherit' });
  failed = result.status !== 0;
  leaked = fs.readdirSync(sandbox, { withFileTypes: true }).map((entry) => entry.name);
} finally {
  fs.rmSync(sandbox, { recursive: true, force: true });
}
if (leaked.length) {
  console.error(`Tests wrote to the temporary home: ${leaked.join(', ')}`);
  failed = true;
}
process.exitCode = failed ? 1 : 0;
