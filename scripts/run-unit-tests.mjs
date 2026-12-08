import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import process from 'node:process';

// HTTP se ejecuta aparte contra el servidor de producción local.
const files = readdirSync('scripts').filter(name => name.endsWith('.test.mjs') && name !== 'local-http.test.mjs').sort().map(name => `scripts/${name}`);
const result = spawnSync(process.execPath, ['--test', ...files], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
