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
#telaCobrinha{background:radial-gradient(#1b5e20,#0a2a0e);align-items:flex-start}
.cb-caixa{width:min(520px,100%);margin:auto;color:#fff;display:flex;flex-direction:column;gap:10px}
.cb-caixa h1{margin:4px 0;text-align:center}.cb-sub{text-align:center;margin:0;color:#cfe8d2;font-size:14px}
.cb-chip,.cb-btn{font:inherit;color:#fff;border:2px solid #c8a64b;border-radius:10px;padding:10px 8px;background:rgba(0,0,0,.35);cursor:pointer;font-weight:bold}
.cb-chip.on{background:linear-gradient(135deg,#2e7d32,#174a1b);box-shadow:0 0 10px rgba(231,196,92,.5)}
.cb-chip small{display:block;font-weight:normal;color:#e7c45c;font-size:11px}
.cb-seg{display:flex;gap:8px}.cb-seg .cb-chip{flex:1}
.cb-btn{background:#2e7d32;border-color:#8fd19e}.cb-btn.sec{background:#3a3a3a;border-color:#777}.cb-btn.big{padding:14px;font-size:18px;background:linear-gradient(135deg,#e7c45c,#b8912c);color:#1a1200;border-color:#fff3c4}
.cb-topo{display:flex;align-items:center;gap:8px;justify-content:space-between;font-weight:bold}
.cb-topo span{background:rgba(0,0,0,.4);border-radius:8px;padding:4px 8px;font-size:14px}
.cb-tab{width:100%;aspect-ratio:1;border:3px solid #c8a64b;border-radius:12px;background:#0d3b12;touch-action:none;display:block;box-shadow:0 0 14px rgba(0,0,0,.5)}
.cb-pad{display:grid;grid-template-columns:repeat(3,64px);grid-template-rows:repeat(2,52px);gap:6px;justify-content:center}
.cb-pad button{font-size:22px;padding:0}.cb-pad .u{grid-column:2}.cb-pad .l{grid-column:1;grid-row:2}.cb-pad .d{grid-column:2;grid-row:2}.cb-pad .r{grid-column:3;grid-row:2}
.cb-res{background:rgba(0,0,0,.4);border:1px solid #c8a64b;border-radius:12px;padding:12px;text-align:center}.cb-res p{margin:4px 0}
.cb-est{font-size:34px;text-align:center}
@media(max-height:700px){.cb-pad{grid-template-rows:repeat(2,42px)}}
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
    <h1>🐍 Cobrinha</h1><p class="cb-sub">Coma as maçãs sem bater nas paredes nem em você mesma. A maçã dourada ⭐ vale mais e some rápido.</p>
    <div class="cb-seg">${difs}</div><button type="button" class="cb-btn big" data-a="jogar">▶ Jogar</button>
    <p class="cb-sub">Setas ou WASD no teclado; no celular, deslize o dedo no tabuleiro ou use os botões. Espaço pausa.</p>`;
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
    box.innerHTML = `<div class="cb-topo"><button type="button" class="cb-btn sec" data-a="sair">✕</button><b>🐍 Cobrinha</b><span id="cbPts">⭐ 0</span><button type="button" class="cb-btn sec" data-a="pausa" id="cbPausa">⏸</button></div>
    <canvas id="cbTab" class="cb-tab" width="400" height="400"></canvas>
    <div class="cb-pad"><button type="button" class="cb-btn u" data-a="dir" data-v="u">▲</button><button type="button" class="cb-btn l" data-a="dir" data-v="l">◀</button><button type="button" class="cb-btn d" data-a="dir" data-v="d">▼</button><button type="button" class="cb-btn r" data-a="dir" data-v="r">▶</button></div>`;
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
        const ouro = G.comida.ouro; G.comidas++; if (!ouro && G.comidas % 5 !== 0) G.ouroFeito = false;
        G.pts += Math.round((ouro ? 50 : 10) * DIF[cfg.dif].m); G.flash = 6; tom(ouro ? 900 : 620, .09);
        const el = $('cbPts'); if (el) el.textContent = '⭐ ' + G.pts;
        G.comida = novaComida(); if (!G.comida) return fimJogo(true);
    } else G.cobra.pop();
}
function desenhar() {
    const cv = $('cbTab'); if (!cv || !G) return; const c = cv.getContext('2d'), s = cv.width / N;
    c.fillStyle = '#0d3b12'; c.fillRect(0, 0, cv.width, cv.height);
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) if ((x + y) % 2) { c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(x * s, y * s, s, s); }
    c.font = Math.floor(s * .85) + 'px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (G.comida) c.fillText(G.comida.ouro ? '⭐' : '🍎', (G.comida.x + .5) * s, (G.comida.y + .55) * s);
    G.cobra.forEach((p, i) => {
        c.fillStyle = i === 0 ? '#e7c45c' : (i % 2 ? '#43a047' : '#2e7d32');
        c.beginPath(); c.roundRect ? c.roundRect(p.x * s + 1, p.y * s + 1, s - 2, s - 2, i === 0 ? 8 : 5) : c.rect(p.x * s + 1, p.y * s + 1, s - 2, s - 2); c.fill();
    });
    const h = G.cobra[0], o = [[-.2, -.15], [.2, -.15]];
    c.fillStyle = '#1a1200'; o.forEach(([a, b]) => { const dx = G.dir.x, dy = G.dir.y; c.beginPath(); c.arc((h.x + .5 + a * (dy ? 1 : 0) + dx * .2 + (dx ? 0 : 0)) * s, (h.y + .5 + b * (dx ? 1 : 0) + dy * .2 + (dy ? 0 : -0)) * s, s * .07, 0, 7); c.fill(); });
    if (G.pausa) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = '#fff'; c.font = 'bold 34px sans-serif'; c.fillText('⏸ Pausado', cv.width / 2, cv.height / 2); }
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
    else if (a === 'hub') { parar(); mostrarTela('telaHub'); }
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
