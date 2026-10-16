/* ENGINE — tudo é função pura do tempo t (segundos): renderFrame(t) funciona com seek e na renderização quadro a quadro. */
const DURATION = 67.0; // mesma narração; 2,4 s adicionais para leitura do fechamento
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const EASE = {
  lin: t => t, inQ: t => t * t, outQ: t => 1 - (1 - t) * (1 - t), inC: t => t * t * t,
  outC: t => 1 - Math.pow(1 - t, 3), outQuart: t => 1 - Math.pow(1 - t, 4),
  outExpo: t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inOutC: t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outBack: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};
/** progresso 0..1 de uma animação que começa em a, dura d, com easing e */
const P = (t, a, d, e = EASE.outC) => e(clamp((t - a) / d));
const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const fmt = n => Math.round(n).toLocaleString('pt-BR');

function h(tag, cls, parent, css) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (css) Object.assign(e.style, css);
  if (parent) parent.appendChild(e);
  return e;
}
/** caixa absoluta posicionada pelo CENTRO (cx,cy) */
function box(parent, cls, cx, cy, w, hh, css) {
  return h('div', cls, parent, Object.assign({ position: 'absolute', left: (cx - w / 2) + 'px', top: (cy - hh / 2) + 'px', width: w + 'px', height: hh + 'px' }, css));
}
/** aplica transform/opacity */
function T(el, { x = 0, y = 0, s = 1, sx, sy, r = 0, o } = {}) {
  el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${r.toFixed(3)}deg) scale(${(sx ?? s).toFixed(4)},${(sy ?? s).toFixed(4)})`;
  if (o !== undefined) el.style.opacity = clamp(o).toFixed(3);
}
const ICONS = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  cursor: '<path d="M5 3l14 7-6 2-2 6z" fill="currentColor"/>',
  heart: '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z"/>',
  check: '<path d="M4 12.5l5 5L20 6.5"/>',
  x: '<path d="M5 5l14 14M19 5L5 19"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14.6 9.2c-.6-.8-1.6-1.3-2.7-1.3-1.6 0-2.7.8-2.7 2 0 3 5.6 1.2 5.6 4.2 0 1.2-1.2 2-2.8 2-1.2 0-2.2-.5-2.8-1.4M12 6v2M12 16v2"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.4"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h11L21 7H6"/>',
  chev: '<path d="M6 15l6-6 6 6"/>',
  eq: '<path d="M5 9h14M5 15h14"/>',
};
function ic(name, size, color, sw = 2.4, parent) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic');
  s.setAttribute('width', size); s.setAttribute('height', size);
  s.style.color = color; s.style.strokeWidth = sw;
  s.innerHTML = ICONS[name];
  if (parent) parent.appendChild(s);
  return s;
}
/** card de anúncio genérico (sem marcas reais) */
function adCard(parent, { cx, cy, brand = 'Sua Marca', x = false, btn = 'Saiba mais' }) {
  const el = box(parent, 'ad' + (x ? ' x' : ''), cx, cy, 640, 440);
  el.innerHTML = `<div class="hd"><div class="av"></div><div><div class="br">${brand}</div><div class="sp">Patrocinado</div></div></div>
  <div class="im"><i style="width:240px;height:240px;right:-40px;top:-60px"></i><i style="width:120px;height:120px;left:60px;bottom:-40px;opacity:.6"></i><div class="offer-title">Seu trabalho.<br>Bem apresentado.</div><div class="offer-note">Retratos profissionais</div></div>
  <div class="ln copy" style="top:324px;width:360px">Conheça os pacotes</div><div class="ln copy secondary" style="top:358px;width:300px">Agende sua sessão</div>
  <div class="bt">${btn}</div>`;
  return { el, btn: el.querySelector('.bt'), lines: [...el.querySelectorAll('.ln')] };
}
/** partículas de explosão determinísticas */
function particles(parent, n, color, size = 14) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(h('div', '', parent, { position: 'absolute', left: '0', top: '0', width: size + 'px', height: size + 'px', background: color, borderRadius: '50%', opacity: 0, boxShadow: `0 0 6px ${color}` }));
  return out;
}
function burst(list, cx, cy, u, dist = 280, seed = 1) {
  list.forEach((p, i) => {
    const a = (i / list.length) * Math.PI * 2 + rnd(i + seed) * .6, d = dist * (.55 + rnd(i * 3 + seed) * .6);
    const e = EASE.outQuart(clamp(u));
    T(p, { x: cx + Math.cos(a) * d * e, y: cy + Math.sin(a) * d * e + 60 * u * u, s: 1 - u * .6, o: u <= 0 || u >= 1 ? 0 : .45 * (1 - u * u) });
  });
}

/* ---------- legendas sincronizadas ---------- */
const KEY_G = new Set(['concorrente', 'funcionando', 'vendas', 'venda', 'clique', 'depois', 'interesse', 'comprar', 'cliente', 'clientes', 'investiu']);
const KEY_R = new Set(['roubando', 'perdendo']);
const FUNC = new Set(['a', 'o', 'e', 'de', 'em', 'um', 'no', 'do', 'que', 'se', 'seu', 'mas', 'para', 'com', 'na', 'ou']);
function buildChunks(words) {
  if (words.every(w => Number.isInteger(w.group))) {
    const groups = [];
    words.forEach(w => {
      if (!groups.length || groups.at(-1)[0].group !== w.group) groups.push([]);
      groups.at(-1).push(w);
    });
    return groups;
  }
  const segs = []; let cur = [];
  words.forEach((w, i) => { if (cur.length && w.s - words[i - 1].e > 0.12) { segs.push(cur); cur = []; } cur.push(w); });
  if (cur.length) segs.push(cur);
  const chunks = [];
  segs.forEach(seg => {
    let i = 0;
    while (i < seg.length) {
      let n = 0, chars = 0;
      while (i + n < seg.length && n < 4 && chars + seg[i + n].w.length <= 20) { chars += seg[i + n].w.length + 1; n++; }
      n = Math.max(1, n);
      while (n > 1 && i + n < seg.length && FUNC.has(seg[i + n - 1].w.toLowerCase().replace(/[?.,…]/g, ''))) n--;
      chunks.push(seg.slice(i, i + n)); i += n;
    }
  });
  return chunks;
}

/* ---------- gerenciador ---------- */
const SCENES = [];      // preenchido em scenes.js
const CUES = [];        // [{t, sfx, v}] preenchido em scenes.js
const ALERTS = [];      // janelas de alerta vermelho [t0,t1]
const SHAKES = [];      // [t, amplitude px]
let ENG = null;

function initEngine() {
  const stage = document.getElementById('stage');
  const bg = document.getElementById('bg'), scenesEl = document.getElementById('scenes');
  const E = ENG = { stage, scenes: [], chunks: [] };
  E.haloG = h('div', 'halo', bg); E.vig = h('div', 'vig', bg); E.grid = h('div', 'grid', bg);
  SCENES.forEach(sc => {
    const root = h('div', 'scene', scenesEl); root.style.display = 'none';
    const zoom = h('div', '', root, { position: 'absolute', inset: '0', transformOrigin: '540px 760px' });
    sc.root = root; sc.zoom = zoom; sc.S = sc.build(zoom) || {}; E.scenes.push(sc);
  });
  // legendas
  const cap = document.getElementById('captions');
  E.cap = cap;
  buildChunks(window.WORDS).forEach(ch => {
    const el = h('div', 'chunk', cap); el.style.display = 'none';
    const sp = ch.map(w => {
      const s = h('span', '', el); const clean = w.w.toLowerCase().replace(/[?.,…]/g, '');
      s.textContent = w.w; if (KEY_G.has(clean)) s.className = 'k'; if (KEY_R.has(clean)) s.className = 'a';
      return s;
    });
    E.chunks.push({ el, words: ch, spans: sp, a: ch[0].s, b: ch[ch.length - 1].e });
  });
  // Um único intervalo semiaberto por posição. Dados conflitantes nunca
  // podem reabrir uma legenda sobre a próxima, inclusive ao fazer seek.
  E.chunks.forEach((c, i) => {
    c.a = Math.max(0, c.a - .025);
    const nextStart = E.chunks[i + 1]?.a - .025;
    c.end = Math.min(c.b + .13, Number.isFinite(nextStart) ? nextStart - .015 : 64.60);
    if (c.end <= c.a) throw new Error('Intervalo de legenda inválido: ' + c.words.map(w => w.w).join(' '));
  });
}

function renderFrame(t) {
  const E = ENG; t = clamp(t, 0, DURATION - .000001);
  // cena ativa e halo
  let active = null, capsOn = false;
  E.scenes.forEach((sc, i) => {
    // Cortes limpos entre cenas. Cada elemento já tem sua própria entrada;
    // cruzar roots sobrepunha cabeçalhos e interfaces durante as transições.
    const vis = t >= sc.a && t < sc.b;
    sc.root.style.display = vis ? 'block' : 'none';
    if (!vis) return;
    const lt = t - sc.a, dur = sc.b - sc.a;
    sc.root.style.opacity = '1';
    const [z, cx, cy] = sc.camera ? cameraAt(t, sc.camera) : [1 + (sc.zoomTo ?? .02) * (lt / dur), 540, 760];
    sc.zoom.style.transform = `translate(${((540-cx)*z).toFixed(2)}px,${((760-cy)*z).toFixed(2)}px) scale(${z.toFixed(4)})`;
    sc.root.style.clipPath = sc.clipBottom ? `inset(0 0 ${1920-sc.clipBottom}px 0)` : 'none';
    sc.update(sc.S, t, lt);
    if (t >= sc.a && t < sc.b) { active = sc; capsOn = sc.caps !== false && t < (sc.captionUntil ?? Infinity); }
  });
  // halo
  if (active) {
    const i = E.scenes.indexOf(active), prev = E.scenes[Math.max(0, i - 1)];
    const k = P(t, active.a, .6, EASE.inOutC);
    const hp = prev.halo || [540, 700, 1], hc = active.halo || [540, 700, 1];
    const pulse = 1 + .012 * Math.sin(t * 1.4);
    T(E.haloG, { x: lerp(hp[0], hc[0], k) + Math.sin(t * .8) * 40, y: lerp(hp[1], hc[1], k) + Math.cos(t * .6) * 30, s: lerp(hp[2], hc[2], k) * pulse });
  }
  // alerta vermelho
  let al = 0; ALERTS.forEach(([a, b]) => { al = Math.max(al, Math.min(P(t, a, .18, EASE.outC), 1 - P(t, b - .35, .35, EASE.lin))); });
  E.vig.style.opacity = (al * .32).toFixed(3);
  E.haloG.style.filter = al > 0.01 ? `hue-rotate(${(-108 * al).toFixed(1)}deg) saturate(${(1 + al).toFixed(2)})` : 'none';
  // shake
  let sx = 0, sy = 0;
  SHAKES.forEach(([ts, amp]) => { const dt = t - ts; if (dt >= 0 && dt < .6) { const d = Math.exp(-dt * 11); sx += amp * d * Math.sin(dt * 90); sy += amp * .6 * d * Math.cos(dt * 77); } });
  document.getElementById('cam').style.transform = `translate3d(${sx.toFixed(2)}px,${sy.toFixed(2)}px,0)`;
  // legendas
  E.cap.style.opacity = capsOn ? 1 : 0;
  E.chunks.forEach(c => {
    const vis = capsOn && t >= c.a && t < c.end;
    c.el.style.display = vis ? 'block' : 'none';
    if (!vis) return;
    c.el.style.opacity = '1';
    c.spans.forEach((s, i) => {
      const w = c.words[i], u = P(t, w.s - .025, .12, EASE.outC), on = t >= w.s - .025;
      // Frase inteira disponível para leitura; a voz conduz a ênfase.
      s.style.opacity = on ? 1 : .52;
      s.style.transform = `translateY(${(on ? (1-u)*5 : 0).toFixed(1)}px)`;
    });
  });
}
window.renderFrame = renderFrame;

/** Enquadramentos por ponto de interesse, independentes da ordem de seek. */
function cameraAt(t, keys) {
  if (t <= keys[0][0]) return keys[0].slice(1);
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const a = keys[i-1], b = keys[i];
      const u = EASE.inOutC(clamp((t-a[0])/(b[0]-a[0])));
      return [lerp(a[1],b[1],u),lerp(a[2],b[2],u),lerp(a[3],b[3],u)];
    }
  }
  return keys.at(-1).slice(1);
}
