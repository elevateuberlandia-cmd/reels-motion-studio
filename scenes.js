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
const borderG = (el, a) => { el.style.borderColor = `rgba(57,255,20,${a})`; el.style.boxShadow = `0 24px 60px rgba(0,0,0,.5),0 0 ${Math.round(34 * a)}px rgba(57,255,20,${(a * .22).toFixed(2)})`; };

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
const popIn = (t, els, ts, big = 1.04, d = .30) => els.forEach((e, i) => { const u = P(t, ts[i], d, EASE.outC); T(e, { y: (1-u)*22, s: lerp(Math.min(big,1.04),1,u), o: t >= ts[i] ? P(t,ts[i],.09,EASE.lin) : 0 }); });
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
  const nm = h('div', 'sans8', el, { position: 'absolute', left: '130px', top: '28px', fontSize: '42px', lineHeight: '1' }); nm.textContent = 'Sua Empresa';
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

/* ============ 1 · GANCHO 0–5.0 ============ */
SCENES.push({
  id: 'gancho', a: 0, b: 5.0, caps: false, halo: [540, 720, 1.1], zoomTo: .01,
  build(r) {
    const S = { dots: [] };
    S.l1 = kin(r, 330, 112, 'display', [['SEU'], ['ANÚNCIO']]);
    S.l2 = kin(r, 450, 64, 'display', [['PODE', '#c9cec9'], ['ESTAR', '#c9cec9']]);
    S.l3 = kin(r, 555, 110, 'display', [['FUNCIONANDO', G]]); S.l3[0].style.textShadow = `0 0 28px rgba(57,255,20,.22)`;
    S.turn1 = txt(r, 'E A VENDA IR PARA', 'sans8', {cy:725,size:45,color:'#c9cec9',css:{letterSpacing:'.025em'}});
    S.turn2 = txt(r, 'O CONCORRENTE.', 'display', {cy:805,size:78,color:'#ff6262'});
    S.you = adCard(r, { cx: 290, cy: 1090, brand: 'Sua Marca' }); borderG(S.you.el, .9);
    S.cmp = adCard(r, { cx: 790, cy: 1090, brand: 'Concorrente', x: true });
    S.ok = capsule(r, 290, 1290, '', G, '#031003', 28); S.ok.firstChild.innerHTML = ''; ic('check', 32, '#031003', 3.6, S.ok.firstChild); S.ok.firstChild.appendChild(document.createTextNode('NO AR')); S.ok.style.width = '580px'; S.ok.style.left = '0px';
    S.vt = box(r, 'tile', 790, 1320, 370, 110, { borderColor: 'rgba(255,255,255,.3)' });
    S.vt.innerHTML = `<div class="lbl" style="position:absolute;left:26px;top:18px;font-size:22px">VENDAS</div><div class="display g" style="position:absolute;left:26px;top:48px;font-size:54px;line-height:1">+<b class="n" style="font-weight:900">0</b></div>`; S.vn = S.vt.querySelector('.n');
    for (let i = 0; i < 6; i++) S.dots.push(box(r, '', 0, 0, 34, 34, { borderRadius: '50%', background: G, boxShadow: `0 0 18px ${G}`, left: '-17px', top: '-17px', opacity: 0 }));
    S.parts = particles(r, 8, G, 8);
    return S;
  },
  update(S, t) {
    popIn(t, S.l1, [-.30, -.12]); popIn(t, S.l2, [.72, 1.04]); popIn(t, S.l3, [1.24]);
    T(S.turn1,{y:(1-P(t,2.04,.3))*20,o:P(t,2.04,.16,EASE.lin)});
    T(S.turn2,{y:(1-P(t,2.48,.3))*24,o:P(t,2.48,.16,EASE.lin)});
    const c = P(t, .10, .55, EASE.outC); T(S.you.el, { s: .62, y:(1-c)*100, o: P(t, .10, .2, EASE.lin) });
    const c2 = P(t, 2.55, .5, EASE.outC); T(S.cmp.el, { s: .62, x:(1-c2)*140, o: P(t,2.55,.18,EASE.lin) });
    T(S.ok, { s: P(t, 2.5, .35, EASE.outBack), o: t >= 2.5 ? 1 : 0 });
    T(S.vt, { s: .95+.05*P(t, 4.40, .3), o: P(t,4.40,.12,EASE.lin) });
    S.dots.forEach((d, i) => {
      const a = 2.92 + i * .14, u = clamp((t - a) / .7), e = EASE.inOutC(u);
      T(d, { x: lerp(330, 750, e), y: lerp(1090, 1090, e) - Math.sin(Math.PI * e) * 260, s: 1 - .3 * u, o: u > 0 && u < 1 ? 1 : 0 });
    });
    S.vn.textContent = t >= 4.40 ? '1' : '0'; S.vt.style.borderColor = t >= 4.40 ? G : 'rgba(255,255,255,.3)';
    borderG(S.cmp.el, t >= 4.40 ? .95 : .16);
    burst(S.parts, 790, 1090, clamp((t - 4.40) / .7), 150, 5);
  },
});

/* ============ 2 · PENSA COMIGO 5.0–6.05 (corte seco) ============ */
SCENES.push({
  id: 'pensa', a: 5.0, b: 6.05, hard: true, caps: false, halo: [540, 900, 1.2], zoomTo: .07,
  build(r) { const S = {}; S.a = kin(r, 760, 270, 'display', [['PENSA']]); S.b = kin(r, 1020, 240, 'serif', [['comigo', G]]); S.b[0].style.textShadow = `0 0 60px rgba(57,255,20,.6)`; return S; },
  update(S, t) { const sl = (e, a) => { const u = P(t,a,.28); T(e[0], { y:(1-u)*24, s:lerp(1.03,1,u),o:P(t,a,.08,EASE.lin) }); }; sl(S.a, 5.2); sl(S.b, 5.45); },
});

