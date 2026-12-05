(async () => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const get = u => fetch(u, { cache: 'no-store' }).then(r => { if (!r.ok) throw 0; return r.json(); });

  let site = {}, data;
  try { [site, data] = await Promise.all([get('site.json').catch(() => ({})), get('photos.json')]); }
  catch { document.body.insertAdjacentHTML('afterbegin', '<p class="empty">Could not load photos.json — run “npm run dev” and open http://localhost:3000</p>'); return; }

  /* ── site text ── */
  if (site.title) document.title = site.title;
  if (site.accent) document.documentElement.style.setProperty('--red', site.accent);
  $('about').innerHTML = (site.intro || []).map(t => `<p>${esc(t)}</p>`).join('');
  const c = site.contact || {};
  const ig = c.instagram ? `<a href="https://instagram.com/${esc(c.instagram.replace(/^@/, ''))}" target="_blank" rel="noopener">Instagram</a>` : '';
  const mail = c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : '';
  $('contact').innerHTML = `${esc(c.headline || 'Say hello')}<small>${[mail, ig, esc(c.location || '')].filter(Boolean).join(' — ')}</small>`;

  const gallery = data.gallery || [];

  /* ── opening pair: only these two blocks rotate ── */
  let heroList = (data.hero || []).slice();
  if (heroList.length < 2) heroList = heroList.concat(gallery.map(p => p.src)).slice(0, Math.max(2, heroList.length));
  const hero = $('hero');
  const slots = [0, 1].map(() => { const d = document.createElement('div'); d.className = 'slot'; hero.appendChild(d); return d; });
  if (heroList.length) {
    heroList.forEach(s => { const i = new Image(); i.src = s; });                     // preload
    const show = (slot, src) => {
      const next = document.createElement('img'); next.alt = ''; next.src = src;
      slot.appendChild(next);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        next.classList.add('on');
        [...slot.querySelectorAll('img')].forEach(o => { if (o !== next) { o.classList.remove('on'); setTimeout(() => o.remove(), 1600); } });
      }));
    };
    const n = heroList.length, shown = [0, 1 % n];
    show(slots[0], heroList[shown[0]]); show(slots[1], heroList[shown[1]]);
    if (n > 1) {
      let turn = 0;
      setInterval(() => {
        if (n === 2) { shown.reverse(); slots.forEach((s, i) => show(s, heroList[shown[i]])); return; }
        const s = turn++ % 2, o = 1 - s;
        let nx = (shown[s] + 2) % n; if (nx === shown[o]) nx = (nx + 1) % n;
        shown[s] = nx; show(slots[s], heroList[nx]);
      }, (site.heroSeconds || 4) * 500);                                                // slots take turns
    }
  }

  /* ── gallery, grouped by year, auto-aligned ── */
  const work = $('work');
  if (!gallery.length) work.innerHTML = '<p class="empty">Add photos to /photos/gallery</p>';
  const years = [...new Set(gallery.map(p => p.year))];
  years.forEach(y => {
    const list = gallery.map((p, i) => ({ ...p, i })).filter(p => p.year === y);
    // a lone photo (before a wide one, or last in the year) spans the full row so nothing is left hanging
    let pending = null;
    list.forEach(p => {
      if (p.wide) { if (pending) { pending.wide = true; pending = null; } }
      else if (pending) pending = null; else pending = p;
    });
    if (pending) pending.wide = true;

    const wrap = document.createElement('div'); wrap.className = 'reveal';
    wrap.innerHTML = `<div class="yr"><span>${y}</span><span>${list.length} ${list.length > 1 ? 'stories' : 'story'}</span></div><div class="rows"></div>`;
    const rows = wrap.querySelector('.rows');
    list.forEach(p => {
      const f = document.createElement('figure'); f.tabIndex = 0; f.dataset.i = p.i; if (p.wide) f.className = 'wide';
      const where = [p.place, p.date].filter(Boolean).join(' · ');
      f.innerHTML = `<div class="ph"><img loading="lazy" src="${esc(p.src)}" alt="${esc(p.title)}"></div><figcaption><span>${esc(p.title)}</span><span>${esc(where)}</span></figcaption>`;
      rows.appendChild(f);
    });
    work.appendChild(wrap);
  });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .06 });
  document.querySelectorAll('.reveal').forEach(r => io.observe(r));

  document.addEventListener('contextmenu', e => { if (e.target.tagName === 'IMG') e.preventDefault(); });
  document.addEventListener('dragstart', e => { if (e.target.tagName === 'IMG') e.preventDefault(); });

  /* ── story view ── */
  const story = $('story'); let cur = 0;
  function fill(i) {
    cur = (i + gallery.length) % gallery.length; const p = gallery[cur];
    $('sImg').src = p.src; $('sImg').alt = p.title;
    $('sMeta').textContent = [p.place, p.date].filter(Boolean).join(' — ');
    $('sTitle').textContent = p.title;
    $('sNote').textContent = p.note || ''; $('sNote').style.display = p.note ? '' : 'none';
    $('sSet').textContent = `${String(cur + 1).padStart(2, '0')} / ${String(gallery.length).padStart(2, '0')}${p.set ? ' — ' + p.set : ''}`;
  }
  const openStory = i => { fill(i); story.classList.add('open'); requestAnimationFrame(() => story.classList.add('show')); document.body.style.overflow = 'hidden'; };
  const closeStory = () => { story.classList.remove('show'); setTimeout(() => { story.classList.remove('open'); document.body.style.overflow = ''; }, 350); };
  work.addEventListener('click', e => { const f = e.target.closest('figure'); if (f) openStory(+f.dataset.i); });
  addEventListener('keydown', e => {
    if (!story.classList.contains('open')) { if (e.key === 'Enter') { const f = e.target.closest && e.target.closest('figure'); if (f) openStory(+f.dataset.i); } return; }
    if (e.key === 'Escape') closeStory(); if (e.key === 'ArrowRight') fill(cur + 1); if (e.key === 'ArrowLeft') fill(cur - 1);
  });
  $('close').onclick = closeStory; $('next').onclick = () => fill(cur + 1); $('prev').onclick = () => fill(cur - 1);
})();
