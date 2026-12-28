// ids: scans on mapwarper.net. nls: National Library of Scotland layers (free for non-commercial use).
// bbox = [west, south, east, north]
const NLS = 'https://mapseries-tilesets.s3.amazonaws.com/';
const MAPS = [
  { year: '1746', title: "John Rocque's London", ids: [107905], bbox: [-0.1706, 51.4832, -0.0059, 51.5357] },
  { year: '1799', title: 'London at the turn of the century', ids: [51856], bbox: [-0.1339, 51.4967, -0.0646, 51.5266] },
  { year: '1830', title: "Greenwoods' London", ids: [44862, 44861, 44858, 44843, 44836, 44798], bbox: [-0.1975, 51.4637, 0.0128, 51.5502] },
  { year: '1850', title: 'Ordnance Survey, 1848 to 1851', nls: 'os/town-england/London-5280', maxzoom: 18, bbox: [-0.3766, 51.3745, 0.1239, 51.6130] },
  { year: '1870', title: 'Ordnance Survey, some areas missing', nls: 'os/town-england/London-1870s', maxzoom: 20, bbox: [-0.2596, 51.4407, 0.0491, 51.5752] },
  { year: '1895', title: 'Ordnance Survey, every building', nls: 'london_1890s', maxzoom: 21, bbox: [-0.3707, 51.3480, 0.1046, 51.6159] },
  { year: '1899', title: "Charles Booth's poverty map", ids: [105588, 105593, 105585], bbox: [-0.1458, 51.4980, -0.0151, 51.5688] },
  { year: '1914', title: 'Ordnance Survey, about 1914', nls: '25_inch/london', maxzoom: 18, bbox: [-0.3719, 51.3469, 0.1197, 51.6397] },
  { year: '1940s', title: 'From the air, some gaps', nls: 'air-photos-1250', maxzoom: 19, bbox: [-0.5709, 51.3000, 0.2300, 51.6913] },
  { year: '1950s', title: 'Ordnance Survey, after the Blitz', nls: 'os/london_2500', maxzoom: 19, bbox: [-0.5709, 51.3000, 0.2300, 51.6913] },
];
MAPS.forEach(m => { m.key = m.year; m.london = true; });
// Ordnance Survey maps of the whole of Britain, offered wherever the detailed London ones stop
const BRITAIN = { bbox: [-8.7, 49.85, 1.8, 60.9], not: ([x, y]) => (x < -5.3 && y > 51 && y < 55.35) || (x > 0.95 && y < 50.88) };
MAPS.push(
  { ...BRITAIN, key: 'gb1890s', year: '1890s', title: 'Ordnance Survey six-inch, 1888 to 1913', nls: 'os/6inchsecond', maxzoom: 17 },
  { ...BRITAIN, key: 'gb1950s', year: '1950s', title: 'Ordnance Survey, 1949 to 1970', nls: 'os/britain10knatgrid', maxzoom: 16 },
);
const store1 = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const DETAILED = MAPS.find(m => m.year === '1895'); // the clearest London map, and one that fits today's streets
const LONDON = [-0.0984, 51.5128]; // beside St Paul's
const START = store1.get('lastplace', LONDON); // open where the walker last was

const sources = {
  today: { type: 'raster', tileSize: 256, maxzoom: 19, tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], attribution: '© OpenStreetMap contributors' },
};
const layers = [
  { id: 'paper', type: 'background', paint: { 'background-color': '#d9ccae' } },
  // Faint modern streets, seen only where an old map has a gap or stops
  { id: 'ground', type: 'raster', source: 'today', paint: { 'raster-opacity': .5, 'raster-saturation': -.8 } },
];
// The tile sources a map is made of
function scansOf(m) {
  if (m.nls) return [{ id: 'nls' + m.key, tiles: [`${NLS}${m.nls}/{z}/{x}/{y}.png`], maxzoom: m.maxzoom, bounds: m.bbox, attribution: '<a href="https://maps.nls.uk/">National Library of Scotland</a>' }];
  if (m.tiles) return [{ id: m.key, tiles: [m.tiles], maxzoom: 19, bounds: m.bbox, attribution: m.credit }];
  return m.ids.map(id => ({ id: 'w' + id, tiles: [`https://mapwarper.net/maps/tile/${id}/{z}/{x}/{y}.png`], maxzoom: 18, attribution: 'Map Warper' }));
}
MAPS.forEach(m => {
  m.layers = scansOf(m).map(({ id, ...rest }) => {
    sources[id] = { type: 'raster', tileSize: 256, ...rest };
    layers.push({ id, type: 'raster', source: id, layout: { visibility: 'none' } });
    return id;
  });
});
layers.push({ id: 'today', type: 'raster', source: 'today', paint: { 'raster-opacity': 0 } });