/* ============ 3 · O CLIENTE ENTRA NO PERFIL (CELULAR) 6.05–19.93 ============ */
SCENES.push({
  id: 'perfil', a: 6.05, b: 19.93, halo: [540, 820, 1.1], clipBottom:1290,
  camera:[[6.05,.97,540,760],[8.3,1,540,760],[9.8,1.22,520,615],[12.3,1.22,520,615],[13.4,1.12,540,790],[14.8,1.12,540,790],[15.6,1.12,540,680],[17.5,1.12,540,680],[18.5,.97,540,760],[19.93,.97,540,760]],
  build(r) {
    const S = { rips: [], qs: [], bigq: [] };
    S.chapter = txt(r, '01 / O ANÚNCIO', 'lbl', {cy:250,size:27,color:'#bec7be'});r.parentNode.appendChild(S.chapter);
    S.phone = box(r, '', 540, 770, 600, 1000, { borderRadius: '84px', border: '7px solid #2b2f2b', background: '#070807', overflow: 'hidden', boxShadow: '0 40px 120px rgba(0,0,0,.7)' });
    h('div', '', S.phone, { position: 'absolute', left: '210px', top: '20px', width: '180px', height: '44px', borderRadius: '22px', background: '#000', zIndex: 5 });
    const sc = () => h('div', '', S.phone, { position: 'absolute', left: '0', top: '0', width: '586px', height: '986px', overflow: 'hidden' });
    S.sA = sc(); S.sB = sc(); S.sC = sc(); S.sD = sc();
    S.ad = adCard(S.sA, { cx: 293, cy: 330, brand: 'Sua Marca' }); T(S.ad.el, { s: .84 }); borderG(S.ad.el, .8);
    S.ad2 = adCard(S.sA, { cx: 293, cy: 770, brand: 'Loja Alfa', x: true }); T(S.ad2.el, { s: .84 });
    // perfil bagunçado
    S.pf = h('div', '', S.sB, { position: 'absolute', left: '0', top: '0', width: '586px', height: '1760px' });
    box(S.pf, '', 100, 150, 112, 112, { borderRadius: '50%', background: '#3b3f3b' });
    const nm = h('div', 'sans8', S.pf, { position: 'absolute', left: '176px', top: '104px', fontSize: '34px', lineHeight: '1' }); nm.textContent = 'Sua Empresa';
    const st = h('div', 'sans8', S.pf, { position: 'absolute', left: '176px', top: '156px', fontSize: '23px', lineHeight: '1', color: '#8b8f8b' }); st.textContent = '12 posts   340 seguidores';
    ['Fazemos de tudo um pouco', 'Chama no direct pra saber mais', 'Atendemos toda a região'].forEach((tx, i) => { const l = h('div', 'sans8', S.pf, { position: 'absolute', left: '34px', top: (236 + i * 34) + 'px', fontSize: '24px', lineHeight: '1', color: '#aab0aa' }); l.textContent = tx; });
    S.hl = [0, 1, 2, 3, 4].map(i => box(S.pf, '', 70 + i * 112, 400, 84, 84, { borderRadius: '50%', border: '3px solid rgba(255,255,255,.28)', background: `hsl(0,0%,${14 + rnd(i + 2) * 14}%)` }));
    for (let i = 0; i < 18; i++) {
      const c = i % 3, rw = Math.floor(i / 3);
      const tl = h('div', '', S.pf, {position:'absolute',left:(2+c*194)+'px',top:(480+rw*194)+'px',width:'188px',height:'188px',background:`hsl(0,0%,${9+rnd(i+9)*18}%)`,overflow:'hidden'});
      h('div','',tl,{position:'absolute',left:'24px',top:'25px',width:'100px',height:'100px',borderRadius:i%2?'50%':'12px',background:'rgba(255,255,255,.055)'});
      const label=h('div','display',tl,{position:'absolute',left:'16px',right:'10px',bottom:'20px',fontSize:'25px',color:'#a4aaa4'});
      label.textContent=['NOVIDADE','PROMOÇÃO','BOM DIA','EM BREVE','CONFIRA','OFERTA'][i%6];
    }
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
    [[165, 480], [895, 610], [190, 930]].forEach(([x, y]) => { const q = qBubble(r, 88); S.qs.push({ q, x, y }); });
    [[200, 560], [880, 720], [540, 400]].forEach(([x, y]) => { const q = qBubble(r, 210); S.bigq.push({ q, x, y }); });
    S.mag = ic('search', 280, G, 1.4, r); Object.assign(S.mag.style, { position: 'absolute', left: '-140px', top: '-140px', filter: `drop-shadow(0 0 30px ${G})`, opacity: 0 });
    return S;
  },
  update(S, t) {
    S.chapter.textContent = t<9.2?'01 / O ANÚNCIO':t<15.4?'02 / PROCURANDO RESPOSTAS':t<16.3?'03 / OS DESTAQUES':t<18?'04 / AS PUBLICAÇÕES':'05 / A DÚVIDA CONTINUA';
    const u = P(t, 6.05, .6, EASE.outExpo), dub = P(t, 18.2, .4, EASE.lin);
    T(S.phone, { y: (1 - u) * 520, o: P(t, 6.05, .2, EASE.lin) * (1 - .45 * dub) });
    const sh = (el, a, b, fromX = 120) => { const on = t >= a && t < b; el.style.display = on ? 'block' : 'none'; if (on) T(el, { x: (1 - P(t, a, .35, EASE.outExpo)) * fromX, o: 1 }); };
    sh(S.sA, 6.0, 9.2, 0); sh(S.sB, 9.2, 15.4); sh(S.sC, 15.4, 16.3); sh(S.sD, 16.55, 18.0, 0); S.sB.style.display = (t >= 9.2 && t < 15.4) || (t >= 16.3 && t < 16.55) || t >= 18.0 ? 'block' : 'none';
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
    S.av = box(r, '', 540, 700, 230, 230, { borderRadius: '50%', border: `6px solid ${G}`, background: 'radial-gradient(circle,#123018,#060806)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 70px rgba(57,255,20,.35)' }); ic('user', 130, G, 2, S.av);
    for (let i = 0; i < 3; i++) { const e = ic('chev', 90, 'rgba(255,255,255,.7)', 3.4, r); Object.assign(e.style, { position: 'absolute', left: (820 + i * 60) + 'px', top: '655px', transform: 'rotate(90deg)' }); S.ch.push(e); }
    S.cmp = adCard(r, { cx: 540, cy: 720, brand: 'Outro Negócio', x: true });
    S.tag = h('div', 'tag', S.cmp.el, { right: '24px', top: '30px', background: '#fff', color: '#000' }); S.tag.textContent = 'OUTRO NEGÓCIO';
    S.you = adCard(r, { cx: 540, cy: 720, brand: 'Sua Marca' }); borderG(S.you.el, .9);
    S.eq = box(r, '', 540, 720, 120, 120, { borderRadius: '50%', background: G, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 60px ${G}` }); S.eq.innerHTML = '<div class="display" style="font-size:96px;line-height:1;color:#031003">≈</div>';
    return S;
  },
  update(S, t) {
    const out = P(t, 20.4, .6, EASE.inC);
    T(S.av, { x: out * 900, s: P(t, 19.93, .4, EASE.outBack) * (1 - .25 * out), o: P(t, 19.93, .15, EASE.lin) * (1 - out * .9) });
    S.ch.forEach((e, i) => { const on = t > 20.4 && t < 21.4; e.style.opacity = on ? (.5 + .5 * Math.sin(t * 20 - i)) : 0; });
    const c = clamp((t - 21.33) / .55), pop = EASE.outBack(c);
    const m = P(t, 23.3, .6, EASE.inOutC);
    T(S.cmp.el, { x: lerp(0, 250, m), y: (1 - c) * 160, s: lerp(.9 * pop, .7, m), o: t >= 21.33 ? 1 : 0 });
    S.cmp.lines.forEach((l, i) => { l.style.background = t > 22.05 + i * .2 && t < 23.3 ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.2)'; });
    const g = P(t, 23.3, .6, EASE.outExpo); T(S.you.el, { x: lerp(-700, -250, g), s: .7, o: t >= 23.3 ? 1 : 0 });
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
    const sl = (e, a, big = 1.04) => { const u = P(t,a,.30); T(e, {y:(1-u)*24,s:lerp(Math.min(big,1.04),1,u),o:P(t,a,.09,EASE.lin)}); };
    sl(S.a[0], 24.28, 1.2); sl(S.b[0], 24.68); sl(S.c[0], 24.97); sl(S.c[1], 25.22);
    const fu = clamp((t - 25.22) / .2); T(S.fl, { o: t >= 25.22 ? .06 * (1 - fu) : 0 });
  },
});

/* ============ 6 · PERFIL BEM ESTRUTURADO 25.84–32.48 ============ */
SCENES.push({
  id: 'estruturado', a: 25.84, b: 32.48, halo: [540, 780, 1.05], clipBottom:1295,
  camera:[[25.84,1,540,760],[27.05,1.06,540,690],[28,1.11,540,760],[29.5,1.11,540,790],[30.2,1,540,760],[32.48,1,540,760]],
  build(r) {
    const S = { chips: [], rev: [], steps: [] };
    S.example = txt(r, 'EXEMPLO ILUSTRATIVO / RETRATOS PROFISSIONAIS', 'lbl', {cy:240,size:25,color:'#bdc8bd',css:{letterSpacing:'.06em'}});r.parentNode.appendChild(S.example);
    S.hd = box(r, '', 540, 420, 860, 240, { borderRadius: '42px', background: '#0d0f0d', border: `2px solid ${G}`, boxShadow: '0 30px 80px rgba(0,0,0,.6),0 0 60px rgba(57,255,20,.22)' });
    box(S.hd, '', 120, 120, 128, 128, { borderRadius: '50%', border: `5px solid ${G}`, background: 'radial-gradient(circle,#123018,#060806)', display: 'flex', alignItems: 'center', justifyContent: 'center' }); ic('user', 72, G, 2, S.hd.lastChild);
    const nm = h('div', 'display', S.hd, { position: 'absolute', left: '210px', top: '62px', fontSize: '58px', lineHeight: '1' }); nm.textContent = 'SUA EMPRESA';
    const tg = h('div', 'sans8', S.hd, { position: 'absolute', left: '210px', top: '134px', fontSize: '35px', lineHeight: '1', color: '#b0bcb0' }); tg.textContent = 'Retratos profissionais';
    S.vf = box(S.hd, '', 770, 86, 60, 60, { borderRadius: '50%', background: G, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 30px ${G}` }); ic('check', 34, '#031003', 3.8, S.vf);
    ['PACOTES', 'COMO É', 'AVALIAÇÕES', 'AGENDE'].forEach((tx, i) => S.chips.push(chipEl(r, { cx: 210 + i * 220, cy: 600, w: 206, hh: 70, text: tx, size: 28, bg: 'rgba(57,255,20,.07)', border: 'rgba(57,255,20,.5)', fg: '#fff' })));
    [['Ana', '"Cada etapa explicada."'], ['Carlos', '"Tudo bem explicado."'], ['Marina', '"Fácil de agendar."']].forEach(([n, q], i) => {
      const el = box(r, '', 245 + i * 295, 820, 270, 230, { borderRadius: '30px', background: '#0d0f0d', border: '2px solid rgba(255,255,255,.18)' });
      const st = h('div', '', el, { position: 'absolute', left: '22px', top: '22px', display: 'flex', gap: '4px' }); const ss = []; for (let k = 0; k < 5; k++) { const s = ic('star', 34, G, 1.8, st); s.style.fill = G; ss.push(s); }
      const qt = h('div', 'sans8', el, { position: 'absolute', left: '22px', top: '82px', fontSize: '30px', lineHeight: '1.14', width: '226px' }); qt.textContent = q;
      const nn = h('div', 'sans8', el, { position: 'absolute', left: '22px', bottom: '22px', fontSize: '24px', color: '#8b8f8b' }); nn.textContent = '— ' + n; S.rev.push({ el, ss });
    });
    ['1  ESCOLHA', '2  AGENDE', '3  RECEBA'].forEach((tx, i) => { const c = chipEl(r, { cx: 190 + i * 350, cy: 1030, w: 270, hh: 84, text: tx, size: 32 }); S.steps.push(c); });
    S.ar = [0, 1].map(i => { const a = ic('arrow', 54, G, 3, r); Object.assign(a.style, { position: 'absolute', left: (330 + i * 350) + 'px', top: '1003px' }); return a; });
    S.cta = box(r, '', 540, 1190, 860, 112, { borderRadius: '56px', background: G, color: '#031003', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '22px' });
    const ct = h('div', 'display', S.cta, { fontSize: '44px', lineHeight: '1' }); ct.textContent = 'VER PACOTES E HORÁRIOS'; ic('arrow', 48, '#031003', 3.0, S.cta);
    return S;
  },
  update(S, t) {
    const hd = P(t, 26.05, .5, EASE.outExpo); T(S.hd, { y: (1 - hd) * 100, o: P(t, 26.05, .2, EASE.lin) });
    T(S.vf, { s: P(t, 27.05, .4, EASE.outBack), o: t >= 27.05 ? 1 : 0 });
    S.chips.forEach((c, i) => { const a = 26.61 + i * .14; T(c.el, { s: .8 + .2 * P(t, a, .35, EASE.outBack), o: t >= a ? 1 : 0 }); });
    S.rev.forEach((k, i) => { const a = 27.87 + i * .45, u = P(t, a, .45, EASE.outBack); T(k.el, { y: (1 - u) * 60, s: .9 + .1 * u, o: t >= a ? 1 : 0 }); k.ss.forEach((s, j) => { s.style.opacity = t >= a + .08 * j ? 1 : .15; }); });
    S.steps.forEach((c, i) => { const a = 29.96 + i * .4, u = P(t, a, .4, EASE.outBack); T(c.el, { y: (1 - u) * 40, s: .9 + .1 * u, o: t >= a ? 1 : 0 }); });
    S.ar.forEach((a, i) => { const k = 30.2 + i * .4; T(a, { o: t >= k ? 1 : 0, x: (1 - P(t, k, .3)) * -20 }); });
    const c = P(t, 31.18, .5, EASE.outBack); T(S.cta, { s: .85 + .15 * c, o: t >= 31.18 ? 1 : 0 });
    S.cta.style.boxShadow = t >= 31.83 ? '0 0 28px rgba(57,255,20,.25)' : 'none';
  },
});

