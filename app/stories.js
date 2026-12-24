// Local stories: Old Bailey trials and newspaper reports, each a dot on the map, and listed by how near they are.
// Trials come from the Old Bailey Online XML data (Howard 2017, University of Sheffield, CC BY-NC 4.0).
// The files in stories/ each cover a square of 1/50 of a degree. Shares map, spot, watch, here and $ with app.js.
(() => {
  const page = $('stories'), body = $('storybody'), list = $('storylist'), article = $('story');
  const cells = new Map(), known = new Map(), SIDE = 50, DOTS_FROM = 13;
  const index = fetch('stories/index.json').then(r => r.json()).catch(() => null);
  const make = (tag, text, more) => Object.assign(document.createElement(tag), { textContent: text }, more);
  function cell(key) {
    if (!cells.has(key)) {
      const got = fetch(`stories/${key}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }).then(place);
      cells.set(key, got); got.catch(() => cells.delete(key));
    }
    return cells.get(key);
  }
  // Each story has its own spot somewhere along its street
  const place = stories => { for (const s of stories) { s.at = [s.g[1], s.g[2]]; known.set(s.id, s); } return stories; };
  // Every story in the squares that touch a box
  async function within([w, s, e, n]) {
    const all = await index; if (!all) throw 0;
    const want = all.filter(k => { const [x, y] = k.split('_').map(Number); return x >= Math.floor(w * SIDE) && x <= Math.floor(e * SIDE) && y >= Math.floor(s * SIDE) && y <= Math.floor(n * SIDE); });
    return (await Promise.all(want.map(cell))).flat();
  }
  const metres = (a, b) => Math.hypot((a[0] - b[0]) * 111320 * Math.cos(a[1] * Math.PI / 180), (a[1] - b[1]) * 111270);
  const far = d => d < 75 ? 'here' : d < 950 ? `${Math.round(d / 50) * 50} m away` : `${(d / 1000).toFixed(1)} km away`;

  // ---------- The list ----------
  let found = [], kind = '', shown = 0, opening = 0, scrolled = 0, from = null, alone = false; // alone: opened from its dot, with no list behind it
  async function open() {
    const mine = ++opening; from = spot(); alone = false;
    page.hidden = false; showList(); body.scrollTop = 0;
    $('storytitle').textContent = 'Local stories'; $('storytitle').focus();
    $('storyitems').replaceChildren(); $('storymore').hidden = true; $('storyfoot').textContent = ''; $('storynote').textContent = 'Looking for stories…'; $('storykinds').hidden = true;
    const dx = .025, dy = .016;
    try { found = await within([from[0] - dx, from[1] - dy, from[0] + dx, from[1] + dy]); }
    catch { if (mine === opening) $('storynote').textContent = 'The stories could not be loaded. Check your signal and try again.'; return; }
    if (mine !== opening) return;
    found = found.map(s => ({ ...s, far: metres(from, [s.g[1], s.g[2]]) })).filter(s => s.far < 1800);
    // Nearest streets first; on each street the fullest stories lead, as they do in the files
    found.sort((a, b) => Math.floor(a.far / 150) - Math.floor(b.far / 150) || !!b.s - !!a.s);
    kind = ''; draw();
  }
  function draw() {
    document.querySelectorAll('#storykinds button').forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === kind));
    const some = found.filter(s => !kind || s.k === kind), both = found.some(s => s.k === 'court') && found.some(s => s.k === 'paper');
    $('storykinds').hidden = !both; $('storyitems').replaceChildren(); shown = 0;
    $('storynote').textContent = !found.length ? 'No stories collected for this spot yet. They cover inner London, and Hackney has the most.'
      : `True stories within a mile or so of ${watch !== null && here ? 'you' : 'the middle of the map'}, nearest first. Each one is also a green dot on the map.`;
    more(some);
    const q = encodeURIComponent(some[0]?.g[0] || '');
    $('storyfoot').replaceChildren('Court cases: ', make('a', 'Old Bailey Online', { href: 'https://www.oldbaileyonline.org/', target: '_blank', rel: 'noopener' }), ', 1674 to 1913. Newspapers: ', make('a', 'Papers Past', { href: 'https://paperspast.natlib.govt.nz/', target: '_blank', rel: 'noopener' }), ', New Zealand papers that reprinted London news.');
    if (q) $('storyfoot').append(' ', make('a', `Search British newspapers for ${decodeURIComponent(q)}`, { href: `https://www.britishnewspaperarchive.co.uk/search/results?basicsearch=${q}`, target: '_blank', rel: 'noopener' }), ' (free to search, pay to read).');
  }
  function more(some = found.filter(s => !kind || s.k === kind)) {
    some.slice(shown, shown + 25).forEach(s => {
      const li = make('li', ''), b = make('button', ''), text = make('span', s.t);
      text.append(make('small', `${s.g[0]}, ${far(s.far)} · ${s.k === 'paper' ? 'Newspaper' : 'Old Bailey'}`));
      b.append(make('b', s.y), text); b.onclick = () => read(s);
      li.append(b); $('storyitems').append(li);
    });
    shown += 25; $('storymore').hidden = shown >= some.length;
  }
  $('storymore').onclick = () => more();
  $('storykinds').onclick = e => { const b = e.target.closest('button'); if (b) { kind = b.dataset.kind; draw(); } };

  // ---------- One story ----------
  // Pick out the street wherever the text names it, by its name now or then ("High Street" alone will do for Poplar High Street)
  function light(el, s) {
    const names = s.g[0].replace(')', '').split(' (then ').flatMap(n => [n, ...(n.match(/(High|Church) Street$/) || []).slice(0, 1)]);
    const parts = el.textContent.split(new RegExp(`(${names.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[- ]')).join('|')})`, 'i'));
    el.replaceChildren(...parts.map((t, i) => i % 2 ? make('mark', t) : t));
  }
  function read(s) {
    scrolled = body.scrollTop;
    const part = (title, text, tag = 'p') => text ? [make('h4', title), make(tag, text)] : [];
    const old = +s.y < 1840 && /death/i.test(s.p || '');
    const link = s.k === 'paper' ? make('a', 'Read the cutting', { href: s.u }) : make('a', 'Read the whole trial', { href: `https://www.oldbaileyonline.org/record/${s.id}` });
    Object.assign(link, { target: '_blank', rel: 'noopener', className: 'go' });
    article.replaceChildren(make('h3', s.t), make('p', `${s.g[0]}. ${s.k === 'paper' ? `${s.pub}, ${s.d}` : `Tried at the Old Bailey, ${s.d}`}`, { className: 'when' }),
      ...(s.s ? [make('p', s.s)] : []),
      ...(s.k === 'court' ? [
        ...part('Accused', s.who), ...part('Verdict', s.v),
        ...part('Sentence', s.p && s.p + (old ? '. Many death sentences at this time were later reduced.' : '')),
        ...part('The charge', s.c), ...part('Told in court', s.x, 'blockquote'), ...part('Where the street comes in', s.q, 'blockquote')] : []));
    const row = make('div', '', { className: 'row' }), see = make('button', 'See it on the map');
    see.onclick = () => { shut(); if (watch !== null) stopWalking(); map.easeTo({ center: s.at, zoom: 18, duration: 800 }); };
    row.append(link, see); article.append(row);
    if (s.k === 'court') article.append(make('p', 'The dot is somewhere along this street, not at the exact house.', { className: 'when' }));
    article.querySelectorAll('p:not(.when), blockquote').forEach(el => light(el, s)); mark(s);
    list.hidden = true; article.hidden = false; $('storyback').hidden = alone; $('storytitle').textContent = s.k === 'paper' ? 'Newspaper' : 'Court case'; body.scrollTop = 0; $('storytitle').focus();
  }
  function showList() { article.hidden = true; list.hidden = false; $('storyback').hidden = true; }
  const shut = () => { page.hidden = true; opening++; };
  $('storyback').onclick = () => { showList(); $('storytitle').textContent = 'Local stories'; body.scrollTop = scrolled; };
  $('storyclose').onclick = shut;
  $('storybtn').onclick = () => open();
  addEventListener('keydown', e => { if (e.key === 'Escape' && !page.hidden) article.hidden || alone ? shut() : $('storyback').click(); });

  // ---------- A dot on the map for every story ----------
  let dotted = 0;
  const feature = s => ({ type: 'Feature', properties: { id: s.id }, geometry: { type: 'Point', coordinates: s.at } });
  async function dots() {
    if (map.getZoom() < DOTS_FROM) return;
    const b = map.getBounds();
    try { await within([b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]); } catch { return; } // no signal, so try again on the next move
    if (dotted === known.size) return;
    dotted = known.size;
    map.getSource('stories').setData({ type: 'FeatureCollection', features: [...known.values()].map(feature) });
  }
  // The story last read turns red and shows its street's name
  let label = null;
  function mark(s) {
    if (map.getLayer('stories')) map.setPaintProperty('stories', 'circle-color', ['case', ['==', ['get', 'id'], s.id], '#9b3022', '#2f4a3a']);
    label?.remove();
    label = new maplibregl.Marker({ element: make('div', s.g[0], { className: 'storyname' }), anchor: 'bottom', offset: [0, -14] }).setLngLat(s.at).addTo(map);
  }
  // Old-map tiles can take a long time, so start as soon as the style is there rather than on 'load'
  function begin() {
    if (!map.getLayer('today')) return void map.once('styledata', begin);
    map.addSource('stories', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({ id: 'stories', type: 'circle', source: 'stories', minzoom: DOTS_FROM, paint: {
      'circle-color': '#2f4a3a', 'circle-stroke-color': '#f1e6cc', 'circle-pitch-scale': 'viewport',
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 13, 3, 15.5, 5.5, 17.5, 8], 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 13, 1, 16, 2] } });
    map.on('moveend', dots); dots();
  }
  begin();
  map.on('load', () => map.moveLayer('stories')); // above the lost streets
  map.on('click', e => {
    if (!map.getLayer('stories')) return;
    const { x, y } = e.point, R = 16, away = s => { const p = map.project(s.at); return Math.hypot(p.x - x, p.y - y); };
    const ids = new Set(map.queryRenderedFeatures([[x - R, y - R], [x + R, y + R]], { layers: ['stories'] }).map(f => f.properties.id));
    const near = [...ids].map(id => known.get(id)).sort((a, b) => away(a) - away(b));
    if (!near.length) return;
    // Too crowded to tell which was meant: go closer, where the dots stand apart
    if (near.length > 1 && map.getZoom() < 16.5) return void map.easeTo({ zoom: 17.5, around: near[0].at, duration: 600 });
    alone = true; page.hidden = false; read(near[0]);
  });
})();
