// COBRINHA — jogo da cobrinha (tela própria #telaCobrinha, estilos injetados aqui; não mexe nos outros jogos).
(() => {
'use strict';
const $ = id => document.getElementById(id);
const N = 20;
const DIF = { facil: { n: 'Fácil', ms: 170, m: 1 }, normal: { n: 'Normal', ms: 125, m: 1.5 }, dificil: { n: 'Difícil', ms: 85, m: 2 } };
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
let cfg = Object.assign({ dif: 'normal' }, ls.get('cobCfg', {})); if (!DIF[cfg.dif]) cfg.dif = 'normal';
let G = null, tela = 'menu', raf = 0;

const css = document.createElement('style');
css.textContent = `
@import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap');
#telaCobrinha{background:#0f380f;align-items:flex-start}
.cb-caixa{--px:'Press Start 2P','Courier New',monospace;width:min(480px,100%);margin:auto;color:#9bbc0f;display:flex;flex-direction:column;gap:12px;font-family:var(--px)}
.cb-caixa *{font-family:var(--px)!important;border-radius:0!important}
.cb-caixa h1{margin:4px 0;text-align:center;font-size:20px;color:#9bbc0f;text-shadow:3px 3px 0 #306230;letter-spacing:1px}
.cb-sub{text-align:center;margin:0;color:#8bac0f;font-size:9px;line-height:1.7}
.cb-chip,.cb-btn{font-size:10px;color:#9bbc0f;border:4px solid #9bbc0f;padding:10px 6px;background:#0f380f;cursor:pointer;box-shadow:4px 4px 0 #306230;text-transform:uppercase}
.cb-chip:active,.cb-btn:active{transform:translate(3px,3px);box-shadow:1px 1px 0 #306230}
.cb-chip.on{background:#9bbc0f;color:#0f380f}
.cb-chip small{display:block;margin-top:6px;font-size:7px;opacity:.85}
.cb-seg{display:flex;gap:10px}.cb-seg .cb-chip{flex:1}
.cb-btn.sec{border-color:#8bac0f;color:#8bac0f}.cb-btn.big{padding:16px;font-size:13px;background:#9bbc0f;color:#0f380f;border-color:#cadc9f}
.cb-topo{display:flex;align-items:center;gap:8px;justify-content:space-between;font-size:10px}
.cb-topo span{background:#306230;color:#cadc9f;padding:7px 8px;font-size:9px}
.cb-moldura{position:relative;border:6px solid #9bbc0f;box-shadow:0 0 0 4px #306230,6px 6px 0 4px #071f07;background:#9bbc0f}
.cb-moldura::after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(15,56,15,.10) 0 2px,transparent 2px 4px)}
.cb-tab{width:100%;aspect-ratio:1;display:block;image-rendering:pixelated;image-rendering:crisp-edges;touch-action:none}
.cb-pad{--c:min(25vw,92px);display:grid;grid-template-columns:repeat(3,var(--c));grid-template-rows:repeat(3,var(--c));gap:10px;justify-content:center;touch-action:none;-webkit-user-select:none;user-select:none}
.cb-pad button{font-size:30px;padding:0;width:100%;height:100%;touch-action:none;-webkit-tap-highlight-color:transparent}.cb-pad .u{grid-area:1/2}.cb-pad .l{grid-area:2/1}.cb-pad .r{grid-area:2/3}.cb-pad .d{grid-area:3/2}
.cb-pad .cb-joy{grid-area:2/2;position:relative;background:#306230;border:4px solid #8bac0f;touch-action:none}
.cb-pad .cb-knob{position:absolute;left:50%;top:50%;width:48%;height:48%;margin:-24% 0 0 -24%;background:#9bbc0f;border:4px solid #cadc9f;box-shadow:0 3px 0 #071f07;pointer-events:none}
.cb-caixa .cb-joy,.cb-caixa .cb-knob{border-radius:50%!important}
.cb-res{background:#306230;border:4px solid #9bbc0f;padding:14px;text-align:center;font-size:10px;line-height:2;color:#cadc9f}.cb-res p{margin:4px 0}
.cb-est{font-size:28px;text-align:center}
@media(pointer:coarse){.cb-moldura{width:min(100%,calc(100vh - 470px));min-width:240px;align-self:center}}
@media(hover:hover) and (pointer:fine){.cb-pad{display:none}}`;
document.head.appendChild(css);
const ov = document.createElement('div'); ov.id = 'telaCobrinha'; ov.className = 'tela-overlay escondido';
ov.innerHTML = '<div class="cb-caixa" id="cbCaixa"></div>';
document.body.appendChild(ov);
if (typeof TELAS !== 'undefined' && !TELAS.includes('telaCobrinha')) TELAS.push('telaCobrinha');
const box = $('cbCaixa');

let AC = null;
function tom(f, d = .08, v = .05) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; o.type = 'triangle'; g.gain.value = v; o.connect(g); g.connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d); o.stop(AC.currentTime + d); } catch (e) {} }

