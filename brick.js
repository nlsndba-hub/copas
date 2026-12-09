// QUEBRA-BLOCOS — estilo "ping-pong" de celular antigo (tela própria #telaBrick, mesma identidade visual da Cobrinha).
// Física: bola em passos curtos (sem atravessar blocos), colisão círculo×retângulo, rebatida na raquete por posição/ângulo, power-ups, fileiras novas descendo.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const W = 240, H = 320, BW = 30, BH = 12, COLS = 8, PY = 300, PH = 6, BR = 4, TOP = 6;
const DIF = { facil: { n: 'Fácil', v: 170, push: 14, m: 1 }, normal: { n: 'Normal', v: 215, push: 10, m: 1.5 }, dificil: { n: 'Difícil', v: 260, push: 7, m: 2 } };
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
let cfg = Object.assign({ dif: 'normal' }, ls.get('bkCfg', {})); if (!DIF[cfg.dif]) cfg.dif = 'normal';
let G = null, raf = 0, tela = 'menu', teclas = {};

const css = document.createElement('style');
css.textContent = `
#telaBrick{background:#0f380f;align-items:flex-start}
.bk-caixa{--px:'Press Start 2P','Courier New',monospace;width:min(480px,100%);margin:auto;color:#9bbc0f;display:flex;flex-direction:column;gap:12px;font-family:var(--px)}
.bk-caixa *{font-family:var(--px)!important;border-radius:0!important}
.bk-caixa h1{margin:4px 0;text-align:center;font-size:20px;color:#9bbc0f;text-shadow:3px 3px 0 #306230;letter-spacing:1px}
.bk-sub{text-align:center;margin:0;color:#8bac0f;font-size:9px;line-height:1.7}
.bk-btn{font-size:10px;color:#9bbc0f;border:4px solid #9bbc0f;padding:10px 6px;background:#0f380f;cursor:pointer;box-shadow:4px 4px 0 #306230;text-transform:uppercase;touch-action:none;-webkit-tap-highlight-color:transparent}
.bk-btn:active,.bk-btn.p{transform:translate(3px,3px);box-shadow:1px 1px 0 #306230}
.bk-btn.on{background:#9bbc0f;color:#0f380f}.bk-btn small{display:block;margin-top:6px;font-size:7px;opacity:.85}
.bk-seg{display:flex;gap:10px}.bk-seg .bk-btn{flex:1}
.bk-btn.sec{border-color:#8bac0f;color:#8bac0f}.bk-btn.big{padding:16px;font-size:13px;background:#9bbc0f;color:#0f380f;border-color:#cadc9f}
.bk-topo{display:flex;align-items:center;gap:8px;justify-content:space-between;font-size:10px}
.bk-topo span{background:#306230;color:#cadc9f;padding:7px 8px;font-size:9px}
.bk-moldura{position:relative;border:6px solid #9bbc0f;box-shadow:0 0 0 4px #306230,6px 6px 0 4px #071f07;background:#9bbc0f}
.bk-moldura::after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(15,56,15,.10) 0 2px,transparent 2px 4px)}
.bk-tab{width:100%;aspect-ratio:3/4;display:block;image-rendering:pixelated;image-rendering:crisp-edges;touch-action:none}
.bk-ctl{display:flex;gap:10px;align-items:stretch}.bk-ctl .bk-btn{font-size:11px;padding:14px 8px;flex:0 0 28%}
.bk-joy{flex:1;position:relative;height:64px;background:#306230;border:4px solid #8bac0f;touch-action:none;-webkit-user-select:none;user-select:none;border-radius:32px!important}
.bk-joy::before{content:'◀';position:absolute;left:10px;top:50%;transform:translateY(-50%);font-size:12px;color:#8bac0f}.bk-joy::after{content:'▶';position:absolute;right:10px;top:50%;transform:translateY(-50%);font-size:12px;color:#8bac0f}
.bk-knob{position:absolute;top:50%;left:50%;width:48px;height:48px;margin:-24px 0 0 -24px;background:#9bbc0f;border:4px solid #cadc9f;box-shadow:0 3px 0 #071f07;pointer-events:none;border-radius:50%!important}
.bk-res{background:#306230;border:4px solid #9bbc0f;padding:14px;text-align:center;font-size:10px;line-height:2;color:#cadc9f}.bk-res p{margin:4px 0}
.bk-est{font-size:28px;text-align:center}
@media(pointer:coarse){.bk-moldura{width:min(100%,calc((100vh - 400px) * .75));min-width:230px;align-self:center}}
@media(hover:hover) and (pointer:fine){.bk-moldura{width:min(100%,calc((100vh - 330px) * .75));min-width:230px;align-self:center}}`;
document.head.appendChild(css);
const ov = document.createElement('div'); ov.id = 'telaBrick'; ov.className = 'tela-overlay escondido';
ov.innerHTML = '<div class="bk-caixa" id="bkCaixa"></div>'; document.body.appendChild(ov);
if (typeof TELAS !== 'undefined' && !TELAS.includes('telaBrick')) TELAS.push('telaBrick');
const box = $('bkCaixa');

