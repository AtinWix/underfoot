// Local stories: Old Bailey trials and newspaper reports, on the streets where they happened, listed by how near they are.
// Trials come from the Old Bailey Online XML data (Howard 2017, University of Sheffield, CC BY-NC 4.0).
// stories/streets.json has the line of every street: name n, middle at, lines l, and the file c that holds its stories.
// The records rarely say where on a street something happened, so the whole street is marked, never one spot. Shares map, spot, watch, here and $ with app.js.
(() => {
  const page = $('stories'), body = $('storybody'), list = $('storylist'), article = $('story');
  const cells = new Map(), SHOW_FROM = 13;
  let lines = null;
  const streets = () => lines ??= fetch('stories/streets.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(all => all.map(st => ({ ...st, at: middle(st.l) }))).catch(e => { lines = null; throw e; });
  // A point on the street itself, half way along its longest stretch, for its dot and its name
  function middle(l) {
    const len = line => line.slice(1).map((q, i) => Math.hypot((q[0] - line[i][0]) * .62, q[1] - line[i][1])), sum = a => a.reduce((s, v) => s + v, 0);
    const line = l.reduce((a, b) => sum(len(b)) > sum(len(a)) ? b : a), parts = len(line); let left = sum(parts) / 2, i = 0;
    while (i < parts.length - 1 && left > parts[i]) left -= parts[i++];
    const t = parts[i] ? left / parts[i] : 0; return [0, 1].map(k => line[i][k] + (line[i + 1][k] - line[i][k]) * t);
  }
  const make = (tag, text, more) => Object.assign(document.createElement(tag), { textContent: text }, more);
  function cell(key) {
    if (!cells.has(key)) {
      const got = fetch(`stories/${key}.json`).then(r => { if (!r.ok) throw 0; return r.json(); });
      cells.set(key, got); got.catch(() => cells.delete(key));
    }
    return cells.get(key);
  }
  // The stories of these streets, each with its street
  const storiesOf = async some => (await Promise.all([...new Set(some.map(st => st.c))].map(cell))).flat()
    .flatMap(s => { const street = some.find(st => st.i === s.at); return street ? [{ ...s, street }] : []; });
  // How far a street is, at its nearest point
  function off(at, street) {
    const kx = 111320 * Math.cos(at[1] * Math.PI / 180), ky = 111270; let best = Infinity;
    for (const line of street.l) for (let i = 1; i < line.length; i++) {
      const ax = (line[i - 1][0] - at[0]) * kx, ay = (line[i - 1][1] - at[1]) * ky, dx = (line[i][0] - line[i - 1][0]) * kx, dy = (line[i][1] - line[i - 1][1]) * ky;
      const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
      best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
    }
    return best;
  }
  const far = d => d < 75 ? 'here' : d < 950 ? `${Math.round(d / 50) * 50} m away` : `${(d / 1000).toFixed(1)} km away`;

  // ---------- The list ----------
  let found = [], kind = '', shown = 0, opening = 0, scrolled = 0, from = null, alone = false, name = 'Local stories'; // alone: the only story on a street tapped on the map, with no list behind it
  async function open() {
    const mine = ++opening; from = spot(); alone = false; name = 'Local stories';
    page.hidden = false; showList(); body.scrollTop = 0;
    $('storytitle').textContent = name; $('storytitle').focus();
    $('storyitems').replaceChildren(); $('storymore').hidden = true; $('storyfoot').textContent = ''; $('storynote').textContent = 'Looking for stories…'; $('storykinds').hidden = true;
    let got;
    try { got = await storiesOf((await streets()).map((st, i) => ({ ...st, i, far: off(from, st) })).filter(st => st.far < 1800)); }
    catch { if (mine === opening) $('storynote').textContent = 'The stories could not be loaded. Check your signal and try again.'; return; }
    if (mine !== opening) return;
    found = got.map(s => ({ ...s, far: s.street.far }));
    // Nearest streets first; on each street the fullest stories lead, as they do in the files
    found.sort((a, b) => Math.floor(a.far / 150) - Math.floor(b.far / 150) || !!b.s - !!a.s);
    kind = ''; draw();
  }
  function draw() {
    document.querySelectorAll('#storykinds button').forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === kind));
    const some = found.filter(s => !kind || s.k === kind), both = found.some(s => s.k === 'court') && found.some(s => s.k === 'paper');
    $('storykinds').hidden = !both; $('storyitems').replaceChildren(); shown = 0;
    $('storynote').textContent = name !== 'Local stories' ? `${found.length} true stories from this street.` : !found.length ? 'No stories collected for this spot yet. They cover inner London, and Hackney has the most.'
      : `True stories within a mile or so of ${mode && here ? 'you' : 'the middle of the map'}, nearest first. Their streets are marked in green on the map.`;
    more(some);
    const q = encodeURIComponent(some[0]?.g || '');
    $('storyfoot').replaceChildren('Court cases: ', make('a', 'Old Bailey Online', { href: 'https://www.oldbaileyonline.org/', target: '_blank', rel: 'noopener' }), ', 1674 to 1913. Newspapers: ', make('a', 'Papers Past', { href: 'https://paperspast.natlib.govt.nz/', target: '_blank', rel: 'noopener' }), ', New Zealand papers that reprinted London news.');
    if (q) $('storyfoot').append(' ', make('a', `Search British newspapers for ${decodeURIComponent(q)}`, { href: `https://www.britishnewspaperarchive.co.uk/search/results?basicsearch=${q}`, target: '_blank', rel: 'noopener' }), ' (free to search, pay to read).');
  }
  function more(some = found.filter(s => !kind || s.k === kind)) {
    some.slice(shown, shown + 25).forEach(s => {
      const li = make('li', ''), b = make('button', ''), text = make('span', s.t);
      text.append(make('small', `${name === 'Local stories' ? `${s.g}, ${far(s.far)}` : s.d} · ${s.k === 'paper' ? 'Newspaper' : 'Old Bailey'}`));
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
    const names = s.g.replace(')', '').split(' (then ').flatMap(n => [n, ...(n.match(/(High|Church) Street$/) || []).slice(0, 1)]);
    const parts = el.textContent.split(new RegExp(`(${names.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[- ]')).join('|')})`, 'i'));
    el.replaceChildren(...parts.map((t, i) => i % 2 ? make('mark', t) : t));
  }
  function read(s) {
    scrolled = body.scrollTop;
    const part = (title, text, tag = 'p') => text ? [make('h4', title), make(tag, text)] : [];
    const old = +s.y < 1840 && /death/i.test(s.p || '');
    const link = s.k === 'paper' ? make('a', 'Read the cutting', { href: s.u }) : make('a', 'Read the whole trial', { href: `https://www.oldbaileyonline.org/record/${s.id}` });
    Object.assign(link, { target: '_blank', rel: 'noopener', className: 'go' });
    article.replaceChildren(make('h3', s.t), make('p', `${s.g}. ${s.k === 'paper' ? `${s.pub}, ${s.d}` : `Tried at the Old Bailey, ${s.d}`}`, { className: 'when' }),
      ...(s.s ? [make('p', s.s)] : []),
      ...(s.k === 'court' ? [
        ...part('Accused', s.who), ...part('Verdict', s.v),
        ...part('Sentence', s.p && s.p + (old ? '. Many death sentences at this time were later reduced.' : '')),
        ...part('The charge', s.c), ...part('Told in court', s.x, 'blockquote'), ...part('Where the street comes in', s.q, 'blockquote')] : []));
    const row = make('div', '', { className: 'row' }), see = make('button', 'See the street on the map');
    see.onclick = () => { shut(); stopWalking();
      if (+current.year < 1850) choose(MAPS.find(m => m.year === '1895')); // the maps from before 1850 sit up to 300 m out, so the street would miss itself
      fit(s.street); };
    row.append(link, see); article.append(row);
    if (s.k === 'court') article.append(make('p', 'The records rarely give the exact spot, so the whole street is marked on the map.', { className: 'when' }));
    article.querySelectorAll('p:not(.when), blockquote').forEach(el => light(el, s)); mark(s);
    list.hidden = true; article.hidden = false; $('storyback').hidden = alone; $('storytitle').textContent = s.k === 'paper' ? 'Newspaper' : 'Court case'; body.scrollTop = 0; $('storytitle').focus();
  }
  function showList() { article.hidden = true; list.hidden = false; $('storyback').hidden = true; }
  const shut = () => { page.hidden = true; opening++; };
  $('storyback').onclick = () => { showList(); $('storytitle').textContent = name; body.scrollTop = scrolled; };
  $('storyclose').onclick = shut;
  $('storybtn').onclick = () => open();
  addEventListener('keydown', e => { if (e.key === 'Escape' && !page.hidden) article.hidden || alone ? shut() : $('storyback').click(); });

  // ---------- The streets on the map ----------
  function fit(street) {
    const pts = street.l.flat(), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), h = map.getContainer().clientHeight; // clear of the title and the buttons
    map.fitBounds([[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], { padding: { top: h * .18, bottom: h * .37, left: 36, right: 36 }, maxZoom: 18, bearing: map.getBearing(), duration: 800 });
  }
  // One green dot for each street, with the number of stories in it. It stands for the whole street, not for a spot on it
  function dot(k) {
    const c = Object.assign(document.createElement('canvas'), { width: 84, height: 84 }), x = c.getContext('2d');
    x.beginPath(); x.arc(42, 42, 37, 0, 7); x.fillStyle = '#23694a'; x.fill(); x.lineWidth = 7; x.strokeStyle = '#fff'; x.stroke();
    x.fillStyle = '#fff'; x.font = `bold ${k > 99 ? 32 : 40}px Verdana, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(k, 42, 44);
    return x.getImageData(0, 0, 84, 84);
  }
  let drawn = false;
  async function sketch() {
    if (drawn || map.getZoom() < SHOW_FROM) return;
    drawn = true;
    try {
      const all = await streets();
      new Set(all.map(st => st.k)).forEach(k => { if (!map.hasImage('stories' + k)) map.addImage('stories' + k, dot(k), { pixelRatio: 3 }); });
      map.getSource('stories').setData({ type: 'FeatureCollection', features: all.map((st, i) => ({ type: 'Feature', properties: { i }, geometry: { type: 'MultiLineString', coordinates: st.l } })) });
      seat();
    } catch { drawn = false; } // no signal, so try again on the next move
  }
  // Close in, a long street's middle is often off the screen. Its dot then moves to the middle of the stretch you can see
  let seated = '';
  async function seat() {
    if (!drawn) return;
    const all = await streets(), w = innerWidth, h = innerHeight, seen = ({ x, y }) => x > 24 && x < w - 24 && y > 90 && y < h - 170, box = map.getBounds(), close = map.getZoom() >= 15;
    const spots = all.map(st => {
      if (!close || seen(map.project(st.at))) return st.at;
      const pts = st.l.flatMap(line => line.slice(1).flatMap((q, i) => {
        const p = line[i];
        if (Math.max(p[0], q[0]) < box.getWest() || Math.min(p[0], q[0]) > box.getEast() || Math.max(p[1], q[1]) < box.getSouth() || Math.min(p[1], q[1]) > box.getNorth()) return [];
        const n = Math.max(1, Math.ceil(metresTo(p, q) / 12)); return [...Array(n + 1)].map((_, j) => [0, 1].map(k => p[k] + (q[k] - p[k]) * j / n));
      })).filter(p => seen(map.project(p)));
      return pts.length > 1 ? pts[pts.length >> 1] : st.at;
    });
    const now = JSON.stringify(spots); if (now === seated) return; seated = now;
    map.getSource('storydots').setData({ type: 'FeatureCollection', features: all.map((st, i) => ({ type: 'Feature', properties: { i, k: st.k }, geometry: { type: 'Point', coordinates: spots[i] } })) });
  }
  // The street last read about turns red and shows its name
  let label = null;
  function mark(s, text = s.g) {
    if (map.getLayer('stories')) for (const [what, on, off] of [['line-color', '#9b3022', '#2f6b4a'], ['line-opacity', .7, .25]]) map.setPaintProperty('stories', what, ['case', ['==', ['get', 'i'], s.at], on, off]);
    label?.remove();
    label = new maplibregl.Marker({ element: make('div', text, { className: 'storyname' }), anchor: 'bottom', offset: [0, -17] }).setLngLat(s.street.at).addTo(map);
  }
  // Old-map tiles can take a long time, so start as soon as the style is there rather than on 'load'
  function begin() {
    if (!map.getLayer('today')) return void map.once('styledata', begin);
    map.addSource('stories', { type: 'geojson', attribution: '© OpenStreetMap contributors', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({ id: 'stories', type: 'line', source: 'stories', minzoom: SHOW_FROM, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: {
      'line-color': '#2f6b4a', 'line-opacity': .25, 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 13, 3, 15, 7, 17, 17, 19, 40] } });
    map.addSource('storydots', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({ id: 'storydots', type: 'symbol', source: 'storydots', minzoom: SHOW_FROM, layout: { 'icon-image': ['concat', 'stories', ['get', 'k']], 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-size': ['interpolate', ['linear'], ['zoom'], 13, .5, 16, 1] } });
    map.on('moveend', sketch); map.on('moveend', () => { seat().catch(() => {}); }); sketch();
  }
  begin();
  map.on('load', () => { map.moveLayer('stories'); map.moveLayer('storydots'); }); // above the lost streets
  map.on('click', async e => {
    if (!map.getLayer('stories')) return;
    const { x, y } = e.point, R = 10, at = [e.lngLat.lng, e.lngLat.lat];
    const hit = layer => [...new Set(map.queryRenderedFeatures([[x - R, y - R], [x + R, y + R]], { layers: [layer] }).map(f => f.properties.i))];
    const dots = hit('storydots'), ids = dots.length ? dots : hit('stories');
    if (!ids.length) return;
    try {
      const all = await streets(), sat = seated ? JSON.parse(seated) : [];
      const near = ids.map(i => ({ ...all[i], i, at: sat[i] || all[i].at })).sort((a, b) => dots.length ? metresTo(a.at, at) - metresTo(b.at, at) : off(at, a) - off(at, b))[0];
      pick(near);
    } catch { say('The stories could not be loaded. Check your signal', 5); }
  });
  // Tapping a street lights it up from end to end and says how much there is to read, without covering the map
  function pick(street) {
    hidePlace(); cardAsked = true; mark({ at: street.i, street }, street.n);
    const b = make('button', '', { className: 'brief' }), text = make('span', '');
    text.append(make('b', street.n), make('small', `${street.k === 1 ? '1 true story' : `${street.k} true stories`} from this street`));
    b.append(make('i', street.k, { className: 'count' }), text); b.onclick = () => readStreet(street);
    placeCard.replaceChildren(make('div', '', { className: 'top' })); placeCard.firstChild.append(b, closer()); placeCard.hidden = false;
  }
  async function readStreet(street) {
    const mine = ++opening; let all;
    try { all = await storiesOf([street]); } catch { return void say('The stories could not be loaded. Check your signal', 5); }
    if (mine !== opening || !all.length) return;
    name = street.n; found = all; kind = ''; alone = all.length === 1; scrolled = 0; page.hidden = false; body.scrollTop = 0; draw();
    if (alone) return void read(all[0]);
    showList(); $('storytitle').textContent = name; $('storytitle').focus();
  }
})();