const map = new maplibregl.Map({
  container: 'map', style: { version: 8, sources, layers },
  center: START, zoom: 16.6, minZoom: 3, maxZoom: 21, maxPitch: 70,
  attributionControl: false,
});
map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');

const $ = id => document.getElementById(id);
// The map can be drawn on and every script is in. Waiting for 'load' would mean waiting for every tile, which takes an age on a weak signal
const ready = Promise.all([new Promise(done => map.once('style.load', done)), new Promise(done => addEventListener('DOMContentLoaded', done))]);
// watch: the phone's location is being read. mode: '' (the map stays where it was dragged), 'follow' (it keeps up, north at the
// top) or 'turn' (it also swings round with the phone)
let settled = false, current = MAPS[0], here = null, marker = null, watch = null, mode = '', heading = null;

const covers = (m, p) => p[0] >= m.bbox[0] && p[0] <= m.bbox[2] && p[1] >= m.bbox[1] && p[1] <= m.bbox[3] && !m.not?.(p);
const spot = () => mode && here ? here : map.getCenter().toArray();

function choose(m) {
  current = m;
  MAPS.forEach(other => other.layers.forEach(id => map.setLayoutProperty(id, 'visibility', other === m ? 'visible' : 'none')));
  setToday($('fade').value > 50 ? 0 : $('fade').value / 100); // back from today's streets, but a part-way blend stays
  $('editmap').hidden = !m.own && !m.found;
  $('sendmap').hidden = !m.own;
  $('editmap').children[0].textContent = m.own ? 'Edit this map' : 'Remove this map';
  $('editmap').children[1].textContent = m.own ? 'Rename it, line it up again or delete it' : 'Take it off your list';
  listMaps();
  if (here && mode) describe();
}

// Is there really any map drawn at a point? Outlines are only rough boxes, and libraries lose pictures,
// so look at the tile itself: 'yes', 'edge' (nothing drawn there), 'broken' (picture lost) or 'unknown' (no signal).
const tileLooks = new Map();
function tileLook(url) {
  if (!tileLooks.has(url)) {
    if (tileLooks.size > 80) tileLooks.clear();
    const look = fetch(url, { signal: AbortSignal.timeout?.(20000) }).then(async r => {
      if (!r.ok) return r.status >= 500 ? 'broken' : 'edge';
      const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(await createImageBitmap(await r.blob()), 0, 0, 256, 256); return x.getImageData(0, 0, 256, 256).data;
    });
    tileLooks.set(url, look); look.catch(() => tileLooks.delete(url)); // try again next time
  }
  return tileLooks.get(url);
}
async function drawnAt(m, p) {
  if (!covers(m, p)) return 'edge';
  if (m.own) { // inside the four corners of the picture
    const c = m.corners, side = c.map((a, i) => { const b = c[(i + 1) % 4]; return Math.sign((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])); });
    return side.every(v => v === side[0]) ? 'yes' : 'edge';
  }
  const z = Math.min(15, m.maxzoom || 15), { x, y } = maplibregl.MercatorCoordinate.fromLngLat({ lng: p[0], lat: p[1] }), X = x * 2 ** z, Y = y * 2 ** z;
  const all = await Promise.all(scansOf(m).map(async s => {
    try {
      const t = await tileLook(s.tiles[0].replace('{z}', z).replace('{x}', Math.floor(X)).replace('{y}', Math.floor(Y)));
      return typeof t === 'string' ? t : t[(Math.floor(Y % 1 * 256) * 256 + Math.floor(X % 1 * 256)) * 4 + 3] > 20 ? 'yes' : 'edge';
    } catch { return 'unknown'; }
  }));
  return ['yes', 'unknown', 'edge', 'broken'].find(k => all.includes(k)) || 'edge';
}

// One line under the year, there only when there is something to say. secs: take it away again after this long
let hush = 0, said = '';
function say(text, secs) {
  clearTimeout(hush); $('status').textContent = text;
  if (secs) hush = setTimeout(() => { $('status').textContent = ''; }, secs * 1000);
}
let describing = 0;
async function describe() {
  const mine = ++describing, m = current, state = await drawnAt(m, here);
  if (mine !== describing || !here) return;
  if (state === 'yes') { if (said !== m.key) { said = m.key; say(m.year ? `You are standing in ${m.year}` : 'You are standing on this map', 4); } else say(''); return; }
  said = ''; say({
    edge: `You are beyond the edge of ${m.year ? `the ${m.year}` : 'this'} map`,
    broken: 'This map will not load, so you are seeing today’s streets',
    unknown: 'This map is not loading. Check your signal',
  }[state]);
}

