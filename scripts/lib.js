// Scans /photos and builds the data the site needs. No dependencies.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const EXT = /\.(jpe?g|png|webp|avif|gif|svg)$/i;
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function readJSON(rel, fallback) {
  try { return JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8')); }
  catch (e) { if (e.code !== 'ENOENT') console.warn(`! Could not read ${rel}: ${e.message}`); return fallback; }
}
function files(dir) {
  try { return fs.readdirSync(path.join(root, 'photos', dir)).filter(f => EXT.test(f)).sort(); }
  catch { return []; }
}
const url = (dir, f) => `photos/${dir}/${encodeURIComponent(f)}`;

// Filename convention:  YYYY-MM-DD-some-title[-wide].jpg   (month/day optional)
function entry(f, stories) {
  const base = f.replace(EXT, '');
  const m = base.match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?[-_ ]?(.*)$/);
  let y, mo, d, rest = base;
  if (m) { y = +m[1]; mo = m[2] ? +m[2] : 0; d = m[3] ? +m[3] : 0; rest = m[4]; }
  else { const t = fs.statSync(path.join(root, 'photos/gallery', f)).mtime; y = t.getFullYear(); mo = t.getMonth() + 1; d = t.getDate(); }
  const W = /(^|[-_ ])wide([-_ ]|$)/i;
  const title = rest.replace(new RegExp(W.source, 'ig'), ' ').replace(/[-_]+/g, ' ').trim() || 'Untitled';
  const e = {
    src: url('gallery', f), year: y, sort: y * 10000 + mo * 100 + d,
    date: mo ? `${MON[mo - 1]} ${y}` : `${y}`, title, wide: W.test(rest),
    place: '', note: '', set: ''
  };
  return Object.assign(e, stories[f] || {});
}

function scan() {
  const stories = readJSON('photos/stories.json', {});
  const gallery = files('gallery').map(f => entry(f, stories)).sort((a, b) => b.sort - a.sort);
  const hero = files('hero').map(f => url('hero', f));
  return { hero, gallery };
}
module.exports = { root, scan, readJSON };
