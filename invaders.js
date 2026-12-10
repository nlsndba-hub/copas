// INVASORES DO ESPAÇO — celular do velho (tela própria #telaInvaders, mesma identidade da Cobrinha).
// Formação que acelera conforme perde aliens, tiros inimigos, escudos que se desfazem pixel a pixel, nave-mãe (UFO), ondas progressivas, vidas extras e recorde.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const W = 224, H = 256, PY = 224, GY = 236, CELW = 16, CELH = 14, COLS = 11, ROWS = 5, SHY = 188;
const DIF = { facil: { n: 'Fácil', vid: 5, vel: .8, tiro: .7, m: 1 }, normal: { n: 'Normal', vid: 3, vel: 1, tiro: 1, m: 1.5 }, dificil: { n: 'Difícil', vid: 3, vel: 1.3, tiro: 1.5, m: 2 } };
const SPR = {
    s0: [['...XX...', '..XXXX..', '.XXXXXX.', 'XX.XX.XX', 'XXXXXXXX', '..X..X..', '.X.XX.X.', 'X.X..X.X'], ['...XX...', '..XXXX..', '.XXXXXX.', 'XX.XX.XX', 'XXXXXXXX', '.X.XX.X.', 'X......X', '.X....X.']],
    s1: [['..X.....X..', '...X...X...', '..XXXXXXX..', '.XX.XXX.XX.', 'XXXXXXXXXXX', 'X.XXXXXXX.X', 'X.X.....X.X', '...XX.XX...'], ['..X.....X..', 'X..X...X..X', 'X.XXXXXXX.X', 'XXX.XXX.XXX', 'XXXXXXXXXXX', '.XXXXXXXXX.', '..X.....X..', '.X.......X.']],
    s2: [['....XXXX....', '.XXXXXXXXXX.', 'XXXXXXXXXXXX', 'XXX..XX..XXX', 'XXXXXXXXXXXX', '...XX..XX...', '..XX.XX.XX..', 'XX........XX'], ['....XXXX....', '.XXXXXXXXXX.', 'XXXXXXXXXXXX', 'XXX..XX..XXX', 'XXXXXXXXXXXX', '..XXX..XXX..', '.XX..XX..XX.', '..XX....XX..']],
    nave: [['......X......', '.....XXX.....', '.....XXX.....', '.XXXXXXXXXXX.', 'XXXXXXXXXXXXX', 'XXXXXXXXXXXXX', 'XXXXXXXXXXXXX', 'XXXXXXXXXXXXX']],
    ufo: [['.....XXXXXX.....', '...XXXXXXXXXX...', '..XXXXXXXXXXXX..', '.XX.XX.XX.XX.XX.', 'XXXXXXXXXXXXXXXX', '..XXX..XX..XXX..', '...X........X...']],
    boom: [['X..X..X..X', '.X..X..X..', '..X.XX.X..', 'XX.XXXX.XX', '..X.XX.X..', '.X..X..X..', 'X..X..X..X']],
    boomN: [['..X.X.X..', '.X.XXX.X.', '..XXXXX..', 'XXXXXXXXX', '.XXX.XXX.', 'X.X.X.X.X']]
};
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
let cfg = Object.assign({ dif: 'normal' }, ls.get('ivCfg', {})); if (!DIF[cfg.dif]) cfg.dif = 'normal';
let G = null, raf = 0, tela = 'menu', teclas = {};
// sprites pré-renderizados
const IMG = {}; Object.entries(SPR).forEach(([k, fr]) => { IMG[k] = fr.map(f => { const w = Math.max(...f.map(r => r.length)), c = document.createElement('canvas'); c.width = w; c.height = f.length; const x = c.getContext('2d'); x.fillStyle = '#0f380f'; f.forEach((r, y) => [...r].forEach((ch, i) => { if (ch === 'X') x.fillRect(i, y, 1, 1); })); return c; }); });
const SW = { 0: 8, 1: 11, 2: 12 };

