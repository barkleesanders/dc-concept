// Deploy gate: wrangler runs this before every deploy (wrangler.jsonc "build"), so a deploy cannot reset
// this Worker away from the fleet's errors-only logging policy (Dec 22, 2026). Traces stay off.
import { readFileSync } from 'node:fs';

const file = process.argv[2] ?? new URL('../wrangler.jsonc', import.meta.url);
const o = JSON.parse(readFileSync(file, 'utf8')).observability ?? {};
const bad = [];
if (o.enabled !== true) bad.push('enabled must be true');
if (o.logs?.enabled !== true) bad.push('logs.enabled must be true');
if (o.logs?.invocation_logs !== false) bad.push('logs.invocation_logs must be false');
if ((o.head_sampling_rate ?? 1) !== 1 || (o.logs?.head_sampling_rate ?? 1) !== 1) bad.push('sampling must be 1');
if (o.traces?.enabled !== false) bad.push('traces.enabled must be false');
if (o.issues?.enabled !== true) bad.push('issues.enabled must be true');
if (bad.length) {
  console.error(`observability gate: BLOCKED\n${bad.map((b) => `  observability.${b}`).join('\n')}`);
  process.exit(1);
}
console.log('observability gate: errors-only, ok');
