/* CENAS — edite aqui os tempos (a = entrada, b = saída, em segundos), textos e cores.
   Paleta: preto #050505 · verde neon #39FF14 · branco · vermelho #FF2D2D (SÓ para alerta/erro). */
const G = '#39FF14', R = '#FF2D2D';

/** texto centralizado horizontalmente em cx, linha centrada em cy */
function txt(parent, html, cls, { cx = 540, cy, size, color, css } = {}) {
  const d = h('div', 'abs ' + cls, parent, Object.assign({ left: (cx - 540) + 'px', width: '1080px', textAlign: 'center', fontSize: size + 'px', lineHeight: '1', height: size + 'px', top: (cy - size / 2) + 'px' }, color ? { color } : {}, css || {}));
  d.innerHTML = html; return d;
}
function tile(parent, cx, cy, w, hh, label) {
  const el = box(parent, 'tile', cx, cy, w, hh);
  const l = h('div', 'lbl', el, { position: 'absolute', left: '28px', top: '22px' }); l.textContent = label;
  const v = h('div', 'display', el, { position: 'absolute', left: '28px', top: (hh - 106) + 'px', fontSize: '84px', height: '84px', lineHeight: '1' });
  return { el, v, l };
}
function capsule(parent, cx, cy, html, bg, fg, size = 40) {
  return h('div', 'abs sans8', parent, { left: (cx - 400) + 'px', width: '800px', top: (cy - size) + 'px', height: size * 2 + 'px', display: 'flex', alignItems: 'center', justifyContent: 'center' })
    .appendChild(h('div', '', null, { background: bg, color: fg, borderRadius: '999px', padding: `${size * .3}px ${size * .8}px`, fontSize: size + 'px', display: 'flex', alignItems: 'center', gap: '16px', whiteSpace: 'nowrap', fontWeight: 800 })).parentNode;
}
function pill(parent, cy, label, iconName) {
  const el = box(parent, '', 540, cy, 680, 130, { borderRadius: '38px', background: '#0c0e0c', border: '2px solid rgba(255,255,255,.16)' });
  const ib = h('div', '', el, { position: 'absolute', left: '26px', top: '24px', width: '76px', height: '76px', borderRadius: '50%', background: '#161916', display: 'flex', alignItems: 'center', justifyContent: 'center' });
  const icon = ic(iconName, 40, '#fff', 2.4, ib);
  const t = h('div', 'display', el, { position: 'absolute', left: '128px', top: '34px', fontSize: '52px', lineHeight: '1' }); t.textContent = label;
  const ck = h('div', '', el, { position: 'absolute', right: '28px', top: '33px', width: '64px', height: '64px', borderRadius: '50%', border: '3px solid rgba(255,255,255,.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' });
  const cki = ic('check', 36, '#031003', 3.4, ck); cki.style.opacity = 0;
  return { el, ib, icon, ck, cki };
}
function ring(parent, cls) { return h('div', cls || '', parent, { position: 'absolute', left: '0', top: '0', borderRadius: '50%', border: `5px solid ${G}`, opacity: 0, width: '120px', height: '120px', margin: '-60px 0 0 -60px' }); }
function cursorEl(parent) {
  const c = h('div', '', parent, { position: 'absolute', left: '0', top: '0', width: '84px', height: '84px', margin: '-42px 0 0 -42px', borderRadius: '50%', border: '4px solid #fff', background: 'rgba(57,255,20,.28)', opacity: 0, boxShadow: '0 0 40px rgba(57,255,20,.5)' });
  return c;
}
const borderG = (el, a) => { el.style.borderColor = `rgba(57,255,20,${a})`; el.style.boxShadow = `0 30px 80px rgba(0,0,0,.6),0 0 ${Math.round(70 * a)}px rgba(57,255,20,${(a * .45).toFixed(2)})`; };

