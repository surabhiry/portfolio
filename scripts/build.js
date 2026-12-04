// Produces a static site in /dist (this is what Cloudflare serves).
const fs = require('fs'), path = require('path');
const { root, scan, readJSON } = require('./lib');
const dist = path.join(root, 'dist');
fs.rmSync(dist, { recursive: true, force: true });
fs.cpSync(path.join(root, 'src'), dist, { recursive: true });
fs.cpSync(path.join(root, 'photos'), path.join(dist, 'photos'), { recursive: true });
const data = scan();
fs.writeFileSync(path.join(dist, 'photos.json'), JSON.stringify(data));
fs.writeFileSync(path.join(dist, 'site.json'), JSON.stringify(readJSON('site.config.json', {})));
console.log(`Built -> dist/  (${data.hero.length} hero, ${data.gallery.length} gallery photos)`);
