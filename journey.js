/* PacketFlow — "The journey of a Hi" landing animation */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (s, r = document) => r.querySelector(s);
  const svg = $('#jsvg'); if (!svg) return;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const el = (t, a = {}, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const txt = (p, x, y, s, cls, anchor) => { const t = el('text', { x, y, class: cls || 'jl', 'text-anchor': anchor || 'middle' }, p); t.textContent = s; return t; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const W = 1000, H = 400, GY = 250;
  const X = { phA: 55, towA: 145, coreA: 225, stA: 292, dc: 500, stB: 708, coreB: 775, towB: 855, phB: 945 };

  /* ───── scene ───── */
  const defs = el('defs', {}, svg);
  const g1 = el('linearGradient', { id: 'jg', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': 'var(--text)', 'stop-opacity': .07 }, g1); el('stop', { offset: 1, 'stop-color': 'var(--text)', 'stop-opacity': .01 }, g1);
  const g2 = el('linearGradient', { id: 'js', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': 'var(--res)', 'stop-opacity': .22 }, g2); el('stop', { offset: 1, 'stop-color': 'var(--res)', 'stop-opacity': .04 }, g2);
  const clip = el('clipPath', { id: 'jclip' }, defs);
  el('rect', { x: 320, y: GY, width: 110, height: H - GY }, clip); el('rect', { x: 570, y: GY, width: 110, height: H - GY }, clip);

  const bg = el('g', {}, svg);
  [[0, 320], [430, 570], [680, 1000]].forEach(([a, b]) => { el('rect', { x: a, y: GY, width: b - a, height: H - GY, fill: 'url(#jg)' }, bg); [282, 330, 372].forEach(y => el('line', { x1: a, x2: b, y1: y, y2: y, class: 'jstrata' }, bg)); el('line', { x1: a, x2: b, y1: GY, y2: GY, class: 'jsurf' }, bg); });
  [[320, 430], [570, 680]].forEach(([a, b]) => {
    el('rect', { x: a, y: GY, width: b - a, height: H - GY, fill: 'url(#js)' }, bg);
    const wv = el('g', { 'clip-path': 'url(#jclip)' }, bg), w = el('g', { class: 'jwave' }, wv);
    for (let i = -1; i < 7; i++) el('path', { d: `M${a + i * 40} ${GY + 1} q10 -7 20 0 t20 0`, class: 'jwl' }, w);
    [1, 2].forEach(k => el('path', { d: `M${a + 10} ${GY + 26 * k} q12 -5 24 0 t24 0 t24 0 t24 0`, class: 'jwl faint' }, w));
  });
  txt(bg, 22, 118, 'COUNTRY A', 'jct', 'start'); txt(bg, 978, 118, 'COUNTRY B', 'jct', 'end');
  txt(bg, 375, 232, 'OCEAN', 'jct small'); txt(bg, 625, 232, 'OCEAN', 'jct small');
  txt(bg, 160, 392, 'UNDERGROUND FIBRE', 'jct small'); txt(bg, 845, 392, 'UNDERGROUND FIBRE', 'jct small');
  txt(bg, 375, 392, 'UNDERSEA CABLE · LIGHT PULSES', 'jct small'); txt(bg, 625, 392, 'UNDERSEA CABLE', 'jct small');

  /* cables */
  const CABLES = {
    c1: `M${X.towA} ${GY} V300 H${X.coreA} V262`, c2: `M${X.coreA} 300 H${X.stA} V262`,
    c3: `M${X.stA} 300 H320 C345 372 405 372 430 300 H${X.dc} V262`, c4: `M${X.dc} 300 H570 C595 372 655 372 680 300 H${X.stB} V262`,
    c5: `M${X.stB} 300 H${X.coreB} V262`, c6: `M${X.coreB} 300 H${X.towB} V${GY}`,
  };
  const cab = {}; const cg = el('g', {}, svg);
  for (const k in CABLES) { el('path', { d: CABLES[k], class: 'jcab' }, cg); cab[k] = el('path', { d: CABLES[k], class: 'jcab pulse' }, cg); }
  [[355, 361], [400, 361], [625, 361], [650, 361]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 3.2, class: 'jrep' }, cg));
  txt(cg, 377, 392 - 14, '', 'jct small');

  /* nodes */
  const nodes = {};
  function phone(key, x, label) {
    const g = el('g', { class: 'jnode', transform: `translate(${x},0)` }, svg); nodes[key] = g;
    el('rect', { x: -14, y: GY - 46, width: 28, height: 46, rx: 6, class: 'jbody' }, g); el('rect', { x: -10, y: GY - 41, width: 20, height: 33, rx: 3, class: 'jscreen' }, g); el('circle', { cx: 0, cy: GY - 4, r: 1.6, class: 'jdot' }, g);
    txt(g, 0, GY + 17, label, 'jl halo'); return g;
  }
  function tower(key, x) {
    const g = el('g', { class: 'jnode', transform: `translate(${x},0)` }, svg); nodes[key] = g;
    el('path', { d: `M-13 ${GY} L0 ${GY - 98} L13 ${GY} M-9 ${GY - 25} H9 M-6 ${GY - 50} H6 M-3.5 ${GY - 74} H3.5 M-13 ${GY} L6 ${GY - 50} M13 ${GY} L-6 ${GY - 50}`, class: 'jline' }, g);
    el('circle', { cx: 0, cy: GY - 98, r: 4.5, class: 'jant' }, g); txt(g, 0, GY + 17, 'Tower', 'jl halo'); return g;
  }
  function building(key, x, label, w, h, rows) {
    const g = el('g', { class: 'jnode', transform: `translate(${x},0)` }, svg); nodes[key] = g;
    el('rect', { x: -w / 2, y: GY - h, width: w, height: h, rx: 4, class: 'jbody' }, g);
    for (let i = 0; i < rows; i++) { el('line', { x1: -w / 2 + 6, x2: w / 2 - 6, y1: GY - h + 10 + i * ((h - 18) / Math.max(1, rows - 1)), y2: GY - h + 10 + i * ((h - 18) / Math.max(1, rows - 1)), class: 'jrack' }, g); el('circle', { cx: w / 2 - 10, cy: GY - h + 10 + i * ((h - 18) / Math.max(1, rows - 1)), r: 1.5, class: 'jdot' }, g); }
    txt(g, 0, GY + 17, label, 'jl halo'); return g;
  }
  phone('phA', X.phA, 'Phone'); tower('towA', X.towA); building('coreA', X.coreA, 'Core', 38, 30, 3); building('stA', X.stA, 'Landing', 30, 24, 2);
  building('dc', X.dc, 'WhatsApp servers', 74, 66, 5);
  building('stB', X.stB, 'Landing', 30, 24, 2); building('coreB', X.coreB, 'Core', 38, 30, 3); tower('towB', X.towB); phone('phB', X.phB, 'Phone');
  txt(nodes.dc, 0, GY - 76, 'DATA CENTRE', 'jct small');

  /* bubbles */
  const bubA = el('g', { class: 'jbub', transform: `translate(${X.phA},${GY - 66})` }, svg);
  el('rect', { x: -22, y: -15, width: 44, height: 26, rx: 13, class: 'jbubr' }, bubA); el('path', { d: 'M-6 11 l-4 8 l10 -8z', class: 'jbubr' }, bubA); txt(bubA, 0, 3, 'Hi', 'jbt');
  const bubB = el('g', { class: 'jbub', transform: `translate(${X.phB},${GY - 66})`, style: 'opacity:0' }, svg);
  el('rect', { x: -28, y: -15, width: 56, height: 26, rx: 13, class: 'jbubr in' }, bubB); el('path', { d: 'M6 11 l4 8 l-10 -8z', class: 'jbubr in' }, bubB); txt(bubB, -7, 3, 'Hi', 'jbt'); txt(bubB, 14, 3, '✓✓', 'jtick');
  const lock = el('g', { class: 'jlock', transform: `translate(${X.phA + 24},${GY - 66})`, style: 'opacity:0' }, svg); el('rect', { x: -6, y: -3, width: 12, height: 9, rx: 2, class: 'jlk' }, lock); el('path', { d: 'M-3.5 -3 v-3 a3.5 3.5 0 0 1 7 0 v3', class: 'jlk o' }, lock);

  /* radio waves */
  const radios = {}; [['phA', X.phA, GY - 24], ['towA', X.towA, GY - 98], ['towB', X.towB, GY - 98], ['phB', X.phB, GY - 24]].forEach(([k, x, y]) => { const g = el('g', { class: 'jradio', transform: `translate(${x},${y})` }, svg); for (let i = 0; i < 3; i++) el('circle', { r: 10, class: 'jring', style: `animation-delay:${i * .55}s` }, g); radios[k] = g; });

  /* route (hidden path for the packet) */
  const ROUTE = {
    r3: `M${X.phA} ${GY - 30} L${X.towA} ${GY - 98}`, r4: `M${X.towA} ${GY - 98} V300 H${X.coreA} V262`, r5: `M${X.coreA} 262 V300 H${X.stA} V262`,
    r6: `M${X.stA} 262 V300 H320 C345 372 405 372 430 300 H${X.dc} V262`, r7: `M${X.dc} 262 V232`, r8: `M${X.dc} 232 V300 H570 C595 372 655 372 680 300 H${X.stB} V262`,
    r9: `M${X.stB} 262 V300 H${X.towB} V${GY - 98}`, r10: `M${X.towB} ${GY - 98} L${X.phB} ${GY - 30}`,
  };
  const rp = {}; for (const k in ROUTE) rp[k] = el('path', { d: ROUTE[k], fill: 'none', stroke: 'none', style: 'visibility:hidden' }, svg);
  const all = el('path', { d: Object.values(ROUTE).map((d, i) => (i ? d.replace(/^M/, 'L') : d)).join(' '), fill: 'none', style: 'visibility:hidden' }, svg);

  /* packet dot */
  const dot = el('g', { class: 'jpkt', style: 'opacity:0' }, svg); el('circle', { r: 16, class: 'jhalo' }, dot); el('circle', { r: 6, class: 'jcore' }, dot);

  /* ───── steps ───── */
  const C = { hi: '#5ac8fa', tls: '#bf5af2', tcp: '#ff9f0a', ip: '#30d158', radio: '#64d2ff', gtp: '#ff6482', eth: '#0a84ff', mpls: '#ffd60a', light: '#ffffff' };
  const wr = (...a) => a.map(([n, c, b]) => ({ n, c, b }));
  const STEPS = [
    { t: 'You press send', ms: 0, on: ['phA'], bub: 1, lock: 1, wrap: wr(['Hi', C.hi, 4]), text: 'You type <b>“Hi”</b>. Before anything leaves the phone, WhatsApp encrypts it <b>end-to-end</b> (Signal protocol), so only your friend’s phone can read it. “Hi” becomes a few dozen scrambled bytes.', tag: 'ENCRYPT', links: [] },
    { t: 'The phone builds a packet', ms: 0, on: ['phA'], bub: 1, lock: 1, wrap: wr(['IP', C.ip, 20], ['TCP', C.tcp, 20], ['TLS', C.tls, 22], ['Hi', C.hi, 40]), text: 'The app keeps a TLS-protected <b>TCP</b> connection open to WhatsApp (found earlier through <b>DNS</b>). The encrypted message is wrapped in TLS → TCP (port 443) → <b>IP</b> (your phone’s address → WhatsApp’s address).', tag: 'HI·TLS·TCP·IP', links: [['DNS', 'dns'], ['TCP', 'tcp'], ['TLS', 'https']] },
    { t: 'Radio waves to the nearest tower', ms: 10, on: ['phA', 'towA'], radio: ['phA', 'towA'], path: 'r3', dur: 1.5, wrap: wr(['Radio', C.radio, 12], ['IP', C.ip, 20], ['TCP', C.tcp, 20], ['TLS', C.tls, 22], ['Hi', C.hi, 40]), text: 'The 4G/5G modem turns the bits into <b>radio waves</b> and sends them to the closest cell tower. The radio link adds its own headers (PDCP / RLC / MAC) and its own encryption — a second lock on the same message.', tag: 'RADIO', links: [['Layers', null]] },
    { t: 'Down the mast, into underground fibre', ms: 6, on: ['towA', 'coreA'], cab: ['c1'], path: 'r4', dur: 2, wrap: wr(['GTP-U', C.gtp, 24], ['IP', C.ip, 20], ['TCP', C.tcp, 20], ['TLS', C.tls, 22], ['Hi', C.hi, 40]), text: 'The tower removes the radio headers. The packet continues as <b>light pulses in fibre</b> buried under the street to the carrier’s core network, wrapped in a <b>GTP-U tunnel</b> so the carrier can follow you from tower to tower.', tag: 'GTP-U', links: [] },
    { t: 'Across the carrier network', ms: 8, on: ['coreA', 'stA'], cab: ['c2'], path: 'r5', dur: 1.6, wrap: wr(['MPLS', C.mpls, 8], ['IP', C.ip, 20], ['TCP', C.tcp, 20], ['TLS', C.tls, 22], ['Hi', C.hi, 40]), text: 'The tunnel is removed (and <b>NAT</b> lets thousands of phones share one public IP). Routers read only the IP header and pick the next hop — <b>BGP</b> between networks, <b>MPLS</b> labels inside them — until the packet reaches the cable landing station.', tag: 'ROUTING', links: [['BGP', 'bgp'], ['MPLS', 'mpls'], ['NAT', 'nat']] },
    { t: 'Under the ocean', ms: 70, on: ['stA', 'dc'], cab: ['c3'], path: 'r6', dur: 3.4, wrap: wr(['Light', C.light, 70]), text: 'At the landing station the signal goes to sea. Undersea cables are glass fibres thinner than a garden hose; <b>light pulses</b> carry your packet across the seabed, refreshed by repeaters every 60–100 km. Light in glass moves ~200,000 km/s, so 5,000 km costs about 25 ms.', tag: 'OPTICAL', links: [] },
    { t: 'The WhatsApp data centre', ms: 15, on: ['dc'], path: 'r7', dur: 1.3, wrap: wr(['IP', C.ip, 20], ['TCP', C.tcp, 20], ['TLS', C.tls, 22], ['Hi', C.hi, 40]), text: 'A load balancer hands the connection to a chat server. It ends the TLS tunnel but <b>cannot read “Hi”</b> — only the end-to-end ciphertext. It looks up which open connection belongs to your friend and queues the message (stored if they are offline).', tag: 'SERVER', links: [['HTTPS/TLS', 'https']] },
    { t: 'Back under another ocean', ms: 70, on: ['dc', 'stB'], cab: ['c4'], path: 'r8', dur: 3.4, wrap: wr(['Light', C.light, 70]), text: 'The server <b>pushes</b> the message down the long-lived connection your friend’s phone keeps open: a brand-new packet, new TCP connection and new TLS keys, with the same encrypted “Hi” inside. Another cable carries it to your friend’s country.', tag: 'OPTICAL', links: [['WebSocket', 'websocket']] },
    { t: 'Ashore: the other carrier', ms: 12, on: ['stB', 'coreB', 'towB'], cab: ['c5', 'c6'], path: 'r9', dur: 2.4, wrap: wr(['GTP-U', C.gtp, 24], ['IP', C.ip, 20], ['TCP', C.tcp, 20], ['TLS', C.tls, 22], ['Hi', C.hi, 40]), text: 'The packet lands, crosses the friend’s carrier network and is routed to the <b>base station</b> that currently serves their phone. The carrier core tunnels it again towards that tower.', tag: 'ROUTING', links: [['BGP', 'bgp']] },
    { t: 'Radio waves to the phone', ms: 10, on: ['towB', 'phB'], radio: ['towB', 'phB'], path: 'r10', dur: 1.5, wrap: wr(['Radio', C.radio, 12], ['IP', C.ip, 20], ['TCP', C.tcp, 20], ['TLS', C.tls, 22], ['Hi', C.hi, 40]), text: 'The tower sends the data as <b>radio waves</b> to the phone’s antenna. Only this phone’s radio keys can decode the hop — then the radio headers are stripped again.', tag: 'RADIO', links: [] },
    { t: 'The phone decrypts: “Hi”', ms: 2, on: ['phB'], bubB: 1, wrap: wr(['Hi', C.hi, 4]), text: 'TCP delivers the bytes in order, TLS is removed, and WhatsApp decrypts the message with a key that only this phone holds. The bubble appears: <b>“Hi”</b>.', tag: 'DECRYPT', links: [['TCP', 'tcp']] },
    { t: 'The double tick comes back', ms: 0, on: ['phB', 'phA'], bubB: 1, back: 1, wrap: wr(['✓✓', C.light, 10]), text: 'A tiny <b>delivery receipt</b> races back along the same route — that is the double tick on your screen. The whole trip, in this example, took about <b>0.2 seconds</b>.', tag: 'RECEIPT', links: [] },
  ];

  /* ───── UI ───── */
  const cap = $('#jcap'), strip = $('#jstrip'), dots = $('#jdots'), clock = $('#jclock');
  dots.innerHTML = STEPS.map((s, i) => `<button aria-label="Step ${i + 1}: ${s.t}" data-i="${i}"></button>`).join('');
  const S = { i: -1, playing: false, tok: 0, speed: 1, started: false };
  const totalMs = STEPS.reduce((a, s) => a + s.ms, 0);

  function chips(w) { return w.map((x, k) => `<span class="jseg" style="--c:${x.c};flex:${Math.max(1, x.b)} 1 0;animation-delay:${k * 70}ms"><b>${x.n}</b></span>`).join(''); }
  function show(i) {
    S.i = i; const s = STEPS[i] || null;
    Object.values(nodes).forEach(n => n.classList.remove('on')); Object.values(radios).forEach(r => r.classList.remove('on')); Object.values(cab).forEach(c => c.classList.remove('on'));
    $('#jdots').querySelectorAll('button').forEach((b, k) => { b.classList.toggle('done', k < i); b.classList.toggle('cur', k === i); });
    $('#jprev').disabled = i <= 0; $('#jnext').disabled = i >= STEPS.length - 1;
    $('#jplay').textContent = S.playing ? 'Pause' : (i >= STEPS.length - 1 ? 'Replay' : (i < 0 ? 'Play' : 'Resume')); $('#jplay').classList.toggle('playing', S.playing);
    if (!s) { cap.innerHTML = '<div class="num" style="--cc:var(--accent)">00</div><div class="body"><h4>Say “Hi” to someone on the other side of the world</h4><p>Press <b>Play</b> and follow one message from phone to phone — through towers, underground fibre, an undersea cable, a data centre, and back out the other side.</p></div>'; strip.innerHTML = ''; clock.textContent = '0 ms'; bubB.style.opacity = 0; lock.style.opacity = 0; bubA.style.opacity = 1; dot.style.opacity = 0; return; }
    s.on.forEach(k => nodes[k] && nodes[k].classList.add('on')); (s.radio || []).forEach(k => radios[k].classList.add('on')); (s.cab || []).forEach(k => cab[k].classList.add('on'));
    bubA.style.opacity = i <= 2 || s.back ? 1 : 0; lock.style.opacity = s.lock ? 1 : 0; bubB.style.opacity = s.bubB ? 1 : 0;
    const ms = STEPS.slice(0, i + 1).reduce((a, x) => a + x.ms, 0);
    clock.innerHTML = `${ms} ms <small>of ~${totalMs} ms</small>`;
    cap.innerHTML = `<div class="num" style="--cc:var(--text)">${String(i + 1).padStart(2, '0')}/${STEPS.length}</div><div class="body"><h4>${s.t}</h4><p>${s.text}</p>${s.links.length ? `<div class="jlinks">${s.links.map(([n, id]) => `<a href="${id ? 'index.html#' + id : 'layers.html'}" data-go="${id || ''}">${n} →</a>`).join('')}</div>` : ''}</div>`;
    strip.innerHTML = `<div class="jstriptag">${s.tag}</div><div class="jsegs">${chips(s.wrap)}</div>`;
    $$links();
  }
  function $$links() { cap.querySelectorAll('[data-go]').forEach(a => { const id = a.dataset.go; if (!id) return; a.onclick = e => { e.preventDefault(); location.hash = id; document.getElementById('explore').scrollIntoView({ behavior: 'smooth' }); }; }); }

  function travel(pathEl, dur, tok, reverse) {
    return new Promise(res => {
      const len = pathEl.getTotalLength(), t0 = performance.now(); dot.style.opacity = 1;
      const f = now => { if (tok !== S.tok) { dot.style.opacity = 0; return res(false); }
        const t = Math.min(1, (now - t0) / (dur * 1000 / S.speed)), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, p = pathEl.getPointAtLength((reverse ? 1 - e : e) * len);
        dot.setAttribute('transform', `translate(${p.x},${p.y})`); if (t < 1) return requestAnimationFrame(f); res(true); };
      requestAnimationFrame(f);
    });
  }
  async function run(i, tok) {
    show(i); const s = STEPS[i];
    if (s.path) { const p = rp[s.path]; const q = p.getPointAtLength(0); dot.setAttribute('transform', `translate(${q.x},${q.y})`); if (!await travel(p, s.dur, tok)) return false; dot.style.opacity = 0; }
    else if (s.back) { const q = all.getPointAtLength(all.getTotalLength()); dot.setAttribute('transform', `translate(${q.x},${q.y})`); if (!await travel(all, 3.2, tok, true)) return false; dot.style.opacity = 0; }
    else { if (!reduce) await sleep(1700 / S.speed); }
    await sleep((s.path ? 900 : 600) / S.speed); return tok === S.tok;
  }
  function stop() { S.playing = false; S.tok++; dot.style.opacity = 0; }
  async function play(restart) {
    if (restart || S.i >= STEPS.length - 1) S.i = -1;
    S.playing = true; const tok = ++S.tok; show(S.i);
    while (S.playing && tok === S.tok) {
      if (S.i >= STEPS.length - 1) { await sleep(2500); if (tok !== S.tok) return; S.i = -1; show(-1); await sleep(700); continue; }
      const ok = await run(S.i + 1, tok); if (!ok || tok !== S.tok) return;
    }
  }
  const pause = () => { stop(); show(S.i); };
  $('#jplay').onclick = () => (S.playing ? pause() : play());
  $('#jnext').onclick = () => { stop(); show(Math.min(S.i + 1, STEPS.length - 1)); };
  $('#jprev').onclick = () => { stop(); show(Math.max(S.i - 1, 0)); };
  dots.onclick = e => { const b = e.target.closest('button'); if (b) { stop(); show(+b.dataset.i); } };
  $('#jspeed').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.speed = +b.dataset.s; $('#jspeed').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); };
  show(-1);
  if (!reduce) new IntersectionObserver((es, io) => { if (es[0].isIntersecting && !S.started) { S.started = true; setTimeout(() => !S.playing && S.i < 0 && play(), 900); io.disconnect(); } }, { threshold: .45 }).observe($('#journey'));
})();