const css = document.createElement('style');
css.textContent = `
#telaInvaders{background:#0f380f;align-items:flex-start}
.iv-caixa{--px:'Press Start 2P','Courier New',monospace;width:min(480px,100%);margin:auto;color:#9bbc0f;display:flex;flex-direction:column;gap:12px;font-family:var(--px)}
.iv-caixa *{font-family:var(--px)!important;border-radius:0!important}
.iv-caixa h1{margin:4px 0;text-align:center;font-size:20px;color:#9bbc0f;text-shadow:3px 3px 0 #306230;letter-spacing:1px}
.iv-sub{text-align:center;margin:0;color:#8bac0f;font-size:9px;line-height:1.7}
.iv-btn{font-size:10px;color:#9bbc0f;border:4px solid #9bbc0f;padding:10px 6px;background:#0f380f;cursor:pointer;box-shadow:4px 4px 0 #306230;text-transform:uppercase;touch-action:none;-webkit-tap-highlight-color:transparent}
.iv-btn:active,.iv-btn.p{transform:translate(3px,3px);box-shadow:1px 1px 0 #306230}
.iv-btn.on{background:#9bbc0f;color:#0f380f}.iv-btn small{display:block;margin-top:6px;font-size:7px;opacity:.85}
.iv-seg{display:flex;gap:10px}.iv-seg .iv-btn{flex:1}
.iv-btn.sec{border-color:#8bac0f;color:#8bac0f}.iv-btn.big{padding:16px;font-size:13px;background:#9bbc0f;color:#0f380f;border-color:#cadc9f}
.iv-topo{display:flex;align-items:center;gap:8px;justify-content:space-between;font-size:10px}
.iv-topo span{background:#306230;color:#cadc9f;padding:7px 8px;font-size:9px}
.iv-moldura{position:relative;border:6px solid #9bbc0f;box-shadow:0 0 0 4px #306230,6px 6px 0 4px #071f07;background:#9bbc0f}
.iv-moldura::after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(15,56,15,.10) 0 2px,transparent 2px 4px)}
.iv-tab{width:100%;aspect-ratio:3/4;display:block;image-rendering:pixelated;image-rendering:crisp-edges;touch-action:none}
.iv-ctl{display:flex;gap:10px;align-items:stretch}.iv-ctl .iv-btn{font-size:11px;padding:14px 8px;flex:0 0 28%}
.iv-joy{flex:1;position:relative;height:64px;background:#306230;border:4px solid #8bac0f;touch-action:none;-webkit-user-select:none;user-select:none;border-radius:32px!important}
.iv-joy::before{content:'◀';position:absolute;left:10px;top:50%;transform:translateY(-50%);font-size:12px;color:#8bac0f}.iv-joy::after{content:'▶';position:absolute;right:10px;top:50%;transform:translateY(-50%);font-size:12px;color:#8bac0f}
.iv-knob{position:absolute;top:50%;left:50%;width:48px;height:48px;margin:-24px 0 0 -24px;background:#9bbc0f;border:4px solid #cadc9f;box-shadow:0 3px 0 #071f07;pointer-events:none;border-radius:50%!important}
.iv-res{background:#306230;border:4px solid #9bbc0f;padding:14px;text-align:center;font-size:10px;line-height:2;color:#cadc9f}.iv-res p{margin:4px 0}
.iv-est{font-size:28px;text-align:center}
@media(pointer:coarse){.iv-moldura{width:min(100%,calc((100vh - 400px) * .75));min-width:230px;align-self:center}}
@media(hover:hover) and (pointer:fine){.iv-moldura{width:min(100%,calc((100vh - 330px) * .75));min-width:230px;align-self:center}}
.iv-fogo{flex:0 0 38%!important;font-size:9px!important;line-height:1.5}`;
document.head.appendChild(css);
const ov = document.createElement('div'); ov.id = 'telaInvaders'; ov.className = 'tela-overlay escondido';
ov.innerHTML = '<div class="iv-caixa" id="ivCaixa"></div>'; document.body.appendChild(ov);
if (typeof TELAS !== 'undefined' && !TELAS.includes('telaInvaders')) TELAS.push('telaInvaders');
const box = $('ivCaixa');

