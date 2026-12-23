// 构建白昼手账素材：写入 frontend/src/assets/daylight/（只新增，不改动原版资源）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fleet } from './fleet.mjs';
import { bosses } from './bosses.mjs';
import { routes } from './routes.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../..');
const OUT = path.join(ROOT, 'frontend/src/assets/daylight');
fs.mkdirSync(path.join(OUT, 'bosses'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'routes'), { recursive: true });

const origFleet = JSON.parse(fs.readFileSync(path.join(ROOT, 'frontend/src/lib/fleet.json'), 'utf8'));

// 白昼配色点缀（用于图鉴 accent / 文字强调，不改变字段结构）
const ACCENT = {
  swallow: '#4B6494', hammer: '#B8862F', weaver: '#3F8B70',
  chain: '#C98A2E', mist: '#4B7B95', stack: '#C2492F', ghost: '#5C87A0', hunter: '#B8862F',
  lattice: '#4B7B95', eclipse: '#443B34', jelly: '#7E5E9C', swarm: '#C2492F', tide: '#B8862F',
  mantis: '#3F8B70', sat: '#4B6494'
};

const units = origFleet.units.map(u => {
  const svg = fleet[u.id];
  if (!svg) throw new Error('missing fleet art: ' + u.id);
  return { ...u, svg, accent: ACCENT[u.id] || u.accent, art: 'daylight' };
});
const fleetOut = { ...origFleet, units, art: 'daylight', style: '白昼航行手账' };
fs.writeFileSync(path.join(OUT, 'fleet.json'), JSON.stringify(fleetOut, null, 1));

for (const b of bosses) fs.writeFileSync(path.join(OUT, 'bosses', b.file), b.svg);
for (const r of routes) fs.writeFileSync(path.join(OUT, 'routes', r.file), r.svg);

const manifest = {
  style: '白昼航行手账',
  since: '2026-12-19',
  note: '与原版素材并存；不替换任何现有文件。根 class 仍为 fleet-svg / boss-svg b-N，动画仅在 .daylight 作用域下由 daylightArt.css 接管。',
  canvas: { boss: '400x400', fleet: '400x400', routeLand: '1600x900', routePort: '900x1600' },
  bosses: bosses.map(b => ({
    index: b.idx, slot: 'frontend/src/assets/daylight/bosses/' + b.file,
    original: 'frontend/src/assets/starBoss/' + b.file, states: ['idle', 'charge', 'attack', 'hit', 'death']
  })),
  fleet: units.map(u => ({
    id: u.id, name: u.name, original: 'frontend/src/lib/fleet.json#units[' + origFleet.units.findIndex(o => o.id === u.id) + ']',
    daylight: 'frontend/src/assets/daylight/fleet.json#units[' + units.findIndex(o => o.id === u.id) + ']',
    muzzle: (u.svg.match(/data-muzzle="([^"]+)"/) || [])[1], hit: (u.svg.match(/data-hit="([^"]+)"/) || [])[1],
    states: ['idle', 'charge', 'attack', 'hit', 'death']
  })),
  routes: routes.map(r => ({
    scene: r.scene, name: r.name, aspect: r.aspect,
    file: 'frontend/src/assets/daylight/routes/' + r.file,
    original: ['dawn-ring', 'forge-port', 'unreg-clock'].includes(r.scene) ? 'frontend/src/assets/route-bg/' + r.file.replace('.svg', '.png') : null,
    layers: ['dl-far', 'dl-near', 'dl-guard']
  }))
};
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1));

const kb = s => (Buffer.byteLength(s) / 1024).toFixed(1) + 'KB';
console.log('fleet.json', kb(JSON.stringify(fleetOut)));
console.log('bosses', bosses.map(b => b.file + ':' + kb(b.svg)).join(' '));
console.log('routes', routes.map(r => r.file + ':' + kb(r.svg)).join(' '));
