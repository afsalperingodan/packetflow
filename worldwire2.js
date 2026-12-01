/* PacketFlow — Worldwire (part 2): undersea cables, latency race, quiz */
(() => {
  'use strict';
  const { $, $$, el, txt, sleep, esc, reduce, draw } = window.WW;
  const NS = 'http://www.w3.org/2000/svg';

  /* ═════════ undersea cables ═════════ */
  const U = { tab: 0, stop: null };
  const TABS = ['Cable anatomy', 'How it is laid', 'Light in the fibre', 'Route map'];
  const ANATOMY = [
    { n: 'Polyethylene sheath', r: 182, c: '#8e8e93', d: 'The outer jacket: tough, waterproof plastic that keeps seawater and abrasion away from everything inside.', s: 'Deep-sea cable is only about as thick as a garden hose (~2–3 cm).' },
    { n: 'Steel armour wires', r: 150, c: '#aeaeb2', d: 'Strands of steel give the cable its tensile strength — it must carry its own weight while being lowered thousands of metres. Near shore extra armour protects against anchors and fishing gear.', s: 'Shallow-water cables can be several times thicker than deep-sea ones.' },
    { n: 'Water barrier', r: 118, c: '#d1d1d6', d: 'A metal (often aluminium or copper) tube sealed around the core stops water — and hydrogen — reaching the glass and withstands crushing pressure at depth.', s: 'At 8,000 m the pressure is hundreds of times that of the air around you.' },
    { n: 'Insulator', r: 92, c: '#5ac8fa', d: 'Plastic insulation around the power conductor so thousands of volts do not leak into the sea.', s: 'Power is fed from both landing stations to keep the repeaters alive.' },
    { n: 'Copper power conductor', r: 66, c: '#ff9f0a', d: 'A copper (or copper-alloy) tube carries constant DC current from the shore stations to power the optical amplifiers (repeaters) along the way.', s: 'A single cable can carry thousands of volts along its length.' },
    { n: 'Gel-filled tube', r: 42, c: '#bf5af2', d: 'A protective tube filled with gel cushions the fibres against shocks and bends.', s: '' },
    { n: 'Optical fibres', r: 18, c: '#ffffff', d: 'Hair-thin strands of ultra-pure glass. A modern cable holds a dozen or more fibre pairs, each carrying dozens of light colours — together well over 100 Tbps.', s: 'Each fibre is about as thin as a human hair (~125 µm).' },
  ];
  function anatomy(body) {
    body.innerHTML = `<div class="uan"><svg viewBox="0 0 400 400" id="anSvg" role="img" aria-label="Cross-section of a submarine cable"></svg><div><div class="udet" id="anDet"></div><div class="ulist" id="anList"></div></div></div>`;
    const svg = $('#anSvg', body); let sel = 6; const gs = [];
    ANATOMY.forEach((l, i) => { const g = el('g', { class: 'ulayer', style: `--c:${l.c}` }, svg); el('circle', { cx: 200, cy: 200, r: l.r, fill: `color-mix(in srgb, ${l.c} 24%, var(--card2))`, stroke: l.c, 'stroke-width': 2 }, g);
      if (i === 1) for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; el('circle', { cx: 200 + Math.cos(a) * 134, cy: 200 + Math.sin(a) * 134, r: 8.5, fill: l.c, opacity: .8 }, g); }
      if (i === 6) for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; el('circle', { cx: 200 + Math.cos(a) * 9, cy: 200 + Math.sin(a) * 9, r: 3.2, fill: '#5ac8fa' }, g); el('circle', { cx: 200, cy: 200, r: 3.2, fill: '#fff' }, g); }
      g.onclick = () => pick(i); gs.push(g); });
    $('#anList', body).innerHTML = ANATOMY.map((l, i) => `<button data-i="${i}">${i + 1}. ${l.n}</button>`).join(''); $$('#anList button', body).forEach(b => b.onclick = () => pick(+b.dataset.i));
    function pick(i) { sel = i; const l = ANATOMY[i]; gs.forEach((g, k) => g.classList.toggle('on', k === i)); $$('#anList button', body).forEach((b, k) => b.classList.toggle('on', k === i)); $('#anDet', body).style.setProperty('--c', l.c); $('#anDet', body).innerHTML = `<h4>${i + 1}. ${l.n}</h4><p>${l.d}</p>${l.s ? `<small>${l.s}</small>` : ''}`; }
    pick(0);
  }

  function laying(body) {
    body.innerHTML = `<svg class="usvg" id="layS" viewBox="0 0 1000 340" role="img" aria-label="Cable ship laying a submarine cable"></svg><p class="unote"><b>How it works:</b> a purpose-built <b>cable ship</b> carries thousands of kilometres of cable in huge tanks and feeds it overboard while sailing slowly. Near shore a <b>plough</b> buries the cable 1–2 m under the seabed to protect it from anchors and trawlers. Every <b>60–100 km</b> a repeater (optical amplifier) is spliced in. Both landing stations feed power so the repeaters keep working. A route survey beforehand avoids rocks, steep slopes and earthquake zones.</p>`;
    const svg = $('#layS', body); const SEA = 86;
    const bed = d => el('path', { d, class: 'seabed' }, svg);
    el('rect', { x: 0, y: SEA, width: 1000, height: 254, class: 'water' }, svg); el('path', { d: `M0 ${SEA} q25 -8 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0`, fill: 'none', stroke: 'var(--res)', 'stroke-opacity': .6, 'stroke-width': 1.5 }, svg);
    const bedD = 'M0 130 L150 160 C230 250 300 300 400 306 H1000 V340 H0Z'; bed(bedD);
    el('rect', { x: 0, y: 60, width: 150, height: 70, rx: 3, fill: 'color-mix(in srgb, var(--text) 8%, transparent)' }, svg); el('path', { d: 'M0 130 L150 160', stroke: 'var(--line2)', fill: 'none' }, svg);
    const st = el('g', { transform: 'translate(55,56)' }, svg); el('rect', { x: -22, y: -26, width: 44, height: 30, rx: 4, class: 'jbody' }, st); el('line', { x1: -14, x2: 14, y1: -16, y2: -16, class: 'jrack' }, st); el('line', { x1: -14, x2: 14, y1: -8, y2: -8, class: 'jrack' }, st); txt(st, 0, -34, 'Landing station', 'ilabel halo');
    txt(svg, 770, 330, 'SEABED ~4,000–6,000 m deep', 'isub'); txt(svg, 190, 210, 'cable buried by plough', 'ilabel');
    const cab = el('path', { d: '', class: 'ucable' }, svg), reps = [], ship = el('g', {}, svg);
    el('path', { d: 'M-46 0 h92 l-14 18 h-64z', class: 'ship' }, ship); el('rect', { x: -10, y: -16, width: 22, height: 16, class: 'ship' }, ship); el('line', { x1: 24, y1: 0, x2: 24, y2: -26, stroke: 'var(--text)', 'stroke-width': 2 }, ship); txt(ship, 0, -34, 'Cable ship', 'ilabel halo');
    const bedY = x => x < 150 ? 130 + (x / 150) * 30 : x < 400 ? 160 + 146 * Math.pow((x - 150) / 250, 1.6) * 1 : 306;
    let start = performance.now(), run = true; U.stop = () => { run = false; };
    function frame(now) { if (!run || !svg.isConnected) return; const T = 16000, t = ((now - start) % T) / T, sx = 120 + t * 780, td = Math.max(20, sx - 90), pts = [];
      for (let x = 5; x <= td; x += 8) pts.push(`${x},${bedY(x) - 1}`); const ty = bedY(td) - 1;
      cab.setAttribute('d', `M${pts.join(' L')} Q${td + 28},${ty - 10} ${sx - 24},${SEA + 14}`);
      ship.setAttribute('transform', `translate(${sx},${SEA - 14 + Math.sin(now / 600) * 2.5})`);
      const want = Math.floor((td - 200) / 150); while (reps.length < Math.max(0, want + 1)) { const g = el('g', {}, svg); el('circle', { r: 6, class: 'urep' }, g); reps.push(g); }
      reps.forEach((g, i) => { const x = 200 + i * 150; g.setAttribute('transform', `translate(${x},${bedY(x) - 6})`); g.style.opacity = x < td ? 1 : 0; }); if (t < .01) reps.forEach(g => g.style.opacity = 0);
      requestAnimationFrame(frame); }
    requestAnimationFrame(frame);
  }

  function light(body) {
    body.innerHTML = `<svg class="usvg" id="lgS" viewBox="0 0 1000 360" role="img" aria-label="Light travelling inside an optical fibre"></svg>
      <div class="ubar"><span class="wl" style="font:11px var(--mono);letter-spacing:.12em;color:var(--muted)">COLOURS (WAVELENGTHS)</span><button class="btn mini" id="lMinus">−</button><b id="lN" style="font:800 22px var(--dot)">4</b><button class="btn mini" id="lPlus">+</button><span id="lCap" style="margin-left:8px;color:var(--muted);font-size:13.5px"></span></div>
      <p class="unote"><b>Top:</b> light stays trapped in the glass core by <b>total internal reflection</b> — it hits the boundary at a shallow angle and bounces back, losing very little. <b>Bottom:</b> <b>WDM</b> sends many colours down the same fibre at once; each colour is an independent channel. An <b>optical amplifier</b> (the repeater) re-boosts the light every 60–100 km — without converting it to electricity.</p>`;
    const svg = $('#lgS', body); const COL = ['#ff453a', '#ff9f0a', '#ffd60a', '#32d74b', '#64d2ff', '#0a84ff', '#bf5af2', '#ff6482'];
    el('rect', { x: 20, y: 30, width: 960, height: 96, rx: 48, class: 'fclad' }, svg); el('rect', { x: 20, y: 62, width: 960, height: 32, class: 'fcore' }, svg); txt(svg, 80, 24, 'CLADDING (glass)', 'isub', 'start'); txt(svg, 940, 82, 'CORE', 'isub', 'end');
    let d = 'M30 78'; for (let i = 0; i < 14; i++) d += ` L${30 + (i + 1) * 68} ${i % 2 ? 66 : 90}`; el('path', { d, class: 'fray' }, svg);
    txt(svg, 500, 148, 'light bounces along the core — total internal reflection', 'ilabel');
    const lanes = el('g', {}, svg); let n = 4;
    function build() { lanes.innerHTML = ''; const top = 190, gap = Math.min(20, 150 / n);
      [330, 660].forEach(x => { el('rect', { x: x - 14, y: top - 14, width: 28, height: n * gap + 20, rx: 8, class: 'wamp' }, lanes); txt(lanes, x, top + n * gap + 30, 'amplifier', 'isub'); });
      for (let i = 0; i < n; i++) { const y = top + i * gap, col = COL[i % COL.length]; el('line', { x1: 24, x2: 976, y1: y, y2: y, class: 'wlane' }, lanes);
        for (let k = 0; k < 4; k++) { const r = el('rect', { x: 30, y: y - 4, width: 26, height: 8, class: 'wpulse', fill: col, style: `filter:drop-shadow(0 0 4px ${col});animation:wslide ${reduce ? 0 : 5}s linear ${-k * 1.25 - i * .37}s infinite` }, lanes); } }
      $('#lN', body).textContent = n; const per = 0.4, tot = n * per; $('#lCap', body).innerHTML = `${n} × 400 Gbps ≈ <b>${tot.toFixed(1)} Tbps</b> per fibre — real systems use 60–100+ colours and 12–24 fibre pairs.`; }
    $('#lPlus', body).onclick = () => { n = Math.min(8, n + 1); build(); }; $('#lMinus', body).onclick = () => { n = Math.max(1, n - 1); build(); }; build();
  }

  const ROUTES = [
    { id: 'tatl', n: 'Transatlantic', a: 'na', b: 'eu', len: '≈ 5,500–6,600 km', ms: '≈ 30 ms', ex: 'MAREA (Virginia Beach–Bilbao), Dunant (US–France), Grace Hopper (US–UK–Spain)', note: 'One of the busiest corridors: finance, cloud and content between the US and Europe.' },
    { id: 'tpac', n: 'Trans-Pacific', a: 'na', b: 'ea', pac: 1, len: '≈ 9,000–10,000 km', ms: '≈ 45–50 ms', ex: 'FASTER, Jupiter and other US–Japan systems', note: 'The Pacific is the widest ocean — and the Ring of Fire means earthquakes and landslides can cut cables.' },
    { id: 'amer', n: 'North ↔ South America', a: 'na', b: 'sa', len: '≈ 7,000–8,000 km', ms: '≈ 35–40 ms', ex: 'Seabras-1, Monet and other US–Brazil systems', note: 'Connects the Americas’ cloud regions and carrier networks.' },
    { id: 'euaf', n: 'Europe ↔ Africa (west coast)', a: 'eu', b: 'af', len: '≈ 6,000–8,000 km', ms: '≈ 30–40 ms', ex: 'WACS, SAT-3 and the 2Africa ring (~45,000 km around the continent)', note: 'New systems like 2Africa have multiplied capacity for dozens of countries.' },
    { id: 'eume', n: 'Europe ↔ Middle East', a: 'eu', b: 'me', len: '≈ 4,500–5,500 km', ms: '≈ 25 ms', ex: 'SEA-ME-WE 3 / 4 / 5, AAE-1', note: 'Cables funnel through the Mediterranean and the Red Sea — chokepoints where a single incident can cut several at once.' },
    { id: 'meaf', n: 'Africa ↔ Middle East', a: 'af', b: 'me', len: '≈ 4,000–5,000 km', ms: '≈ 22 ms', ex: '2Africa, EASSy-type east-coast systems', note: 'Links East Africa with the Gulf and Red Sea region.' },
    { id: 'mein', n: 'Middle East ↔ India', a: 'me', b: 'in', len: '≈ 2,000–3,000 km', ms: '≈ 12 ms', ex: 'SEA-ME-WE 5, AAE-1, IMEWE', note: 'India has several landing cities (Mumbai, Chennai, Kochi), each with multiple cable systems.' },
    { id: 'insea', n: 'India ↔ Southeast Asia', a: 'in', b: 'se', len: '≈ 3,000–3,500 km', ms: '≈ 17 ms', ex: 'SEA-ME-WE 4, i2i, Bay of Bengal Gateway', note: 'Passes the Strait of Malacca, one of the world’s busiest shipping lanes.' },
    { id: 'seea', n: 'Southeast Asia ↔ East Asia', a: 'se', b: 'ea', len: '≈ 3,500–4,500 km', ms: '≈ 20 ms', ex: 'APCN-2, SJC and other intra-Asia systems', note: 'The South China Sea has dense traffic and busy fishing grounds.' },
    { id: 'seau', n: 'Southeast Asia ↔ Australia', a: 'se', b: 'au', len: '≈ 4,500–5,500 km', ms: '≈ 25 ms', ex: 'Indigo (Singapore–Perth–Sydney), SEA-ME-WE series', note: 'Australia depends on a handful of cable routes for nearly all international traffic.' },
  ];
  const NODES = { na: ['N. America', 170, 140], sa: ['S. America', 275, 320], eu: ['Europe', 470, 105], af: ['Africa', 505, 290], me: ['Middle East', 625, 195], in: ['India', 735, 240], se: ['SE Asia', 810, 320], ea: ['E. Asia', 860, 150], au: ['Australia', 905, 385] };
  function routeMap(body) {
    body.innerHTML = `<svg class="rmap" id="rmS" viewBox="0 0 1000 430" role="img" aria-label="Schematic map of major undersea cable routes"></svg><div class="ulist" id="rmList"></div><div class="udet" id="rmDet" style="margin-top:14px;min-height:0"></div><p class="unote">Schematic only — continents are not to scale. Real systems often have several landing points and alternative paths.</p>`;
    const svg = $('#rmS', body); txt(svg, 22, 28, 'SCHEMATIC OCEAN CABLE MAP', 'isub', 'start');
    const link = r => { const [, x1, y1] = NODES[r.a], [, x2, y2] = NODES[r.b]; if (r.pac) return `M${x1} ${y1} C 110 200 50 200 0 190 M1000 190 C 960 200 920 160 ${x2} ${y2}`; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - 38 * (Math.abs(x2 - x1) > 120 ? 1 : .3); return `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`; };
    const els = ROUTES.map(r => { const p = el('path', { d: link(r), class: 'rlink', 'data-id': r.id }, svg); const f = el('path', { d: link(r), class: 'rlink flowl', style: 'opacity:0' }, svg); p.onclick = () => pick(r.id); return { r, p, f }; });
    txt(svg, 40, 214, 'Pacific →', 'isub', 'start'); txt(svg, 965, 214, '← Pacific', 'isub', 'end');
    Object.entries(NODES).forEach(([k, [n, x, y]]) => { const g = el('g', {}, svg); el('circle', { cx: x, cy: y, r: 9, class: 'rnode' }, g); txt(g, x, y + 26, n, 'rtxt'); });
    $('#rmList', body).innerHTML = ROUTES.map(r => `<button data-id="${r.id}">${r.n}</button>`).join(''); $$('#rmList button', body).forEach(b => b.onclick = () => pick(b.dataset.id));
    function pick(id) { const r = ROUTES.find(x => x.id === id); els.forEach(e => { e.p.classList.toggle('on', e.r.id === id); e.f.style.opacity = e.r.id === id ? .9 : 0; }); $$('#rmList button', body).forEach(b => b.classList.toggle('on', b.dataset.id === id));
      $('#rmDet', body).style.setProperty('--c', 'var(--text)'); $('#rmDet', body).innerHTML = `<h4>${r.n}</h4><p>${r.note}</p><dl class="kv2" style="margin-top:10px"><dt>Typical length</dt><dd>${r.len}</dd><dt>Light delay</dt><dd>${r.ms} one-way (5 µs per km in glass)</dd><dt>Example systems</dt><dd>${r.ex}</dd></dl>`; }
    pick('tatl');
  }
  const PANES = [anatomy, laying, light, routeMap];
  function showU(i) { if (U.stop) U.stop(); U.stop = null; U.tab = i; $$('#uTabs button').forEach((b, k) => b.classList.toggle('on', k === i)); PANES[i]($('#uBody')); }
  $('#uTabs').innerHTML = TABS.map((t, i) => `<button class="${i === 0 ? 'on' : ''}">${t}</button>`).join(''); $$('#uTabs button').forEach((b, i) => b.onclick = () => showU(i)); showU(0);

  /* ═════════ latency race ═════════ */
  const CITIES = [['London', 51.5, -0.13], ['Frankfurt', 50.1, 8.7], ['New York', 40.7, -74.0], ['Los Angeles', 34.05, -118.2], ['São Paulo', -23.55, -46.6], ['Dubai', 25.2, 55.3], ['Mumbai', 19.1, 72.9], ['Singapore', 1.35, 103.8], ['Tokyo', 35.7, 139.7], ['Sydney', -33.9, 151.2], ['Johannesburg', -26.2, 28.0]];
  const sa = $('#cityA'), sb = $('#cityB'); [sa, sb].forEach(s => s.innerHTML = CITIES.map((c, i) => `<option value="${i}">${c[0]}</option>`).join('')); sa.value = 0; sb.value = 9;
  const hav = (a, b) => { const R = 6371, r = Math.PI / 180, dl = (b[2] - a[2]) * r, dp = (b[1] - a[1]) * r, h = Math.sin(dp / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dl / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  const T = [{ n: 'Fibre', s: 'light in glass · ~⅔ c', c: 'var(--ctl)' }, { n: 'Starlink lasers', s: 'LEO · light in vacuum', c: 'var(--res)' }, { n: 'Geostationary', s: '35,786 km up and down', c: 'var(--lost)' }];
  $('#raceTracks').innerHTML = T.map((t, i) => `<div class="rtrk" data-i="${i}" style="--c:${t.c}"><div class="nm"><b>${t.n}</b><small>${t.s}</small></div><div class="lane"><div class="run"></div></div><div class="ms">—</div></div>`).join('');
  function race() {
    const A = CITIES[+sa.value], B = CITIES[+sb.value]; if (A === B) { $('#raceOut').textContent = 'Pick two different cities.'; return; }
    const d = hav(A, B), c = 299792, fib = d * 1.4 / 200000 * 1000, leo = (d * (1 + 550 / 6371) * 1.1 + 1100) / c * 1000, geo = (2 * 35786 * 1.06) / c * 1000 + d * .2 / 200000 * 1000;
    const v = [fib, leo, geo], mx = Math.max(...v), win = v.indexOf(Math.min(...v));
    $$('#raceTracks .rtrk').forEach((row, i) => { const run = $('.run', row), lane = $('.lane', row), ms = $('.ms', row); row.classList.remove('win'); run.style.transition = 'none'; run.style.transform = 'translateX(0)'; ms.textContent = '…'; void run.offsetWidth;
      const dur = reduce ? .01 : .5 + (v[i] / mx) * 4.5, x = lane.clientWidth - 46; run.style.transition = `transform ${dur}s linear`; run.style.transform = `translateX(${x}px)`; setTimeout(() => { ms.textContent = Math.round(v[i]) + ' ms'; if (i === win) row.classList.add('win'); }, dur * 1000); });
    $('#raceOut').innerHTML = `<b>${A[0]} → ${B[0]}</b>: straight-line distance <b>${Math.round(d).toLocaleString()} km</b>. One-way light travel: fibre ≈ <b>${Math.round(fib)} ms</b> (assuming the cable route is ~40% longer than the straight line), Starlink lasers ≈ <b>${Math.round(leo)} ms</b>, geostationary ≈ <b>${Math.round(geo)} ms</b> — it barely depends on distance. Winner: <b>${T[win].n}</b>. In theory lasers overtake fibre beyond about <b>1,200 km</b>, but real networks add routers, queues and processing (+10–50 ms), and fibre carries far more capacity.`;
  }
  $('#raceGo').onclick = race; $('#citySwap').onclick = () => { const t = sa.value; sa.value = sb.value; sb.value = t; race(); }; [sa, sb].forEach(s => s.onchange = race);

  /* ═════════ quiz ═════════ */
  const Q = [
    ['What carries about 99% of intercontinental internet traffic?', ['Satellites', 'Undersea fibre-optic cables', 'Microwave towers', 'Radio waves'], 1, 'Satellites matter for remote areas, ships and planes, but the bulk of traffic crosses oceans in cables on the seabed.'],
    ['Roughly how high do most Starlink satellites orbit?', ['35,786 km', '20,000 km', '≈ 550 km', '≈ 5,000 km'], 2, 'Starlink uses low Earth orbit shells around 340–570 km. 35,786 km is geostationary.'],
    ['Why is geostationary satellite internet slow to respond?', ['Small dishes', 'The signal travels ~72,000 km up and down each way', 'Too many users', 'Radio is slower than light'], 1, 'The distance alone adds ~240 ms each way — over half a second round trip.'],
    ['How fast does light travel in a glass fibre compared with a vacuum?', ['The same', 'About twice as fast', 'About two-thirds as fast', 'Ten times slower'], 2, 'Glass slows light to ~200,000 km/s, roughly ⅔ of 299,792 km/s.'],
    ['What do repeaters in an undersea cable do?', ['Route packets', 'Amplify the optical signal every 60–100 km', 'Store data', 'Encrypt data'], 1, 'They are optical amplifiers, powered by DC current sent through the cable.'],
    ['How can Starlink traffic cross an ocean without a ground station?', ['It can’t', 'Laser links between satellites', 'Radio towers on ships', 'Balloons'], 1, 'Optical inter-satellite links form a mesh in space.'],
    ['What is an Internet Exchange Point (IXP)?', ['A satellite ground station', 'A place where many networks exchange traffic directly', 'A cable factory', 'A DNS server'], 1, 'Peering at an IXP keeps traffic local and cheap.'],
    ['What does a CDN do?', ['Encrypts email', 'Caches content close to users', 'Assigns IP addresses', 'Lays cables'], 1, 'Edge caches serve popular content from your city instead of the distant origin.'],
    ['How are undersea repeaters powered?', ['Batteries', 'Solar panels', 'DC current sent along the cable from shore', 'Wave generators'], 2, 'A copper conductor inside the cable carries thousands of volts from the landing stations.'],
    ['Why does a Starlink dish keep switching satellites?', ['Interference', 'Low-orbit satellites race across the sky at ~27,000 km/h', 'To save power', 'To choose a cheaper route'], 1, 'Each satellite is overhead for only a few minutes, so the network hands you from one to the next.'],
  ];
  (() => {
    const box = $('#quizBox'); let i = 0, score = 0, T0 = performance.now();
    const render = () => {
      if (i >= Q.length) { box.innerHTML = `<div class="qdone"><div class="big">${score}/${Q.length}</div><p>${score >= 9 ? 'Internet infrastructure expert!' : score >= 7 ? 'Strong — you know how the world is wired.' : 'Good start — replay the scenes above and try again.'}</p><div id="qForm"></div><button class="btn solid" id="qAgain">Try again</button></div>`; PFBoard.form($('#qForm'), 'worldwire', score, Q.length, Math.round(performance.now() - T0)); $('#qAgain').onclick = () => { i = 0; score = 0; T0 = performance.now(); render(); }; return; }
      const q = Q[i];
      box.innerHTML = `<div class="qtop"><span>Question ${i + 1} / ${Q.length}</span><span>Score ${score}</span></div><div class="qbar"><b style="width:${i / Q.length * 100}%"></b></div><h3 class="qq">${q[0]}</h3><div class="qopts">${q[1].map((t, k) => `<button data-k="${k}">${t}</button>`).join('')}</div><div class="qfb" id="qfb"></div>`;
      $$('.qopts button', box).forEach(b => b.onclick = () => { const k = +b.dataset.k, ok = k === q[2]; if (ok) score++; $$('.qopts button', box).forEach(x => { x.disabled = true; if (+x.dataset.k === q[2]) x.classList.add('right'); }); if (!ok) b.classList.add('wrong'); $('#qfb').innerHTML = `<p><b>${ok ? 'Correct.' : 'Not quite.'}</b> ${q[3]}</p><button class="btn solid" id="qNext">${i === Q.length - 1 ? 'See score' : 'Next question'}</button>`; $('#qNext').onclick = () => { i++; render(); }; });
    };
    render(); PFBoard.mount('#board', 'worldwire', 'Leaderboard · Worldwire quiz');
  })();

  /* sub-nav highlight */
  (() => { const links = $$('#wnavx a, .wnav a'), secs = links.map(a => $(a.getAttribute('href'))); const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach((l, k) => l.classList.toggle('on', secs[k] === e.target)); }), { rootMargin: '-40% 0px -55% 0px' }); secs.forEach(s => s && io.observe(s)); })();
})();
