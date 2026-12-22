// Lit la vigilance Météo-France de la Gironde (flux MeteoAlarm) et écrit alertes.json.
// Usage : node scripts/alertes.mjs dossier-de-sortie [flux-local.json]
import fs from 'node:fs';
import path from 'node:path';

const URL = 'https://feeds.meteoalarm.org/api/v1/warnings/feeds-france';
const AREA = 'FR612'; // Gironde

export function extract(feed, now = Date.now()) {
  if (!Array.isArray(feed.warnings) || !feed.warnings.length) throw new Error('flux vide');
  const items = [];
  for (const {alert} of feed.warnings) {
    if (alert.status !== 'Actual') continue;
    const info = alert.info.find(i => i.language?.startsWith('fr') && i.area?.some(a => a.geocode?.some(g => g.value === AREA)));
    if (!info) continue;
    const p = Object.fromEntries((info.parameter || []).map(q => [q.valueName, q.value]));
    items.push({type: p.awareness_type, level: parseInt(p.awareness_level, 10), sent: Date.parse(alert.sent), from: Date.parse(info.onset || info.effective), to: Date.parse(info.expires),
      name: info.event.replace(/^Vigilance \S+ /, '').replace('pluie-inondation', 'pluie et inondation').replace('vagues-submersion', 'vagues et submersion').replace(/-/g, ' ')});
  }
  const out = [];
  for (const a of items.filter(i => i.level > 1)) {
    // Un message plus récent du même type remplace l'ancien à partir de son début.
    // Les messages d'un même bulletin partent à quelques secondes d'écart, d'où la marge de 2 min.
    const later = items.filter(b => b.type === a.type && b.sent > a.sent + 120e3 && b.from < a.to);
    const to = Math.min(a.to, ...later.map(b => Math.max(b.from, a.from)));
    if (to > now && to > a.from) out.push({level: a.level, name: a.name, from: new Date(a.from).toISOString(), to: new Date(to).toISOString()});
  }
  return out.filter((a, i) => out.findIndex(b => JSON.stringify(b) === JSON.stringify(a)) === i);
}

if (process.argv[1]?.endsWith('alertes.mjs')) {
  const [, , dir = '.', local] = process.argv;
  let feed;
  if (local) feed = JSON.parse(fs.readFileSync(local, 'utf8'));
  else {
    const r = await fetch(URL, {signal: AbortSignal.timeout(30000)});
    if (!r.ok) throw new Error('MeteoAlarm : HTTP ' + r.status);
    feed = await r.json();
  }
  const res = {checked: new Date().toISOString(), alerts: extract(feed)};
  fs.writeFileSync(path.join(dir, 'alertes.json'), JSON.stringify(res));
  console.log(JSON.stringify(res));
}
