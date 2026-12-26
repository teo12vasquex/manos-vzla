// Shared by both mockups: one piece of data drives the staff AND the keys.
const PIECE = [
  { rh: [['e/4','q',3],['e/4','q',3],['f/4','q',4],['g/4','q',5]], lh: [['c/3','w',5]] },
  { rh: [['g/4','q',5],['f/4','q',4],['e/4','q',3],['d/4','q',2]], lh: [['g/3','w',1]] },
];
const NAMES = { c:'Do', d:'Re', e:'Mi', f:'Fa', g:'Sol', a:'La', b:'Si' };
const SEMI = { c:0, d:2, e:4, f:5, g:7, a:9, b:11 };
const midi = k => SEMI[k[0]] + 12 * (+k.slice(2) + 1);
const NS = 'http://www.w3.org/2000/svg';
function svgEl(p, tag, at, text) {
  const e = document.createElementNS(NS, tag);
  for (const k in at) e.setAttribute(k, at[k]);
  if (text != null) e.textContent = text;
  p.append(e); return e;
}
// o: scale, ink, rh, lh, onRh, onLh, font, now (index in bar 1), names, both, y, gap, cursor
function drawScore(host, o) {
  const V = VexFlow, W = host.clientWidth, H = host.clientHeight, s = o.scale;
  const r = new V.Renderer(host, V.Renderer.Backends.SVG); r.resize(W, H);
  const c = r.getContext(); c.scale(s, s); c.setFillStyle(o.ink); c.setStrokeStyle(o.ink);
  const x0 = o.both ? 20 : 2, full = W / s - x0 - 3, head = 62;
  const w1 = head + (full - head) / 2, yT = o.y, yB = o.y + 40 + o.gap; // stave tops (first line)
  const mk = (x, y, w, clef, first) => {
    const st = new V.Stave(x, y - 40, w, { space_above_staff_ln: 4 });
    if (first) st.addClef(clef).addTimeSignature('4/4');
    st.setStyle({ strokeStyle: o.ink, fillStyle: o.ink, lineWidth: 1 }); return st.setContext(c);
  };
  const out = [];
  PIECE.forEach((bar, i) => {
    const x = i ? x0 + w1 : x0, w = i ? full - w1 : w1;
    const T = mk(x, yT, w, 'treble', !i), B = o.both && mk(x, yB, w, 'bass', !i);
    if (B) { const m = Math.max(T.getNoteStartX(), B.getNoteStartX()); T.setNoteStartX(m); B.setNoteStartX(m); }
    T.draw(); B && B.draw();
    const conv = (arr, clef) => arr.map(([k, d]) => new V.StaveNote({ keys: [k], duration: d, clef, stemDirection: 1 }));
    const rn = conv(bar.rh, 'treble'), ln = o.both ? conv(bar.lh, 'bass') : [];
    const vs = [rn, ln].filter(a => a.length).map(a => new V.Voice({ numBeats: 4, beatValue: 4 }).addTickables(a));
    const f = new V.Formatter(); vs.forEach(v => f.joinVoices([v]));
    f.format(vs, w - (T.getNoteStartX() - x) - (o.both ? 22 : 8));
    rn.forEach((n, j) => { const hot = o.both && !i && j === o.now; n.setStyle({ fillStyle: hot ? o.rh : o.ink, strokeStyle: hot ? o.rh : o.ink }); n.setStave(T).setContext(c).draw(); });
    ln.forEach((n, j) => { const hot = !i; n.setStyle({ fillStyle: hot ? o.lh : o.ink, strokeStyle: hot ? o.lh : o.ink }); n.setStave(B).setContext(c).draw(); });
    rn.forEach((n, j) => out.push({ hand: 'rh', bar: i, j, x: (n.getNoteHeadBeginX() + n.getNoteHeadEndX()) / 2 * s, y: n.getYs()[0] * s, d: bar.rh[j] }));
    ln.forEach((n, j) => out.push({ hand: 'lh', bar: i, j, x: (n.getNoteHeadBeginX() + n.getNoteHeadEndX()) / 2 * s, y: n.getYs()[0] * s, d: bar.lh[j] }));
    if (B) {
      const line = t => new V.StaveConnector(T, B).setType(t).setContext(c).draw();
      if (!i) { line('singleLeft'); line('brace'); }
      line('singleRight');
    }
  });
  // VexFlow scales its own SVG, so labels go in a second, unscaled layer on top.
  const svg = svgEl(host, 'svg', { width: W, height: H, style: 'position:absolute;left:0;top:0' }), top = yT * s, bT = (yT + 40) * s, tB = yB * s, bB = (yB + 40) * s;
  const base = { 'text-anchor': 'middle', 'font-family': o.font, fill: o.ink };
  for (const n of out) {
    const hot = o.both && n.bar === 0 && (n.hand === 'lh' || n.j === o.now), col = n.hand === 'rh' ? o.rh : o.lh, on = n.hand === 'rh' ? o.onRh : o.onLh;
    const fy = n.hand === 'rh' ? top - 19 : bB + 17;
    if (o.fingers !== false) {
      if (hot) n.hand === 'rh' ? svgEl(svg, 'circle', { cx: n.x, cy: fy, r: 14, fill: col }) : svgEl(svg, 'rect', { x: n.x - 13, y: fy - 13, width: 26, height: 26, fill: col });
      svgEl(svg, 'text', { ...base, x: n.x, y: fy + 7, 'font-size': 20, 'font-weight': 700, fill: hot ? on : o.ink }, n.d[2]);
    }
    if (o.names) svgEl(svg, 'text', { ...base, x: n.x, y: n.hand === 'rh' ? bT + 29 : tB - 8, 'font-size': 18, 'font-weight': hot ? 700 : 500 }, NAMES[n.d[0][0]]);
  }
  return { svg, notes: out, top, bT, tB, bB, W, H };
}
// Keys from the same PIECE. Circles = right hand, squares = left hand.
function drawKeys(host, o) {
  const W = host.clientWidth, H = host.clientHeight, svg = svgEl(host, 'svg', { width: W, height: H });
  const first = o.first, last = o.last, whites = [];
  for (let m = first; m <= last; m++) if (![1,3,6,8,10].includes(m % 12)) whites.push(m);
  const kw = (W - 2 * o.pad) / whites.length, X = {};
  const rNow = midi(PIECE[0].rh[o.now][0]), lNow = midi(PIECE[0].lh[0][0]);
  whites.forEach((m, i) => { const x = o.pad + i * kw; X[m] = x + kw / 2; o.white(svg, x, kw, H, m === rNow ? 'rh' : m === lNow ? 'lh' : null); });
  for (let m = first; m < last; m++) if ([1,3,6,8,10].includes(m % 12)) { const bw = kw * .58; o.black(svg, X[m - 1] + kw / 2 - bw / 2, bw, H * .52); }
  const tip = (m, f, hand) => {
    const hot = m === (hand === 'rh' ? rNow : lNow), col = o[hand], cy = H * .52 + (H * .48 - 14) / 2 + 1, R = 15;
    const at = { fill: hot ? col : o.tipBg, stroke: hot ? col : o.tipLine, 'stroke-width': 1.5 };
    hand === 'rh' ? svgEl(svg, 'circle', { cx: X[m], cy, r: R, ...at }) : svgEl(svg, 'rect', { x: X[m] - 14, y: cy - 14, width: 28, height: 28, ...at });
    svgEl(svg, 'text', { x: X[m], y: cy + 7, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, 'font-family': o.font, fill: hot ? o[hand === 'rh' ? 'onRh' : 'onLh'] : o.tipInk }, f);
  };
  [60,62,64,65,67].forEach((m, i) => tip(m, i + 1, 'rh'));
  [48,50,52,53,55].forEach((m, i) => tip(m, 5 - i, 'lh'));
}
