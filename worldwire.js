/* PacketFlow — Worldwire (part 1): scene engine, stats, orbits, Starlink, handover, backbone & CDN */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const el = (t, a = {}, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const txt = (p, x, y, s, cls, anchor) => { const t = el('text', { x, y, class: cls || 'ilabel', 'text-anchor': anchor || 'middle' }, p); t.textContent = s; return t; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WW = window.WW = { $, $$, el, txt, sleep, esc, reduce };
  const C = { hi: '#5ac8fa', tls: '#bf5af2', tcp: '#ff9f0a', ip: '#30d158', radio: '#64d2ff', eth: '#0a84ff', light: '#ffffff', laser: '#ff6b5e', ka: '#ffd60a' };
  const wr = (...a) => a.map(([n, c, b]) => ({ n, c, b }));
  WW.C = C; WW.wr = wr;

  /* ═════════ stats ═════════ */
  $('#istats').innerHTML = [['~99%', 'of intercontinental data crosses the sea in undersea cables'], ['~1.4 M km', 'of submarine cable in service (roughly 550–600 systems)'], ['~550 km', 'typical Starlink altitude — vs 35,786 km for geostationary'], ['~27,000 km/h', 'speed of a satellite in low Earth orbit'], ['≈ ⅔ c', 'speed of light inside glass fibre: ~200,000 km/s'], ['~0.2 s', 'for a “Hi” to cross the world']].map((s, i) => `<div class="istat" style="animation-delay:${i * 70}ms"><b>${s[0]}</b><span>${s[1]}</span></div>`).join('');

  /* ═════════ generic step scene engine ═════════ */
  WW.Scene = function (host, o = {}) {
    host.innerHTML = `<div class="jscroll"><svg class="isc" role="img" aria-label="${o.label || 'Animated scene'}"></svg></div>
      <div class="jmeta"><div class="jclock">0 ms</div><div class="jstrip"></div></div><div class="caption"></div><div class="jdots"></div>
      <div class="controls"><button class="btn solid sPlay">Play</button><button class="btn round sPrev" aria-label="Previous step">‹</button><button class="btn round sNext" aria-label="Next step">›</button><div class="spacer"></div>
      <div class="speed sSpeed"><button data-s="0.5">0.5×</button><button data-s="1" class="on">1×</button><button data-s="2">2×</button></div></div>`;
    const svg = $('.isc', host), cap = $('.caption', host), strip = $('.jstrip', host), dots = $('.jdots', host), clock = $('.jclock', host);
    const S = { i: -1, playing: false, tok: 0, speed: 1, cfg: null, h: null, dot: null, total: 0 };
    function load(cfg) {
      stop(); S.cfg = cfg; S.i = -1; svg.innerHTML = ''; svg.setAttribute('viewBox', cfg.vb);
      S.h = { nodes: {}, cabs: {}, radios: {}, paths: {}, all: '' }; cfg.build(svg, S.h);
      S.dot = el('g', { class: 'jpkt', style: 'opacity:0' }, svg); el('circle', { r: 16, class: 'jhalo' }, S.dot); el('circle', { r: 6, class: 'jcore' }, S.dot);
      S.total = cfg.steps.reduce((a, s) => a + (s.ms || 0), 0);
      dots.innerHTML = cfg.steps.map((s, i) => `<button aria-label="Step ${i + 1}: ${s.t}" data-i="${i}"></button>`).join(''); show(-1);
    }
    function show(i) {
      S.i = i; const cfg = S.cfg, s = cfg.steps[i], h = S.h;
      Object.values(h.nodes).forEach(n => n.classList.remove('on')); Object.values(h.radios).forEach(r => r.classList.remove('on')); Object.values(h.cabs).forEach(c => c.classList.remove('on'));
      $$('button', dots).forEach((b, k) => { b.classList.toggle('done', k < i); b.classList.toggle('cur', k === i); });
      $('.sPrev', host).disabled = i <= 0; $('.sNext', host).disabled = i >= cfg.steps.length - 1;
      const pb = $('.sPlay', host); pb.textContent = S.playing ? 'Pause' : (i >= cfg.steps.length - 1 ? 'Replay' : (i < 0 ? 'Play' : 'Resume')); pb.classList.toggle('playing', S.playing);
      if (!s) { cap.innerHTML = `<div class="num" style="--cc:var(--accent)">00</div><div class="body"><h4>${cfg.intro}</h4><p>${cfg.introText}</p></div>`; strip.innerHTML = ''; clock.innerHTML = '0 ms'; S.dot.style.opacity = 0; return; }
      (s.on || []).forEach(k => h.nodes[k] && h.nodes[k].classList.add('on')); (s.radio || []).forEach(k => h.radios[k] && h.radios[k].classList.add('on')); (s.cab || []).forEach(k => h.cabs[k] && h.cabs[k].classList.add('on'));
      const ms = cfg.steps.slice(0, i + 1).reduce((a, x) => a + (x.ms || 0), 0);
      clock.innerHTML = `${ms} ms <small>of ~${S.total} ms</small>`;
      cap.innerHTML = `<div class="num" style="--cc:var(--text)">${String(i + 1).padStart(2, '0')}/${cfg.steps.length}</div><div class="body"><h4>${s.t}</h4><p>${s.text}</p>${(s.links || []).length ? `<div class="jlinks">${s.links.map(([n, id]) => `<a href="index.html#${id}" data-go="${id}">${n} →</a>`).join('')}</div>` : ''}</div>`;
      strip.innerHTML = `<div class="jstriptag">${s.tag || ''}</div><div class="jsegs">${(s.wrap || []).map((x, k) => `<span class="jseg" style="--c:${x.c};flex:${Math.max(1, x.b)} 1 0;animation-delay:${k * 70}ms"><b>${x.n}</b></span>`).join('')}</div>`;
      $$('[data-go]', cap).forEach(a => a.onclick = e => { e.preventDefault(); location.href = 'index.html#' + a.dataset.go; });
    }
    function travel(d, dur, tok, rev) {
      return new Promise(res => {
        const p = el('path', { d, fill: 'none', style: 'visibility:hidden' }, svg), len = p.getTotalLength(), t0 = performance.now(); S.dot.style.opacity = 1;
        const f = now => { if (tok !== S.tok) { S.dot.style.opacity = 0; p.remove(); return res(false); }
          const t = Math.min(1, (now - t0) / (dur * 1000 / S.speed)), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, q = p.getPointAtLength((rev ? 1 - e : e) * len);
          S.dot.setAttribute('transform', `translate(${q.x},${q.y})`); if (t < 1) return requestAnimationFrame(f); p.remove(); res(true); };
        requestAnimationFrame(f);
      });
    }
    async function run(i, tok) {
      show(i); const s = S.cfg.steps[i];
      if (s.path) { if (!await travel(S.h.paths[s.path], s.dur || 1.6, tok)) return false; S.dot.style.opacity = 0; }
      else if (s.back) { if (!await travel(S.h.all, s.dur || 3, tok, true)) return false; S.dot.style.opacity = 0; }
      else if (!reduce) await sleep(1700 / S.speed);
      await sleep((s.path || s.back ? 900 : 600) / S.speed); return tok === S.tok;
    }
    function stop() { S.playing = false; S.tok++; if (S.dot) S.dot.style.opacity = 0; }
    async function play(restart) {
      const n = S.cfg.steps.length; if (restart || S.i >= n - 1) S.i = -1;
      S.playing = true; const tok = ++S.tok; show(S.i);
      while (S.playing && tok === S.tok) { if (S.i >= n - 1) { S.playing = false; show(S.i); return; } const ok = await run(S.i + 1, tok); if (!ok || tok !== S.tok) return; }
    }
    $('.sPlay', host).onclick = () => (S.playing ? (stop(), show(S.i)) : play());
    $('.sNext', host).onclick = () => { stop(); show(Math.min(S.i + 1, S.cfg.steps.length - 1)); };
    $('.sPrev', host).onclick = () => { stop(); show(Math.max(S.i - 1, 0)); };
    dots.onclick = e => { const b = e.target.closest('button'); if (b) { stop(); show(+b.dataset.i); } };
    $('.sSpeed', host).onclick = e => { const b = e.target.closest('button'); if (!b) return; S.speed = +b.dataset.s; $$('.sSpeed button', host).forEach(x => x.classList.toggle('on', x === b)); };
    if (o.autoplay && !reduce) new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); setTimeout(() => !S.playing && S.i < 0 && play(), 700); } }, { threshold: .5 }).observe(host);
    return { load, stop };
  };

  /* drawing helpers */
  const radioG = (svg, h, key, x, y) => { const g = el('g', { class: 'jradio', transform: `translate(${x},${y})` }, svg); for (let i = 0; i < 3; i++) el('circle', { r: 10, class: 'jring', style: `animation-delay:${i * .55}s` }, g); h.radios[key] = g; };
  const sat = (svg, h, key, x, y) => { const g = el('g', { class: 'jnode isat', transform: `translate(${x},${y})` }, svg); el('rect', { x: -7, y: -5, width: 14, height: 10, rx: 2, class: 'ibody' }, g); el('rect', { x: -27, y: -3.5, width: 18, height: 7, rx: 1.5, class: 'ipanel' }, g); el('rect', { x: 9, y: -3.5, width: 18, height: 7, rx: 1.5, class: 'ipanel' }, g); h.nodes[key] = g; return g; };
  const bld = (svg, h, key, x, gy, w, hh, label, rows = 2) => { const g = el('g', { class: 'jnode', transform: `translate(${x},0)` }, svg); el('rect', { x: -w / 2, y: gy - hh, width: w, height: hh, rx: 4, class: 'jbody' }, g); for (let i = 0; i < rows; i++) el('line', { x1: -w / 2 + 6, x2: w / 2 - 6, y1: gy - hh + 9 + i * ((hh - 16) / Math.max(1, rows - 1)), y2: gy - hh + 9 + i * ((hh - 16) / Math.max(1, rows - 1)), class: 'jrack' }, g); txt(g, 0, gy + 17, label, 'ilabel halo'); h.nodes[key] = g; return g; };
  const house = (svg, h, key, x, gy, label) => { const g = el('g', { class: 'jnode', transform: `translate(${x},0)` }, svg); el('rect', { x: -22, y: gy - 28, width: 44, height: 28, rx: 3, class: 'jbody' }, g); el('path', { d: `M-27 ${gy - 28} L0 ${gy - 50} L27 ${gy - 28}`, class: 'jline' }, g); el('path', { d: `M-9 ${gy - 58} q9 -12 18 0 M0 ${gy - 55} V${gy - 50}`, class: 'idish' }, g); txt(g, 0, gy + 17, label, 'ilabel halo'); h.nodes[key] = g; return g; };
  const gradients = svg => { const d = el('defs', {}, svg); const g = el('linearGradient', { id: 'iearthg', x1: 0, y1: 0, x2: 0, y2: 1 }, d); el('stop', { offset: 0, 'stop-color': 'var(--text)', 'stop-opacity': .09 }, g); el('stop', { offset: 1, 'stop-color': 'var(--text)', 'stop-opacity': .01 }, g); const s = el('linearGradient', { id: 'iseag', x1: 0, y1: 0, x2: 0, y2: 1 }, d); el('stop', { offset: 0, 'stop-color': 'var(--res)', 'stop-opacity': .22 }, s); el('stop', { offset: 1, 'stop-color': 'var(--res)', 'stop-opacity': .04 }, s); };
  WW.draw = { radioG, sat, bld, house, gradients };

  /* ═════════ Starlink scene ═════════ */
  const SAT = { s1: [160, 118], s2: [330, 88], s3: [520, 78], s4: [710, 93], s5: [870, 128] };
  function starBuild(svg, h) {
    gradients(svg);
    for (let i = 0; i < 48; i++) el('circle', { cx: (i * 137.5) % 1000, cy: 12 + (i * 53.3) % 240, r: .6 + (i % 3) * .35, class: 'istar' }, svg);
    txt(svg, 20, 26, 'SPACE · ~550 km up', 'isub', 'start'); txt(svg, 980, 392, 'EARTH', 'isub', 'end');
    el('path', { d: 'M0 330 Q500 296 1000 330 V400 H0Z', class: 'iearth' }, svg);
    const pairs = [['s1', 's2'], ['s2', 's3'], ['s3', 's4'], ['s4', 's5']];
    pairs.forEach(([a, b], k) => { h.cabs['l' + (k + 1)] = el('path', { d: `M${SAT[a][0]} ${SAT[a][1]} L${SAT[b][0]} ${SAT[b][1]}`, class: 'ilaser' }, svg); });
    el('path', { d: 'M850 322 V360 H925 V324', class: 'jcab' }, svg); h.cabs.f1 = el('path', { d: 'M850 322 V360 H925 V324', class: 'jcab pulse' }, svg);
    txt(svg, 888, 376, 'UNDERGROUND FIBRE', 'isub');
    house(svg, h, 'user', 110, 322, 'Your dish'); bld(svg, h, 'gw', 850, 322, 38, 26, 'Gateway', 2); bld(svg, h, 'pop', 925, 322, 32, 36, 'PoP', 3);
    Object.entries(SAT).forEach(([k, [x, y]]) => sat(svg, h, k, x, y));
    txt(svg, 330, 60, 'laser links', 'isub'); txt(svg, 105, 205, 'radio beam', 'isub');
    radioG(svg, h, 'user', 110, 266); radioG(svg, h, 's1', 160, 118); radioG(svg, h, 's5', 870, 128); radioG(svg, h, 'gw', 850, 294);
    h.paths = { p1: 'M110 266 L160 118', p2: 'M160 118 L330 88 L520 78 L710 93 L870 128', p3: 'M870 128 L850 296', p4: 'M850 296 V360 H925 V324' };
    h.all = 'M110 266 L160 118 L330 88 L520 78 L710 93 L870 128 L850 296 L850 360 L925 360 L925 324';
  }
  const IPW = wr(['IP', C.ip, 20], ['TCP', C.tcp, 20], ['TLS', C.tls, 22], ['GET', C.hi, 34]);
  const STAR = [
    { t: 'Your dish finds the sky', ms: 0, on: ['user'], radio: ['user'], tag: 'AIM', wrap: IPW, text: 'The Starlink dish contains a <b>phased-array</b> antenna: hundreds of tiny elements that steer the beam <b>electronically</b> towards the satellite overhead — no big moving dish needed for tracking, and it re-aims many times a second as satellites fly past.' },
    { t: 'Up to the satellite', ms: 2, on: ['user', 's1'], radio: ['user'], path: 'p1', dur: 1.7, tag: 'Ku-BAND', wrap: wr(['Radio ~14 GHz', C.radio, 18]).concat(IPW), text: 'Your packet leaves as a <b>radio signal</b> (user links use Ku-band) and travels about 550 km straight up. At the speed of light that takes just <b>~2 ms</b> — compare 120 ms to a geostationary satellite.' },
    { t: 'The satellite is a router', ms: 1, on: ['s1'], radio: ['s1'], tag: 'ROUTE', wrap: IPW, text: 'Each satellite is a flying router. It decodes your packet, looks at the destination and decides where to send it next: straight down to a ground station if one is in view, or onward to another satellite.' },
    { t: 'Laser links through space', ms: 12, on: ['s1', 's2', 's3', 's4', 's5'], cab: ['l1', 'l2', 'l3', 'l4'], path: 'p2', dur: 3.6, tag: 'LASER', wrap: wr(['Laser light', C.laser, 40]).concat(wr(['IP packet', C.ip, 40])), text: 'Newer satellites talk to each other with <b>optical inter-satellite lasers</b> (100+ Gbps each). Light travels about <b>50% faster in the vacuum of space than inside glass fibre</b>, so over long distances this route can beat undersea cables.' },
    { t: 'Down to a gateway', ms: 2, on: ['s5', 'gw'], radio: ['s5', 'gw'], path: 'p3', dur: 1.7, tag: 'Ka-BAND', wrap: wr(['Radio (gateway link)', C.ka, 30]).concat(IPW), text: 'A satellite over a <b>gateway</b> (a ground station with large antennas) sends the packet down on a higher-capacity band (Ka-band and above). Gateways are placed where land is available and a fast fibre connection is nearby.' },
    { t: 'Ground fibre to the PoP', ms: 3, on: ['gw', 'pop'], cab: ['f1'], path: 'p4', dur: 1.6, tag: 'FIBRE', wrap: wr(['Ethernet', C.eth, 14]).concat(IPW), text: 'From the gateway the packet runs through ordinary <b>underground fibre</b> to a <b>Point of Presence (PoP)</b> — a data-centre room where Starlink connects to the rest of the internet.' },
    { t: 'Onto the normal internet', ms: 1, on: ['pop'], tag: 'INTERNET', wrap: IPW, links: [['BGP', 'bgp'], ['NAT', 'nat']], text: 'At the PoP your packet is just like any ISP’s traffic: Starlink <b>peers</b> with other networks (see <i>Backbone &amp; CDN</i> below) and BGP routes it to the website. The server never knows it came via space.' },
    { t: 'The reply flies back', ms: 20, back: 1, dur: 3.4, on: ['pop', 'gw', 's5', 's1', 'user'], cab: ['f1', 'l1', 'l2', 'l3', 'l4'], tag: 'REPLY', wrap: IPW, text: 'The answer retraces the route in reverse. Total round trip in this example ≈ <b>41 ms</b>; real Starlink users typically see about <b>25–60 ms</b>. And every few seconds your dish quietly switches to the next satellite…' },
  ];
  const starScene = WW.Scene($('#starScene'), { label: 'Animated Starlink data path', autoplay: true });
  starScene.load({ vb: '0 0 1000 400', build: starBuild, steps: STAR, intro: 'From your dish to the internet — through space', introText: 'Press Play and follow one packet: dish → satellite → lasers → gateway → fibre → internet.' });

  /* ═════════ orbits ═════════ */
  (() => {
    const svg = $('#orbSvg'), CX = 500, CY = 560, ER = 150;
    gradients(svg); el('circle', { cx: CX, cy: CY, r: ER + 14, fill: 'none', stroke: 'var(--res)', 'stroke-opacity': .25, 'stroke-width': 8 }, svg);
    el('circle', { cx: CX, cy: CY, r: ER, class: 'iearth' }, svg); txt(svg, CX, CY - ER + 38, 'EARTH', 'isub');
    for (let i = 0; i < 40; i++) el('circle', { cx: (i * 211.7) % 1000, cy: (i * 97.3) % 330 + 8, r: .7, class: 'istar' }, svg);
    const ORB = [
      { id: 'leo', name: 'LEO', r: 195, w: .55, n: 7, col: 'var(--res)', alt: '160–2,000 km (Starlink ≈ 340–570 km)', per: '≈ 90–120 min', spd: '≈ 7.6 km/s (27,000 km/h)', leg: 4, oneway: 2, rtt: '25–60 ms', cover: 'Each satellite sees a small patch, so you need hundreds to thousands of them.', use: 'Starlink, OneWeb, Earth imaging, the ISS (~400 km).', sub: 'Closest and fastest: low delay, but satellites keep moving across your sky.', h: 550 },
      { id: 'meo', name: 'MEO', r: 330, w: .17, n: 4, col: 'var(--ctl)', alt: '2,000–35,786 km (GPS ≈ 20,200 km; mPOWER ≈ 8,000 km)', per: '≈ 5–12 hours', spd: '≈ 3.9 km/s at GPS height', leg: 53, oneway: 27, rtt: '≈ 120–150 ms', cover: 'About 6–30 satellites cover the globe.', use: 'GPS / Galileo navigation, broadband for ships, airlines and remote sites.', sub: 'A compromise: wider coverage per satellite and moderate delay.', h: 8000 },
      { id: 'geo', name: 'GEO', r: 440, w: 0, n: 1, col: 'var(--lost)', alt: '35,786 km above the equator', per: '23 h 56 min — same as Earth’s spin', spd: '≈ 3.07 km/s', leg: 239, oneway: 120, rtt: '≈ 550–700 ms', cover: 'Three satellites cover almost the whole planet (not the poles).', use: 'TV broadcast, weather, Viasat / Inmarsat links, military.', sub: 'It stays fixed over one spot, so a dish never has to track — but the delay is large.', h: 35786 },
    ];
    const dish = el('g', { transform: `translate(${CX},${CY - ER})` }, svg); el('path', { d: 'M-9 0 q9 -14 18 0 M0 -7 V0', class: 'idish', style: 'stroke:var(--text)' }, dish); txt(dish, 0, 22, 'dish', 'ilabel halo');
    ORB.forEach(o => { o.ring = el('circle', { cx: CX, cy: CY, r: o.r, class: 'orbring' }, svg); txt(svg, CX + o.r * .707 + 8, CY - o.r * .707 - 6, o.name, 'isub', 'start');
      o.sats = Array.from({ length: o.n }, (_, k) => { const g = el('g', { class: 'orbsat' }, svg); el('rect', { x: -5, y: -3.5, width: 10, height: 7, rx: 1.5, class: 'sb' }, g); el('rect', { x: -19, y: -2.5, width: 13, height: 5, class: 'sp' }, g); el('rect', { x: 6, y: -2.5, width: 13, height: 5, class: 'sp' }, g); return { g, a0: o.id === 'geo' ? -Math.PI / 2 : (k / o.n) * Math.PI * 2 - Math.PI / 2 }; }); });
    const beam = el('path', { d: '', fill: 'none', stroke: 'var(--text)', 'stroke-width': 1.6, 'stroke-dasharray': '4 5', opacity: 0 }, svg);
    const pk = el('circle', { r: 6, fill: '#fff', style: 'filter:drop-shadow(0 0 8px #fff)', opacity: 0 }, svg);
    let sel = 0; const t0 = performance.now();
    function pos(o, s, t) { const a = s.a0 + o.w * t; return [CX + o.r * Math.cos(a), CY + o.r * Math.sin(a), a]; }
    function frame(now) { const t = (now - t0) / 1000; ORB.forEach(o => o.sats.forEach(s => { const [x, y] = pos(o, s, reduce ? 0 : t); s.g.setAttribute('transform', `translate(${x},${y}) rotate(${(Math.atan2(y - CY, x - CX) * 180 / Math.PI) + 90}) scale(1.5)`); })); requestAnimationFrame(frame); }
    requestAnimationFrame(frame);
    function info() { const o = ORB[sel]; ORB.forEach((q, i) => { q.ring.classList.toggle('on', i === sel); q.sats.forEach(s => s.g.classList.toggle('on', i === sel)); });
      $('#orbInfo').innerHTML = `<h4>${o.name} orbit</h4><p>${o.sub}</p><dl class="kv2"><dt>Altitude</dt><dd>${o.alt}</dd><dt>Orbit time</dt><dd>${o.per}</dd><dt>Speed</dt><dd>${o.spd}</dd><dt>Coverage</dt><dd>${o.cover}</dd><dt>Used for</dt><dd>${o.use}</dd><dt>Real round trip</dt><dd><b>${o.rtt}</b> (including the ground path)</dd></dl>`; $('#orbPingOut').innerHTML = ''; }
    $('#orbTabs').innerHTML = ORB.map((o, i) => `<button class="${i === 0 ? 'on' : ''}" data-i="${i}">${o.name}</button>`).join('');
    $$('#orbTabs button').forEach(b => b.onclick = () => { sel = +b.dataset.i; $$('#orbTabs button').forEach(x => x.classList.toggle('on', x === b)); info(); });
    info();
    $('#orbPing').onclick = async () => {
      const o = ORB[sel], t = (performance.now() - t0) / 1000; let best = o.sats[0], bd = 1e9; o.sats.forEach(s => { const [x, y] = pos(o, s, reduce ? 0 : t); const d = Math.hypot(x - CX, y - (CY - ER)); if (y < CY && d < bd) { bd = d; best = s; } });
      const dur = 700 + Math.min(1800, bd * 4), start = performance.now(); beam.setAttribute('opacity', .6); pk.setAttribute('opacity', 1); $('#orbPingOut').innerHTML = 'Signal going up…';
      await new Promise(res => { const f = now => { const k = Math.min(1, (now - start) / (dur * 2)), up = k < .5 ? k * 2 : 2 - k * 2, tt = (now - t0) / 1000, [sx, sy] = pos(o, best, reduce ? 0 : tt), x = CX + (sx - CX) * up, y = (CY - ER) + (sy - (CY - ER)) * up; pk.setAttribute('cx', x); pk.setAttribute('cy', y); beam.setAttribute('d', `M${CX} ${CY - ER} L${sx} ${sy}`); if (k >= .5) $('#orbPingOut').innerHTML = 'Echo coming back…'; if (k < 1) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
      beam.setAttribute('opacity', 0); pk.setAttribute('opacity', 0);
      $('#orbPingOut').innerHTML = `Dish → satellite → dish at light speed: <b>${o.leg} ms</b> <small>(${(o.h * 2).toLocaleString()} km round trip). Real connections add the satellite → gateway → internet legs.</small>`;
    };
  })();

  /* ═════════ handover ═════════ */
  (() => {
    const svg = $('#hoSvg'), DX = 500, GY = 250; gradients(svg);
    el('path', { d: 'M0 250 Q500 236 1000 250 V300 H0Z', class: 'iearth' }, svg);
    for (let i = 0; i < 34; i++) el('circle', { cx: (i * 173.1) % 1000, cy: 8 + (i * 47.7) % 150, r: .7, class: 'istar' }, svg);
    const cone = el('path', { d: '', fill: 'var(--res)', 'fill-opacity': .09, stroke: 'var(--res)', 'stroke-opacity': .35, 'stroke-dasharray': '3 5' }, svg);
    const beam = el('line', { x1: DX, y1: GY - 28, x2: DX, y2: 60, stroke: 'var(--text)', 'stroke-width': 2, 'stroke-dasharray': '5 5', style: 'filter:drop-shadow(0 0 5px var(--text))' }, svg);
    const dishG = el('g', { transform: `translate(${DX},${GY})` }, svg); el('rect', { x: -20, y: -26, width: 40, height: 26, rx: 3, class: 'jbody' }, dishG); el('path', { d: 'M-18 -26 L0 -44 L18 -26', class: 'jline' }, dishG); el('path', { d: 'M-8 -52 q8 -11 16 0', class: 'idish', style: 'stroke:var(--text)' }, dishG); txt(dishG, 0, 38, 'Your dish', 'ilabel halo');
    const N = 6, GAP = 230, SPD = 70; const sats = Array.from({ length: N }, (_, i) => { const g = el('g', { class: 'jnode isat' }, svg); el('rect', { x: -7, y: -5, width: 14, height: 10, rx: 2, class: 'ibody' }, g); el('rect', { x: -27, y: -3.5, width: 18, height: 7, rx: 1.5, class: 'ipanel' }, g); el('rect', { x: 9, y: -3.5, width: 18, height: 7, rx: 1.5, class: 'ipanel' }, g); const t = txt(g, 0, -12, '', 'isub'); return { g, id: 14000 + i * 37, t }; });
    let cur = -1, hand = 0, last = performance.now(), off = 0; const t0 = last;
    function frame(now) { const dt = (now - last) / 1000; last = now; if (!reduce) off = (off + SPD * dt) % (GAP * N);
      let best = -1, bd = 1e9; sats.forEach((s, i) => { let x = ((off + i * GAP) % (GAP * N)) - GAP; const y = 70 + Math.pow((x - 500) / 500, 2) * 40; s.x = x; s.y = y; s.g.setAttribute('transform', `translate(${x},${y})`); const d = Math.abs(x - DX); if (d < bd && x > 60 && x < 940) { bd = d; best = i; } });
      if (best !== cur && best >= 0) { if (cur >= 0) hand++; cur = best; $$('.isat', svg).forEach(n => n.classList.remove('on')); sats[cur].g.classList.add('on'); }
      sats.forEach((s, i) => s.t.textContent = i === cur ? 'STARLINK-' + s.id : '');
      if (cur >= 0) { const s = sats[cur]; beam.setAttribute('x2', s.x); beam.setAttribute('y2', s.y + 6); cone.setAttribute('d', `M${DX - 14} ${GY - 40} L${s.x - 26} ${s.y + 6} L${s.x + 26} ${s.y + 6} L${DX + 14} ${GY - 40}Z`); }
      $('#hoStat').innerHTML = `<span>Connected to <b>${cur >= 0 ? 'STARLINK-' + sats[cur].id : '…'}</b></span><span>Handovers so far: <b>${hand}</b></span><span>Demo speed ×~3 — real handovers happen about every 15 s, without dropping your call.</span>`;
      requestAnimationFrame(frame); }
    requestAnimationFrame(frame);
  })();
  $('#starFacts').innerHTML = [['~550 km', 'Low altitude', 'Starlink shells sit around 340–570 km, so signals reach space and back in a few milliseconds.'], ['Phased array', 'No big moving dish', 'The antenna steers beams electronically and hands over smoothly between satellites.'], ['Lasers', 'A mesh in space', 'Optical links connect satellites so traffic can cross oceans without touching ground.'], ['Gateways', 'Where space meets fibre', 'Ground stations feed a PoP where Starlink peers with the normal internet.']].map(f => `<div class="sfact"><b>${f[0]}</b><h5>${f[1]}</h5><p>${f[2]}</p></div>`).join('');

  /* ═════════ backbone & CDN ═════════ */
  const BB = { home: 60, isp: 215, transit: 380, ixp: 545, edge: 710, origin: 940 };
  function bbBuild(svg, h) {
    gradients(svg); const GYb = 235;
    el('rect', { x: 770, y: 70, width: 130, height: 240, fill: 'url(#iseag)', opacity: .8 }, svg); txt(svg, 835, 60, 'OCEAN · undersea cables', 'isub');
    [['M60 210 H215', 'b1'], ['M215 210 Q300 210 380 140 Q460 210 545 210', 'b2'], ['M545 210 H710', 'b3'], ['M710 210 H940', 'b4']].forEach(([d, k]) => { el('path', { d, class: 'jcab' }, svg); h.cabs[k] = el('path', { d, class: 'jcab pulse' }, svg); });
    house(svg, h, 'home', BB.home, GYb, 'You'); bld(svg, h, 'isp', BB.isp, GYb, 40, 30, 'Your ISP', 3);
    const cl = el('g', { class: 'jnode', transform: 'translate(380,110)' }, svg); el('path', { d: 'M-34 24 a16 16 0 0 1 4 -31 a22 22 0 0 1 42 -6 a16 16 0 0 1 22 20 a12 12 0 0 1 -6 17z', class: 'jbody' }, cl); txt(cl, 0, 6, 'transit', 'ilabel'); txt(cl, 0, 52, 'Backbone / transit', 'ilabel halo'); h.nodes.transit = cl;
    bld(svg, h, 'ixp', BB.ixp, GYb, 46, 36, 'IXP', 4); bld(svg, h, 'edge', BB.edge, GYb, 44, 34, 'CDN edge', 3); bld(svg, h, 'origin', BB.origin, GYb, 48, 44, 'Origin servers', 4);
    h.paths = { a: 'M60 210 H215', b: 'M215 210 Q300 210 380 140 Q460 210 545 210', c: 'M545 210 H710', d: 'M545 210 H940' }; h.all = '';
  }
  const REQ = wr(['IP', C.ip, 20], ['QUIC/TCP', C.tcp, 24], ['TLS', C.tls, 22], ['GET /video', C.hi, 40]);
  function bbSteps(cdn) {
    const s = [
      { t: 'The last mile', ms: 5, on: ['home', 'isp'], cab: ['b1'], path: 'a', dur: 1.5, tag: 'ACCESS', wrap: REQ, text: 'Your request leaves home over fibre, cable, DSL or 5G to your <b>ISP’s</b> local equipment. This “last mile” is usually the slowest, most shared part of the trip.' },
      { t: 'Through your ISP — BGP picks the way', ms: 4, on: ['isp', 'transit', 'ixp'], cab: ['b2'], path: 'b', dur: 2.2, tag: 'BGP', wrap: REQ, links: [['BGP', 'bgp'], ['MPLS', 'mpls']], text: 'Your ISP is one <b>Autonomous System (AS)</b>. It learned over <b>BGP</b> which neighbours can reach the destination and picks the best path — buying <b>transit</b> from a big backbone network, or <b>peering</b> directly.' },
      { t: 'The internet exchange (IXP)', ms: 1, on: ['ixp'], tag: 'PEERING', wrap: REQ, text: 'An <b>IXP</b> is a building full of switches where hundreds of networks (ISPs, clouds, CDNs) plug in and swap traffic directly, often free of charge (<i>peering</i>). It keeps traffic local, fast and cheap.' },
    ];
    if (cdn) s.push(
      { t: 'CDN edge: served from a nearby cache', ms: 2, on: ['ixp', 'edge'], cab: ['b3'], path: 'c', dur: 1.4, tag: 'CACHE HIT', wrap: REQ, text: 'A <b>CDN</b> keeps copies of popular files (video, images, scripts) in servers inside your city. The edge already has this video, so it answers immediately — the origin server on the other side of the ocean is never bothered.' },
      { t: 'The reply is quick', ms: 12, back: 1, dur: 2.8, on: ['edge', 'ixp', 'isp', 'home'], tag: 'REPLY', wrap: wr(['Video data', C.hi, 80]), text: 'The video flows back the short way. Round trip in this example: about <b>24 ms</b>. This is why streaming works instantly even when the original server is on another continent.' });
    else s.push(
      { t: 'Across the ocean to the origin', ms: 70, on: ['ixp', 'origin'], cab: ['b3', 'b4'], path: 'd', dur: 3.6, tag: 'LONG HAUL', wrap: REQ, text: 'No CDN copy exists nearby, so the request crosses an <b>undersea cable</b> to the origin data centre — roughly <b>70 ms</b> each way for ~7,000 km (light in glass: 5 µs per km).' },
      { t: 'The origin builds the answer', ms: 20, on: ['origin'], tag: 'ORIGIN', wrap: REQ, text: 'The origin server runs application code, queries databases and assembles the response — typically 10–50 ms before a single byte goes back.' },
      { t: 'The long way home', ms: 80, back: 1, dur: 3.6, on: ['origin', 'ixp', 'isp', 'home'], tag: 'REPLY', wrap: wr(['Video data', C.hi, 80]), text: 'The data returns over the same ocean. Total round trip ≈ <b>180 ms</b> — about 7× slower than the CDN case, and it gets worse with every extra request.' });
    return s;
  }
  const bbScene = WW.Scene($('#bbScene'), { label: 'Animated path through ISP, exchange and CDN' });
  const bbLoad = i => bbScene.load({ vb: '0 0 1000 320', build: (svg, h) => { bbBuild(svg, h); h.all = i === 0 ? 'M60 210 H215 M215 210 Q300 210 380 140 Q460 210 545 210 H710' : 'M60 210 H215 M215 210 Q300 210 380 140 Q460 210 545 210 H940'; }, steps: bbSteps(i === 0), intro: i === 0 ? 'A request with a CDN' : 'A request without a CDN', introText: i === 0 ? 'The content is cached in your city.' : 'Every request travels to the origin server overseas.' });
  const bbTabs = $('#bbTabs'); bbTabs.innerHTML = ['With a CDN', 'Without a CDN'].map((n, i) => `<button class="${i === 0 ? 'on' : ''}" data-i="${i}">${n}</button>`).join(''); $$('button', bbTabs).forEach(b => b.onclick = () => { $$('button', bbTabs).forEach(x => x.classList.toggle('on', x === b)); bbLoad(+b.dataset.i); }); bbLoad(0);
  $('#bbTerms').innerHTML = [['ISP', 'Sells you access; connects to others.'], ['Transit', 'Paying a bigger network to reach everywhere.'], ['Peering', 'Two networks swapping traffic directly, usually free.'], ['IXP', 'A neutral exchange where many networks peer.'], ['AS / BGP', 'Each network has an AS number; BGP shares routes.'], ['CDN', 'Caches content close to users (Akamai, Cloudflare…).'], ['Data centre', 'Buildings of servers with huge power and cooling.'], ['PoP', 'A network’s local point where it connects to others.']].map(t => `<div class="tm"><b>${t[0]}</b><span>${t[1]}</span></div>`).join('');
})();
