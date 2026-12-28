// Lost buildings: a small old picture on the map where each one stood, and a card about it at the foot of the screen.
// The buildings are in placedata.js. Shares map, spot, choose, mode, here and $ with app.js.
const placeCard = $('place');
let shownPlace = null, shut = new Set(), cardAsked = false; // cardAsked: opened by a tap, so it stays until closed
const metresTo = (at, from) => Math.hypot((at[0] - from[0]) * 111320 * Math.cos(at[1] * Math.PI / 180), (at[1] - from[1]) * 111270);
const howFar = d => d < 1000 ? `${Math.max(10, Math.round(d / 10) * 10)} m away` : `${(d / 1000).toFixed(1)} km away`;
const el = (tag, more, ...kids) => { const e = Object.assign(document.createElement(tag), more); e.append(...kids); return e; };

const gone = e => e.target.remove(); // no signal, or the picture has been taken down

PLACES.forEach(p => {
  const dot = el('i', {}); p.pin = el('button', { className: p.pic ? 'pin site pic' : 'pin site' }, dot);
  p.pin.setAttribute('aria-label', p.name);
  p.pin.onclick = e => { e.stopPropagation(); showPlace(p); };
  p.dot = dot;
  new maplibregl.Marker({ element: p.pin }).setLngLat(p.at).addTo(map);
});
// Fetch the little pictures only for the part of the map in view
function dress() {
  if (map.getZoom() < 14.5) return;
  const b = map.getBounds();
  PLACES.forEach(p => { if (p.pic && !p.dressed && b.contains(p.at)) { p.dressed = true; p.dot.style.backgroundImage = `url("${p.small}")`; } });
}
map.on('moveend', dress); dress();

function hidePlace() { placeCard.hidden = true; shownPlace?.pin?.classList.remove('chosen'); shownPlace = null; cardAsked = false; }
const closer = () => { const b = el('button', { className: 'shut', textContent: '×' }); b.setAttribute('aria-label', 'Close'); b.onclick = () => { shut.add(shownPlace); hidePlace(); }; return b; };
const facts = p => [p.dates, p.at && here ? (d => d < 15 ? 'stood right here' : howFar(d))(metresTo(p.at, here)) : ''].filter(Boolean).join(', ');

// The short card: read it at a glance and walk on
function briefPlace(p) {
  if (shownPlace !== p) { shownPlace?.pin?.classList.remove('chosen'); shownPlace = p; p.pin?.classList.add('chosen'); }
  const b = el('button', { className: 'brief' }, ...(p.pic ? [el('img', { src: p.small, alt: '', onerror: gone })] : []), el('span', {}, el('b', { textContent: p.name }), el('small', { textContent: facts(p) })));
  b.onclick = () => showPlace(p);
  placeCard.replaceChildren(el('div', { className: 'top' }, b, closer())); placeCard.hidden = false;
}
// The full card, once tapped: the picture, a few lines, and a map from its own time
function showPlace(p) {
  briefPlace(p); cardAsked = true;
  const [top] = placeCard.children, name = top.querySelector('.brief'); name.querySelector('img')?.remove(); name.onclick = null;
  const full = el('div', { className: 'full' }), row = el('div', { className: 'row' });
  if (p.pic) full.append(el('img', { src: p.pic, alt: `Old picture of ${p.name}`, onerror: gone }));
  full.append(el('p', { textContent: p.about }));
  const m = MAPS.find(m => m.year === p.show);
  if (m && covers(m, p.at || spot())) {
    const b = el('button', { textContent: `See it on the ${p.show} map` });
    b.onclick = () => { if (p.at) { briefPlace(p); setMode(''); cardAsked = true; map.easeTo({ center: p.at, zoom: Math.max(17, map.getZoom()), duration: 700 }); } else hidePlace(); setToday(0); choose(m); };
    row.append(b);
  }
  if (p.walk) row.append(el('button', { textContent: 'Open in 3D', onclick: () => openWalk(p.walk) }));
  if (row.children.length) full.append(row);
  if (p.pic) full.append(el('p', { className: 'credit' }, 'Picture: ', el('a', { href: p.url, target: '_blank', rel: 'noopener', textContent: p.credit })));
  placeCard.append(full);
}
// Walking past somewhere: its short card comes up by itself, and goes again when it is behind you
function nearby() {
  if (cardAsked) return;
  if (!mode || !here || $('map').classList.contains('nopins')) return hidePlace();
  const near = PLACES.map(p => ({ p, d: metresTo(p.at, here) })).filter(({ p, d }) => d < (p === shownPlace ? 90 : 60) && !shut.has(p)).sort((a, b) => a.d - b.d)[0];
  if (!near) { if (shownPlace) hidePlace(); return; }
  briefPlace(near.p);
}
map.on('click', () => { if (cardAsked) hidePlace(); });

// The list, nearest first
$('placesbtn').onclick = () => {
  const from = spot();
  $('placeslist').replaceChildren(...PLACES.map(p => ({ p, d: metresTo(p.at, from) })).sort((a, b) => a.d - b.d).map(({ p, d }) => {
    const b = el('button', {}, p.pic ? el('img', { src: p.small, alt: '', onerror: gone, loading: 'lazy' }) : el('i', {}), el('span', {}, el('b', { textContent: p.name }), el('small', { textContent: `${p.dates}, ${howFar(d)}` })));
    b.onclick = () => { $('places').hidden = true; setMode(''); map.jumpTo({ center: p.at, zoom: Math.max(16.5, map.getZoom()), ...UPRIGHT }); choose(MAPS.find(m => m.year === p.show) || current); showPlace(p); };
    return el('li', {}, b);
  }));
  $('places').hidden = false; $('places').scrollTop = 0; $('placestitle').focus();
};
$('placesclose').onclick = () => { $('places').hidden = true; };