/* ============ 7 · QUAL PASSOU MAIS CONFIANÇA? 32.48–36.06 ============ */
SCENES.push({
  id: 'confianca', a: 32.48, b: 36.06, halo: [540, 780, 1], zoomTo: 0,
  build(r) {
    const S = { gridsA: [] };
    S.title = txt(r, 'QUAL PASSA MAIS CONFIANÇA?', 'display', {cy:280,size:59});
    const card = (cx, good) => {
      const el = box(r, '', cx, 690, 440, 520, { borderRadius: '40px', background: '#0d0f0d', border: '2px solid rgba(255,255,255,.18)', boxShadow: '0 30px 80px rgba(0,0,0,.6)' });
      box(el, '', 70, 80, 76, 76, { borderRadius: '50%', background: good ? 'radial-gradient(circle,#123018,#060806)' : '#3b3f3b', border: good ? `4px solid ${G}` : 'none' });
      h('div', '', el, { position: 'absolute', left: '128px', top: '56px', width: '180px', height: '22px', borderRadius: '11px', background: 'rgba(255,255,255,.4)' });
      h('div', '', el, { position: 'absolute', left: '128px', top: '94px', width: good ? '130px' : '100px', height: '16px', borderRadius: '8px', background: 'rgba(255,255,255,.2)' });
      for (let i = 0; i < 9; i++) { const c = i % 3, rw = Math.floor(i / 3); const tl = h('div', '', el, { position: 'absolute', left: (22 + c * 134) + 'px', top: (150 + rw * 100) + 'px', width: '126px', height: '92px', borderRadius: '14px', background: good ? 'linear-gradient(135deg,#0f3a12,#071007)' : `hsl(0,0%,${10 + rnd(i + 20) * 24}%)`, border: good ? `1.5px solid rgba(57,255,20,.6)` : 'none' }); if (!good && i % 4 === 1) { tl.innerHTML = '<div class="display" style="font-size:54px;line-height:92px;text-align:center;color:rgba(255,255,255,.35)">?</div>'; } }
      if (good) { const b = h('div', 'display', el, { position: 'absolute', left: '22px', right: '22px', bottom: '22px', height: '62px', borderRadius: '31px', background: G, color: '#031003', fontSize: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center' }); b.textContent = 'COMPRAR'; }
      const lb = box(el, '', 44, 44, 64, 64, { borderRadius: '50%', background: good ? G : '#fff', color: '#031003', display: 'flex', alignItems: 'center', justifyContent: 'center', left: '-6px', top: '-6px' }); lb.style.left = '-14px'; lb.style.top = '-14px'; lb.innerHTML = `<div class="display" style="font-size:40px;line-height:1">${good ? 'B' : 'A'}</div>`;
      return el;
    };
    S.A = card(290, false); S.B = card(790, true);
    S.vs = box(r, '', 540, 690, 110, 110, { borderRadius: '50%', background: '#fff', color: '#050505', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 40px rgba(255,255,255,.4)' }); S.vs.innerHTML = '<div class="display" style="font-size:44px;line-height:1">VS</div>';
    S.mA = box(r, 'tile', 290, 1090, 400, 100, { borderColor: 'rgba(255,255,255,.2)', overflow: 'hidden' }); S.mB = box(r, 'tile', 790, 1090, 400, 100, { borderColor: 'rgba(255,255,255,.2)', overflow: 'hidden' });
    [S.mA, S.mB].forEach((m, i) => {
      const l=h('div','display',m,{position:'absolute',left:'18px',top:'20px',fontSize:'27px',color:i?G:'#d1d7d1'});
      l.textContent=i?'RESPOSTAS CLARAS':'INFORMAÇÃO DISPERSA';
      const sub=h('div','sans8',m,{position:'absolute',left:'18px',top:'57px',fontSize:'23px',color:'#a5afa5'});
      sub.textContent=i?'Oferta · prova · contato':'O cliente precisa procurar';
    });
    S.q = box(r, '', 540, 1250, 120, 120, { borderRadius: '50%', background: G, color: '#031003', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 60px ${G}` }); S.q.innerHTML = '<div class="display" style="font-size:96px;line-height:1">?</div>';
    return S;
  },
  update(S, t) {
    const a = P(t, 32.48, .5, EASE.outBack); T(S.A, { x: (1 - a) * -300, s: .9 + .1 * a, o: P(t, 32.48, .15, EASE.lin) }); T(S.B, { x: (1 - a) * 300, s: .9 + .1 * a, o: P(t, 32.48, .15, EASE.lin) });
    T(S.vs, { s: P(t, 32.81, .4, EASE.outBack), o: t >= 32.81 ? 1 : 0 });
    const fl = (a0) => { const w = clamp((t - a0) / .45); return w > 0 && w < 1 ? Math.sin(Math.PI * w) : 0; };
    S.A.style.borderColor = `rgba(255,255,255,${(.18 + .75 * fl(33.66)).toFixed(2)})`; S.B.style.borderColor = `rgba(57,255,20,${(.18 + .82 * Math.max(fl(34.01), t >= 35.5 ? 1 : 0)).toFixed(2)})`;
    T(S.mA, { o: P(t, 34.4, .3, EASE.lin) }); T(S.mB, { o: P(t, 34.4, .3, EASE.lin) });
    T(S.q, { s: .95+.05*P(t,35.2,.3),o:P(t,35.2,.12,EASE.lin) });
    S.B.style.boxShadow = t >= 35.5 ? '0 0 30px rgba(57,255,20,.24)' : '0 30px 80px rgba(0,0,0,.6)';
  },
});

/* ============ 8 · O CLIENTE GOSTOU… MAS A OUTRA PASSOU SEGURANÇA 36.06–41.45 ============ */
SCENES.push({
  id: 'seguranca', a: 36.06, b: 41.45, halo: [540, 800, 1.05], clipBottom:1290,
  camera:[[36.06,1,540,760],[38.2,1,540,760],[39.3,1.1,750,720],[41.45,1.1,750,720]],
  build(r) {
    const S = { st: [] };
    S.title=txt(r,'A ESCOLHA ACONTECE AQUI','display',{cy:265,size:63});r.parentNode.appendChild(S.title);
    const offer = (cx, nm, x) => {
      const el = box(r, '', cx, 600, 420, 440, { borderRadius: '40px', background: '#0d0f0d', border: '2px solid rgba(255,255,255,.18)', boxShadow: '0 30px 80px rgba(0,0,0,.6)' });
      const t = h('div', 'lbl', el, { position: 'absolute', left: '34px', top: '30px' }); t.textContent = nm;
      const big = h('div', 'display', el, { position: 'absolute', left: '34px', top: '84px', fontSize: '74px', lineHeight: '.95' }); big.innerHTML = 'MESMA<br>OFERTA';
      [300, 200].forEach((w, i) => h('div', '', el, { position: 'absolute', left: '34px', top: (270 + i * 36) + 'px', width: w + 'px', height: '18px', borderRadius: '9px', background: 'rgba(255,255,255,.22)' })); return el;
    };
    S.you = offer(290, 'SUA EMPRESA'); S.oth = offer(790, 'OUTRA EMPRESA');
    S.av = box(r, '', 540, 1090, 190, 190, { borderRadius: '50%', border: `6px solid ${G}`, background: 'radial-gradient(circle,#123018,#060806)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 60px rgba(57,255,20,.3)' }); ic('user', 110, G, 2, S.av);
    S.hrt = box(r, '', 0, 0, 90, 90, { borderRadius: '50%', background: G, display: 'flex', alignItems: 'center', justifyContent: 'center', left: '-45px', top: '-45px', boxShadow: `0 0 40px ${G}`, opacity: 0 }); ic('heart', 52, '#031003', 2.6, S.hrt);
    for (let i = 0; i < 5; i++) { const s = ic('star', 44, G, 1.8, r); s.style.fill = G; Object.assign(s.style, { position: 'absolute', left: (640 + i * 50) + 'px', top: '740px', opacity: 0 }); S.st.push(s); }
    S.sh = box(r, '', 790, 860, 190, 190, { borderRadius: '50%', background: G, color: '#031003', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 80px ${G}`, opacity: 0 }); ic('shield', 110, '#031003', 2.4, S.sh); S.shck = ic('check', 56, '#fff', 3.4); S.shck.style.position = 'absolute'; S.sh.appendChild(S.shck); S.shck.style.display = 'none';
    S.dash = h('div', '', r, { position: 'absolute', left: '540px', top: '860px', width: '8px', height: '0', borderLeft: `6px dashed ${G}`, transformOrigin: '0 0', opacity: 0 });
    S.parts = particles(r, 6, G, 8);
    return S;
  },
  update(S, t) {
    T(S.you, {s:P(t,36.06,.5,EASE.outBack),o:P(t,36.06,.15,EASE.lin)*(1-P(t,38.4,.15,EASE.lin))});
    T(S.oth, { s: P(t, 36.26, .5, EASE.outBack), o: P(t, 36.26, .15, EASE.lin) });
    const av = P(t, 36.71, .45, EASE.outBack), mv = P(t, 38.84, .6, EASE.inOutC); T(S.av, { x: mv * 250, y:0, s: av, o: t >= 36.71 ? 1 : 0 });
    const hu = clamp((t - 37.09) / .6), he = EASE.inOutC(hu); T(S.hrt, { x: lerp(540, 290, he), y: lerp(1050, 620, he) - Math.sin(Math.PI * he) * 160, s:1,o: t >= 37.09 && t < 38.7 ? 1 : 0 });
    S.you.style.borderColor = t >= 37.7 && t < 38.7 ? G : 'rgba(255,255,255,.18)';
    S.st.forEach((s, i) => { const a = 39.36 + i * .1; T(s, { s: P(t, a, .3, EASE.outBack), o: t >= a ? 1 : 0 }); });
    T(S.sh, { s:.96+.04*P(t,40.67,.35),o:P(t,40.67,.14,EASE.lin) }); S.oth.style.borderColor = t >= 40.67 ? G : 'rgba(255,255,255,.18)'; S.oth.style.boxShadow = t >= 40.67 ? '0 0 28px rgba(57,255,20,.22)' : '0 30px 80px rgba(0,0,0,.6)';
    burst(S.parts,790,860,clamp((t-40.67)/.8),130,15);
  },
});

/* ============ 9 · O PROBLEMA: COMO O NEGÓCIO SE APRESENTA 41.45–49.12 ============ */
SCENES.push({
  id: 'problema', a: 41.45, b: 49.12, halo: [540, 780, 1.05], zoomTo: .01,
  build(r) {
    const S = { chips: [], ck: [] };
    S.title=txt(r,'ONDE ESTÁ O PROBLEMA?','display',{cy:285,size:64});
    S.q = txt(r, '?', 'display', { cy: 760, size: 520, color: 'rgba(255,255,255,.12)' });
    ['ANÚNCIO', 'PRODUTO', 'PREÇO'].forEach((tx, i) => {
      const c = chipEl(r, { cx: 540, cy: 520 + i * 190, w: 760, hh: 138, text: tx, size: 66, bg: '#0d0f0d', border: 'rgba(255,255,255,.22)' }); c.t.style.marginRight = '120px';
      const ck=box(c.el,'display',0,0,78,78,{borderRadius:'50%',background:'#202520',color:'#bfc9bf',display:'flex',alignItems:'center',justifyContent:'center',left:'auto',right:'36px',top:'29px',fontSize:'44px'});
      ck.textContent='?'; S.chips.push(c);S.ck.push(ck);
    });
    S.card = box(r, '', 540, 740, 780, 500, { borderRadius: '44px', background: '#0d0f0d', border: '3px solid rgba(255,255,255,.2)', overflow: 'hidden' });
    box(S.card, '', 100, 100, 100, 100, { borderRadius: '50%', background: '#3b3f3b' });
    const nm = h('div', 'sans8', S.card, { position: 'absolute', left: '170px', top: '66px', fontSize: '40px', lineHeight: '1' }); nm.textContent = 'Sua Empresa';
    [300, 220].forEach((w, i) => h('div', '', S.card, { position: 'absolute', left: '170px', top: (126 + i * 34) + 'px', width: w + 'px', height: '18px', borderRadius: '9px', background: 'rgba(255,255,255,.2)' }));
    for (let i = 0; i < 6; i++) { const c = i % 3, rw = Math.floor(i / 3); h('div', '', S.card, { position: 'absolute', left: (30 + c * 240) + 'px', top: (240 + rw * 120) + 'px', width: '228px', height: '110px', borderRadius: '16px', background: `hsl(0,0%,${10 + rnd(i + 40) * 22}%)` }); }
    S.ring = box(r, '', 540, 740, 830, 550, { borderRadius: '60px', border: `4px solid ${R}`, boxShadow: '0 0 24px rgba(255,45,45,.22)', opacity: 0 });
    S.lb = chipEl(r, { cx: 540, cy: 410, w: 800, hh: 84, text: 'COMO SEU NEGÓCIO SE APRESENTA', size: 33, bg: 'rgba(255,45,45,.07)', border:'rgba(255,45,45,.6)', fg: '#fff' });
    S.sv = box(r, '', 170, 1130, 170, 170, { borderRadius: '50%', border: '5px solid #9aa09a', background: '#141614', display: 'flex', alignItems: 'center', justifyContent: 'center' }); ic('user', 96, '#9aa09a', 2, S.sv);
    S.sq = qBubble(r, 84); S.sq.style.left = '230px'; S.sq.style.top = '1040px';
    S.sl = txt(r, 'O PRIMEIRO CONTATO IMPORTA', 'lbl', { cx: 540, cy: 1250, size: 28, color: '#c9cec9', css: { fontSize: '28px', letterSpacing: '.10em' } });
    S.ar = h('div', '', r, { position: 'absolute', left: '280px', top: '1127px', width: '0', height: '0', borderTop: '6px dashed rgba(255,255,255,.5)', transformOrigin: '0 0' });
    return S;
  },
  update(S, t) {
    S.title.textContent=t<45.1?'ONDE ESTÁ O PROBLEMA?':'CLAREZA GERA CONFIANÇA';
    T(S.q, { s: 1 + .05 * Math.sin(t * 4), o: P(t, 41.59, .3, EASE.lin) * (1 - P(t, 43.2, .2, EASE.lin)) });
    S.chips.forEach((c,i)=>{const a=[43.37,43.87,44.53][i],u=P(t,a,.25),intro=P(t,41.8+i*.12,.35);T(c.el,{x:t>=45?P(t,45,.35,EASE.inC)*-1100:(1-intro)*50,s:1,o:intro*(t>=a?1:.4)});c.el.style.borderColor=t>=a?'rgba(255,255,255,.55)':'rgba(255,255,255,.18)';});
    const cu = P(t, 45.37, .55, EASE.outExpo); T(S.card, { y: (1 - cu) * 120, s: .92 + .08 * cu, o: P(t, 45.37, .2, EASE.lin) });
    T(S.lb.el, { s: P(t, 46.1, .4, EASE.outBack), o: t >= 46.1 ? 1 : 0 });
    T(S.ring, {s:1,o:P(t,46.98,.24)});
    T(S.sv, { x: (1 - P(t, 47.67, .5, EASE.outExpo)) * -300, o: t >= 47.67 ? 1 : 0 });
    T(S.sq, { s: P(t, 48.21, .35, EASE.outBack), o: t >= 48.21 ? 1 : 0 }); T(S.sl, { o: P(t, 48.4, .3, EASE.lin) });
    S.ar.style.width = (480 * P(t, 47.9, .6, EASE.outC)) + 'px'; S.ar.style.opacity = t >= 47.9 ? 1 : 0;
  },
});

/* ============ 10 · ATRAIR É UMA PARTE. COMPRAR É OUTRA 49.12–53.18 ============ */
SCENES.push({
  id: 'atrair', a: 49.12, b: 53.18, halo: [540, 760, 1.05], zoomTo: .03,
  build(r) {
    const S = {};
    const blk = (cx, label, icn, n) => {
      const el = box(r, '', cx, 720, 420, 420, { borderRadius: '48px', background: '#0d0f0d', border: '3px dashed rgba(255,255,255,.3)', boxShadow: '0 30px 80px rgba(0,0,0,.55)' });
      const nb = box(el, '', 70, 70, 84, 84, { borderRadius: '50%', background: '#161916', border: '3px solid rgba(255,255,255,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }); nb.innerHTML = `<div class="display" style="font-size:52px;line-height:1">${n}</div>`;
      const ico = ic(icn, 150, 'rgba(255,255,255,.5)', 1.8, el); Object.assign(ico.style, { position: 'absolute', left: '135px', top: '120px' });
      const t = h('div', 'display', el, { position: 'absolute', left: '0', right: '0', bottom: '48px', textAlign: 'center', fontSize: '68px', lineHeight: '1' }); t.textContent = label;
      const ck = box(el, '', 350, 70, 76, 76, { borderRadius: '50%', background: G, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 30px ${G}` }); ic('check', 44, '#031003', 3.8, ck); ck.style.opacity = 0;
      return { el, nb, ico, t, ck };
    };
    S.a = blk(300, 'ATRAIR', 'user', 1); S.b = blk(780, 'COMPRAR', 'cart', 2);
    S.ar = ic('arrow', 90, 'rgba(255,255,255,.6)', 3, r); Object.assign(S.ar.style, { position: 'absolute', left: '497px', top: '675px' });
    S.parts = particles(r, 6, G, 8);
    return S;
  },
  update(S, t) {
    const lit = (b, a) => { const on = t >= a, u = P(t, a, .45, EASE.outBack); T(b.el, { s: .9 + .1 * u, o: P(t, a - .3 < 49.12 ? 49.12 : a - .3, .25, EASE.lin) }); b.el.style.border = on ? `3px solid ${G}` : '3px dashed rgba(255,255,255,.3)'; b.el.style.boxShadow = on ? `0 0 70px rgba(57,255,20,.35)` : '0 30px 80px rgba(0,0,0,.55)'; b.nb.style.background = on ? G : '#161916'; b.nb.style.color = on ? '#031003' : '#fff'; b.ico.style.color = on ? G : 'rgba(255,255,255,.5)'; };
    lit(S.a, 49.42); lit(S.b, 52.63);
    T(S.a.el, { s: .9 + .1 * P(t, 49.12, .45, EASE.outBack), o: P(t, 49.12, .2, EASE.lin) }); T(S.b.el, { s: .9 + .1 * P(t, 51.25, .45, EASE.outBack), o: P(t, 51.25, .2, EASE.lin) });
    T(S.a.ck, { s: P(t, 50.6, .35, EASE.outBack), o: t >= 50.6 ? 1 : 0 }); T(S.b.ck, { s: P(t, 52.9, .35, EASE.outBack), o: t >= 52.9 ? 1 : 0 });
    T(S.ar, { o: P(t, 51.0, .3, EASE.lin) }); S.ar.style.color = t >= 52.63 ? G : 'rgba(255,255,255,.6)';
    burst(S.parts,780,720,clamp((t-52.63)/.6),130,25);
  },
});

/* ============ 11 · AS DATAS CHEGANDO + CHECKLIST + FECHAMENTO 53.18–67 ============ */
SCENES.push({
  id: 'datas', a: 53.18, b: DURATION, ov: 0, halo: [540, 800, 1.10], zoomTo: 0, captionUntil:64.60,
  build(r) {
    const S = { nodes: [], rows: [] };
    S.line = h('div', '', r, { position: 'absolute', left: '120px', top: '537px', width: '840px', height: '6px', background: 'rgba(255,255,255,.25)', borderRadius: '3px', transformOrigin: '0 50%' });
    [['BLACK FRIDAY', 'NOV', 220], ['NATAL', 'DEZ', 540], ['ANO NOVO', 'JAN', 860]].forEach(([n, m, x]) => {
      const dot = box(r, '', x, 540, 60, 60, { borderRadius: '50%', background: '#161916', border: '4px solid rgba(255,255,255,.3)' });
      const lab = chipEl(r, { cx: x, cy: 440, w: 266, hh: 72, text: n, size: 30, bg: '#0d0f0d', border: 'rgba(255,255,255,.25)' });
      const mo = txt(r, m, 'lbl', { cx: x, cy: 625, size: 28, css: { letterSpacing: '.2em' } });
      S.nodes.push({ dot, lab, mo });
    });
    S.hoje = chipEl(r, { cx: 220, cy: 690, w: 230, hh: 52, text: 'COMECE HOJE', size: 23, bg: '#fff', border: '#fff', fg: '#050505' });
    ['PERFIL ORGANIZADO', 'AVALIAÇÕES VISÍVEIS', 'CAMINHO CLARO PARA COMPRAR'].forEach((tx, i) => {
      const el = box(r, '', 540, 790 + i * 112, 860, 96, { borderRadius: '34px', background: '#0d0f0d', border: '2px solid rgba(255,255,255,.2)' });
      const cb = box(el, '', 64, 48, 56, 56, { borderRadius: '16px', border: '4px solid rgba(255,255,255,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }); const ck = ic('check', 38, '#031003', 4, cb); ck.style.opacity = 0;
      const t = h('div', 'display', el, { position: 'absolute', left: '120px', top: '30px', fontSize: '37px', lineHeight: '1' }); t.textContent = tx; S.rows.push({ el, cb, ck });
    });
    S.i = chipEl(r, { cx: 280, cy: 1215, w: 340, hh: 96, text: 'INTERESSE', icon: 'heart', size: 33, bg: '#0d0f0d', border: 'rgba(255,255,255,.3)' });
    S.arr = ic('arrow', 72, G, 3.0, r); Object.assign(S.arr.style, { position: 'absolute', left: '487px', top: '1179px' });
    S.v = chipEl(r, { cx: 760, cy: 1215, w: 320, hh: 96, text: 'VENDAS', icon: 'coin', size: 34, bg: G, border: G, fg: '#031003' });
    S.parts = particles(r, 6, G, 7);
    S.endTitle=txt(r,'SEU PERFIL ESTÁ PRONTO?','display',{cy:330,size:64});
    S.save=box(r,'',540,1190,840,126,{borderRadius:'36px',background:G,color:'#031003',display:'flex',alignItems:'center',justifyContent:'center',gap:'22px'});
    const bookmark=document.createElementNS('http://www.w3.org/2000/svg','svg');
    bookmark.setAttribute('viewBox','0 0 24 24');bookmark.setAttribute('width','45');bookmark.setAttribute('height','45');bookmark.innerHTML='<path d="M6 3h12v18l-6-4-6 4V3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>';S.save.appendChild(bookmark);
    const st=h('span','display',S.save,{fontSize:'47px'});st.textContent='SALVE ESTE CHECKLIST';
    S.endSub=txt(r,'Revise antes de anunciar.','serif',{cy:1415,size:52,color:'#e4ece4'});
    return S;
  },
  update(S, t) {
    const end=P(t,64.55,.50,EASE.inOutC),leave=1-end,flowLeave=1-P(t,64.48,.20,EASE.lin);
    T(S.line, { sx: P(t, 53.2, .6, EASE.outExpo), o: leave });
    const na = [53.71, 54.19, 54.51], gl = [60.29, 61.10, 61.97];
    S.nodes.forEach((n, i) => {
      const u = P(t, na[i], .4, EASE.outBack), on = t >= gl[i];
      T(n.dot, { s: u, o: t >= na[i] ? leave : 0 }); T(n.lab.el, { s: .9 + .1 * u, o: t >= na[i] ? leave : 0 }); T(n.mo, { o: P(t, na[i], .3, EASE.lin)*leave });
      n.dot.style.background = on ? G : '#161916'; n.dot.style.borderColor = on ? G : 'rgba(255,255,255,.3)'; n.dot.style.boxShadow = on ? '0 0 24px rgba(57,255,20,.3)' : 'none';
      n.lab.el.style.borderColor = on ? G : 'rgba(255,255,255,.25)'; n.lab.el.style.background = on ? 'rgba(57,255,20,.14)' : '#0d0f0d';
    });
    T(S.hoje.el,{s:.96+.04*P(t,53.5,.3),o:P(t,53.5,.15,EASE.lin)*leave});
    S.rows.forEach((k, i) => {
      const a = [56.04, 56.37, 56.63][i], c = [58.21, 58.7, 59.24][i], u = P(t, a, .4, EASE.outBack), on = t >= c;
      T(k.el, { y: (1 - u) * 50-end*130, s: .97 + .03 * u, o: t >= a ? 1 : 0 });
      k.cb.style.background = on ? G : 'transparent'; k.cb.style.borderColor = on ? G : 'rgba(255,255,255,.35)'; k.ck.style.opacity = on ? 1 : 0;
      k.el.style.borderColor = on ? 'rgba(57,255,20,.7)' : 'rgba(255,255,255,.2)';
      T(k.cb, { s: on ? 1 + .06 * Math.exp(-(t - c) * 10) : 1 });
    });
    T(S.i.el, {y:(1-P(t,62.32,.3))*18,s:1,o:P(t,62.32,.14,EASE.lin)*flowLeave});
    T(S.arr, {sx:P(t,62.88,.5,EASE.outC),o:P(t,62.88,.1,EASE.lin)*flowLeave});
    const vu=P(t,64.05,.27);T(S.v.el,{y:(1-vu)*18,s:1,o:P(t,64.05,.10,EASE.lin)*flowLeave});S.v.el.style.boxShadow='0 0 24px rgba(57,255,20,.22)';
    burst(S.parts,760,1180,clamp((t-64.17)/.35),80,33);
    T(S.endTitle,{y:(1-end)*18,o:end});
    const cta=P(t,64.72,.3);T(S.save,{y:(1-cta)*22,o:cta});
    T(S.endSub,{y:(1-end)*12,o:P(t,64.65,.35)});
  },
});

/* ============ ALERTAS, MICROIMPACTOS E SOUND DESIGN ============ */
// Ênfase pontual. A voz continua sendo o primeiro plano sonoro.
ALERTS.push([4.35,5.05],[46.95,47.65]);
SHAKES.push([4.40,3],[25.22,3],[46.98,2]);
const cue=(t,sfx,v)=>CUES.push({t,sfx,v});
[
  [.10,'settle',.20],[1.24,'body',.20],[2.48,'air',.20],[4.40,'body',.26],
  [5.20,'air',.14],[6.05,'glide',.17],[9.16,'touch',.26],[12.50,'glide',.12],
  [15.35,'touch',.22],[16.50,'touch',.18],[20.40,'air',.19],[23.30,'glide',.17],
  [25.22,'body',.23],[26.05,'glide',.16],[28.32,'touch',.15],[31.18,'touch',.23],
  [32.48,'air',.18],[38.84,'glide',.18],[40.67,'settle',.20],[45.00,'air',.19],
  [46.98,'body',.17],[51.25,'glide',.16],[53.20,'air',.15],[58.21,'touch',.16],
  [64.17,'resolve',.20],[64.72,'touch',.15]
].forEach(c=>cue(...c));
CUES.sort((a,b)=>a.t-b.t);