// Maps worth offering at a place: people's own and found ones first, then London in detail or Britain in general
function mapsAt(p) {
  const all = MAPS.filter(m => covers(m, p)), london = all.some(m => m.london);
  return all.filter(m => !(london && m.not));
}
// Take maps with nothing drawn at this spot off the strip (outlines are only rough boxes)
let sifting = 0;
async function sift() {
  const mine = ++sifting, p = spot();
  if (map.getZoom() < 14) return;
  const near = MAPS.filter(m => !m.own && covers(m, p)), looks = await Promise.all(near.map(m => drawnAt(m, p)));
  if (mine !== sifting) return;
  near.forEach((m, i) => { m.blank = looks[i] === 'edge' || looks[i] === 'broken'; });
  listMaps();
}
let listed = '';
function listMaps() {
  const local = mapsAt(spot()).filter(m => !m.blank);
  if (!local.includes(current)) local.push(current);
  const when = m => parseInt(m.year) || 9999;
  local.sort((a, b) => when(a) - when(b));
  const far = !local.some(m => m.london), sign = local.map(m => m.key + m.year + m.title).join('|') + far + current.key;
  if (sign === listed) return; // nothing new to show, so keep the strip where it was scrolled
  listed = sign;
  $('maps').replaceChildren(...local.map(m => {
    const b = document.createElement('button');
    b.append(Object.assign(document.createElement('b'), { textContent: m.year || 'Old map' }));
    if (m.own || m.found) b.append(Object.assign(document.createElement('small'), { textContent: m.title }));
    b.title = m.title; b.setAttribute('aria-pressed', m === current);
    b.onclick = () => { choose(m); store1.set('lastmap', m.key); };
    return b;
  }));
  if (far) {
    const b = Object.assign(document.createElement('button'), { innerHTML: '<b>London</b><small>1746 to 1950s</small>' });
    b.onclick = () => { stopWalking(); map.jumpTo({ center: LONDON, zoom: 15.5 }); choose(DETAILED); };
    $('maps').append(b);
  }
  const chosen = $('maps').querySelector('[aria-pressed="true"]');
  if (chosen) $('maps').scrollLeft = chosen.offsetLeft - $('maps').offsetLeft - ($('maps').clientWidth - chosen.offsetWidth) / 2;
}
let siftSoon = 0;
map.on('moveend', () => { listMaps(); store1.set('lastplace', spot()); clearTimeout(siftSoon); siftSoon = setTimeout(sift, 700); });

// On arriving somewhere the current map does not reach, open one that does
async function settle() {
  const p = here, first = current, others = mapsAt(p).filter(m => m !== first).sort((a, b) => !!(b.own || b.found) - !!(a.own || a.found));
  for (const m of [first, ...others]) {
    const state = await drawnAt(m, p);
    if (current !== first || !mode) return; // the walker has chosen for themselves
    if (state === 'yes') { if (m !== current) choose(m); return; }
    if (state === 'unknown') return; // no signal, so leave things be
  }
  describing++; say('No old map here yet. You can add one from the menu');
  listMaps();
}

// ---------- Where you are ----------
// Works like the location button in other map apps: the app finds you as it opens and keeps up with you. Drag the map to look
// elsewhere and it stays put. Tap the button to come back to yourself, and again to turn the map the way you are facing.
const UPRIGHT = { bearing: 0, pitch: 0 }, WALKING_ZOOM = 17;
let fingers = 0;
map.getCanvasContainer().addEventListener('touchstart', e => { fingers = e.touches.length; }, { passive: true });
for (const end of ['touchend', 'touchcancel']) addEventListener(end, e => { fingers = e.touches.length; }, { passive: true });
function follow(more) {
  if (!mode || !here || (fingers && !more) || document.body.classList.contains('framing')) return; // hold still under a finger, or while a wallpaper is framed
  const view = { center: here, duration: 600, ...more };
  if (mode === 'turn' && heading !== null) view.bearing = heading;
  map.easeTo(view);
}
function setMode(next) {
  mode = next;
  const b = $('walk'); b.className = next || 'away';
  b.setAttribute('aria-label', next === 'follow' ? 'Turn the map the way I am facing' : next === 'turn' ? 'Put north back at the top' : 'Go to where I am');
  for (const gesture of [map.dragRotate, map.touchPitch]) gesture[next === 'turn' ? 'enable' : 'disable']();
  map.touchZoomRotate[next === 'turn' ? 'enableRotation' : 'disableRotation']();
  nearby();
}
const stopWalking = () => { setMode(''); map.easeTo({ ...UPRIGHT, duration: 300 }); };
// A drag with one finger means "let me look over there". Pinching to zoom does not
map.on('dragstart', e => { if (mode && !(e.originalEvent?.touches?.length > 1)) setMode(''); });

