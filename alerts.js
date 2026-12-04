// Phone alerts through ntfy (https://ntfy.sh): a free, open-source notification app with no account or email.
// Every program and every school has its own public topic. The site's "Alerts" button shows people how to
// subscribe, and tools/notify-followers.mjs (run by the hourly update) posts new results to those topics.
// Both import this file, so they always agree on topic names.
export const NTFY_HOST = 'ntfy.sh';
const slug = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
// ntfy topics can be at most 64 characters; long ones are shortened and given a short fingerprint so they stay unique.
const hash = s => { let h = 5381; for (const c of s) h = (Math.imul(h, 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36).padStart(6, '0').slice(-6); };
const clip = t => t.length <= 64 ? t : t.slice(0, 57).replace(/-+$/, '') + '-' + hash(t);
// Program ids look like OFFICIAL_Waterloo__computer_science (school + official name), so they survive data updates.
export function programTopic(id) {
  const m = /^(?:OFFICIAL|REPORTED)_(.+?)__(.+)$/.exec(String(id || ''));
  return m ? clip('offeratlas-' + slug(m[1]) + '-' + slug(m[2].replaceAll('_', ' '))) : null;
}
export const schoolTopic = institutionId => clip('offeratlas-' + slug(institutionId) + '-all');
export const schoolSlug = university => slug(university).replace(/^(.{0,110})-.*$/, (m, a) => m.length > 110 ? a : m);
export const subscribeLinks = (topic, label) => ({
  app: `ntfy://${NTFY_HOST}/${topic}?display=${encodeURIComponent(label)}`,   // Android app: subscribes in one tap
  web: `https://${NTFY_HOST}/${topic}`,                                       // ntfy web app (any browser)
  android: 'https://play.google.com/store/apps/details?id=io.heckel.ntfy',
  ios: 'https://apps.apple.com/us/app/ntfy/id1625396347'
});

const ICON = { Offer: '✅', Rejected: '❌', Waitlisted: '⏳', Deferred: '↪️', Alternate: '↪️' };
const shortUni = u => String(u || '').replace(/^University of /, '').replace(/ University$/, '').replace(/ · .*$/, '');
const fmtDate = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3])).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', timeZone: 'UTC' }) : ''; };
const line = (r, withProgram) => [ICON[r.outcome] || '•', r.outcome, withProgram ? r.programName : null,
  Number.isFinite(r.average) ? r.averageLabel + '%' : null, r.decisionDate ? fmtDate(r.decisionDate) : null].filter(Boolean).join(' · ').replace(/^(\S+) · /, '$1 ');
const plural = (n, w) => `${n} new ${w}${n === 1 ? '' : 's'}`;
const MAX_LINES = 12;
const body = (rs, withProgram) => rs.slice(0, MAX_LINES).map(r => line(r, withProgram)).join('\n') + (rs.length > MAX_LINES ? `\n…and ${rs.length - MAX_LINES} more` : '');

// One message per program and one per school, for the reports in newIds. `reports` are the catalog's reports
// (buildProgramCatalog(...).reports), so names match what the site shows.
export function alertMessages({ reports, newIds, site = 'https://offeratlas.github.io' }) {
  const fresh = reports.filter(r => newIds.has(r.id) && !r.isSourceCollection)
    .sort((a, b) => (a.outcome === 'Offer' ? 0 : 1) - (b.outcome === 'Offer' ? 0 : 1) || (b.average || 0) - (a.average || 0));
  const byProgram = new Map(), bySchool = new Map();
  for (const r of fresh) {
    if (!byProgram.has(r.program)) byProgram.set(r.program, []); byProgram.get(r.program).push(r);
    if (!bySchool.has(r.institutionId)) bySchool.set(r.institutionId, []); bySchool.get(r.institutionId).push(r);
  }
  const out = [];
  for (const [id, rs] of byProgram) {
    const topic = programTopic(id); if (!topic) continue;
    out.push({ topic, title: `${rs[0].programName} · ${shortUni(rs[0].university)}: ${plural(rs.length, 'result')}`,
      message: body(rs, false), click: `${site}/?p=${encodeURIComponent(id)}`, tags: ['mortar_board'] });
  }
  for (const [inst, rs] of bySchool) {
    out.push({ topic: schoolTopic(inst), title: `${shortUni(rs[0].university)}: ${plural(rs.length, 'result')}`,
      message: body(rs, true), click: `${site}/schools/${schoolSlug(rs[0].university)}/`, tags: ['mortar_board'] });
  }
  return out;
}