/* ---------- helpers extras (Reel 2) ---------- */
Object.assign(ICONS, {
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 00-5.4 5.2L3 17.8 6.2 21l6.3-6.3a4 4 0 005.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.2"/><path d="M12 1.5v5M12 17.5v5M1.5 12h5M17.5 12h5"/>',
  play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>',
  ring: '<circle cx="12" cy="12" r="8"/>',
});
/** linha cinética: parts = [[texto, cor?], ...]; devolve os spans (inline-block) */
function kin(parent, cy, size, cls, parts, css) {
  const d = txt(parent, '', cls, { cy, size, css });
  return parts.map(([w, c]) => { const s = h('span', '', d, { display: 'inline-block', margin: '0 .12em', opacity: 0 }); if (c) s.style.color = c; s.textContent = w; return s; });
}
const popIn = (t, els, ts, big = 1.25, d = .26) => els.forEach((e, i) => { const u = P(t, ts[i], d, EASE.outBack); T(e, { y: (1 - u) * 36, s: lerp(big, 1, EASE.outC(clamp((t - ts[i]) / d))), o: t >= ts[i] ? 1 : 0 }); });
function chipEl(parent, { cx, cy, w = 320, hh = 92, text = '', icon, size = 40, bg = 'rgba(255,255,255,.1)', fg = '#fff', border = 'rgba(255,255,255,.22)' }) {
  const el = box(parent, '', cx, cy, w, hh, { borderRadius: hh / 2 + 'px', background: bg, color: fg, border: `2px solid ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px' });
  let ico = null; if (icon) ico = ic(icon, size * 1.1, fg, 2.4, el);
  const t = h('span', 'display', el, { fontSize: size + 'px', lineHeight: '1' }); t.textContent = text;
  return { el, t, ico };
}
/** card de perfil de empresa "abandonado" (resultado de busca genérico) */
function profileCard(parent, cx, cy) {
  const el = box(parent, '', cx, cy, 860, 660, { borderRadius: '44px', background: '#0d0f0d', border: '2px solid rgba(255,255,255,.16)', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,.6)' });
  const av = h('div', '', el, { position: 'absolute', left: '34px', top: '30px', width: '76px', height: '76px', borderRadius: '50%', background: '#3b3f3b' });
  const nm = h('div', 'sans8', el, { position: 'absolute', left: '130px', top: '28px', fontSize: '42px', lineHeight: '1' }); nm.textContent = 'Seu Negócio';
  const up = h('div', 'sans8', el, { position: 'absolute', left: '130px', top: '78px', fontSize: '24px', color: '#8b8f8b', lineHeight: '1' }); up.textContent = '★★★☆☆  3,1 · Atualizado em 2021';
  const photos = [], stamps = [];
  for (let i = 0; i < 3; i++) {
    const p = h('div', '', el, { position: 'absolute', left: (34 + i * 272) + 'px', top: '140px', width: '250px', height: '170px', borderRadius: '24px', background: 'linear-gradient(135deg,#2c2f2c,#101210)', overflow: 'hidden' });
    h('div', '', p, { position: 'absolute', left: '60px', top: '30px', width: '130px', height: '130px', borderRadius: '50%', background: 'rgba(255,255,255,.07)' });
    const s = h('div', 'display', p, { position: 'absolute', left: '12px', bottom: '12px', padding: '8px 16px', borderRadius: '12px', background: 'rgba(0,0,0,.75)', color: '#fff', fontSize: '28px', lineHeight: '1', opacity: 0 }); s.textContent = '2019';
    photos.push(p); stamps.push(s);
  }
  const rows = [], bads = [], txts = [];
  [['Seg a Sex · Fechado', 'eq'], ['Tel. (00) 0000-0000', 'chat'], ['Rua Antiga, 12', 'target']].forEach(([tx, icn], i) => {
    const row = h('div', '', el, { position: 'absolute', left: '34px', right: '34px', top: (350 + i * 98) + 'px', height: '82px', borderRadius: '22px', background: 'rgba(255,255,255,.06)', display: 'flex', alignItems: 'center', gap: '18px', padding: '0 22px' });
    ic(icn, 38, '#9aa09a', 2.2, row);
    const t = h('div', 'sans8', row, { fontSize: '34px', lineHeight: '1' }); t.textContent = tx;
    const bad = h('div', '', row, { marginLeft: 'auto', width: '52px', height: '52px', borderRadius: '50%', background: R, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, boxShadow: `0 0 30px ${R}` }); ic('x', 30, '#fff', 3.6, bad);
    rows.push(row); bads.push(bad); txts.push(t);
  });
  return { el, photos, stamps, rows, bads, txts, up, gray: [av, nm, up, ...photos] };
}
function profileFinal(pc) { pc.stamps.forEach(s => s.style.opacity = 1); pc.txts.forEach(t => t.style.color = R); pc.bads.forEach(b => b.style.opacity = 1); pc.rows.forEach(r => r.style.background = 'rgba(255,45,45,.12)'); pc.gray.forEach(e => e.style.filter = 'grayscale(.9)'); }

Object.assign(ICONS, {
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  arrow: '<path d="M4 12h16M14 6l6 6-6 6"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
});
KEY_G.clear(); KEY_R.clear();
['funcionando', 'concorrente', 'perfil', 'interesse', 'confiança?', 'confiança', 'segurança', 'estruturado', 'avaliações', 'vendas', 'preparado?', 'black', 'friday', 'natal', 'novo', 'diferente', 'comprar', 'vender'].forEach(w => KEY_G.add(w));
['dúvidas', 'problema'].forEach(w => KEY_R.add(w));
/** interpola um caminho de teclas [[t,x,y],...] com easing entre pontos */
function pathAt(t, keys) {
  if (t <= keys[0][0]) return [keys[0][1], keys[0][2]];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const a = keys[i - 1], b = keys[i], u = EASE.inOutC(clamp((t - a[0]) / (b[0] - a[0]))); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; }
  const l = keys[keys.length - 1]; return [l[1], l[2]];
}
const qBubble = (parent, size) => { const e = box(parent, '', 0, 0, size, size, { borderRadius: '50%', background: '#fff', color: '#050505', display: 'flex', alignItems: 'center', justifyContent: 'center', left: (-size / 2) + 'px', top: (-size / 2) + 'px', boxShadow: '0 10px 40px rgba(0,0,0,.5)', opacity: 0 }); e.innerHTML = `<div class="display" style="font-size:${size * .72}px;line-height:1">?</div>`; return e; };

/* ============ 1 · GANCHO 0–5.0 (hook: imagem + texto já no primeiro quadro) ============ */
SCENES.push({
  id: 'gancho', a: 0, b: 5.0, hard: true, caps: false, halo: [540, 720, 1.1], zoomTo: .05,
  build(r) {
    const S = { dots: [] };
    S.l1 = kin(r, 340, 136, 'display', [['SEU'], ['ANÚNCIO']]);
    S.l2 = kin(r, 470, 88, 'display', [['PODE', '#c9cec9'], ['ESTAR', '#c9cec9']]);
    S.l3 = kin(r, 595, 128, 'display', [['FUNCIONANDO', G]]); S.l3[0].style.textShadow = `0 0 50px rgba(57,255,20,.55)`;
    S.you = adCard(r, { cx: 285, cy: 1010, brand: 'Seu Negócio' }); borderG(S.you.el, .9);
    S.cmp = adCard(r, { cx: 795, cy: 1010, brand: 'Concorrente', x: true });
    S.ok = capsule(r, 285, 1230, '', G, '#031003', 34); S.ok.firstChild.innerHTML = ''; ic('check', 36, '#031003', 3.6, S.ok.firstChild); S.ok.firstChild.appendChild(document.createTextNode('NO AR')); S.ok.style.width = '580px'; S.ok.style.left = '0px';
    S.vt = box(r, 'tile', 760, 770, 500, 150, { borderColor: 'rgba(255,255,255,.3)' });
    S.vt.innerHTML = `<div class="lbl" style="position:absolute;left:30px;top:20px;font-size:26px;letter-spacing:.06em">VENDA DO CONCORRENTE</div><div class="display g" style="position:absolute;left:30px;top:62px;font-size:72px;line-height:1">+<b class="n" style="font-weight:900">0</b></div>`; S.vn = S.vt.querySelector('.n');
    for (let i = 0; i < 6; i++) S.dots.push(box(r, '', 0, 0, 38, 38, { borderRadius: '50%', background: G, boxShadow: `0 0 18px ${G}`, left: '-19px', top: '-19px', opacity: 0 }));
    S.parts = particles(r, 18, R, 14);
    S.fl = h('div', '', null, { position: 'absolute', left: '0', top: '0', width: '1080px', height: '1920px', background: '#fff', opacity: 0, pointerEvents: 'none' });
    r.insertBefore(S.fl, r.firstChild);
    S.bar = h('div', '', r, { position: 'absolute', left: '0', top: '300px', width: '1080px', height: '4px', background: G, boxShadow: `0 0 30px ${G}`, opacity: 0 });
    return S;
  },
  update(S, t) {
    // frame 0 já tem texto: palavras entram em 0,00 / .29 / .72 / 1,04 / 1,24
    popIn(t, S.l1, [0, .29], 1.08); popIn(t, S.l2, [.72, 1.04], 1.08); popIn(t, S.l3, [1.24], 1.06);
    S.fl.style.opacity = (.10 * Math.max(0, 1 - t / .08)).toFixed(3);            // flash de impacto no primeiro quadro
    S.bar.style.opacity = t < .5 ? (1 - t / .5) : 0; S.bar.style.top = (300 + t * 1400) + 'px'; // varredura de scan
    // seu anúncio já está em cena aos 0,25 s
    const c = P(t, .25, .45, EASE.outBack); T(S.you.el, { s: .72 * c, o: P(t, .25, .12, EASE.lin) });
    T(S.ok, { s: P(t, .65, .35, EASE.outBack), o: t >= .65 ? 1 : 0 });
    // concorrente desliza da direita em 1,5 s, ainda "apagado"
    const c2 = P(t, 1.5, .5, EASE.outExpo); T(S.cmp.el, { x: (1 - c2) * 320, s: .72, o: P(t, 1.5, .2, EASE.lin) });
    T(S.vt, { s: P(t, 1.95, .4, EASE.outBack), o: t >= 1.95 ? 1 : 0 });
    S.dots.forEach((d, i) => {
      const a = 2.02 + i * .09, u = clamp((t - a) / .55), e = EASE.inOutC(u);
      T(d, { x: lerp(330, 760, e), y: 1010 - Math.sin(Math.PI * e) * 240, s: 1 - .3 * u, o: u > 0 && u < 1 ? 1 : 0 });
      const red = clamp((u - .45) / .3); d.style.background = red > 0 ? R : G; d.style.boxShadow = `0 0 18px ${red > 0 ? R : G}`;
    });
    S.vn.textContent = t >= 2.78 ? '1' : '0'; S.vt.style.borderColor = t >= 2.78 ? R : 'rgba(255,255,255,.3)';
    S.vt.style.boxShadow = t >= 2.78 ? `0 0 60px rgba(255,45,45,.55)` : 'none';
    borderG(S.cmp.el, t >= 2.78 ? .95 : .16);
    burst(S.parts, 795, 1010, clamp((t - 2.78) / .7), 300, 5);
  },
});

/* ============ 2 · PENSA COMIGO 5.0–6.05 (corte seco) ============ */
SCENES.push({
  id: 'pensa', a: 5.0, b: 6.05, hard: true, caps: false, halo: [540, 900, 1.2], zoomTo: .07,
  build(r) { const S = {}; S.a = kin(r, 760, 270, 'display', [['PENSA']]); S.b = kin(r, 1020, 240, 'serif', [['comigo', G]]); S.b[0].style.textShadow = `0 0 60px rgba(57,255,20,.6)`; return S; },
  update(S, t) { const sl = (e, a) => { const u = clamp((t - a) / .22); T(e[0], { s: lerp(1.7, 1, EASE.outExpo(u)), o: t >= a ? 1 : 0 }); }; sl(S.a, 5.2); sl(S.b, 5.45); },
});

/* ============ 3 · O CLIENTE ENTRA NO PERFIL (CELULAR) 6.05–19.93 ============ */
SCENES.push({
  id: 'perfil', a: 6.05, b: 19.93, halo: [540, 820, 1.1], zoomTo: .085,
  build(r) {
    const S = { rips: [], qs: [], bigq: [] };
    S.phone = box(r, '', 540, 770, 600, 1000, { borderRadius: '84px', border: '7px solid #2b2f2b', background: '#070807', overflow: 'hidden', boxShadow: '0 40px 120px rgba(0,0,0,.7)' });
    h('div', '', S.phone, { position: 'absolute', left: '210px', top: '20px', width: '180px', height: '44px', borderRadius: '22px', background: '#000', zIndex: 5 });
    const sc = () => h('div', '', S.phone, { position: 'absolute', left: '0', top: '0', width: '586px', height: '986px', overflow: 'hidden' });
    S.sA = sc(); S.sB = sc(); S.sC = sc(); S.sD = sc();
    S.ad = adCard(S.sA, { cx: 293, cy: 330, brand: 'Seu Negócio' }); T(S.ad.el, { s: .84 }); borderG(S.ad.el, .8);
    S.ad2 = adCard(S.sA, { cx: 293, cy: 770, brand: 'Outra oferta', x: true }); T(S.ad2.el, { s: .84 });
    // perfil bagunçado
    S.pf = h('div', '', S.sB, { position: 'absolute', left: '0', top: '0', width: '586px', height: '1760px' });
    box(S.pf, '', 100, 150, 112, 112, { borderRadius: '50%', background: '#3b3f3b' });
    const nm = h('div', 'sans8', S.pf, { position: 'absolute', left: '176px', top: '104px', fontSize: '34px', lineHeight: '1' }); nm.textContent = 'Seu Negócio';
    const st = h('div', 'sans8', S.pf, { position: 'absolute', left: '176px', top: '156px', fontSize: '23px', lineHeight: '1', color: '#8b8f8b' }); st.textContent = '12 posts   340 seguidores';
    ['Fazemos de tudo um pouco', 'Chama no direct pra saber mais', 'Atendemos toda a região'].forEach((tx, i) => { const l = h('div', 'sans8', S.pf, { position: 'absolute', left: '34px', top: (236 + i * 34) + 'px', fontSize: '24px', lineHeight: '1', color: '#aab0aa' }); l.textContent = tx; });
    S.hl = [0, 1, 2, 3, 4].map(i => box(S.pf, '', 70 + i * 112, 400, 84, 84, { borderRadius: '50%', border: '3px solid rgba(255,255,255,.28)', background: `hsl(0,0%,${14 + rnd(i + 2) * 14}%)` }));
    for (let i = 0; i < 18; i++) { const c = i % 3, rw = Math.floor(i / 3); const tl = h('div', '', S.pf, { position: 'absolute', left: (2 + c * 194) + 'px', top: (480 + rw * 194) + 'px', width: '188px', height: '188px', background: `hsl(${rnd(i) > .8 ? 100 : 0},${rnd(i) > .8 ? 30 : 0}%,${9 + rnd(i + 9) * 24}%)`, overflow: 'hidden' }); h('div', '', tl, { position: 'absolute', left: (20 + rnd(i + 4) * 80) + 'px', top: (20 + rnd(i + 6) * 80) + 'px', width: '70px', height: '70px', borderRadius: rnd(i + 1) > .5 ? '50%' : '10px', background: 'rgba(255,255,255,.07)' }); }
    // story
    S.sC.style.background = 'linear-gradient(160deg,#0e3a12,#050505 70%)';
    [0, 1, 2].forEach(i => h('div', '', S.sC, { position: 'absolute', left: (22 + i * 188) + 'px', top: '92px', width: '176px', height: '7px', borderRadius: '4px', background: 'rgba(255,255,255,.25)' }));
    S.sbar = h('div', '', S.sC, { position: 'absolute', left: '22px', top: '92px', width: '0', height: '7px', borderRadius: '4px', background: '#fff' });
    box(S.sC, '', 68, 150, 56, 56, { borderRadius: '50%', background: '#3b3f3b' });
    [['Promoção', 70], ['até acabar o estoque', 46]].forEach(([tx, sz], i) => { const l = h('div', 'display', S.sC, { position: 'absolute', left: '0', right: '0', top: (380 + i * 110) + 'px', textAlign: 'center', fontSize: sz + 'px', lineHeight: '1', color: '#e8ece8' }); l.textContent = tx; });
    // post
    S.sD.style.background = '#070807';
    h('div', '', S.sD, { position: 'absolute', left: '0', top: '90px', width: '586px', height: '586px', background: 'linear-gradient(135deg,#2f322f,#0d0f0d)' });
    box(S.sD, '', 293, 383, 250, 250, { borderRadius: '50%', background: 'rgba(255,255,255,.07)' });
    [420, 300, 360].forEach((w, i) => h('div', '', S.sD, { position: 'absolute', left: '30px', top: (720 + i * 44) + 'px', width: w + 'px', height: '18px', borderRadius: '9px', background: 'rgba(255,255,255,.22)' }));
    // sobreposições
    S.eye = box(r, '', 130, 560, 100, 100, { borderRadius: '50%', background: G, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 40px ${G}` }); ic('eye', 54, '#031003', 2.6, S.eye);
    S.hrt = box(r, '', 130, 720, 100, 100, { borderRadius: '50%', background: G, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 40px ${G}` }); ic('heart', 54, '#031003', 2.6, S.hrt);
    S.cur = cursorEl(r); for (let i = 0; i < 5; i++) S.rips.push(ring(r));
    [[110, 480], [975, 610], [140, 930]].forEach(([x, y]) => { const q = qBubble(r, 100); S.qs.push({ q, x, y }); });
    [[200, 560], [880, 720], [540, 400]].forEach(([x, y]) => { const q = qBubble(r, 210); S.bigq.push({ q, x, y }); });
    S.mag = ic('search', 280, G, 1.4, r); Object.assign(S.mag.style, { position: 'absolute', left: '-140px', top: '-140px', filter: `drop-shadow(0 0 30px ${G})`, opacity: 0 });
    return S;
  },
  update(S, t) {
    const u = P(t, 6.05, .6, EASE.outExpo), dub = P(t, 18.2, .4, EASE.lin);
    T(S.phone, { y: (1 - u) * 520, o: P(t, 6.05, .2, EASE.lin) * (1 - .45 * dub) });
    const sh = (el, a, b, fromX = 120) => { const on = t >= a && t < b; el.style.display = on ? 'block' : 'none'; if (on) T(el, { x: (1 - P(t, a, .35, EASE.outExpo)) * fromX, o: 1 }); };
    sh(S.sA, 6.0, 9.35, 0); sh(S.sB, 9.2, 15.4); sh(S.sC, 15.4, 16.3); sh(S.sD, 16.55, 18.0, 0); S.sB.style.display = (t >= 9.2 && t < 15.4) || (t >= 16.3 && t < 16.55) || t >= 18.0 ? 'block' : 'none';
    if (t >= 16.3 && t < 16.55) T(S.sB, { x: 0 }); if (t >= 18.0) T(S.sB, { x: 0 });
    const sy = 260 * P(t, 13.0, 1.6, EASE.inOutC); S.pf.style.transform = `translateY(${-sy}px)`;
    S.sbar.style.width = (166 * P(t, 15.4, .85, EASE.lin)) + 'px';
    T(S.eye, { s: P(t, 6.66, .35, EASE.outBack), o: t >= 6.66 && t < 9.4 ? 1 : 0 }); T(S.hrt, { s: P(t, 7.81, .35, EASE.outBack), o: t >= 7.81 && t < 9.4 ? 1 : 0 });
    const hb = t >= 7.81; S.ad.btn.textContent = 'Saiba mais'; borderG(S.ad.el, hb ? .95 : .8);
    // cursor
    const keys = [[8.3, 830, 1130], [9.1, 317, 462], [9.2, 317, 462], [9.9, 380, 700], [10.45, 367, 517], [11.25, 497, 397], [12.0, 420, 900], [12.8, 300, 700], [14.6, 400, 800], [15.25, 317, 417], [15.4, 317, 417], [16.45, 537, 591], [16.55, 537, 591], [17.6, 430, 900], [18.5, 500, 1000], [19.9, 520, 1050]];
    const [cx, cy] = pathAt(t, keys); T(S.cur, { x: cx, y: cy, o: P(t, 8.3, .2, EASE.lin) * (t < 12.5 || t > 14.8 ? 1 : .0) * (1 - dub * .6) });
    [9.16, 10.5, 11.3, 15.35, 16.5].forEach((tt, i) => { const k = clamp((t - tt) / .6), [x, y] = pathAt(tt, keys); T(S.rips[i], { x, y, s: .4 + 2 * EASE.outC(k), o: k > 0 && k < 1 ? 1 - k : 0 }); });
    // dúvidas
    S.qs.forEach((k, i) => { const a = [10.57, 11.32, 12.0][i]; T(k.q, { x: k.x, y: k.y + Math.sin(t * 2 + i) * 10, s: P(t, a, .4, EASE.outBack), o: t >= a && t < 14.8 ? 1 : 0 }); });
    T(S.mag, { x: 540 + Math.sin((t - 12.5) * 2.3) * 160, y: 800 + Math.cos((t - 12.5) * 1.7) * 190, s: P(t, 12.5, .4, EASE.outBack), o: t >= 12.5 && t < 14.8 ? 1 : 0 });
    S.bigq.forEach((k, i) => { const a = 18.56 + i * .22; T(k.q, { x: k.x, y: k.y + Math.sin(t * 2.4 + i * 2) * 14, s: P(t, a, .45, EASE.outBack), o: t >= a ? 1 : 0, r: (i - 1) * 8 }); });
  },
});

/* ============ 4 · ELA SAI… APARECE OUTRO NEGÓCIO 19.93–24.28 ============ */
SCENES.push({
  id: 'sai', a: 19.93, b: 24.28, halo: [540, 760, 1], zoomTo: .03,
  build(r) {
    const S = { ch: [] };
    S.av = box(r, '', 540, 790, 230, 230, { borderRadius: '50%', border: `6px solid ${G}`, background: 'radial-gradient(circle,#123018,#060806)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 70px rgba(57,255,20,.35)' }); ic('user', 130, G, 2, S.av);
    for (let i = 0; i < 3; i++) { const e = ic('chev', 90, 'rgba(255,255,255,.7)', 3.4, r); Object.assign(e.style, { position: 'absolute', left: (820 + i * 60) + 'px', top: '745px', transform: 'rotate(90deg)' }); S.ch.push(e); }
    S.cmp = adCard(r, { cx: 540, cy: 810, brand: 'Concorrente', x: true });
    S.tag = h('div', 'tag', S.cmp.el, { right: '24px', top: '30px', background: '#fff', color: '#000' }); S.tag.textContent = 'CONCORRENTE';
    S.you = adCard(r, { cx: 540, cy: 810, brand: 'Seu Negócio' }); borderG(S.you.el, .9);
    S.eq = box(r, '', 540, 810, 120, 120, { borderRadius: '50%', background: G, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 60px ${G}` }); S.eq.innerHTML = '<div class="display" style="font-size:96px;line-height:1;color:#031003">≈</div>';
    return S;
  },
  update(S, t) {
    const out = P(t, 20.4, .6, EASE.inC);
    T(S.av, { x: out * 900, s: P(t, 19.93, .4, EASE.outBack) * (1 - .25 * out), o: P(t, 19.93, .15, EASE.lin) * (1 - out * .9) });
    S.ch.forEach((e, i) => { const on = t > 20.4 && t < 21.4; e.style.opacity = on ? (.5 + .5 * Math.sin(t * 20 - i)) : 0; });
    const c = clamp((t - 21.33) / .55), pop = EASE.outBack(c);
    const m = P(t, 23.3, .6, EASE.inOutC);
    T(S.cmp.el, { x: lerp(0, 262, m), y: (1 - c) * 160, s: lerp(.95 * pop, .72, m), o: t >= 21.33 ? 1 : 0 });
    S.cmp.lines.forEach((l, i) => { l.style.background = t > 22.05 + i * .2 && t < 23.3 ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.2)'; });
    const g = P(t, 23.3, .6, EASE.outExpo); T(S.you.el, { x: lerp(-700, -262, g), s: .72, o: t >= 23.3 ? 1 : 0 });
    T(S.eq, { s: P(t, 23.67, .4, EASE.outBack), o: t >= 23.67 ? 1 : 0 });
  },
});

