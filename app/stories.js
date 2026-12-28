// Local stories: Old Bailey trials and newspaper reports, on the streets where they happened, listed by how near they are.
// Trials come from the Old Bailey Online XML data (Howard 2017, University of Sheffield, CC BY-NC 4.0).
// stories/streets.json has the line of every street: name n, middle at, lines l, and the file c that holds its stories.
// The records rarely say where on a street something happened, so the whole street is marked, never one spot. Shares map, spot, watch, here and $ with app.js.
(() => {
  const page = $('stories'), body = $('storybody'), list = $('storylist'), article = $('story');
  const cells = new Map(), SHOW_FROM = 13;
  let lines = null;
  const streets = () => lines ??= fetch('stories/streets.json').then(r => { if (!r.ok) throw 0; return r.json(); }).catch(e => { lines = null; throw e; });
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
      : `True stories within a mile or so of ${watch !== null && here ? 'you' : 'the middle of the map'}, nearest first. Their streets are marked in green on the map.`;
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
    see.onclick = () => { shut(); if (watch !== null) stopWalking();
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
  let drawn = false;
  async function sketch() {
    if (drawn || map.getZoom() < SHOW_FROM) return;
    drawn = true;
    try {
      map.getSource('stories').setData({ type: 'FeatureCollection', features: (await streets()).map((st, i) => ({ type: 'Feature', properties: { i }, geometry: { type: 'MultiLineString', coordinates: st.l } })) });
    } catch { drawn = false; } // no signal, so try again on the next move
  }
  // The street last read about turns red and shows its name
  let label = null;
  function mark(s, text = s.g) {
    if (map.getLayer('stories')) for (const [what, on, off] of [['line-color', '#9b3022', '#2f6b4a'], ['line-opacity', .7, .42]]) map.setPaintProperty('stories', what, ['case', ['==', ['get', 'i'], s.at], on, off]);
    label?.remove();
    label = new maplibregl.Marker({ element: make('div', text, { className: 'storyname' }), anchor: 'bottom', offset: [0, -14] }).setLngLat(s.street.at).addTo(map);
  }
  // Old-map tiles can take a long time, so start as soon as the style is there rather than on 'load'
  function begin() {
    if (!map.getLayer('today')) return void map.once('styledata', begin);
    map.addSource('stories', { type: 'geojson', attribution: '© OpenStreetMap contributors', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({ id: 'stories', type: 'line', source: 'stories', minzoom: SHOW_FROM, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: {
      'line-color': '#2f6b4a', 'line-opacity': .42, 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 13, 3, 15, 7, 17, 17, 19, 40] } });
    map.on('moveend', sketch); sketch();
  }
  begin();
  map.on('load', () => map.moveLayer('stories')); // above the lost streets
  map.on('click', async e => {
    if (!map.getLayer('stories')) return;
    const { x, y } = e.point, R = 10, at = [e.lngLat.lng, e.lngLat.lat];
    const ids = [...new Set(map.queryRenderedFeatures([[x - R, y - R], [x + R, y + R]], { layers: ['stories'] }).map(f => f.properties.i))];
    if (!ids.length) return;
    const mine = ++opening; let all;
    try {
      const st = ids.map(async i => ({ ...(await streets())[i], i }));
      const near = (await Promise.all(st)).map(s => ({ ...s, far: off(at, s) })).sort((a, b) => a.far - b.far)[0];
      name = near.n; all = await storiesOf([near]);
    } catch { return; } // no signal
    if (mine !== opening) return;
    found = all; kind = ''; alone = all.length === 1; scrolled = 0; page.hidden = false; body.scrollTop = 0; draw();
    if (alone) return void read(all[0]);
    showList(); $('storytitle').textContent = name; mark(all[0], name); $('storytitle').focus();
  });
})();