let AC = null;
function tom(f, d = .06, v = .04, t = 'square') { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; o.type = t; g.gain.value = v; o.connect(g); g.connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d); o.stop(AC.currentTime + d); } catch (e) {} }

function parar() { cancelAnimationFrame(raf); raf = 0; if (G) G.on = false; }
function menu() {
    parar(); tela = 'menu';
    const rec = ls.get('bkRec', {}), difs = Object.entries(DIF).map(([k, d]) => `<button type="button" class="bk-btn${cfg.dif === k ? ' on' : ''}" data-a="dif" data-v="${k}">${d.n}<small>×${d.m} pontos</small></button>`).join('');
    box.innerHTML = `<div class="bk-topo"><button type="button" class="bk-btn sec" data-a="hub"><i class="fas fa-arrow-left"></i> Menu</button><span>🏆 Recorde: ${rec[cfg.dif] || 0}</span></div>
    <h1>QUEBRA-BLOCOS</h1><p class="bk-sub">Rebata a bola com a raquete e quebre os blocos. Novas fileiras descem com o tempo: não deixe chegar na raquete! Pegue as cápsulas: W alarga, M multiplica as bolas, S desacelera.</p>
    <div class="bk-seg">${difs}</div><button type="button" class="bk-btn big" data-a="jogar">▶ Jogar</button>
    <p class="bk-sub">Arraste o dedo (ou mouse) no tabuleiro, use o analógico na tela (quanto mais para o lado, mais rápido) ou as setas/A/D. Toque, clique ou Espaço lança a bola. P pausa.</p>`;
}
function linha(nivel) {
    const r = [], hp2 = Math.min(.45, .08 + nivel * .05), gap = Math.floor(Math.random() * COLS);
    for (let c = 0; c < COLS; c++) if (c !== gap || Math.random() < .5) r.push({ c, hp: Math.random() < hp2 ? 2 : 1 });
    return r;
}
function novoJogo() {
    G = { blocos: [], bolas: [], caps: [], parts: [], px: W / 2, alvo: W / 2, pw: 44, pwT: 0, lentoT: 0, vidas: 3, pts: 0, nivel: 1, quebrados: 0, push: 0, joy: 0, pausa: false, fim: false, on: true, ult: 0, flash: 0, ini: DIF[cfg.dif].v };
    for (let r = 0; r < 5; r++) linha(1).forEach(b => G.blocos.push({ c: b.c, r, hp: b.hp }));
    prender();
}
function prender() { G.bolas = [{ x: G.px, y: PY - BR - 1, vx: 0, vy: 0, presa: true }]; }
function jogar() {
    ls.set('bkCfg', cfg); parar(); novoJogo(); tela = 'jogo';
    box.innerHTML = `<div class="bk-topo"><button type="button" class="bk-btn sec" data-a="sair">✕</button><b>BLOCOS</b><span id="bkInfo">⭐ 0 ♥3</span><button type="button" class="bk-btn sec" data-a="pausa" id="bkPausa">⏸</button></div>
    <div class="bk-moldura"><canvas id="bkTab" class="bk-tab" width="${W}" height="${H}"></canvas></div>
    <div class="bk-ctl"><div class="bk-joy" id="bkJoy"><div class="bk-knob" id="bkKnob"></div></div><button type="button" class="bk-btn" data-a="lancar">Lançar</button></div>`;
    const jy = $('bkJoy'), kn = $('bkKnob'); let jid = null;
    const mj = e => { const r = jy.getBoundingClientRect(), R = r.width / 2 - 8; let d = (e.clientX - (r.left + r.width / 2)) / R; d = Math.max(-1, Math.min(1, d)); G.joy = Math.abs(d) < .06 ? 0 : Math.sign(d) * Math.pow(Math.abs(d), .8); kn.style.transform = `translateX(${d * R}px)`; };
    const sj = () => { jid = null; if (G) G.joy = 0; kn.style.transform = ''; };
    jy.addEventListener('pointerdown', e => { e.preventDefault(); jid = e.pointerId; try { jy.setPointerCapture(jid); } catch (x) {} mj(e); lancar(); });
    jy.addEventListener('pointermove', e => { if (e.pointerId === jid) mj(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => jy.addEventListener(t, sj));
    const cv = $('bkTab'), mv = e => { const r = cv.getBoundingClientRect(); G.alvo = (e.clientX - r.left) / r.width * W; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); mv(e); lancar(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons || e.pressure) mv(e); });
    G.ult = performance.now(); raf = requestAnimationFrame(loop); desenhar();
}
function lancar() {
    if (!G || G.fim || G.pausa) return;
    G.bolas.forEach(b => { if (b.presa) { b.presa = false; const a = -Math.PI / 2 + (Math.random() - .5) * .7, v = vel(); b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; tom(500, .05); } });
}
const vel = () => (G.ini + Math.min(110, G.nivel * 9 + G.quebrados * .6)) * (G.lentoT > 0 ? .7 : 1);
function info() { const e = $('bkInfo'); if (e) e.textContent = `⭐ ${G.pts} ♥${G.vidas}`; }
function loop(t) {
    if (!G || !G.on) return; raf = requestAnimationFrame(loop);
    let dt = Math.min(.05, (t - G.ult) / 1000); G.ult = t;
    if (!G.pausa && !G.fim) passo(dt);
    desenhar();
}
function pushLinha() {
    G.blocos.forEach(b => b.r++); linha(G.nivel).forEach(b => G.blocos.push({ c: b.c, r: 0, hp: b.hp })); G.push = 0; tom(130, .12, .05);
    const lim = Math.floor((PY - 14 - TOP) / BH); if (G.blocos.some(b => b.r >= lim)) fimJogo();
}
function passo(dt) {
    const dir = (teclas.r ? 1 : 0) - (teclas.l ? 1 : 0), VM = 620 * dt;
    if (dir) { G.px += dir * VM; G.alvo = G.px; } else if (G.joy) { G.px += G.joy * VM * 1.15; G.alvo = G.px; }
    else { const dx = G.alvo - G.px; G.px += Math.max(-VM * 2, Math.min(VM * 2, dx)); }
    G.px = Math.max(G.pw / 2, Math.min(W - G.pw / 2, G.px)); G.alvo = Math.max(G.pw / 2, Math.min(W - G.pw / 2, G.alvo));
    if (G.pwT > 0 && (G.pwT -= dt) <= 0) G.pw = 44; if (G.lentoT > 0) G.lentoT -= dt;
    const alvoW = G.pwT > 0 ? 70 : 44; G.pw += (alvoW - G.pw) * Math.min(1, dt * 10);
    G.push += dt; const pi = DIF[cfg.dif].push * (G.bolas.some(b => !b.presa) ? 1 : 1e9);
    if (G.push >= pi || (G.blocos.length < COLS * 1.5 && G.bolas.some(b => !b.presa))) pushLinha();
    if (G.fim) return;
    G.bolas.forEach(b => { if (b.presa) { b.x = G.px; b.y = PY - BR - 1; } });
    for (const b of G.bolas) { if (b.presa) continue; const sp = Math.hypot(b.vx, b.vy), alvoV = vel(), k = alvoV / (sp || 1), kk = 1 + (k - 1) * Math.min(1, dt * 3); b.vx *= kk; b.vy *= kk; moverBola(b, dt); }
    G.bolas = G.bolas.filter(b => b.y - BR < H + 4);
    if (!G.bolas.length) { G.vidas--; tom(150, .3, .06); G.pwT = 0; G.flash = 1; if (G.vidas <= 0) { info(); return fimJogo(); } prender(); info(); }
    G.caps.forEach(c => c.y += 70 * dt);
    G.caps = G.caps.filter(c => {
        if (c.y + 5 >= PY && c.y - 5 <= PY + PH && Math.abs(c.x - G.px) <= G.pw / 2 + 5) { pegar(c.t); return false; }
        return c.y < H + 8;
    });
    G.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.t -= dt; }); G.parts = G.parts.filter(p => p.t > 0);
}
function pegar(t) {
    G.pts += Math.round(25 * DIF[cfg.dif].m); tom(880, .08, .05);
    if (t === 'W') G.pwT = 12;
    else if (t === 'S') G.lentoT = 10;
    else if (t === 'M') { const base = G.bolas.filter(b => !b.presa); const novas = []; base.forEach(b => [-.5, .5].forEach(a => { const c = Math.cos(a), s = Math.sin(a); novas.push({ x: b.x, y: b.y, vx: b.vx * c - b.vy * s, vy: b.vx * s + b.vy * c }); })); G.bolas.push(...novas.slice(0, 4)); if (G.bolas.length > 6) G.bolas.length = 6; }
    info();
}
function moverBola(b, dt) {
    const dist = Math.hypot(b.vx, b.vy) * dt, n = Math.max(1, Math.ceil(dist / 2)), h = dt / n;
    for (let i = 0; i < n; i++) {
        b.x += b.vx * h; b.y += b.vy * h;
        if (b.x < BR) { b.x = BR; b.vx = Math.abs(b.vx); tom(300, .03, .03); } else if (b.x > W - BR) { b.x = W - BR; b.vx = -Math.abs(b.vx); tom(300, .03, .03); }
        if (b.y < BR) { b.y = BR; b.vy = Math.abs(b.vy); tom(300, .03, .03); }
        // raquete
        if (b.vy > 0 && b.y + BR >= PY && b.y + BR <= PY + PH + 4 && b.x >= G.px - G.pw / 2 - BR && b.x <= G.px + G.pw / 2 + BR) {
            const rel = Math.max(-1, Math.min(1, (b.x - G.px) / (G.pw / 2 + BR))), a = rel * 1.05, sp = Math.hypot(b.vx, b.vy);
            b.vx = Math.sin(a) * sp; b.vy = -Math.cos(a) * sp; b.y = PY - BR; tom(420, .05, .04);
        }
        // blocos (um por passo)
        const c0 = Math.floor((b.x - BR) / BW), c1 = Math.floor((b.x + BR) / BW), r0 = Math.floor((b.y - BR - TOP) / BH), r1 = Math.floor((b.y + BR - TOP) / BH);
        if (r1 < 0 || r0 >= 30) continue;
        for (const bl of G.blocos) {
            if (bl.c < c0 || bl.c > c1 || bl.r < r0 || bl.r > r1) continue;
            const x0 = bl.c * BW, y0 = TOP + bl.r * BH, nx = Math.max(x0, Math.min(b.x, x0 + BW)), ny = Math.max(y0, Math.min(b.y, y0 + BH));
            let dx = b.x - nx, dy = b.y - ny, d2 = dx * dx + dy * dy;
            if (d2 >= BR * BR) continue;
            if (d2 === 0) { const ex = Math.min(b.x - x0, x0 + BW - b.x), ey = Math.min(b.y - y0, y0 + BH - b.y); if (ex < ey) { dx = b.x < x0 + BW / 2 ? -1 : 1; dy = 0; } else { dy = b.y < y0 + BH / 2 ? -1 : 1; dx = 0; } }
            const d = Math.hypot(dx, dy) || 1, nxn = dx / d, nyn = dy / d, dot = b.vx * nxn + b.vy * nyn;
            if (dot < 0) { b.vx -= 2 * dot * nxn; b.vy -= 2 * dot * nyn; }
            b.x = nx + nxn * (BR + .05); b.y = ny + nyn * (BR + .05);
            if (Math.abs(b.vy) < 25) b.vy = b.vy < 0 ? -25 : 25;
            acertar(bl); break;
        }
    }
}
function acertar(bl) {
    bl.hp--; if (bl.hp > 0) { tom(260, .05, .04); G.flash = 0; return; }
    G.blocos.splice(G.blocos.indexOf(bl), 1); G.quebrados++; G.pts += Math.round(10 * DIF[cfg.dif].m); tom(560 + Math.random() * 120, .06, .04);
    const cx = bl.c * BW + BW / 2, cy = TOP + bl.r * BH + BH / 2;
    for (let i = 0; i < 6; i++) G.parts.push({ x: cx, y: cy, vx: (Math.random() - .5) * 110, vy: -Math.random() * 90, t: .45 + Math.random() * .2 });
    if (Math.random() < .12) G.caps.push({ x: cx, y: cy, t: 'WMS'[Math.floor(Math.random() * 3)] });
    if (G.quebrados % 25 === 0) { G.nivel++; G.pts += 50; tom(900, .15, .05); }
    info();
}
function desenhar() {
    const cv = $('bkTab'); if (!cv || !G) return; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    c.fillStyle = '#9bbc0f'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#8bac0f'; for (let y = 0; y < H; y += 16) for (let x = (y / 16 % 2) * 16; x < W; x += 32) c.fillRect(x, y, 16, 16);
    c.fillStyle = '#306230'; c.fillRect(0, PY + PH + 6, W, 1);
    for (const b of G.blocos) {
        const x = b.c * BW, y = TOP + b.r * BH;
        c.fillStyle = '#0f380f'; c.fillRect(x, y, BW, BH);
        c.fillStyle = b.hp > 1 ? '#0f380f' : '#306230'; c.fillRect(x + 1, y + 1, BW - 2, BH - 2);
        c.fillStyle = b.hp > 1 ? '#8bac0f' : '#9bbc0f'; c.fillRect(x + 2, y + 2, BW - 4, 2); c.fillRect(x + 2, y + 2, 2, BH - 4);
        if (b.hp > 1) { c.fillStyle = '#9bbc0f'; c.fillRect(x + 6, y + 5, BW - 12, 2); }
    }
    for (const p of G.parts) { c.fillStyle = '#0f380f'; c.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }
    for (const k of G.caps) { c.fillStyle = '#0f380f'; c.fillRect(k.x - 7, k.y - 6, 14, 12); c.fillStyle = '#9bbc0f'; c.font = "8px 'Press Start 2P','Courier New',monospace"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k.t, k.x, k.y + 1); }
    const pw = G.pw; c.fillStyle = '#0f380f'; c.fillRect(G.px - pw / 2 - 1, PY - 1, pw + 2, PH + 2); c.fillStyle = '#306230'; c.fillRect(G.px - pw / 2, PY, pw, PH); c.fillStyle = '#8bac0f'; c.fillRect(G.px - pw / 2 + 2, PY + 1, pw - 4, 1);
    for (const b of G.bolas) { c.fillStyle = '#0f380f'; c.fillRect(Math.round(b.x) - BR, Math.round(b.y) - BR + 1, BR * 2, BR * 2 - 2); c.fillRect(Math.round(b.x) - BR + 1, Math.round(b.y) - BR, BR * 2 - 2, BR * 2); }
    c.fillStyle = '#0f380f'; c.font = "8px 'Press Start 2P','Courier New',monospace"; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    if (G.pwT > 0 || G.lentoT > 0) { c.textAlign = 'right'; c.fillText((G.pwT > 0 ? 'W' : '') + (G.lentoT > 0 ? 'S' : ''), W - 4, H - 4); }
    if (G.bolas.length && G.bolas[0].presa && !G.pausa && !G.fim) { c.textAlign = 'center'; c.fillText('TOQUE PARA LANCAR', W / 2, PY - 24); }
    if (G.pausa) { c.fillStyle = 'rgba(15,56,15,.75)'; c.fillRect(0, 0, W, H); c.fillStyle = '#9bbc0f'; c.font = "16px 'Press Start 2P','Courier New',monospace"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PAUSA', W / 2, H / 2); }
}
function pausar() { if (!G || G.fim) return; G.pausa = !G.pausa; const b = $('bkPausa'); if (b) b.textContent = G.pausa ? '▶' : '⏸'; G.ult = performance.now(); }
function fimJogo() {
    G.fim = true; parar(); tom(180, .4, .07); desenhar();
    const rec = ls.get('bkRec', {}), novo = G.pts > (rec[cfg.dif] || 0); if (novo) { rec[cfg.dif] = G.pts; ls.set('bkRec', rec); }
    const est = G.quebrados >= 100 ? '⭐⭐⭐' : G.quebrados >= 50 ? '⭐⭐' : G.quebrados >= 20 ? '⭐' : '💪';
    setTimeout(() => {
        if (tela !== 'jogo') return; tela = 'fim';
        box.innerHTML = `<h1>Fim de jogo!</h1><div class="bk-est">${est}</div>
        <div class="bk-res"><b>${G.pts} pontos</b><p>${G.quebrados} blocos · nível ${G.nivel}</p>${novo ? '<p><b>🏆 Novo recorde!</b></p>' : `<p>Recorde: ${rec[cfg.dif] || 0}</p>`}</div>
        <button type="button" class="bk-btn big" data-a="jogar">🔁 Jogar de novo</button><button type="button" class="bk-btn sec" data-a="menu">Mudar dificuldade</button><button type="button" class="bk-btn sec" data-a="hub">Voltar ao menu</button>`;
    }, 700);
}
box.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, v = b.dataset.v;
    if (a === 'dif') { cfg.dif = v; ls.set('bkCfg', cfg); menu(); }
    else if (a === 'jogar') jogar();
    else if (a === 'menu') menu();
    else if (a === 'hub') { parar(); mostrarTela('telaCelularVelho'); }
    else if (a === 'lancar') lancar();
    else if (a === 'sair') { if (G && !G.fim) G.pausa = true; if (confirm('Sair da partida? A pontuação será perdida.')) menu(); else if (G && !G.fim) { G.pausa = false; G.ult = performance.now(); } }
    else if (a === 'pausa') pausar();
});
const KM = { ArrowLeft: 'l', ArrowRight: 'r', a: 'l', A: 'l', d: 'r', D: 'r' };
document.addEventListener('keydown', e => {
    if (ov.classList.contains('escondido') || tela !== 'jogo' || !G || e.ctrlKey || e.metaKey || e.altKey) return;
    if (KM[e.key]) { e.preventDefault(); teclas[KM[e.key]] = 1; } else if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); lancar(); } else if (e.key === 'p' || e.key === 'P') pausar();
});
document.addEventListener('keyup', e => { if (KM[e.key]) teclas[KM[e.key]] = 0; });
const bt = $('btnHubBrick'); if (bt) bt.onclick = () => { JOGO = null; mostrarTela('telaBrick'); menu(); };
})();