/* ============ 5 · DESSA VEZ É DIFERENTE 24.28–25.84 (corte seco) ============ */
SCENES.push({
  id: 'diferente', a: 24.28, b: 25.84, hard: true, caps: false, halo: [540, 880, 1.25], zoomTo: .07,
  build(r) {
    const S = {};
    S.a = kin(r, 560, 74, 'sans8', [['SÓ QUE', '#c9cec9']]); S.a[0].style.letterSpacing = '.14em';
    S.b = kin(r, 760, 160, 'display', [['DESSA VEZ']]);
    S.c = kin(r, 1010, 170, 'serif', [['é'], ['diferente', G]]); S.c[1].style.textShadow = `0 0 60px rgba(57,255,20,.6)`;
    S.fl = box(r, '', 540, 960, 1080, 1920, { background: '#fff', opacity: 0 });
    return S;
  },
  update(S, t) {
    const sl = (e, a, big = 1.08) => { const u = clamp((t - a) / .22); T(e, { s: lerp(big, 1, EASE.outExpo(u)), o: t >= a ? 1 : 0 }); };
    sl(S.a[0], 24.28, 1.05); sl(S.b[0], 24.68); sl(S.c[0], 24.97); sl(S.c[1], 25.22);
    const fu = clamp((t - 25.22) / .2); T(S.fl, { o: t >= 25.22 ? .08 * (1 - fu) : 0 });
  },
});