function showMe(coords) {
  if (!marker) {
    const el = document.createElement('div'); el.className = 'me'; el.innerHTML = '<i></i><b></b>';
    marker = new maplibregl.Marker({ element: el, rotationAlignment: 'map', pitchAlignment: 'map' }).setLngLat(here).addTo(map);
  }
  marker.setLngLat(here);
  // A pale circle for how far out the phone thinks it may be, when that is enough to matter
  const R = coords.accuracy > 15 ? Math.min(coords.accuracy, 1500) : 0, ring = [];
  for (let i = 0; i <= 48; i++) ring.push([here[0] + R * Math.cos(i * Math.PI / 24) / (111320 * Math.cos(here[1] * Math.PI / 180)), here[1] + R * Math.sin(i * Math.PI / 24) / 111270]);
  map.getSource('sure')?.setData({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } });
}
function showHeading() {
  if (!marker) return;
  marker.getElement().classList.toggle('facing', heading !== null);
  if (heading !== null) marker.setRotation(heading);
}

function onPosition({ coords }) {
  const first = !here; here = [coords.longitude, coords.latitude];
  $('walk').classList.remove('blocked');
  const arrived = !settled; settled = true;
  // Without a compass, use the direction of travel
  if (!compassSeen && coords.heading !== null && !Number.isNaN(coords.heading) && coords.speed > 0.5) heading = coords.heading;
  showMe(coords); showHeading();
  if (mode) { describe(); follow(first ? { zoom: Math.max(WALKING_ZOOM, map.getZoom()) } : undefined); if (arrived) settle(); }
  nearby();
}

let compassSeen = false, lastTurn = 0;
function onCompass(e) {
  const h = e.webkitCompassHeading ?? (e.absolute && e.alpha !== null ? 360 - e.alpha : null);
  if (h === null) return;
  compassSeen = true;
  const next = (h + (screen.orientation?.angle || 0)) % 360;
  const turned = Math.abs(((next - (heading ?? next + 180)) + 540) % 360 - 180);
  if (turned < 4 || Date.now() - lastTurn < 250) return; // ignore jitter
  heading = next; lastTurn = Date.now(); showHeading(); if (mode === 'turn') follow();
}

let blocked = false;
function locate() {
  if (watch !== null || !navigator.geolocation) return;
  if (!here) say('Finding you…');
  watch = navigator.geolocation.watchPosition(onPosition, err => {
    if (err.code === 1) { // refused: no use waiting
      blocked = true; rest(); setMode(''); say(''); $('walk').classList.add('blocked'); $('walk').setAttribute('aria-label', 'Location is off. Tap for help');
    } else if (!here) say('Waiting for your location…'); // still trying, as indoors or in the Tube
  }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
  addEventListener('deviceorientationabsolute', onCompass);
}
function rest() {
  if (watch !== null) navigator.geolocation.clearWatch(watch);
  watch = null; compassSeen = false; removeEventListener('deviceorientationabsolute', onCompass);
}
// In a pocket the app stops looking for you, to save the battery. Taken out again, it is back where you are
let away = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { away = Date.now(); rest(); return; }
  if (blocked) return;
  if (!mode && here && Date.now() - away > 60000 && !document.querySelector('section:not([hidden])')) setMode('follow');
  locate();
});

$('locclose').onclick = () => { $('lochelp').hidden = true; };
$('walk').onclick = () => {
  if (!navigator.geolocation) return void say('This device cannot report its location', 5);
  if (blocked) { // ask again, in case it has been allowed since
    blocked = false; setMode('follow'); locate();
    navigator.permissions?.query({ name: 'geolocation' }).then(p => { if (p.state === 'denied') $('lochelp').hidden = false; }).catch(() => { $('lochelp').hidden = false; });
    return;
  }
  locate();
  if (mode === 'follow' && here) { setMode('turn'); follow({ pitch: 45 }); }
  else { setMode('follow'); settled = false; follow({ ...UPRIGHT, zoom: Math.max(WALKING_ZOOM - .5, map.getZoom()) }); }
};

// Today's streets over the old map: all at once from the strip, or part way with the slider in the menu
function setToday(v) {
  map.setPaintProperty('today', 'raster-opacity', v);
  const now = v > .5;
  $('fade').value = v * 100; $('todaybtn').setAttribute('aria-pressed', now); $('low').classList.toggle('now', now);
  $('year').textContent = now ? 'Today' : current.year || 'Old map'; $('title').textContent = now ? `Tap it again for ${current.year || 'the old map'}` : current.title;
}
$('fade').oninput = e => setToday(e.target.value / 100);
$('todaybtn').onclick = () => setToday(+$('fade').value > 50 ? 0 : 1);