function parar() { cancelAnimationFrame(raf); raf = 0; if (G) G.on = false; }
function menu() {
    parar(); tela = 'menu';
    const rec = ls.get('cobRec', {}), difs = Object.entries(DIF).map(([k, d]) => `<button type="button" class="cb-chip${cfg.dif === k ? ' on' : ''}" data-a="dif" data-v="${k}">${d.n}<small>×${d.m} pontos</small></button>`).join('');
    box.innerHTML = `<div class="cb-topo"><button type="button" class="cb-btn sec" data-a="hub"><i class="fas fa-arrow-left"></i> Menu</button><span>🏆 Recorde: ${rec[cfg.dif] || 0}</span></div>
    <h1>COBRINHA</h1><p class="cb-sub">Coma as maçãs sem bater nas paredes nem em você mesma. A estrela amarela vale mais e some rápido.</p>
    <div class="cb-seg">${difs}</div><button type="button" class="cb-btn big" data-a="jogar">▶ Jogar</button>
    <p class="cb-sub">Setas ou WASD no teclado; no celular, deslize o dedo no tabuleiro, arraste o analógico ou use as setas. Espaço pausa.</p>`;
}
function novaComida() {
    const livres = []; for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) if (!G.cobra.some(s => s.x === x && s.y === y)) livres.push({ x, y });
    if (!livres.length) return null;
    const p = livres[Math.floor(Math.random() * livres.length)];
    p.ouro = G.comidas > 0 && G.comidas % 5 === 0 && !G.ouroFeito; if (p.ouro) { p.ate = Date.now() + 6000; G.ouroFeito = true; }
    return p;
}
function jogar() {
    ls.set('cobCfg', cfg); parar();
    G = { cobra: [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }], dir: { x: 1, y: 0 }, fila: [], pts: 0, comidas: 0, ouroFeito: false, comida: null, pausa: false, fim: false, on: true, ult: 0, flash: 0 };
    G.comida = novaComida(); tela = 'jogo';
    box.innerHTML = `<div class="cb-topo"><button type="button" class="cb-btn sec" data-a="sair">✕</button><b>COBRINHA</b><span id="cbPts">⭐ 0</span><button type="button" class="cb-btn sec" data-a="pausa" id="cbPausa">⏸</button></div>
    <div class="cb-moldura"><canvas id="cbTab" class="cb-tab" width="320" height="320"></canvas></div>
    <div class="cb-pad" id="cbPad"><button type="button" class="cb-btn u" data-k="u">▲</button><button type="button" class="cb-btn l" data-k="l">◀</button><div class="cb-joy" id="cbJoy"><div class="cb-knob" id="cbKnob"></div></div><button type="button" class="cb-btn r" data-k="r">▶</button><button type="button" class="cb-btn d" data-k="d">▼</button></div>`;
    $('cbPad').querySelectorAll('button[data-k]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); virar(b.dataset.k); }));
    const jy = $('cbJoy'), kn = $('cbKnob'); let jid = null, ultK = null;
    const mover = e => {
        const r = jy.getBoundingClientRect(), R = r.width / 2; let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R); const m = Math.hypot(dx, dy) || 1, lim = R * .55;
        if (m > R * .3) { const k = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u'); if (k !== ultK) { ultK = k; virar(k); } }
        if (m > lim) { dx = dx / m * lim; dy = dy / m * lim; } kn.style.transform = `translate(${dx}px,${dy}px)`;
    };
    const soltar = () => { jid = null; ultK = null; kn.style.transform = ''; };
    jy.addEventListener('pointerdown', e => { e.preventDefault(); jid = e.pointerId; try { jy.setPointerCapture(jid); } catch (x) {} mover(e); });
    jy.addEventListener('pointermove', e => { if (e.pointerId === jid) mover(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => jy.addEventListener(t, soltar));
    const cv = $('cbTab'); let t0 = null;
    cv.addEventListener('touchstart', e => { t0 = e.touches[0]; }, { passive: true });
    cv.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    cv.addEventListener('touchend', e => {
        if (!t0) return; const t = e.changedTouches[0], dx = t.clientX - t0.clientX, dy = t.clientY - t0.clientY; t0 = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
        virar(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u'));
    }, { passive: true });
    G.ult = performance.now(); raf = requestAnimationFrame(loop); desenhar();
}
const DIRS = { u: { x: 0, y: -1 }, d: { x: 0, y: 1 }, l: { x: -1, y: 0 }, r: { x: 1, y: 0 } };
function virar(k) {
    if (!G || G.fim || G.pausa) return; const d = DIRS[k], ref = G.fila.length ? G.fila[G.fila.length - 1] : G.dir;
    if ((d.x === -ref.x && d.y === -ref.y) || (d.x === ref.x && d.y === ref.y)) return;
    if (G.fila.length < 2) G.fila.push(d);
}
function loop(t) {
    if (!G || !G.on) return; raf = requestAnimationFrame(loop);
    if (G.pausa || G.fim) return;
    const ms = DIF[cfg.dif].ms - Math.min(40, G.comidas * 1.5);
    if (t - G.ult >= ms) { G.ult = t; passo(); }
    if (G.comida && G.comida.ouro && Date.now() > G.comida.ate) { G.comida = novaComida(); }
    desenhar();
}
function passo() {
    if (G.fila.length) G.dir = G.fila.shift();
    const h = { x: G.cobra[0].x + G.dir.x, y: G.cobra[0].y + G.dir.y };
    const come = G.comida && h.x === G.comida.x && h.y === G.comida.y;
    const corpo = come ? G.cobra : G.cobra.slice(0, -1);
    if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || corpo.some(s => s.x === h.x && s.y === h.y)) return fimJogo();
    G.cobra.unshift(h);
    if (come) {
        const ouro = G.comida.ouro; if (!ouro) G.comidas++; G.ouroFeito = ouro ? true : (G.comidas % 5 === 0 ? false : true);
        G.pts += Math.round((ouro ? 50 : 10) * DIF[cfg.dif].m); G.flash = 6; tom(ouro ? 900 : 620, .09);
        const el = $('cbPts'); if (el) el.textContent = '⭐ ' + G.pts;
        G.comida = novaComida(); if (!G.comida) return fimJogo(true);
    } else G.cobra.pop();
}
const SPR = {
 m: ["....s...","..rrsrr.",".rrrrrrr",".rhrrrrr",".rhrrrrr",".rrrrrrr","..rrrrr.","...r.r.."],
 e: ["...yy...","...yy...","yyyyyyyy",".yyyyyy.","..yyyy..",".yyyyyy.",".yy..yy.","yy....yy"] };
const COR = { r: '#d32f2f', h: '#ffb4a8', s: '#0f380f', y: '#ffd600' };
function sprite(c, k, gx, gy, s, piscar) {
    const p = s / 8; SPR[k].forEach((lin, y) => lin.split('').forEach((ch, x) => { if (ch === '.') return; c.fillStyle = (piscar && ch === 'y') ? '#fff59d' : COR[ch]; c.fillRect(gx * s + x * p, gy * s + y * p, p, p); }));
}
function desenhar() {
    const cv = $('cbTab'); if (!cv || !G) return; const c = cv.getContext('2d'), s = cv.width / N, p = s / 8, piscar = Math.floor(Date.now() / 250) % 2;
    c.imageSmoothingEnabled = false;
    c.fillStyle = '#9bbc0f'; c.fillRect(0, 0, cv.width, cv.height);
    c.fillStyle = '#8bac0f'; for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) if ((x + y) % 2) c.fillRect(x * s, y * s, s, s);
    if (G.comida) { if (G.comida.ouro) sprite(c, 'e', G.comida.x, G.comida.y, s, piscar); else sprite(c, 'm', G.comida.x, G.comida.y, s, 0); }
    G.cobra.forEach((q, i) => {
        const x = q.x * s, y = q.y * s;
        c.fillStyle = '#0f380f'; c.fillRect(x, y, s, s);
        c.fillStyle = i === 0 ? '#306230' : '#306230'; c.fillRect(x + p, y + p, s - 2 * p, s - 2 * p);
        if (i > 0) { c.fillStyle = '#8bac0f'; c.fillRect(x + 3 * p, y + 3 * p, 2 * p, 2 * p); }
    });
    const h = G.cobra[0], hx = h.x * s, hy = h.y * s, d = G.dir; c.fillStyle = '#9bbc0f';
    if (d.x) { const ex = d.x > 0 ? 5 : 1; c.fillRect(hx + ex * p, hy + 2 * p, 2 * p, 2 * p); c.fillRect(hx + ex * p, hy + 4 * p, 2 * p, 2 * p); }
    else { const ey = d.y > 0 ? 5 : 1; c.fillRect(hx + 2 * p, hy + ey * p, 2 * p, 2 * p); c.fillRect(hx + 4 * p, hy + ey * p, 2 * p, 2 * p); }
    if (G.pausa) { c.fillStyle = 'rgba(15,56,15,.75)'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = '#9bbc0f'; c.font = "16px 'Press Start 2P','Courier New',monospace"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PAUSA', cv.width / 2, cv.height / 2); }
}
function pausar() { if (!G || G.fim) return; G.pausa = !G.pausa; const b = $('cbPausa'); if (b) b.textContent = G.pausa ? '▶' : '⏸'; if (!G.pausa) G.ult = performance.now(); desenhar(); }
function fimJogo(venceu) {
    G.fim = true; parar(); tom(180, .35, .07); desenhar();
    const rec = ls.get('cobRec', {}), novo = G.pts > (rec[cfg.dif] || 0); if (novo) { rec[cfg.dif] = G.pts; ls.set('cobRec', rec); }
    const est = G.comidas >= 30 ? '⭐⭐⭐' : G.comidas >= 15 ? '⭐⭐' : G.comidas >= 5 ? '⭐' : '💪';
    setTimeout(() => {
        if (tela !== 'jogo') return; tela = 'fim';
        box.innerHTML = `<h1>${venceu ? '🏆 Tabuleiro cheio!' : 'Fim de jogo!'}</h1><div class="cb-est">${est}</div>
        <div class="cb-res"><b>${G.pts} pontos</b><p>${G.comidas} maçãs · tamanho ${G.cobra.length}</p>${novo ? '<p><b>🏆 Novo recorde!</b></p>' : `<p>Recorde: ${rec[cfg.dif] || 0}</p>`}</div>
        <button type="button" class="cb-btn big" data-a="jogar">🔁 Jogar de novo</button><button type="button" class="cb-btn sec" data-a="menu">Mudar dificuldade</button><button type="button" class="cb-btn sec" data-a="hub">Voltar ao menu inicial</button>`;
    }, 700);
}
box.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, v = b.dataset.v;
    if (a === 'dif') { cfg.dif = v; ls.set('cobCfg', cfg); menu(); }
    else if (a === 'jogar') jogar();
    else if (a === 'menu') menu();
    else if (a === 'hub') { parar(); mostrarTela('telaCelularVelho'); }
    else if (a === 'sair') { if (G && !G.fim) G.pausa = true; if (confirm('Sair da partida? A pontuação será perdida.')) menu(); else if (G && !G.fim) { G.pausa = false; G.ult = performance.now(); } }
    else if (a === 'pausa') pausar();
    else if (a === 'dir') virar(v);
});
document.addEventListener('keydown', e => {
    if (ov.classList.contains('escondido') || tela !== 'jogo' || !G || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r', W: 'u', S: 'd', A: 'l', D: 'r' }[e.key];
    if (k) { e.preventDefault(); virar(k); } else if (e.key === ' ') { e.preventDefault(); pausar(); }
});
const bt = $('btnHubCobrinha'); if (bt) bt.onclick = () => { JOGO = null; mostrarTela('telaCobrinha'); menu(); };
})();