/* ============ 6 · PERFIL BEM ESTRUTURADO 25.84–32.48 ============ */
SCENES.push({
  id: 'estruturado', a: 25.84, b: 32.48, halo: [540, 780, 1.05], zoomTo: .05,
  build(r) {
    const S = { chips: [], rev: [], steps: [] };
    S.hd = box(r, '', 540, 420, 860, 240, { borderRadius: '42px', background: '#0d0f0d', border: `2px solid ${G}`, boxShadow: '0 30px 80px rgba(0,0,0,.6),0 0 60px rgba(57,255,20,.22)' });
    box(S.hd, '', 120, 120, 128, 128, { borderRadius: '50%', border: `5px solid ${G}`, background: 'radial-gradient(circle,#123018,#060806)', display: 'flex', alignItems: 'center', justifyContent: 'center' }); ic('user', 72, G, 2, S.hd.lastChild);
    const nm = h('div', 'display', S.hd, { position: 'absolute', left: '210px', top: '56px', fontSize: '60px', lineHeight: '1' }); nm.textContent = 'CONCORRENTE';
    const tg = h('div', 'sans8', S.hd, { position: 'absolute', left: '210px', top: '132px', fontSize: '36px', lineHeight: '1', color: '#b4bab4' }); tg.textContent = 'Perfil ilustrativo';
    S.vf = box(S.hd, '', 770, 86, 60, 60, { borderRadius: '50%', background: G, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 30px ${G}` }); ic('check', 34, '#031003', 3.8, S.vf);
    ['FUNCIONA', 'PREÇOS', 'AVALIAÇÕES'].forEach((tx, i) => S.chips.push(chipEl(r, { cx: 205 + i * 335, cy: 600, w: 270, hh: 82, text: tx, size: 36, bg: 'rgba(57,255,20,.1)', border: G, fg: '#fff' })));
    [['Atendimento', 'AVALIAÇÃO'], ['Experiência', 'OPINIÃO'], ['Suporte', 'FEEDBACK']].forEach(([n, q], i) => {
      const el = box(r, '', 220 + i * 320, 820, 290, 230, { borderRadius: '30px', background: '#0d0f0d', border: '2px solid rgba(255,255,255,.18)' });
      const st = h('div', '', el, { position: 'absolute', left: '22px', top: '22px', display: 'flex', gap: '4px' }); const ss = []; for (let k = 0; k < 5; k++) { const s = ic('star', 38, G, 1.8, st); s.style.fill = G; ss.push(s); }
      const qt = h('div', 'display', el, { position: 'absolute', left: '22px', top: '86px', fontSize: '44px', lineHeight: '1.1', width: '260px' }); qt.textContent = q;
      const nn = h('div', 'sans8', el, { position: 'absolute', left: '22px', bottom: '22px', fontSize: '32px', color: '#b4bab4' }); nn.textContent = n; S.rev.push({ el, ss });
    });
    ['1  ESCOLHE', '2  CHAMA', '3  RECEBE'].forEach((tx, i) => { const c = chipEl(r, { cx: 170 + i * 310, cy: 1030, w: 270, hh: 88, text: tx, size: 38 }); S.steps.push(c); });
    S.ar = [0, 1].map(i => { const a = ic('arrow', 48, G, 3, r); Object.assign(a.style, { position: 'absolute', left: (290 + i * 310) + 'px', top: '1006px' }); return a; });
    S.cta = box(r, '', 470, 1190, 780, 112, { borderRadius: '56px', background: G, color: '#031003', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '22px' });
    ic('check', 56, '#031003', 3.6, S.cta); const ct = h('div', 'display', S.cta, { fontSize: '52px', lineHeight: '1' }); ct.textContent = 'CAMINHO CLARO';
    return S;
  },
  update(S, t) {
    const hd = P(t, 26.05, .5, EASE.outExpo); T(S.hd, { y: (1 - hd) * 100, o: P(t, 26.05, .2, EASE.lin) });
    T(S.vf, { s: P(t, 27.05, .4, EASE.outBack), o: t >= 27.05 ? 1 : 0 });
    S.chips.forEach((c, i) => { const a = 26.61 + i * .4; T(c.el, { s: .8 + .2 * P(t, a, .35, EASE.outBack), o: t >= a ? 1 : 0 }); });
    S.rev.forEach((k, i) => { const a = 27.87 + i * .45, u = P(t, a, .45, EASE.outBack); T(k.el, { y: (1 - u) * 60, s: .9 + .1 * u, o: t >= a ? 1 : 0 }); k.ss.forEach((s, j) => { s.style.opacity = t >= a + .08 * j ? 1 : .15; }); });
    S.steps.forEach((c, i) => { const a = 29.96 + i * .4, u = P(t, a, .4, EASE.outBack); T(c.el, { y: (1 - u) * 40, s: .9 + .1 * u, o: t >= a ? 1 : 0 }); });
    S.ar.forEach((a, i) => { const k = 30.2 + i * .4; T(a, { o: t >= k ? 1 : 0, x: (1 - P(t, k, .3)) * -20 }); });
    const c = P(t, 31.18, .5, EASE.outBack); T(S.cta, { s: .85 + .15 * c, o: t >= 31.18 ? 1 : 0 });
    S.cta.style.boxShadow = t >= 31.83 ? `0 0 ${40 + 30 * Math.sin((t - 31.83) * 9)}px rgba(57,255,20,.75)` : `0 0 30px rgba(57,255,20,.3)`;
  },
});

/* ============ 7 · QUAL PASSOU MAIS CONFIANÇA? 32.48–36.06 (placar de barras) ============ */
SCENES.push({
  id: 'confianca', a: 32.48, b: 36.06, halo: [540, 760, 1], zoomTo: .05,
  build(r) {
    const S = {};
    S.ttl = txt(r, 'NÍVEL DE CONFIANÇA', 'lbl', { cy: 330, size: 40, color: '#c9cec9', css: { letterSpacing: '.14em' } });
    const col = (cx, good, letter) => {
      const base = box(r, '', cx, 800, 340, 600, { borderRadius: '40px', background: '#0d0f0d', border: '2px solid rgba(255,255,255,.18)', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,.6)' });
      const fill = h('div', '', base, { position: 'absolute', left: '0', right: '0', bottom: '0', height: '0', background: good ? `linear-gradient(0deg,#0d5a05,${G})` : 'linear-gradient(0deg,#4a4d4a,#9a9e9a)' });
      const lt = box(r, '', cx, 1190, 360, 96, { borderRadius: '50%', background: good ? G : '#fff', color: '#031003', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: good ? `0 0 50px ${G}` : 'none' }); lt.innerHTML = `<div class="display" style="font-size:40px;line-height:1;letter-spacing:-.025em">${letter}</div>`;
      const sb = box(r, '', cx, 560, 130, 130, { borderRadius: '50%', background: good ? G : '#fff', color: '#031003', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, boxShadow: good ? `0 0 50px ${G}` : '0 0 30px rgba(255,255,255,.4)' });
      if (good) ic('shield', 80, '#031003', 2.4, sb); else sb.innerHTML = '<div class="display" style="font-size:100px;line-height:1;color:#050505">?</div>';
      return { base, fill, lt, sb, h: good ? 540 : 150 };
    };
    S.A = col(290, false, 'SEU NEGÓCIO'); S.B = col(790, true, 'CONCORRENTE');
    S.vs = box(r, '', 540, 800, 110, 110, { borderRadius: '50%', background: '#fff', color: '#050505', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 40px rgba(255,255,255,.4)' }); S.vs.innerHTML = '<div class="display" style="font-size:44px;line-height:1">VS</div>';
    return S;
  },
  update(S, t) {
    T(S.ttl, { o: P(t, 32.48, .3, EASE.lin) });
    const a = P(t, 32.48, .5, EASE.outBack);
    [S.A, S.B].forEach((k, i) => { T(k.base, { x: (1 - a) * (i ? 300 : -300), s: .9 + .1 * a, o: P(t, 32.48, .15, EASE.lin) }); T(k.lt, { s: P(t, 32.9 + i * .12, .4, EASE.outBack), o: t >= 32.9 ? 1 : 0 }); });
    T(S.vs, { s: P(t, 33.2, .4, EASE.outBack), o: t >= 33.2 ? 1 : 0 });
    S.A.fill.style.height = (S.A.h * P(t, 33.66, 1.3, EASE.outQ)) + 'px'; S.B.fill.style.height = (S.B.h * P(t, 34.01, 1.3, EASE.outQ)) + 'px';
    T(S.A.sb, { s: P(t, 35.2, .4, EASE.outBack) * (1 + .05 * Math.sin(t * 10)), o: t >= 35.2 ? 1 : 0, y: 0 });
    T(S.B.sb, { s: P(t, 35.5, .4, EASE.outBack), o: t >= 35.5 ? 1 : 0 });
    S.B.base.style.borderColor = t >= 35.5 ? G : 'rgba(255,255,255,.18)'; S.B.base.style.boxShadow = t >= 35.5 ? `0 0 70px rgba(57,255,20,.5)` : '0 30px 80px rgba(0,0,0,.6)';
  },
});

/* ============ 8 · O CLIENTE GOSTOU… MAS A OUTRA PASSOU SEGURANÇA 36.06–41.45 ============ */
SCENES.push({
  id: 'seguranca', a: 36.06, b: 41.45, halo: [540, 800, 1.05], zoomTo: .05,
  build(r) {
    const S = { st: [] };
    const offer = (cx, nm) => {
      const el = box(r, '', cx, 670, 440, 520, { borderRadius: '40px', background: '#0d0f0d', border: '2px solid rgba(255,255,255,.18)', boxShadow: '0 30px 80px rgba(0,0,0,.6)' });
      const t = h('div', 'lbl', el, { position: 'absolute', left: '34px', top: '34px', fontSize: '30px' }); t.textContent = nm;
      const big = h('div', 'display', el, { position: 'absolute', left: '34px', top: '100px', fontSize: '92px', lineHeight: '.95' }); big.innerHTML = 'MESMA<br>OFERTA';
      [300, 200].forEach((w, i) => h('div', '', el, { position: 'absolute', left: '34px', top: (360 + i * 40) + 'px', width: w + 'px', height: '20px', borderRadius: '9px', background: 'rgba(255,255,255,.22)' })); return el;
    };
    S.you = offer(285, 'SEU NEGÓCIO'); S.oth = offer(795, 'CONCORRENTE');
    S.av = box(r, '', 540, 1150, 200, 200, { borderRadius: '50%', border: `6px solid ${G}`, background: 'radial-gradient(circle,#123018,#060806)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 60px rgba(57,255,20,.3)' }); ic('user', 110, G, 2, S.av);
    S.hrt = box(r, '', 0, 0, 100, 100, { borderRadius: '50%', background: G, display: 'flex', alignItems: 'center', justifyContent: 'center', left: '-50px', top: '-50px', boxShadow: `0 0 40px ${G}`, opacity: 0 }); ic('heart', 58, '#031003', 2.6, S.hrt);
    for (let i = 0; i < 5; i++) { const s = ic('star', 58, G, 1.8, r); s.style.fill = G; Object.assign(s.style, { position: 'absolute', left: (640 + i * 62) + 'px', top: '330px', opacity: 0 }); S.st.push(s); }
    S.sh = box(r, '', 795, 960, 190, 190, { borderRadius: '50%', background: G, color: '#031003', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 80px ${G}`, opacity: 0 }); ic('shield', 110, '#031003', 2.4, S.sh);
    S.parts = particles(r, 18, G, 14);
    return S;
  },
  update(S, t) {
    T(S.you, { s: P(t, 36.06, .5, EASE.outBack), o: P(t, 36.06, .15, EASE.lin) * (t >= 38.7 ? 1 - .5 * P(t, 38.7, .4) : 1) });
    T(S.oth, { s: P(t, 36.26, .5, EASE.outBack), o: P(t, 36.26, .15, EASE.lin) });
    const av = P(t, 36.71, .45, EASE.outBack), mv = P(t, 38.84, .6, EASE.inOutC); T(S.av, { x: mv * 250, y: mv * 60, s: av, o: t >= 36.71 ? 1 : 0 });
    // coração termina no canto superior direito do card, sem cobrir texto
    const hu = clamp((t - 37.09) / .6), he = EASE.inOutC(hu); T(S.hrt, { x: lerp(540, 475, he), y: lerp(1100, 450, he) - Math.sin(Math.PI * he) * 140, s: hu >= 1 ? 1 + .1 * Math.sin((t - 37.7) * 10) : 1, o: t >= 37.09 && t < 38.7 ? 1 : 0 });
    S.you.style.borderColor = t >= 37.7 && t < 38.7 ? G : 'rgba(255,255,255,.18)';
    S.st.forEach((s, i) => { const a = 39.36 + i * .1; T(s, { s: P(t, a, .3, EASE.outBack), o: t >= a ? 1 : 0 }); });
    T(S.sh, { s: P(t, 40.67, .45, EASE.outBack), o: t >= 40.67 ? 1 : 0 }); S.oth.style.borderColor = t >= 40.67 ? G : 'rgba(255,255,255,.18)'; S.oth.style.boxShadow = t >= 40.67 ? `0 0 70px rgba(57,255,20,.45)` : '0 30px 80px rgba(0,0,0,.6)';
    burst(S.parts, 795, 960, clamp((t - 40.67) / .8), 280, 15);
  },
});

/* ============ 9 · O PROBLEMA: COMO O NEGÓCIO SE APRESENTA 41.45–49.12 ============ */
SCENES.push({
  id: 'problema', a: 41.45, b: 49.12, halo: [540, 780, 1.05], zoomTo: .05,
  build(r) {
    const S = { chips: [] };
    S.q = txt(r, '?', 'display', { cy: 760, size: 520, color: 'rgba(255,255,255,.12)' });
    S.qualifier = txt(r, 'NEM SEMPRE', 'display', {cy: 325, size: 70, color: '#fff'});
    ['ANÚNCIO', 'PRODUTO', 'PREÇO'].forEach((tx, i) => {
      const c = chipEl(r, { cx: 540, cy: 520 + i * 190, w: 760, hh: 138, text: tx, size: 72, bg: '#0d0f0d', border: 'rgba(255,255,255,.22)' });
      S.chips.push(c);
    });
    S.card = box(r, '', 540, 740, 780, 500, { borderRadius: '44px', background: '#0d0f0d', border: '3px solid rgba(255,255,255,.2)', overflow: 'hidden' });
    box(S.card, '', 100, 100, 100, 100, { borderRadius: '50%', background: '#3b3f3b' });
    const nm = h('div', 'sans8', S.card, { position: 'absolute', left: '170px', top: '66px', fontSize: '44px', lineHeight: '1' }); nm.textContent = 'Seu Negócio';
    [300, 220].forEach((w, i) => h('div', '', S.card, { position: 'absolute', left: '170px', top: (126 + i * 34) + 'px', width: w + 'px', height: '18px', borderRadius: '9px', background: 'rgba(255,255,255,.2)' }));
    for (let i = 0; i < 6; i++) { const c = i % 3, rw = Math.floor(i / 3); h('div', '', S.card, { position: 'absolute', left: (30 + c * 240) + 'px', top: (240 + rw * 120) + 'px', width: '228px', height: '110px', borderRadius: '16px', background: `hsl(0,0%,${10 + rnd(i + 40) * 22}%)` }); }
    S.ring = box(r, '', 540, 740, 830, 550, { borderRadius: '60px', border: `6px solid ${R}`, boxShadow: `0 0 60px ${R}`, opacity: 0 });
    S.lb = chipEl(r, { cx: 540, cy: 410, w: 700, hh: 92, text: 'COMO SE APRESENTA', size: 46, bg: 'rgba(255,45,45,.14)', border: R, fg: '#fff' });
    S.sv = box(r, '', 170, 1130, 170, 170, { borderRadius: '50%', border: '5px solid #9aa09a', background: '#141614', display: 'flex', alignItems: 'center', justifyContent: 'center' }); ic('user', 96, '#9aa09a', 2, S.sv);
    S.sq = qBubble(r, 96); S.sq.style.left = '230px'; S.sq.style.top = '1040px';
    S.sl = txt(r, 'NÃO TE CONHECE', 'lbl', { cx: 540, cy: 1250, size: 40, color: '#c9cec9', css: { fontSize: '40px', letterSpacing: '.14em' } });
    S.ar = h('div', '', r, { position: 'absolute', left: '280px', top: '1127px', width: '0', height: '0', borderTop: '6px dashed rgba(255,255,255,.5)', transformOrigin: '0 0' });
    return S;
  },
  update(S, t) {
    T(S.q, { s: 1 + .05 * Math.sin(t * 4), o: P(t, 41.59, .3, EASE.lin) * (1 - P(t, 43.2, .2, EASE.lin)) });
    T(S.qualifier, {y: (1-P(t,42.0,.35))*22, o: P(t,42.0,.3,EASE.lin)*(1-P(t,45.0,.25,EASE.lin))});
    S.chips.forEach((c, i) => {
      const a = [43.37, 43.87, 44.53][i], u = P(t, a, .4, EASE.outBack), k = P(t, a + .25, .3, EASE.outC);
      T(c.el, { x: t >= 45.0 ? P(t, 45.0, .35, EASE.inC) * -1100 : (1 - u) * 80, s: .9 + .1 * u, o: t >= a ? (1 - .25 * k) : 0 });
    });
    const cu = P(t, 45.37, .55, EASE.outExpo); T(S.card, { y: (1 - cu) * 120, s: .92 + .08 * cu, o: P(t, 45.37, .2, EASE.lin) });
    T(S.lb.el, { s: P(t, 46.1, .4, EASE.outBack), o: t >= 46.1 ? 1 : 0 });
    T(S.ring, { s: 1 + .02 * Math.sin(t * 9), o: t >= 46.98 ? 1 : 0 });
    T(S.sv, { x: (1 - P(t, 47.67, .5, EASE.outExpo)) * -300, o: t >= 47.67 ? 1 : 0 });
    T(S.sq, { s: P(t, 48.21, .35, EASE.outBack), o: t >= 48.21 ? 1 : 0 }); T(S.sl, { o: P(t, 48.4, .3, EASE.lin) });
    S.ar.style.width = (480 * P(t, 47.9, .6, EASE.outC)) + 'px'; S.ar.style.opacity = t >= 47.9 ? 1 : 0;
  },
});

/* ============ 10 · ATRAIR É UMA PARTE. COMPRAR É OUTRA 49.12–53.18 ============ */
SCENES.push({
  id: 'atrair', a: 49.12, b: 53.18, halo: [540, 760, 1.05], zoomTo: .05,
  build(r) {
    const S = {};
    const blk = (cx, label, icn, n) => {
      const el = box(r, '', cx, 790, 440, 520, { borderRadius: '48px', background: '#0d0f0d', border: '3px dashed rgba(255,255,255,.3)', boxShadow: '0 30px 80px rgba(0,0,0,.55)' });
      const nb = box(el, '', 70, 70, 84, 84, { borderRadius: '50%', background: '#161916', border: '3px solid rgba(255,255,255,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }); nb.innerHTML = `<div class="display" style="font-size:52px;line-height:1">${n}</div>`;
      const ico = ic(icn, 150, 'rgba(255,255,255,.5)', 1.8, el); Object.assign(ico.style, { position: 'absolute', left: '145px', top: '150px' });
      const t = h('div', 'display', el, { position: 'absolute', left: '0', right: '0', bottom: '58px', textAlign: 'center', fontSize: '76px', lineHeight: '1' }); t.textContent = label;
      const ck = box(el, '', 370, 70, 76, 76, { borderRadius: '50%', background: G, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 30px ${G}` }); ic('check', 44, '#031003', 3.8, ck); ck.style.opacity = 0;
      return { el, nb, ico, t, ck };
    };
    S.a = blk(290, 'ATRAIR', 'user', 1); S.b = blk(790, 'COMPRAR', 'cart', 2);
    S.ar = ic('arrow', 64, 'rgba(255,255,255,.6)', 3, r); Object.assign(S.ar.style, { position: 'absolute', left: '508px', top: '758px' });
    S.parts = particles(r, 16, G, 14);
    return S;
  },
  update(S, t) {
    const lit = (b, a) => { const on = t >= a; b.el.style.border = on ? `3px solid ${G}` : '3px dashed rgba(255,255,255,.3)'; b.el.style.boxShadow = on ? `0 0 70px rgba(57,255,20,.35)` : '0 30px 80px rgba(0,0,0,.55)'; b.nb.style.background = on ? G : '#161916'; b.nb.style.color = on ? '#031003' : '#fff'; b.ico.style.color = on ? G : 'rgba(255,255,255,.5)'; };
    lit(S.a, 49.42); lit(S.b, 52.63);
    T(S.a.el, { s: .9 + .1 * P(t, 49.12, .45, EASE.outBack), o: P(t, 49.12, .2, EASE.lin) }); T(S.b.el, { s: .9 + .1 * P(t, 51.25, .45, EASE.outBack), o: P(t, 51.25, .2, EASE.lin) });
    T(S.a.ck, { s: P(t, 50.6, .35, EASE.outBack), o: t >= 50.6 ? 1 : 0 }); T(S.b.ck, { s: P(t, 52.9, .35, EASE.outBack), o: t >= 52.9 ? 1 : 0 });
    T(S.ar, { o: P(t, 51.0, .3, EASE.lin) }); S.ar.style.color = t >= 52.63 ? G : 'rgba(255,255,255,.6)';
    burst(S.parts, 790, 790, clamp((t - 52.63) / .6), 260, 25);
  },
});

/* ============ 11 · AS DATAS + CHECKLIST + FECHAMENTO 53.18–65.9 (com respiro final) ============ */
SCENES.push({
  id: 'datas', a: 53.18, b: 65.9, ov: 0, halo: [540, 800, 1.15], zoomTo: .06,
  build(r) {
    const S = { nodes: [], rows: [] };
    S.summary = h('div','',r,{position:'absolute',inset:'0',transformOrigin:'540px 700px'});
    const rSummary = S.summary;
    S.line = h('div', '', rSummary, { position: 'absolute', left: '120px', top: '537px', width: '840px', height: '6px', background: 'rgba(255,255,255,.25)', borderRadius: '3px', transformOrigin: '0 50%' });
    [['BLACK FRIDAY', 'NOV', 190], ['NATAL', 'DEZ', 540], ['ANO NOVO', 'JAN', 890]].forEach(([n, m, x]) => {
      const dot = box(rSummary, '', x, 540, 60, 60, { borderRadius: '50%', background: '#161916', border: '4px solid rgba(255,255,255,.3)' });
      const lab = chipEl(rSummary, { cx: x, cy: 440, w: 300, hh: 80, text: n, size: 36, bg: '#0d0f0d', border: 'rgba(255,255,255,.25)' });
      const mo = txt(rSummary, m, 'lbl', { cx: x, cy: 625, size: 30, css: { letterSpacing: '.2em' } });
      S.nodes.push({ dot, lab, mo });
    });
    S.hoje = chipEl(rSummary, { cx: 140, cy: 690, w: 170, hh: 60, text: 'HOJE', size: 32, bg: '#fff', border: '#fff', fg: '#050505' });
    ['PERFIL ORGANIZADO', 'AVALIAÇÕES VISÍVEIS', 'CAMINHO CLARO'].forEach((tx, i) => {
      const el = box(rSummary, '', 540, 810 + i * 112, 860, 96, { borderRadius: '34px', background: '#0d0f0d', border: '2px solid rgba(255,255,255,.2)' });
      const cb = box(el, '', 64, 48, 56, 56, { borderRadius: '16px', border: '4px solid rgba(255,255,255,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }); const ck = ic('check', 38, '#031003', 4, cb); ck.style.opacity = 0;
      const t = h('div', 'display', el, { position: 'absolute', left: '120px', top: '27px', fontSize: '42px', lineHeight: '1' }); t.textContent = tx; S.rows.push({ el, cb, ck });
    });
    // fechamento: abaixo de y≈1150 só até x≈880 (coluna de ícones do Reels)
    S.i = chipEl(r, { cx: 260, cy: 1215, w: 380, hh: 104, text: 'INTERESSE', icon: 'heart', size: 40, bg: '#0d0f0d', border: 'rgba(255,255,255,.3)' });
    S.arr = ic('arrow', 80, G, 3.2, r); Object.assign(S.arr.style, { position: 'absolute', left: '460px', top: '1175px' });
    S.v = chipEl(r, { cx: 700, cy: 1215, w: 340, hh: 104, text: 'VENDAS', icon: 'coin', size: 40, bg: G, border: G, fg: '#031003' });
    S.parts = particles(r, 22, G, 14); S.hp = [0, 1, 2, 3].map(() => { const e = ic('heart', 48, G, 2.4, r); Object.assign(e.style, { position: 'absolute', left: '-24px', top: '-24px', opacity: 0 }); return e; });
    S.endTitle = box(r,'',540,790,900,200,{textAlign:'center',opacity:0});
    S.endTitle.innerHTML = '<div class="display" style="font-size:70px;line-height:1.1">ESTRUTURE SUA</div><div class="display" style="font-size:90px;line-height:1.1;margin-top:12px">PRESENÇA DIGITAL</div>';
    S.contact = chipEl(r,{cx:500,cy:1180,w:800,hh:126,text:'FALE NO DIRECT',icon:'chat',size:50,bg:G,border:G,fg:'#031003'});
    return S;
  },
  update(S, t) {
    T(S.line, { sx: P(t, 53.2, .6, EASE.outExpo), o: 1 });
    const na = [53.71, 54.19, 54.51], gl = [60.29, 61.10, 61.97];
    S.nodes.forEach((n, i) => {
      const u = P(t, na[i], .4, EASE.outBack), on = t >= gl[i];
      T(n.dot, { s: u, o: t >= na[i] ? 1 : 0 }); T(n.lab.el, { s: .8 + .2 * u, o: t >= na[i] ? 1 : 0 }); T(n.mo, { o: P(t, na[i], .3, EASE.lin) });
      n.dot.style.background = on ? G : '#161916'; n.dot.style.borderColor = on ? G : 'rgba(255,255,255,.3)'; n.dot.style.boxShadow = on ? `0 0 40px ${G}` : 'none';
      n.lab.el.style.borderColor = on ? G : 'rgba(255,255,255,.25)'; n.lab.el.style.background = on ? 'rgba(57,255,20,.14)' : '#0d0f0d';
    });
    const hx = lerp(140, 190, P(t, 54.92, 1.0, EASE.inOutC)); T(S.hoje.el, { x: hx - 140, s: P(t, 53.5, .35, EASE.outBack) * (1 + .04 * Math.sin(t * 8)), o: t >= 53.5 ? 1 : 0 });
    S.rows.forEach((k, i) => {
      const a = [56.04, 56.37, 56.63][i], c = [58.21, 58.7, 59.24][i], u = P(t, a, .4, EASE.outBack), on = t >= c;
      T(k.el, { y: (1 - u) * 60, s: .94 + .06 * u, o: t >= a ? 1 : 0 });
      k.cb.style.background = on ? G : 'transparent'; k.cb.style.borderColor = on ? G : 'rgba(255,255,255,.35)'; k.ck.style.opacity = on ? 1 : 0;
      k.el.style.borderColor = on ? 'rgba(57,255,20,.7)' : 'rgba(255,255,255,.2)';
      T(k.cb, { s: on ? 1 + .25 * Math.exp(-(t - c) * 10) : 1 });
    });
    const close = P(t,62.35,.55,EASE.inOutC);
    T(S.summary,{y:-55*close,s:1-.06*close,o:1-close});
    const titleIn=P(t,62.55,.55,EASE.outC);
    T(S.endTitle,{y:(1-titleIn)*38,o:titleIn});
    const contactIn=P(t,63.0,.5,EASE.outBack);
    T(S.contact.el,{y:(1-contactIn)*25,s:.96+.04*contactIn,o:t>=63.0?1:0});
    // interesse -> vendas: cada elemento entra na palavra falada
    T(S.i.el, { y:-195, s: P(t, 63.45, .4, EASE.outBack), o: t >= 63.45 ? 1 : 0 });
    T(S.arr, { y:-195, sx: P(t, 63.7, .4, EASE.outC), o: t >= 63.7 ? 1 : 0 });
    S.hp.forEach((e, i) => { const a = 63.7 + i * .1, u = clamp((t - a) / .45); T(e, { x: lerp(300, 700, EASE.inOutC(u)), y: 1020, s: 1 - .3 * u, o: u > 0 && u < 1 ? 1 : 0 }); });
    const vu = P(t, 64.17, .4, EASE.outBack); T(S.v.el, { y:-195, s: vu * (t > 64.9 ? 1 + .04 * Math.sin((t - 64.9) * 5) : 1), o: t >= 64.17 ? 1 : 0 });
    S.v.el.style.boxShadow = t >= 64.17 ? `0 0 ${t > 64.9 ? 70 + 25 * Math.sin((t - 64.9) * 5) : 70}px ${G}` : 'none';
    burst(S.parts, 700, 1020, clamp((t - 64.17) / .45), 280, 33);
  },
});

/* ============ ALERTAS (vermelho), SHAKES e SOUND DESIGN ============ */
ALERTS.push([2.76, 3.60], [46.95, 48.2]);
SHAKES.push([.29, 5], [2.78, 8], [5.20, 7], [25.22, 6], [40.67, 8], [46.98, 4], [60.29, 8], [64.17, 14]);
const cue = (t, sfx, v = 1) => CUES.push({ t, sfx, v });
// gancho: concorrente 1,50 · fluxo 2,02 · venda desviada explícita aos 2,78 s
cue(0, 'impact', .65); cue(.02, 'whoosh_short', .6); cue(.29, 'hit', .35); cue(.25, 'pop', .5); cue(.72, 'tick', .45); cue(1.04, 'tick', .45); cue(1.24, 'impact', .9); cue(1.5, 'whoosh_short', .55); cue(1.95, 'pop', .5); for (let i = 0; i < 3; i++) cue(2.02 + i * .18, 'swipe', .3); cue(2.76, 'alert', .25); cue(2.78, 'impact', .4); cue(4.9, 'whoosh_short', .5);
// pensa comigo
cue(5.2, 'impact', .65); cue(5.45, 'tick', .3);
// perfil
cue(6.0, 'whoosh', .65); cue(6.66, 'pop', .6); cue(7.81, 'pop', .55); cue(9.16, 'click', .9); cue(9.2, 'swipe', .45); cue(10.5, 'click', .6); [10.57, 11.32].forEach(t => cue(t, 'pop', .5)); cue(12.5, 'whoosh_short', .5); cue(13.0, 'swipe', .45); cue(15.35, 'click', .9); cue(15.4, 'swipe', .45); cue(16.5, 'click', .8); cue(16.55, 'swipe', .5); [18.56, 19.0].forEach(t => cue(t, 'pop', .5)); cue(19.85, 'whoosh_short', .55);
// sai
cue(19.93, 'pop', .5); cue(20.4, 'whoosh', .7); cue(21.33, 'stamp', .7); cue(22.05, 'tick', .4); cue(23.3, 'whoosh_short', .6); cue(23.67, 'hit', .75); cue(24.2, 'whoosh_short', .55);
// diferente
cue(24.28, 'tick', .35); cue(24.68, 'hit', .4); cue(25.22, 'impact', .75);
// estruturado
cue(25.78, 'whoosh_short', .6); cue(26.05, 'pop', .6); [26.61, 27.01, 27.41].forEach(t => cue(t, 'tick', .45)); cue(27.05, 'ding', .6); [27.87, 28.32, 28.77].forEach(t => cue(t, 'pop', .55)); [29.96, 30.36, 30.76].forEach(t => cue(t, 'click', .55)); cue(31.18, 'impact', .8); cue(31.2, 'success', .6); cue(32.4, 'whoosh_short', .5);
// confiança (placar)
cue(32.48, 'swipe', .6); cue(32.9, 'pop', .6); cue(33.2, 'pop', .7); cue(33.66, 'riser', .35); cue(35.2, 'ding', .7); cue(35.5, 'hit', .6); cue(36.0, 'whoosh_short', .55);
// segurança
cue(36.06, 'pop', .6); cue(36.26, 'pop', .6); cue(36.71, 'pop', .6); cue(37.09, 'swipe', .6); cue(37.7, 'ding', .5); cue(38.7, 'whoosh_short', .55); for (let i = 0; i < 5; i += 2) cue(39.36 + i * .1, 'tick', .4); cue(40.67, 'impact', .85); cue(40.69, 'success', .7); cue(41.4, 'whoosh_short', .5);
// problema (riscados)
cue(41.59, 'pop', .6); [43.37, 43.87, 44.53].forEach(t => { cue(t, 'click', .6); cue(t + .25, 'swipe', .35); }); cue(45.0, 'whoosh', .65); cue(45.37, 'pop', .6); cue(46.98, 'alert', .25); cue(47.67, 'swipe', .5); cue(48.21, 'pop', .5); cue(49.05, 'whoosh_short', .5);
// atrair
cue(49.12, 'pop', .6); cue(49.42, 'ding', .6); cue(50.6, 'ding', .5); cue(51.25, 'pop', .6); cue(52.63, 'impact', .85); cue(52.65, 'success', .6); cue(53.1, 'whoosh_short', .5);
// datas + fechamento
cue(53.2, 'whoosh', .6); [53.71, 54.19, 54.51].forEach(t => cue(t, 'pop', .55)); cue(55.2, 'riser', .4); [56.04, 56.37, 56.63].forEach(t => cue(t, 'click', .5)); [58.21, 58.7, 59.24].forEach(t => cue(t, 'ding', .55)); [60.29, 61.10, 61.97].forEach(t => cue(t, 'hit', .7)); cue(63.45, 'pop', .6); cue(63.7, 'whoosh_short', .6); cue(64.17, 'impact', 1); cue(64.2, 'cash', .7);
CUES.sort((a, b) => a.t - b.t);