// Everything used now and then lives behind one button
const more = $('more'), shutMore = () => { more.hidden = true; };
$('morebtn').onclick = () => { more.hidden = false; };
more.addEventListener('click', e => { if (e.target.closest('button:not(.toggle)')) shutMore(); });
map.on('click', shutMore); map.on('dragstart', shutMore);

ready.then(() => {
  const near = mapsAt(map.getCenter().toArray());
  let was; try { was = sessionStorage.getItem('walkedfrom'); sessionStorage.removeItem('walkedfrom'); } catch {} // back from the 3D streets, on the same map
  choose(near.find(m => m.key === was) || near.find(m => m.key === store1.get('lastmap')) || near.find(m => m === DETAILED) || near[0] || current); sift();
  map.addSource('sure', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({ id: 'sure', type: 'fill', source: 'sure', paint: { 'fill-color': '#1a73e8', 'fill-opacity': .13 } });
  setMode('follow'); locate();
});

// ---------- Lost streets ----------
// Drawn over whichever map is showing, with names that appear when close in
const openWalk = id => { try { sessionStorage.setItem('walkedfrom', current.key); } catch {} location.href = `walk/#${id}`; };
const GONE = LOST_STREETS.map(s => ({ ...s, lines: [s.line] })).concat(WALKS.flatMap(a => a.streets));
ready.then(() => {
  map.addSource('lost', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: GONE.flatMap(s => s.lines) } } });
  map.addLayer({ id: 'lost', type: 'line', source: 'lost', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#9b3022', 'line-opacity': .5, 'line-width': ['interpolate', ['exponential', 2], ['zoom'], 13, 1, 18, 10] } });
});
GONE.forEach(s => {
  const l = s.lines[0], i = Math.floor((l.length - 1) / 2), el = Object.assign(document.createElement('button'), { className: 'pin street', textContent: s.name });
  el.onclick = e => { e.stopPropagation(); showPlace({ name: s.name, about: `A lost street, ${s.now || 'now gone'}. The red line shows where it ran.`, show: '1895', walk: s.id }); };
  new maplibregl.Marker({ element: el }).setLngLat([0, 1].map(k => (l[i][k] + l[i + 1][k]) / 2)).addTo(map);
});
// The time slider has its own page; open it at the place nearest the middle of the map
const THROUGH_TIME = {"stpauls": [-0.0961, 51.5122], "bethnal": [-0.0604, 51.5241], "kingscross": [-0.1236, 51.5241], "docks": [-0.022, 51.507], "broadway": [-0.0632, 51.5361], "shoreditch": [-0.0783, 51.5267], "hackney": [-0.0549, 51.5446]};
$('timebtn').onclick = () => {
  const p = spot(), far = a => Math.hypot((a[0] - p[0]) * .62, a[1] - p[1]);
  const [id, a] = Object.entries(THROUGH_TIME).sort((x, y) => far(x[1]) - far(y[1]))[0];
  try { sessionStorage.setItem('walkedfrom', current.key); } catch {}
  location.href = far(a) < .05 ? `time/#${id}` : 'time/';
};
$('walksbtn').onclick = () => { // the corner of the 3D map nearest to here
  const p = spot(), far = a => Math.hypot((a.at[0] - p[0]) * .62, a.at[1] - p[1]);
  openWalk([...WALKS].sort((a, b) => far(a) - far(b))[0].id);
};
const sizePins = () => { $('map').classList.toggle('near', map.getZoom() >= 15.3); $('map').classList.toggle('close', map.getZoom() >= 17.6); };
map.on('zoom', sizePins); sizePins();
// The marks drawn into the map itself; the pins are hidden by style.css
const showMarks = on => ['lost', 'stories', 'storydots', 'sure'].forEach(id => map.getLayer(id) && map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none'));
$('pins').onclick = () => {
  const off = $('map').classList.toggle('nopins');
  $('pins').setAttribute('aria-pressed', !off);
  showMarks(!off);
};


// The old-map tiles are rendered on demand and can be slow, so say so
let slow = 0;
map.on('dataloading', () => { if (!slow) slow = setTimeout(() => { if (!$('status').textContent) say('Unrolling the map…'); }, 2500); });
map.on('idle', () => { clearTimeout(slow); slow = 0; if ($('status').textContent === 'Unrolling the map…') say(''); });
