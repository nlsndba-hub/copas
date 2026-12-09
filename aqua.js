// ARGOLINHAS D'ÁGUA — brinquedo clássico de jatos (tela própria #telaAqua, em "Jogos antigos").
// Física: passo fixo de 1/120 s; meio líquido (arrasto + empuxo) que muda na superfície; jatos cônicos com perfil gaussiano, turbulência e torque;
// argolas-disco que giram e se achatam ao afundar; colisões argola×argola, paredes inclinadas e pinos; encaixe só se a argola cair achatada e centrada no pino.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const W = 300, H = 340, SURF = 46, FLOOR = H - 12, R = 15, RC = 11.5, PEGR = 3.5, TH = 6.5, DT = 1 / 120;
const DIF = { facil: { n: 'Fácil', q: 8, tol: 9, A: 1000 }, normal: { n: 'Normal', q: 12, tol: 7, A: 900 }, dificil: { n: 'Difícil', q: 14, tol: 5.5, A: 820 } };
const PEGS = [{ x: 100, top: 205, v: 10 }, { x: 150, top: 108, v: 30 }, { x: 200, top: 178, v: 20 }];
const JETS = [{ x: 54, a: .16, k: 'l' }, { x: 246, a: -.16, k: 'r' }];
const CORES = ['#e53935', '#1e40d8', '#2e9e3a', '#fdd835', '#e53935', '#1e40d8', '#2e9e3a', '#fdd835'];
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
let cfg = Object.assign({ dif: 'normal', tilt: true }, ls.get('aqCfg', {})); if (!DIF[cfg.dif]) cfg.dif = 'normal';
let G = null, raf = 0, tela = 'menu', teclas = { l: 0, r: 0 };
// INCLINAÇÃO DO CELULAR: as argolas soltas escorregam para o lado em que o aparelho foi inclinado.
let tilt = 0, tiltAlvo = 0, tiltOuvindo = false;
function ouvirTilt() {
    if (tiltOuvindo) return;
    const ligar = () => { tiltOuvindo = true; window.addEventListener('deviceorientation', e => {
        if (e.gamma == null) return; const ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
        if (ang === 90 || ang === 270 || ang === -90) { tiltAlvo = 0; return; }
        let d = Math.max(-45, Math.min(45, ang === 180 ? -e.gamma : e.gamma)); if (Math.abs(d) < 3) d = 0; tiltAlvo = Math.sin(d * Math.PI / 180);
    }); };
    try { if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') ligar(); }).catch(() => {}); else if ('DeviceOrientationEvent' in window) ligar(); } catch (e) {}
}
const wallL = y => 8 + Math.max(0, y) / H * 12, wallR = y => W - wallL(y);

const css = document.createElement('style');
css.textContent = `
#telaAqua{background:#0f380f;align-items:flex-start}
.aq-caixa{--px:'Press Start 2P','Courier New',monospace;width:min(480px,100%);margin:auto;color:#9bbc0f;display:flex;flex-direction:column;gap:12px;font-family:var(--px)}
.aq-caixa *{font-family:var(--px)!important}
.aq-caixa h1{margin:4px 0;text-align:center;font-size:18px;color:#9bbc0f;text-shadow:3px 3px 0 #306230;letter-spacing:1px;line-height:1.4}
.aq-sub{text-align:center;margin:0;color:#8bac0f;font-size:9px;line-height:1.7}
.aq-btn{font-size:10px;color:#9bbc0f;border:4px solid #9bbc0f;padding:10px 6px;background:#0f380f;cursor:pointer;box-shadow:4px 4px 0 #306230;text-transform:uppercase;border-radius:0}
.aq-btn:active{transform:translate(3px,3px);box-shadow:1px 1px 0 #306230}.aq-btn.on{background:#9bbc0f;color:#0f380f}.aq-btn small{display:block;margin-top:6px;font-size:7px;opacity:.85}
.aq-seg{display:flex;gap:10px}.aq-seg .aq-btn{flex:1}.aq-btn.sec{border-color:#8bac0f;color:#8bac0f}.aq-btn.big{padding:16px;font-size:13px;background:#9bbc0f;color:#0f380f;border-color:#cadc9f}
.aq-topo{display:flex;align-items:center;gap:8px;justify-content:space-between;font-size:10px}.aq-topo span{background:#306230;color:#cadc9f;padding:7px 8px;font-size:9px}
.aq-res{background:#306230;border:4px solid #9bbc0f;padding:14px;text-align:center;font-size:10px;line-height:2;color:#cadc9f}.aq-res p{margin:4px 0}.aq-est{font-size:28px;text-align:center}
.aq-toy{width:min(100%,calc((100vh - 330px) * .78));min-width:250px;align-self:center;position:relative;font-family:Arial,sans-serif}
.aq-toy *{font-family:Arial,sans-serif!important}
.aq-lid{height:26px;background:linear-gradient(#ff5a4d,#c62828);border-radius:16px 16px 4px 4px;box-shadow:inset 0 3px 0 rgba(255,255,255,.35),0 2px 0 #7f1212;position:relative}
.aq-lid::after{content:'';position:absolute;left:12%;top:-6px;width:16%;height:9px;background:#ffd600;border-radius:5px 5px 0 0;box-shadow:inset 0 2px 0 rgba(255,255,255,.5)}
.aq-vidro{position:relative;margin:0 5%;border:3px solid rgba(255,255,255,.55);border-top:0;border-bottom:0;background:#9ed6f0;line-height:0}
.aq-tab{width:100%;aspect-ratio:${W}/${H};display:block;touch-action:none}
.aq-base{background:linear-gradient(#ee3b30,#b71c1c);border-radius:6px 6px 22px 22px;padding:12px 16px 14px;box-shadow:inset 0 3px 0 rgba(255,255,255,.3),0 6px 0 #6d0e0e,0 10px 22px rgba(0,0,0,.6);display:flex;align-items:center;justify-content:space-between;gap:10px}
.aq-etq{flex:1;text-align:center;color:#ffd600;font-weight:900;font-style:italic;font-size:17px;letter-spacing:.5px;text-shadow:2px 2px 0 #1e40d8;background:linear-gradient(100deg,#e53935,#1e40d8 55%,#fdd835);padding:6px 4px;line-height:1.1}
.aq-etq small{display:block;font-size:8px;color:#fff;text-shadow:none;font-style:normal;letter-spacing:2px}
.aq-bot{width:68px;height:68px;border-radius:50%;border:5px solid #a01818;background:radial-gradient(circle at 35% 30%,#fff,#e8e8e8 60%,#bdbdbd);box-shadow:0 6px 0 #6d0e0e,inset 0 -4px 6px rgba(0,0,0,.2);touch-action:none;-webkit-tap-highlight-color:transparent;cursor:pointer;padding:0;flex:none;font-size:20px;color:#b71c1c}
.aq-bot.p{transform:translateY(5px);box-shadow:0 1px 0 #6d0e0e,inset 0 -2px 4px rgba(0,0,0,.25)}
.aq-ajuda{text-align:center;color:#8bac0f;font-size:8px;line-height:1.8}`;
document.head.appendChild(css);
const ov = document.createElement('div'); ov.id = 'telaAqua'; ov.className = 'tela-overlay escondido';
ov.innerHTML = '<div class="aq-caixa" id="aqCaixa"></div>'; document.body.appendChild(ov);
if (typeof TELAS !== 'undefined' && !TELAS.includes('telaAqua')) TELAS.push('telaAqua');
const box = $('aqCaixa');

let AC = null;
function tom(f, d = .1, v = .05, t = 'sine') { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; o.type = t; g.gain.value = v; o.connect(g); g.connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d); o.stop(AC.currentTime + d); } catch (e) {} }
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function parar() { cancelAnimationFrame(raf); raf = 0; if (G) G.on = false; }
function menu() {
    parar(); tela = 'menu';
    const rec = ls.get('aqRec', {}), difs = Object.entries(DIF).map(([k, d]) => `<button type="button" class="aq-btn${cfg.dif === k ? ' on' : ''}" data-a="dif" data-v="${k}">${d.n}<small>${d.q} argolas</small></button>`).join('');
    box.innerHTML = `<div class="aq-topo"><button type="button" class="aq-btn sec" data-a="hub"><i class="fas fa-arrow-left"></i> Menu</button><span>🏆 ${rec[cfg.dif] ? fmt(rec[cfg.dif]) : '--'}</span></div>
    <h1>ARGOLINHAS<br>D'ÁGUA</h1><p class="aq-sub">Aperte os dois botões para soltar jatos de água e empurrar as argolas para cima. Encaixe todas nos pinos — o do meio é o mais alto e vale mais!</p>
    <div class="aq-seg">${difs}</div><button type="button" class="aq-btn big" data-a="jogar">▶ Jogar</button>
    <p class="aq-sub">Segure os botões (ou toque rápido) para controlar a força. Incline o celular para as argolas soltas escorregarem (botão 📲 liga/desliga). Teclado: ← → ou Z X.</p>`;
}
function novo() {
    const d = DIF[cfg.dif], rings = [];
    for (let i = 0; i < d.q; i++) {
        let x, y, ok, t = 0;
        do { x = 40 + Math.random() * (W - 80); y = 190 + Math.random() * 120; ok = rings.every(r => Math.hypot(r.x - x, r.y - y) > RC * 2.1); } while (!ok && ++t < 80);
        rings.push({ id: i, x, y, vx: 0, vy: 0, th: Math.random() * Math.PI, wth: 0, cor: CORES[i % CORES.length], st: 0, peg: -1, slot: 0 });
    }
    G = { rings, pegs: PEGS.map(p => ({ ...p, n: 0 })), p: { l: 0, r: 0 }, bol: [], t: 0, tempo: 0, ac: 0, pts: 0, fim: false, on: true, ult: 0, d, onda: 0 };
}
function jogar() {
    ouvirTilt(); ls.set('aqCfg', cfg); parar(); novo(); tela = 'jogo';
    box.innerHTML = `<div class="aq-topo"><button type="button" class="aq-btn sec" data-a="sair">✕</button><span id="aqInfo">⏱ 0:00 · 0/${G.d.q}</span><button type="button" class="aq-btn sec${cfg.tilt ? ' on' : ''}" data-a="tilt" id="aqTilt" title="Inclinar o celular move as argolas">📲</button><button type="button" class="aq-btn sec" data-a="reiniciar">↻</button></div>
    <div class="aq-toy"><div class="aq-lid"></div><div class="aq-vidro"><canvas id="aqTab" class="aq-tab" width="${W * 2}" height="${H * 2}"></canvas></div>
    <div class="aq-base"><button type="button" class="aq-bot" data-k="l" aria-label="Jato esquerdo">💧</button><div class="aq-etq">Argolinhas<small>JOGO D'ÁGUA</small></div><button type="button" class="aq-bot" data-k="r" aria-label="Jato direito">💧</button></div></div>
    <p class="aq-ajuda">Pontos: pino alto 30 · médio 20 · baixo 10</p>`;
    box.querySelectorAll('button[data-k]').forEach(b => {
        const k = b.dataset.k, on = e => { e.preventDefault(); teclas[k] = 1; b.classList.add('p'); try { b.setPointerCapture(e.pointerId); } catch (x) {} }, off = () => { teclas[k] = 0; b.classList.remove('p'); };
        b.addEventListener('pointerdown', on); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, off));
    });
    G.ult = performance.now(); raf = requestAnimationFrame(loop);
}
function loop(t) {
    if (!G || !G.on) return; raf = requestAnimationFrame(loop);
    G.ac += Math.min(.05, (t - G.ult) / 1000); G.ult = t;
    while (G.ac >= DT) { G.ac -= DT; if (!G.fim) sim(DT); }
    desenhar();
}
function sim(dt) {
    G.t += dt; G.tempo += dt; tilt += (tiltAlvo - tilt) * Math.min(1, dt * 6);
    // pressão dos jatos: sobe rápido ao apertar, cai ao soltar
    for (const k of ['l', 'r']) { const alvo = teclas[k] ? 1 : 0; G.p[k] += (alvo - G.p[k]) * Math.min(1, dt * (alvo ? 9 : 5)); }
    const A = G.d.A, rs = G.rings, kd = 2.4;
    for (const r of rs) {
        if (r.st) { caida(r, dt); continue; }
        let ax = 0, ay = 0, at = 0;
        const sub = Math.max(0, Math.min(1, (r.y - SURF) / R)), g = 700 + (150 - 700) * sub, k = .05 + (kd - .05) * sub;
        ay += g; if (cfg.tilt) ax += tilt * 1100 * (.4 + .6 * sub);
        for (const j of JETS) {
            const p = G.p[j.k]; if (p < .02 || sub < .2) continue;
            const dx = r.x - j.x, dy = r.y - FLOOR, ux = Math.sin(j.a), uy = -Math.cos(j.a), al = dx * ux + dy * uy, pp = -dx * uy + dy * ux;
            if (al <= -10 || al > 330) continue;
            const prof = Math.pow(1 - Math.max(0, al) / 330, 1.3), w = 14 + .16 * Math.max(0, al), f = Math.exp(-(pp / w) * (pp / w)), a = A * p * prof * f;
            ax += ux * a + Math.sign(pp || 1) * Math.min(1, Math.abs(pp) / w) * .06 * a + Math.sin(G.t * 9 + r.id * 1.7 + al * .05) * .12 * a;
            ay += -Math.cos(j.a) * a + Math.cos(G.t * 7.3 + r.id * 2.3) * .2 * a;
            at += (pp / w) * a * .035 + Math.sin(G.t * 11 + r.id) * a * .012;
        }
        r.vx += (ax - k * r.vx) * dt; r.vy += (ay - k * r.vy) * dt;
        r.wth += (at - Math.sin(2 * r.th) * (3 + 5 * sub) - r.wth * (1 + 2 * sub)) * dt; r.th += r.wth * dt;
        r.x += r.vx * dt; r.y += r.vy * dt;
        if (r.y < RC) { r.y = RC; r.vy = Math.abs(r.vy) * .3; }
        if (r.y > FLOOR - 4) { r.y = FLOOR - 4; r.vy = -Math.abs(r.vy) * .15; r.vx *= 1 - 3 * dt; }
        const l = wallL(r.y) + RC, rr = wallR(r.y) - RC;
        if (r.x < l) { r.x = l; r.vx = Math.abs(r.vx) * .3; } else if (r.x > rr) { r.x = rr; r.vx = -Math.abs(r.vx) * .3; }
    }
    // argola × argola
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
        const a = rs[i], b = rs[j]; if (a.st || b.st) continue;
        let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = RC * 1.7;
        if (d < m && d > 1e-4) {
            const nx = dx / d, ny = dy / d, o = (m - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
            const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (vn < 0) { const im = -1.2 * vn / 2; a.vx -= nx * im; a.vy -= ny * im; b.vx += nx * im; b.vy += ny * im; a.wth -= vn * .02; b.wth += vn * .02; }
        }
    }
    // pinos
    for (const r of rs) {
        if (r.st) continue;
        G.pegs.forEach((p, i) => {
            const dx = r.x - p.x, flat = Math.abs(Math.sin(r.th)) < .5, alinh = Math.abs(dx) < G.d.tol;
            if (flat && alinh && r.y > p.top - 32) {
                if (r.y > p.top + 5 && r.vy >= 0 && r.y < FLOOR - 4 - p.n * TH + 40) return captura(r, i);
                return;
            }
            const cy = Math.max(p.top, Math.min(FLOOR, r.y)), ddx = r.x - p.x, ddy = r.y - cy, d = Math.hypot(ddx, ddy), m = RC * .85 + PEGR + 2;
            if (d < m && d > 1e-4) { const nx = ddx / d, ny = ddy / d, vn = r.vx * nx + r.vy * ny; r.x += nx * (m - d); r.y += ny * (m - d); if (vn < 0) { r.vx -= 1.3 * vn * nx; r.vy -= 1.3 * vn * ny; r.wth += nx * 3; } }
        });
    }
    // bolhas
    for (const j of JETS) { const p = G.p[j.k]; if (p > .15 && Math.random() < p * 40 * dt) G.bol.push({ x: j.x + (Math.random() - .5) * 8, y: FLOOR - 2, vx: Math.sin(j.a) * 80 * p, vy: -(120 + Math.random() * 160) * p, r: .8 + Math.random() * 1.8, t: 1.2 + Math.random() }); }
    if (Math.random() < 6 * dt) G.bol.push({ x: 20 + Math.random() * 260, y: FLOOR, vx: 0, vy: -(18 + Math.random() * 25), r: .6 + Math.random() * 1.2, t: 6 });
    for (const b of G.bol) { b.x += b.vx * dt + Math.sin(G.t * 3 + b.r * 9) * .15; b.y += b.vy * dt; b.vx *= .98; b.vy = b.vy * .995 - 4 * dt; b.t -= dt; }
    G.bol = G.bol.filter(b => b.t > 0 && b.y > SURF);
    G.onda = G.onda * .995 + (G.p.l + G.p.r) * .003;
}
function captura(r, i) {
    const p = G.pegs[i]; r.st = 1; r.peg = i; r.slot = p.n++; r.vx *= .2; G.pts += p.v; tom(660 + i * 120, .12, .05); setTimeout(() => tom(880 + i * 120, .14, .05), 90);
    const e = $('aqInfo'); const q = G.rings.filter(x => x.st).length; if (e) e.textContent = `⏱ ${fmt(G.tempo)} · ${q}/${G.d.q}`;
    if (q === G.d.q) fim();
}
function caida(r, dt) {
    const p = G.pegs[r.peg], alvo = FLOOR - 7 - r.slot * TH;
    r.x += (p.x - r.x) * Math.min(1, dt * 14); r.vy = Math.min(r.vy + 160 * dt, 90) * (1 - 2 * dt); r.y += r.vy * dt;
    if (r.y >= alvo) { r.y = alvo; r.vy = 0; } r.th *= 1 - Math.min(1, dt * 10); r.wth = 0;
}
function fim() {
    G.fim = true; const t = Math.round(G.tempo), rec = ls.get('aqRec', {}), novo = !rec[cfg.dif] || t < rec[cfg.dif]; if (novo) { rec[cfg.dif] = t; ls.set('aqRec', rec); }
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tom(f, .2, .06), i * 140));
    setTimeout(() => {
        if (tela !== 'jogo') return; tela = 'fim'; parar();
        const est = t <= G.d.q * 6 ? '⭐⭐⭐' : t <= G.d.q * 12 ? '⭐⭐' : '⭐';
        box.innerHTML = `<h1>Todas encaixadas!</h1><div class="aq-est">${est}</div><div class="aq-res"><b>${fmt(t)}</b><p>${G.pts} pontos</p>${novo ? '<p><b>🏆 Novo recorde!</b></p>' : `<p>Recorde: ${fmt(rec[cfg.dif])}</p>`}</div>
        <button type="button" class="aq-btn big" data-a="jogar">🔁 Jogar de novo</button><button type="button" class="aq-btn sec" data-a="menu">Mudar dificuldade</button><button type="button" class="aq-btn sec" data-a="hub">Voltar ao menu</button>`;
    }, 1400);
}
function anel(c, r, metade) {
    const rx = R, ry = R * (.28 + .72 * Math.abs(Math.sin(r.th))); c.lineWidth = 5; c.strokeStyle = r.cor;
    c.beginPath(); if (metade === 'b') c.ellipse(r.x, r.y, rx, ry, 0, Math.PI, 2 * Math.PI); else if (metade === 'f') c.ellipse(r.x, r.y, rx, ry, 0, 0, Math.PI); else c.ellipse(r.x, r.y, rx, ry, 0, 0, 2 * Math.PI); c.stroke();
    c.lineWidth = 1.4; c.strokeStyle = 'rgba(255,255,255,.55)'; c.beginPath();
    if (metade === 'b') c.ellipse(r.x, r.y - 1.2, rx - .5, Math.max(1, ry - 1.5), 0, Math.PI * 1.1, Math.PI * 1.7); else c.ellipse(r.x, r.y - 1.2, rx - .5, Math.max(1, ry - 1.5), 0, Math.PI * 1.1, Math.PI * 1.7); c.stroke();
}
function desenhar() {
    const cv = $('aqTab'); if (!cv || !G) return; const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, W, H);
    c.save(); c.beginPath(); c.moveTo(wallL(0), 0); c.lineTo(wallR(0), 0); c.lineTo(wallR(H), H); c.lineTo(wallL(H), H); c.closePath(); c.clip();
    c.fillStyle = '#e3f4fb'; c.fillRect(0, 0, W, H);
    const gr = c.createLinearGradient(0, SURF, 0, H); gr.addColorStop(0, '#bfe6f6'); gr.addColorStop(1, '#6db8e0'); c.fillStyle = gr;
    c.beginPath(); c.moveTo(0, H); c.lineTo(0, SURF);
    const amp = 1.5 + G.onda * 30; for (let x = 0; x <= W; x += 6) c.lineTo(x, SURF - (cfg.tilt ? (x - W / 2) * tilt * .2 : 0) + Math.sin(x * .05 + G.t * 2.2) * amp + Math.sin(x * .13 - G.t * 3.1) * amp * .5);
    c.lineTo(W, H); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 6; for (let i = 0; i < 4; i++) { const x = 40 + i * 70 + Math.sin(G.t * .6 + i) * 12; c.beginPath(); c.moveTo(x, SURF + 10); c.lineTo(x - 18, H); c.stroke(); }
    // jatos (névoa)
    for (const j of JETS) { const p = G.p[j.k]; if (p < .05) continue; const ux = Math.sin(j.a), uy = -Math.cos(j.a), g2 = c.createLinearGradient(j.x, FLOOR, j.x + ux * 220, FLOOR + uy * 220); g2.addColorStop(0, `rgba(255,255,255,${.35 * p})`); g2.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g2; c.beginPath(); c.moveTo(j.x - 5, FLOOR); c.lineTo(j.x + 5, FLOOR); c.lineTo(j.x + ux * 220 + 26, FLOOR + uy * 220); c.lineTo(j.x + ux * 220 - 26, FLOOR + uy * 220); c.closePath(); c.fill(); }
    const livres = G.rings.filter(r => !r.st).sort((a, b) => a.y - b.y), pres = G.rings.filter(r => r.st);
    livres.forEach(r => anel(c, r));
    pres.forEach(r => anel(c, r, 'b'));
    for (const p of G.pegs) {
        const g3 = c.createLinearGradient(p.x - 4, 0, p.x + 4, 0); g3.addColorStop(0, '#4aa8d8'); g3.addColorStop(.4, '#aee4fa'); g3.addColorStop(1, '#2f86c0'); c.fillStyle = g3;
        c.fillRect(p.x - 3.5, p.top, 7, FLOOR - p.top); c.beginPath(); c.arc(p.x, p.top, 6, 0, 2 * Math.PI); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(p.x - 2, p.top - 2, 2, 0, 2 * Math.PI); c.fill();
        c.fillStyle = '#2f86c0'; c.beginPath(); c.ellipse(p.x, FLOOR, 10, 4, 0, 0, 2 * Math.PI); c.fill();
    }
    pres.forEach(r => anel(c, r, 'f'));
    c.fillStyle = 'rgba(255,255,255,.55)'; for (const b of G.bol) { c.beginPath(); c.arc(b.x, b.y, b.r, 0, 2 * Math.PI); c.fill(); }
    c.fillStyle = '#d7dfe5'; c.fillRect(0, FLOOR + 3, W, H); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(wallL(0), 0, 5, H); c.fillRect(wallR(0) - 3, 0, 3, H);
    for (const j of JETS) { c.fillStyle = '#1e6fa8'; c.beginPath(); c.ellipse(j.x, FLOOR + 1, 9, 4, 0, 0, 2 * Math.PI); c.fill(); }
    c.restore();
    const e = $('aqInfo'); if (e && !G.fim) e.textContent = `⏱ ${fmt(G.tempo)} · ${G.rings.filter(x => x.st).length}/${G.d.q}`;
}
box.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, v = b.dataset.v;
    if (a === 'dif') { cfg.dif = v; ls.set('aqCfg', cfg); menu(); }
    else if (a === 'jogar' || a === 'reiniciar') jogar();
    else if (a === 'tilt') { cfg.tilt = !cfg.tilt; ls.set('aqCfg', cfg); b.classList.toggle('on', cfg.tilt); }
    else if (a === 'menu') menu();
    else if (a === 'hub') { parar(); mostrarTela('telaJogosAntigos'); }
    else if (a === 'sair') { if (confirm('Sair da partida?')) menu(); }
});
const KM = { ArrowLeft: 'l', ArrowRight: 'r', z: 'l', Z: 'l', x: 'r', X: 'r' };
document.addEventListener('keydown', e => { if (ov.classList.contains('escondido') || tela !== 'jogo' || !G || e.ctrlKey || e.metaKey || e.altKey) return; if (KM[e.key]) { e.preventDefault(); teclas[KM[e.key]] = 1; } });
document.addEventListener('keyup', e => { if (KM[e.key]) teclas[KM[e.key]] = 0; });
const bt = $('btnHubAqua'); if (bt) bt.onclick = () => { JOGO = null; mostrarTela('telaAqua'); menu(); };
})();
