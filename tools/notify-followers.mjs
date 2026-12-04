// Posts this update's new results to the public ntfy topics people subscribe to from the site's "Alerts" button
// (one topic per program, one per school; names come from alerts.js). Run by the hourly workflow after publishing.
// Without --send it only prints what it would post. Your private NTFY_TOPIC is not used here.
// Run from the repository root: node tools/notify-followers.mjs [--send]
import { readFileSync } from 'node:fs';
import { buildProgramCatalog } from '../catalog.js';
import { alertMessages, NTFY_HOST } from '../alerts.js';

const MAX_NEW = 150;       // more than this at once means ids were rebuilt, not real new results: send nothing
const MAX_MESSAGES = 80;   // stay well inside ntfy.sh's free limits
let before;
try { before = new Set(JSON.parse(readFileSync(process.env.BEFORE_IDS || '/tmp/before_ids.json', 'utf8'))); }
catch { console.log('No list of earlier results; skipping follower alerts.'); process.exit(0); }
const snap = JSON.parse(readFileSync('snapshot.json', 'utf8'));
const newIds = new Set(snap.reports.map(r => r.id).filter(id => !before.has(id)));
if (!newIds.size) { console.log('No new results; no follower alerts.'); process.exit(0); }
if (newIds.size > MAX_NEW) { console.log(`${newIds.size} "new" results at once looks like an id change, not real reports; skipping follower alerts.`); process.exit(0); }

const { reports } = buildProgramCatalog(snap.programs, snap.reports, snap.reportSources);
const messages = alertMessages({ reports, newIds });
console.log(`${newIds.size} new results -> ${messages.length} alert(s)`);
const send = process.argv.includes('--send');
let sent = 0, failed = 0;
for (const m of messages.slice(0, MAX_MESSAGES)) {
  console.log(`[${m.topic}] ${m.title}\n  ${m.message.replaceAll('\n', '\n  ')}`);
  if (!send) continue;
  try {
    const res = await fetch(`https://${NTFY_HOST}/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) });
    if (res.ok) sent++; else { failed++; console.log('  ntfy status', res.status); }
  } catch (e) { failed++; console.log('  ntfy error', e.message); }
  await new Promise(r => setTimeout(r, 400));
}
if (messages.length > MAX_MESSAGES) console.log(`(${messages.length - MAX_MESSAGES} more not sent: limit ${MAX_MESSAGES} per update)`);
if (send) console.log(`sent ${sent}, failed ${failed}`);
// Never fail the update because of alerts.