let AC = null;
function tom(f, d = .06, v = .04, t = 'square', f2) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; if (f2) o.frequency.exponentialRampToValueAtTime(f2, AC.currentTime + d); o.type = t; g.gain.value = v; o.connect(g); g.connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d); o.stop(AC.currentTime + d); } catch (e) {} }

function parar() { cancelAnimationFrame(raf); raf = 0; if (G) G.on = false; }
function menu() {
    parar(); tela = 'menu';
    const rec = ls.get('ivRec', {}), difs = Object.entries(DIF).map(([k, d]) => `<button type="button" class="iv-btn${cfg.dif === k ? ' on' : ''}" data-a="dif" data-v="${k}">${d.n}<small>${d.vid} vidas · ×${d.m}</small></button>`).join('');
    box.innerHTML = `<div class="iv-topo"><button type="button" class="iv-btn sec" data-a="hub"><i class="fas fa-arrow-left"></i> Menu</button><span>🏆 Recorde: ${rec[cfg.dif] || 0}</span></div>
    <h1>INVASORES</h1><p class="iv-sub">Defenda a Terra! Destrua a frota alienígena antes que ela chegue ao solo. Os escudos protegem, mas se desfazem a cada tiro. Acerte a nave-mãe vermelha para ganhar pontos extras.</p>
    <div class="iv-seg">${difs}</div><button type="button" class="iv-btn big" data-a="jogar">▶ Jogar</button>
    <p class="iv-sub">O tiro é automático: é só mover a nave com o analógico! O botão AUTO liga/desliga (desligado, toque no tabuleiro ou segure Espaço para atirar). Teclado: ◀ ▶ move · P pausa.</p>`;
}
function escudos() {
    const m = new Uint8Array(W * H);
    for (let i = 0; i < 4; i++) { const x0 = 24 + i * 48; for (let y = 0; y < 16; y++) for (let x = 0; x < 22; x++) { const c = 3 - y; if ((y >= 3 || (x >= c && x < 22 - c)) && !(y >= 11 && x >= 6 && x < 16)) m[(SHY + y) * W + x0 + x] = 1; } }
    return m;
}
function onda(n, mantem) {
    G.onda = n; G.vivos = ROWS * COLS; G.al = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) G.al.push({ r, c, v: true, t: r === 0 ? 0 : r < 3 ? 1 : 2 });
    G.fx = 12; G.fy = 36 + Math.min(5, n - 1) * 8; G.dir = 1; G.fr = 0; G.mt = 0; G.nota = 0; G.tb = []; G.pb = null; G.expl = []; G.ufo = null; G.ufoT = 12 + Math.random() * 10;
    if (!mantem) G.m = escudos(); G.sh = true; G.fase = 'onda'; G.tf = 1.6; G.cd = 0;
}
function jogar() {
    ls.set('ivCfg', cfg); parar(); tela = 'jogo'; const d = DIF[cfg.dif];
    G = { auto: true, px: W / 2, joy: 0, pts: 0, vid: d.vid, extra: 1500, pausa: false, fim: false, on: true, ult: 0, d, tt: 0 };
    onda(1);
    box.innerHTML = `<div class="iv-topo"><button type="button" class="iv-btn sec" data-a="sair">✕</button><b>INVASORES</b><span id="ivInfo">⭐ 0</span><button type="button" class="iv-btn sec" data-a="pausa" id="ivPausa">⏸</button></div>
    <div class="iv-moldura"><canvas id="ivTab" class="iv-tab" width="${W}" height="${H}"></canvas></div>
    <div class="iv-ctl"><div class="iv-joy" id="ivJoy"><div class="iv-knob" id="ivKnob"></div></div><button type="button" class="iv-btn iv-fogo on" id="ivFogo">AUTO: LIGADO</button></div>`;
    const jy = $('ivJoy'), kn = $('ivKnob'); let jid = null;
    const mj = e => { const r = jy.getBoundingClientRect(), R = r.width / 2 - 8; let dd = (e.clientX - (r.left + r.width / 2)) / R; dd = Math.max(-1, Math.min(1, dd)); G.joy = Math.abs(dd) < .06 ? 0 : Math.sign(dd) * Math.pow(Math.abs(dd), .8); kn.style.transform = `translateX(${dd * R}px)`; };
    const sj = () => { jid = null; if (G) G.joy = 0; kn.style.transform = ''; };
    jy.addEventListener('pointerdown', e => { e.preventDefault(); jid = e.pointerId; try { jy.setPointerCapture(jid); } catch (x) {} mj(e); });
    jy.addEventListener('pointermove', e => { if (e.pointerId === jid) mj(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => jy.addEventListener(t, sj));
    const fg = $('ivFogo'), cv = $('ivTab');
    fg.addEventListener('click', () => { G.auto = !G.auto; fg.textContent = G.auto ? 'AUTO: LIGADO' : 'AUTO: DESLIGADO'; fg.classList.toggle('on', G.auto); });
    cv.addEventListener('pointerdown', e => { e.preventDefault(); teclas.f = 1; }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => cv.addEventListener(t, () => { teclas.f = 0; }));
    info(); G.ult = performance.now(); raf = requestAnimationFrame(loop);
}
const info = () => { const e = $('ivInfo'); if (e && G) e.textContent = `⭐ ${G.pts}`; };
function loop(t) {
    if (!G || !G.on) return; raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (t - G.ult) / 1000); G.ult = t;
    if (!G.pausa && !G.fim) passo(dt); desenhar();
}
const rectAl = a => { const w = SW[a.t], x = G.fx + a.c * CELW + (CELW - w) / 2, y = G.fy + a.r * CELH; return { x, y, w, h: 8 }; };
function maxInterval() { const f = G.vivos / (ROWS * COLS); return Math.max(.016, (.03 + .85 * f) / (G.d.vel * (1 + (G.onda - 1) * .12))); }
function passo(dt) {
    G.tt += dt;
    G.expl.forEach(e => e.t -= dt); G.expl = G.expl.filter(e => e.t > 0);
    if (G.fase === 'onda') { G.tf -= dt; if (G.tf <= 0) G.fase = 'jogo'; return; }
    if (G.fase === 'morre') { G.tf -= dt; if (G.tf <= 0) { if (G.vid <= 0) return fimJogo(); G.fase = 'jogo'; G.tb = []; G.pb = null; G.px = W / 2; G.inv = 1.5; } return; }
    if (G.inv > 0) G.inv -= dt;
    if (G.fase === 'onda2') return;
    // nave
    const dir = (teclas.r ? 1 : 0) - (teclas.l ? 1 : 0); G.px += (dir || G.joy) * 105 * dt;
    G.px = Math.max(7, Math.min(W - 7, G.px));
    G.cd -= dt;
    if ((G.auto || teclas.f || teclas.sp) && !G.pb && G.cd <= 0) { G.pb = { x: Math.round(G.px), y: PY - 2 }; G.cd = .12; tom(900, .09, .04, 'square', 300); }
    if (G.pb) { // tiro do jogador: avança pixel a pixel (escudos), depois confere aliens/ufo/tiros
        let rest = 260 * dt, b = G.pb;
        while (rest > 0 && G.pb) { const s = Math.min(1, rest); b.y -= s; rest -= s; if (b.y < 18) { G.pb = null; G.expl.push({ x: b.x, y: 18, t: .25, k: 'b' }); break; } if (acertaEscudo(b.x, Math.round(b.y), 2)) { G.pb = null; break; } if (acertaAlien(b)) { G.pb = null; break; } }
    }
    // nave-mãe
    if (G.ufo) { G.ufo.x += G.ufo.d * 40 * dt; if (G.ufo.x < -20 || G.ufo.x > W + 20) G.ufo = null; if (G.pb && G.ufo && G.pb.x > G.ufo.x - 8 && G.pb.x < G.ufo.x + 8 && G.pb.y < 32 && G.pb.y > 16) { const v = [50, 100, 150, 300][Math.floor(Math.random() * 4)]; G.pts += Math.round(v * G.d.m); G.expl.push({ x: G.ufo.x - 8, y: 20, t: .8, k: 'u', v }); G.ufo = null; G.pb = null; tom(200, .4, .06, 'sawtooth', 900); info(); } else if (G.ufo && Math.floor(G.tt * 8) % 2 === 0 && G.ufoTom !== Math.floor(G.tt * 8)) { G.ufoTom = Math.floor(G.tt * 8); tom(700, .05, .015); } }
    else { G.ufoT -= dt; if (G.ufoT <= 0 && G.vivos > 8) { const d = Math.random() < .5 ? 1 : -1; G.ufo = { x: d > 0 ? -16 : W + 16, d }; G.ufoT = 22 + Math.random() * 14; } }
    // formação
    G.mt += dt; if (G.mt >= maxInterval()) { G.mt = 0; marchar(); if (G.fim) return; }
    // tiros inimigos
    G.ts = (G.ts || 0) - dt; const maxT = Math.min(3, 1 + Math.floor((G.onda + 1) / 3));
    if (G.ts <= 0 && G.tb.length < maxT && G.vivos) { G.ts = (.55 + Math.random() * .8) / G.d.tiro / (1 + (G.onda - 1) * .08); dispara(); }
    for (const b of G.tb) {
        let rest = (75 + G.onda * 6 + (b.k ? 15 : 0)) * dt; b.f = (b.f || 0) + dt * 12;
        while (rest > 0 && !b.x_) { const s = Math.min(1, rest); b.y += s; rest -= s; if (b.y + 5 >= GY) { b.x_ = 1; G.expl.push({ x: b.x - 2, y: GY - 3, t: .25, k: 'b' }); break; } if (acertaEscudo(b.x, Math.round(b.y) + 5, 3)) { b.x_ = 1; break; } if (G.pb && Math.abs(G.pb.x - b.x) < 3 && Math.abs(G.pb.y - b.y) < 5) { b.x_ = 1; G.pb = null; G.expl.push({ x: b.x - 3, y: b.y, t: .25, k: 'b' }); break; } if (!G.inv && b.y + 5 >= PY && b.y <= PY + 8 && Math.abs(b.x - G.px) <= 7) { b.x_ = 1; morrer(); break; } }
    }
    G.tb = G.tb.filter(b => !b.x_);
}
function dispara() {
    const cols = []; for (let c = 0; c < COLS; c++) { let low = null; for (const a of G.al) if (a.v && a.c === c && (!low || a.r > low.r)) low = a; if (low) cols.push(low); }
    if (!cols.length) return; let pick = cols[Math.floor(Math.random() * cols.length)];
    if (Math.random() < .35) pick = cols.reduce((m, a) => Math.abs(rectAl(a).x - G.px) < Math.abs(rectAl(m).x - G.px) ? a : m);
    const r = rectAl(pick); G.tb.push({ x: Math.round(r.x + r.w / 2), y: r.y + 8, k: Math.random() < .5 ? 1 : 0 });
}
function marchar() {
    const viv = G.al.filter(a => a.v); if (!viv.length) return;
    const minC = Math.min(...viv.map(a => a.c)), maxC = Math.max(...viv.map(a => a.c)), esq = G.fx + minC * CELW + 2, dir = G.fx + maxC * CELW + CELW - 2, passo = 2 + (G.vivos < 8 ? 1 : 0);
    if ((G.dir > 0 && dir + passo > W - 3) || (G.dir < 0 && esq - passo < 3)) { G.fy += 8; G.dir = -G.dir; } else G.fx += G.dir * passo;
    G.fr ^= 1; tom([110, 98, 87, 82][G.nota++ % 4], .09, .05);
    let baixo = 0; for (const a of viv) { const r = rectAl(a); baixo = Math.max(baixo, r.y + r.h); apagaEscudoRect(r); }
    if (baixo >= PY) { G.vid = 0; morrer(true); }
}
function acertaAlien(b) {
    for (const a of G.al) { if (!a.v) continue; const r = rectAl(a); if (b.x >= r.x && b.x <= r.x + r.w && b.y <= r.y + r.h && b.y >= r.y - 2) { a.v = false; G.vivos--; G.pts += Math.round([30, 20, 10][a.t] * G.d.m); G.expl.push({ x: r.x - 1, y: r.y, t: .25, k: 'a' }); tom(220, .12, .06, 'square', 60); info(); if (G.pts >= G.extra) { G.vid = Math.min(G.vid + 1, 6); G.extra += 1500; tom(880, .2, .05); } if (!G.vivos) { G.fase = 'onda2'; setTimeout(() => { if (G && G.on && !G.fim) { G.pts += 100 * G.onda; info(); onda(G.onda + 1, true); G.m = G.m; } }, 700); } return true; } }
    return false;
}
function acertaEscudo(x, y, raio) {
    if (y < SHY - 2 || y > SHY + 20 || x < 0 || x >= W) return false;
    const m = G.m; let hit = false; for (let k = -1; k <= 1; k++) { const xx = x + k; if (xx >= 0 && xx < W && m[y * W + xx]) { hit = true; break; } } if (!hit) return false;
    for (let dy = -raio - 1; dy <= raio + 1; dy++) for (let dx = -raio - 1; dx <= raio + 1; dx++) { if (dx * dx + dy * dy <= raio * raio + (Math.random() < .5 ? 1 : 0)) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < W && yy >= 0 && yy < H) m[yy * W + xx] = 0; } }
    G.sh = true; return true;
}
function apagaEscudoRect(r) { if (r.y + r.h < SHY) return; for (let y = Math.max(0, Math.floor(r.y)); y < r.y + r.h; y++) for (let x = Math.max(0, Math.floor(r.x)); x < r.x + r.w && x < W; x++) if (G.m[y * W + x]) { G.m[y * W + x] = 0; G.sh = true; } }
function morrer(total) {
    G.vid--; G.fase = 'morre'; G.tf = 1.4; G.tb = []; G.pb = null; G.expl.push({ x: G.px - 6, y: PY, t: 1.2, k: 'p' }); tom(300, .8, .08, 'sawtooth', 40); if (total) G.vid = 0; info();
}
function fimJogo() {
    if (G.fim) return; G.fim = true; parar(); desenhar(); tom(150, .6, .07);
    const rec = ls.get('ivRec', {}), novo = G.pts > (rec[cfg.dif] || 0); if (novo) { rec[cfg.dif] = G.pts; ls.set('ivRec', rec); }
    const est = G.onda >= 6 ? '⭐⭐⭐' : G.onda >= 3 ? '⭐⭐' : G.pts >= 500 ? '⭐' : '💪';
    setTimeout(() => {
        if (tela !== 'jogo') return; tela = 'fim';
        box.innerHTML = `<h1>Fim de jogo!</h1><div class="iv-est">${est}</div><div class="iv-res"><b>${G.pts} pontos</b><p>Chegou à onda ${G.onda}</p>${novo ? '<p><b>🏆 Novo recorde!</b></p>' : `<p>Recorde: ${rec[cfg.dif] || 0}</p>`}</div>
        <button type="button" class="iv-btn big" data-a="jogar">🔁 Jogar de novo</button><button type="button" class="iv-btn sec" data-a="menu">Mudar dificuldade</button><button type="button" class="iv-btn sec" data-a="hub">Voltar ao menu</button>`;
    }, 900);
}
let shC = null, shX = null;
function desenhar() {
    const cv = $('ivTab'); if (!cv || !G) return; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    c.fillStyle = '#9bbc0f'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#8bac0f'; for (let y = 0; y < H; y += 16) for (let x = (y / 16 % 2) * 16; x < W; x += 32) c.fillRect(x, y, 16, 16);
    // escudos
    if (!shC) { shC = document.createElement('canvas'); shC.width = W; shC.height = H; shX = shC.getContext('2d'); }
    if (G.sh) { const im = shX.createImageData(W, H), d = im.data, m = G.m; for (let i = SHY * W; i < (SHY + 20) * W; i++) if (m[i]) { d[i * 4] = 48; d[i * 4 + 1] = 98; d[i * 4 + 2] = 48; d[i * 4 + 3] = 255; } shX.clearRect(0, 0, W, H); shX.putImageData(im, 0, 0); G.sh = false; }
    c.drawImage(shC, 0, 0);
    c.fillStyle = '#0f380f'; c.fillRect(0, GY, W, 1);
    for (const a of G.al) { if (!a.v) continue; const r = rectAl(a), f = IMG['s' + a.t][G.fr]; c.drawImage(f, Math.round(r.x), Math.round(r.y)); }
    if (G.ufo) c.drawImage(IMG.ufo[0], Math.round(G.ufo.x - 8), 16);
    if (G.fase !== 'morre' && !(G.inv > 0 && Math.floor(G.tt * 12) % 2)) c.drawImage(IMG.nave[0], Math.round(G.px - 6.5), PY);
    c.fillStyle = '#0f380f'; if (G.pb) c.fillRect(G.pb.x, Math.round(G.pb.y), 1, 4);
    for (const b of G.tb) { const x = b.x, y = Math.round(b.y), z = Math.floor(b.f || 0) % 2; if (b.k) { c.fillRect(x, y, 1, 5); c.fillRect(x + (z ? 1 : -1), y + 1, 1, 1); c.fillRect(x + (z ? -1 : 1), y + 3, 1, 1); } else { c.fillRect(x, y, 1, 5); c.fillRect(x - 1 + z * 2, y + 2, 1, 1); } }
    for (const e of G.expl) {
        if (e.k === 'a') c.drawImage(IMG.boomN[0], Math.round(e.x), Math.round(e.y) - 1); else if (e.k === 'p') c.drawImage(Math.floor(e.t * 10) % 2 ? IMG.boom[0] : IMG.boomN[0], Math.round(e.x), Math.round(e.y)); else if (e.k === 'u') { c.font = "8px 'Press Start 2P','Courier New',monospace"; c.textBaseline = 'top'; c.textAlign = 'left'; c.fillText(String(e.v), Math.round(e.x), 18); } else c.fillRect(Math.round(e.x), Math.round(e.y), 4, 2);
    }
    c.font = "8px 'Press Start 2P','Courier New',monospace"; c.textBaseline = 'top'; c.textAlign = 'left'; c.fillStyle = '#0f380f';
    c.fillText('ONDA ' + G.onda, 4, 4); c.textAlign = 'right'; c.fillText(String(G.pts).padStart(5, '0'), W - 4, 4);
    for (let i = 0; i < G.vid - (G.fase === 'morre' ? 0 : 0); i++) c.drawImage(IMG.nave[0], 6 + i * 16, 244, 11, 7);
    if (G.fase === 'onda') { c.textAlign = 'center'; c.fillText('ONDA ' + G.onda, W / 2, 120); }
    if (G.pausa) { c.fillStyle = 'rgba(15,56,15,.78)'; c.fillRect(0, 0, W, H); c.fillStyle = '#9bbc0f'; c.font = "14px 'Press Start 2P','Courier New',monospace"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PAUSA', W / 2, H / 2); }
}
function pausar() { if (!G || G.fim) return; G.pausa = !G.pausa; const b = $('ivPausa'); if (b) b.textContent = G.pausa ? '▶' : '⏸'; G.ult = performance.now(); }
box.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, v = b.dataset.v;
    if (a === 'dif') { cfg.dif = v; ls.set('ivCfg', cfg); menu(); }
    else if (a === 'jogar') jogar();
    else if (a === 'menu') menu();
    else if (a === 'hub') { parar(); mostrarTela('telaCelularVelho'); }
    else if (a === 'sair') { if (G && !G.fim) G.pausa = true; if (confirm('Sair da partida? A pontuação será perdida.')) menu(); else if (G && !G.fim) { G.pausa = false; G.ult = performance.now(); } }
    else if (a === 'pausa') pausar();
});
const KM = { ArrowLeft: 'l', ArrowRight: 'r', a: 'l', A: 'l', d: 'r', D: 'r', ' ': 'sp', ArrowUp: 'sp' };
document.addEventListener('keydown', e => { if (ov.classList.contains('escondido') || tela !== 'jogo' || !G || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'p' || e.key === 'P') return pausar(); if (KM[e.key]) { e.preventDefault(); teclas[KM[e.key]] = 1; } });
document.addEventListener('keyup', e => { if (KM[e.key]) teclas[KM[e.key]] = 0; });
const bt = $('btnHubInvaders'); if (bt) bt.onclick = () => { JOGO = null; mostrarTela('telaInvaders'); menu(); };
})();
