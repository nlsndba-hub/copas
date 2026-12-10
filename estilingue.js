// ESTILINGUE — categoria "Jogo de maluco" (tela própria #telaEstilingue).
// Céu, muro e chão com bichos passando. Puxe o estilingue e solte: pedra com gravidade e arrasto, colisão com o corpo dos bichos (cabeça vale mais),
// bicho nocauteado cai, quica, desmaia com estrelinhas e some piscando 3 vezes. Dinheiro fica salvo e vale na loja (estilingues, pedras, elásticos).
(() => {
'use strict';
const $ = id => document.getElementById(id);
const W = 360, H = 640, G_ = 760, K = 11.5, AX = 62, AY = 548, ROUND = 120, MURO0 = 250, MURO1 = 400;
const SLINGS = [
    { n: 'Galho Simples', d: 'O clássico de quintal.', p: 0, pow: 1, pull: 1, aim: 7 },
    { n: 'Y de Goiabeira', d: '+10% de força e mira mais longa.', p: 180, pow: 1.1, pull: 1, aim: 12 },
    { n: 'Alumínio Pro', d: '+20% de força, puxa mais, mira longa.', p: 700, pow: 1.2, pull: 1.1, aim: 18 },
    { n: 'Carbono Tático', d: '+30% de força, puxa bem mais, mira a laser.', p: 2300, pow: 1.3, pull: 1.2, aim: 30 }];
const STONES = [
    { n: 'Pedra Comum', d: 'Serve para começar.', p: 0, r: 6, drag: .12, mul: 1, knock: 1, pierce: 0, col: '#8d8d8d' },
    { n: 'Seixo de Rio', d: 'Lisinho: menos arrasto e +10% de grana.', p: 150, r: 6, drag: .04, mul: 1.1, knock: 1, pierce: 0, col: '#b9c2c9' },
    { n: 'Pedra Pesada', d: 'Grande, derruba longe, +20% de grana.', p: 520, r: 9, drag: .09, mul: 1.2, knock: 1.7, pierce: 0, col: '#5d5750' },
    { n: 'Bolinha de Aço', d: 'Atravessa o 1º bicho. +35% de grana.', p: 1900, r: 6.5, drag: .02, mul: 1.35, knock: 1.2, pierce: 1, col: '#cfd8dc' }];
const BANDS = [
    { n: 'Elástico Comum', d: 'De dinheiro de bala.', p: 0, pow: 1, pull: 1, slow: 1, col: '#b71c1c' },
    { n: 'Látex Reforçado', d: '+10% de força e puxa mais.', p: 300, pow: 1.1, pull: 1.1, slow: 1, col: '#e65100' },
    { n: 'Elástico Espacial', d: '+20% de força, puxa muito, mira em câmera lenta leve.', p: 1400, pow: 1.2, pull: 1.25, slow: .65, col: '#00acc1' },
    { n: 'Elástico Quântico', d: '+35% de força, puxa o máximo, tempo quase parado ao mirar.', p: 4500, pow: 1.35, pull: 1.4, slow: .35, col: '#8e24aa' }];
const CAT = { sling: SLINGS, stone: STONES, band: BANDS };
// ---- bichos: z = zona; len/r = cápsula de colisão; v = velocidade; val = R$
const T = {
    calango: { z: 'm', len: 46, r: 9, v: [26, 44], val: 40 }, aranha: { z: 'm', len: 20, r: 10, v: [34, 62], val: 30 }, besouro: { z: 'm', len: 22, r: 9, v: [18, 34], val: 25 }, barata: { z: 'm', len: 24, r: 7, v: [45, 85], val: 15 },
    bemtevi: { z: 'c', len: 26, r: 9, v: [60, 90], val: 45, cor: ['#7b5a32', '#f4c20d'] }, sabia: { z: 'c', len: 26, r: 9, v: [55, 85], val: 35, cor: ['#6d5a45', '#e0782e'] }, canario: { z: 'c', len: 22, r: 8, v: [70, 100], val: 60, cor: ['#f2c500', '#ffe45c'] }, beijaflor: { z: 'c', len: 16, r: 6, v: [90, 140], val: 120, cor: ['#1b9e5a', '#c2185b'] },
    libelula: { z: 'c', len: 34, r: 6, v: [80, 120], val: 70 }, baratavoa: { z: 'c', len: 24, r: 8, v: [40, 70], val: 40 }, marimbondo: { z: 'c', len: 20, r: 7, v: [95, 130], val: 80 },
    rato: { z: 'g', len: 36, r: 9, v: [65, 115], val: 50 }, sapo: { z: 'g', len: 24, r: 11, v: [40, 60], val: 45 }, lacraia: { z: 'g', len: 58, r: 6, v: [34, 54], val: 65 }
};
const NOMES = { calango: 'Calango', aranha: 'Aranha', besouro: 'Besouro', barata: 'Barata', bemtevi: 'Bem-te-vi', sabia: 'Sabiá', canario: 'Canário', beijaflor: 'Beija-flor', libelula: 'Libélula', baratavoa: 'Barata voadora', marimbondo: 'Marimbondo', rato: 'Rato', sapo: 'Sapo', lacraia: 'Lacraia' };
const ZON = { m: ['calango', 'aranha', 'besouro', 'barata', 'barata', 'besouro'], c: ['bemtevi', 'sabia', 'canario', 'beijaflor', 'libelula', 'baratavoa', 'marimbondo'], g: ['rato', 'sapo', 'lacraia', 'rato'] };
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
let SV = Object.assign({ money: 0, own: { sling: [0], stone: [0], band: [0] }, eq: { sling: 0, stone: 0, band: 0 }, hits: 0, best: 0 }, ls.get('esSave', {}));
const salvar = () => ls.set('esSave', SV);
let G = null, raf = 0, tela = 'menu', aba = 'sling', voltarJogo = false, AC = null;
const R$ = n => 'R$ ' + Math.round(n).toLocaleString('pt-BR');
const stats = () => { const s = SLINGS[SV.eq.sling], b = BANDS[SV.eq.band], st = STONES[SV.eq.stone]; return { pow: s.pow * b.pow, pull: 80 * s.pull * b.pull, aim: s.aim, slow: b.slow, band: b, st }; };

const css = document.createElement('style');
css.textContent = `
#telaEstilingue{background:linear-gradient(#29506b,#14283a);align-items:flex-start}
.es-caixa{width:min(520px,100%);margin:auto;color:#fff;display:flex;flex-direction:column;gap:10px;font-family:Verdana,Tahoma,Arial,sans-serif}
.es-caixa h1{margin:2px 0;text-align:center;font-size:26px;color:#ffd54f;text-shadow:2px 2px 0 #7a4b00}
.es-sub{text-align:center;margin:0;color:#cfe3f3;font-size:14px;line-height:1.5}
.es-b{font:inherit;font-size:14px;font-weight:700;color:#fff;border:2px solid #ffd54f;border-radius:12px;padding:10px 8px;cursor:pointer;background:linear-gradient(#e65100,#a33b00);box-shadow:0 4px 0 #5a2100;touch-action:manipulation}
.es-b:active{transform:translateY(3px);box-shadow:0 1px 0 #5a2100}.es-b.sec{background:rgba(0,0,0,.45);border-color:#8aa;box-shadow:none}.es-b.big{font-size:18px;padding:14px;background:linear-gradient(#43a047,#1b5e20);box-shadow:0 4px 0 #0c3a10}
.es-b:disabled{opacity:.5}
.es-topo{display:flex;align-items:center;gap:8px;justify-content:space-between}.es-topo span{background:rgba(0,0,0,.5);border-radius:10px;padding:7px 10px;font-weight:700;font-size:14px}
.es-din{color:#9be37f}
.es-moldura{border:4px solid #3e2a14;border-radius:10px;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.6);align-self:center;width:min(100%,calc((100vh - 170px) * .5625));min-width:250px;line-height:0;background:#000}
.es-tab{width:100%;aspect-ratio:${W}/${H};display:block;touch-action:none}
.es-res{background:rgba(0,0,0,.45);border:2px solid #ffd54f;border-radius:14px;padding:14px;text-align:center;line-height:1.8}.es-res b{font-size:22px;color:#9be37f}
.es-abas{display:flex;gap:6px}.es-abas .es-b{flex:1;font-size:12px;padding:9px 2px}.es-abas .es-b.on{background:linear-gradient(#ffd54f,#ffb300);color:#222;border-color:#fff}
.es-item{display:flex;gap:10px;align-items:center;background:rgba(0,0,0,.4);border:2px solid #456;border-radius:12px;padding:10px}.es-item.eq{border-color:#9be37f;background:rgba(40,120,50,.35)}
.es-item .ic{font-size:30px;width:42px;text-align:center}.es-item .tx{flex:1;font-size:13px;line-height:1.4}.es-item .tx b{font-size:15px;color:#ffd54f}
.es-item .es-b{min-width:98px;font-size:13px}
.es-lista{display:flex;flex-direction:column;gap:8px}`;
document.head.appendChild(css);
const ov = document.createElement('div'); ov.id = 'telaEstilingue'; ov.className = 'tela-overlay escondido';
ov.innerHTML = '<div class="es-caixa" id="esCaixa"></div>'; document.body.appendChild(ov);
if (typeof TELAS !== 'undefined' && !TELAS.includes('telaEstilingue')) TELAS.push('telaEstilingue');
const box = $('esCaixa');

function tom(f, d = .08, v = .05, t = 'triangle', f2) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; if (f2) o.frequency.exponentialRampToValueAtTime(f2, AC.currentTime + d); o.type = t; g.gain.value = v; o.connect(g); g.connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d); o.stop(AC.currentTime + d); } catch (e) {} }
function parar() { cancelAnimationFrame(raf); raf = 0; if (G) G.on = false; }

// ------------------------------------------------ telas
function menu() {
    parar(); G = null; tela = 'menu';
    box.innerHTML = `<div class="es-topo"><button type="button" class="es-b sec" data-a="hub"><i class="fas fa-arrow-left"></i> Menu</button><span class="es-din">${R$(SV.money)}</span></div>
    <h1>🎯 ESTILINGUE</h1><p class="es-sub">Bichos passam pelo céu, pelo muro e pelo chão. Puxe o elástico, solte a pedra e ganhe dinheiro! Cabeçada vale mais, e acertos em sequência rendem bônus. Gaste na loja para melhorar o estilingue, as pedras e os elásticos.</p>
    <div class="es-res">Rodada de ${ROUND / 60} minutos<br>🏆 Melhor rodada: <b>${R$(SV.best)}</b><br>🎯 Bichos acertados: ${SV.hits}</div>
    <button type="button" class="es-b big" data-a="jogar">▶ Jogar</button><button type="button" class="es-b" data-a="loja">🛒 Loja</button>
    <p class="es-sub">Arraste na tela para trás (como num estilingue de verdade) e solte. Quanto mais puxar, mais forte.</p>`;
}
function loja() {
    parar(); tela = 'loja'; const e = SV.eq, own = SV.own;
    const abas = [['sling', '🪵 Estilingues'], ['stone', '🪨 Pedras'], ['band', '🚀 Elásticos']].map(([k, n]) => `<button type="button" class="es-b${aba === k ? ' on' : ' sec'}" data-a="aba" data-v="${k}">${n}</button>`).join('');
    const ic = { sling: ['🪵', '🌿', '🔩', '⚙️'], stone: ['🪨', '⚪', '⬛', '🔘'], band: ['〰️', '🟧', '🔷', '🟣'] }[aba];
    const lista = CAT[aba].map((it, i) => {
        const tem = own[aba].includes(i), eqp = e[aba] === i, btn = eqp ? '<button type="button" class="es-b sec" disabled>Equipado</button>' : tem ? `<button type="button" class="es-b" data-a="eq" data-i="${i}">Equipar</button>` : `<button type="button" class="es-b" data-a="comp" data-i="${i}" ${SV.money < it.p ? 'disabled' : ''}>${R$(it.p)}</button>`;
        return `<div class="es-item${eqp ? ' eq' : ''}"><div class="ic">${ic[i]}</div><div class="tx"><b>${it.n}</b><br>${it.d}</div>${btn}</div>`;
    }).join('');
    box.innerHTML = `<div class="es-topo"><button type="button" class="es-b sec" data-a="${voltarJogo ? 'retomar' : 'menu'}"><i class="fas fa-arrow-left"></i> ${voltarJogo ? 'Voltar ao jogo' : 'Voltar'}</button><span class="es-din">${R$(SV.money)}</span></div>
    <h1>🛒 LOJA</h1><div class="es-abas">${abas}</div><div class="es-lista">${lista}</div>`;
}
function jogar() { parar(); voltarJogo = false; tela = 'jogo'; const st = stats(); G = { cr: [], pd: [], fx: [], pull: null, band: { x: AX, y: AY, vx: 0, vy: 0 }, t: 0, tempo: ROUND, spawn: { m: 1, c: .5, g: 1.5 }, streak: 0, ganho: 0, acertos: 0, pausa: false, fim: false, on: true, ult: 0, rec: 0, nuvens: Array.from({ length: 5 }, (_, i) => ({ x: i * 80, y: 30 + Math.random() * 110, s: .7 + Math.random() * .8 })), st }; for (let i = 0; i < 4; i++) { spawn('m', true); spawn('c', true); } spawn('g', true); montar(); G.ult = performance.now(); raf = requestAnimationFrame(loop); }
function retomar() { voltarJogo = false; tela = 'jogo'; G.st = stats(); G.pausa = false; G.on = true; montar(); G.ult = performance.now(); raf = requestAnimationFrame(loop); }
function montar() {
    box.innerHTML = `<div class="es-topo"><button type="button" class="es-b sec" data-a="sair">✕</button><span class="es-din" id="esDin">${R$(G.ganho)}</span><span id="esTempo">⏱ ${fmt(G.tempo)}</span><button type="button" class="es-b sec" data-a="lojaJ">🛒</button></div>
    <div class="es-moldura"><canvas id="esTab" class="es-tab" width="${W * 2}" height="${H * 2}"></canvas></div>`;
    const cv = $('esTab'), pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); if (G.pausa || G.fim) return; try { cv.setPointerCapture(e.pointerId); } catch (x) {} G.pid = e.pointerId; puxar(pos(e)); });
    cv.addEventListener('pointermove', e => { if (G.pull && e.pointerId === G.pid) puxar(pos(e)); });
    const solta = e => { if (G && G.pull && e.pointerId === G.pid) soltar(); };
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, solta));
}
const fmt = s => { s = Math.ceil(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

// ------------------------------------------------ estilingue
function puxar(p) {
    let dx = p.x - AX, dy = p.y - AY, d = Math.hypot(dx, dy), m = G.st.pull;
    if (d > m) { dx *= m / d; dy *= m / d; d = m; }
    let x = AX + dx, y = AY + dy; x = Math.max(10, Math.min(W - 10, x)); y = Math.max(AY - 30, Math.min(H - 12, y));
    G.pull = { x, y }; G.band.x = x; G.band.y = y; G.band.vx = G.band.vy = 0;
}
function soltar() {
    const p = G.pull; G.pull = null; const dx = AX - p.x, dy = AY - p.y, d = Math.hypot(dx, dy);
    G.band.vx = dx * 18; G.band.vy = dy * 18; G.band.snap = .35;
    if (d < 14) return; const s = G.st, k = K * s.pow;
    G.pd.push({ x: p.x, y: p.y, vx: dx * k, vy: dy * k, r: s.st.r, drag: s.st.drag, st: s.st, hits: 0, pier: s.st.pierce, vida: 0, solo: 0, ang: 0 });
    G.streakShot = 0; tom(180 + d * 2, .14, .06, 'triangle', 520); 
}
function trajetoria() {
    const p = G.pull, s = G.st, k = K * s.pow, pts = []; let x = p.x, y = p.y, vx = (AX - p.x) * k, vy = (AY - p.y) * k;
    for (let i = 0; i < 160 && pts.length < s.aim; i++) { for (let j = 0; j < 3; j++) { const h = .0125; vx -= vx * s.st.drag * h; vy += (G_ - vy * s.st.drag) * h; x += vx * h; y += vy * h; } if (y > H - 14) break; if (i % 3 === 2) pts.push([x, y]); }
    return pts;
}

// ------------------------------------------------ bichos
function spawn(z, inicio) {
    const tipo = ZON[z][Math.floor(Math.random() * ZON[z].length)], d = T[tipo], v = d.v[0] + Math.random() * (d.v[1] - d.v[0]);
    let dir = Math.random() < .5 ? 1 : -1; if (z === 'g') dir = -1;
    let x = inicio ? 60 + Math.random() * (W - 40) : (dir > 0 ? -50 : W + 50), y;
    if (z === 'g' && inicio) x = 140 + Math.random() * 200;
    if (z === 'm') y = [285, 325, 365][Math.floor(Math.random() * 3)]; else if (z === 'c') y = 50 + Math.random() * 150; else y = 440 + Math.random() * 80;
    const o = { tipo, z, d, x, y, y0: y, dir, v, ph: Math.random() * 6.28, age: Math.random() * 5, st: 'v', vx: 0, vy: 0, ang: 0, wv: 0, par: Math.random() * 2, hop: 0, landY: z === 'g' ? y : 470 + Math.random() * 110 };
    G.cr.push(o);
}
function mover(o, dt) {
    const d = o.d; o.age += dt; let sp = o.v;
    switch (o.tipo) {
        case 'calango': case 'aranha': case 'besouro': case 'barata':
            o.par -= dt; if (o.par < 0) { o.par = .6 + Math.random() * 1.6; o.pausa = o.tipo === 'calango' ? !o.pausa : (Math.random() < .25 ? !o.pausa : false); }
            if (o.pausa) sp = 0; o.x += o.dir * sp * dt; o.y = o.y0 + Math.sin(o.age * 3 + o.ph) * (o.tipo === 'aranha' ? 3 : 1.5); break;
        case 'bemtevi': case 'sabia': case 'canario': o.x += o.dir * sp * dt; o.y = o.y0 + Math.sin(o.age * 2.4 + o.ph) * 22; break;
        case 'beijaflor': o.par -= dt; if (o.par < 0) { o.par = .4 + Math.random() * .8; o.pausa = !o.pausa; o.vy = (Math.random() - .5) * 110; } if (!o.pausa) o.x += o.dir * sp * dt; o.y = Math.max(40, Math.min(215, o.y + o.vy * dt)); o.y0 = o.y; break;
        case 'libelula': o.par -= dt; if (o.par < 0) { o.par = .5 + Math.random() * 1.1; o.pausa = !o.pausa; o.vy = (Math.random() - .5) * 90; } if (!o.pausa) { o.x += o.dir * sp * dt; o.y += o.vy * dt; } else o.y += Math.sin(o.age * 6) * .3; o.y = Math.max(40, Math.min(215, o.y)); break;
        case 'marimbondo': o.x += o.dir * sp * dt; o.y = o.y0 + Math.sin(o.age * 7 + o.ph) * 30 + Math.sin(o.age * 2.3) * 20; break;
        case 'baratavoa': o.x += o.dir * sp * dt; o.y = o.y0 + Math.sin(o.age * 3.2 + o.ph) * 35 + Math.sin(o.age * 8) * 4; break;
        case 'rato': o.par -= dt; if (o.par < 0) { o.par = .4 + Math.random() * 1; o.pausa = Math.random() < .3; } o.x += o.dir * (o.pausa ? 0 : sp) * dt; o.y = o.y0 + Math.sin(o.age * 14) * 1.2; break;
        case 'sapo': if (o.hop <= 0) { o.par -= dt; if (o.par < 0) { o.hop = 1; o.vy = -230; o.par = .5 + Math.random() * 1.1; } } else { o.vy += 900 * dt; o.yy = (o.yy || 0) + o.vy * dt; o.x += o.dir * 95 * dt; if (o.yy >= 0) { o.yy = 0; o.hop = 0; o.vy = 0; } } o.y = o.y0 + (o.yy || 0); break;
        case 'lacraia': o.x += o.dir * sp * dt; o.y = o.y0 + Math.sin(o.age * 4 + o.ph) * 5; break;
    }
    if (o.z === 'g' && o.dir < 0 && o.x < 120) o.dir = 1;
    if ((o.dir > 0 && o.x > W + 70) || (o.dir < 0 && o.x < -70)) o.st = 'fora';
}
function nocaute(o, s, ponto) {
    const forca = s.st.knock; o.st = 'ko'; o.vx = s.vx * .22 * forca / (1 + o.d.r / 20); o.vy = Math.min(-90, s.vy * .12 * forca - 90); o.wv = (Math.random() < .5 ? -1 : 1) * (6 + Math.random() * 6); o.tko = 0;
    for (let i = 0; i < 7; i++) G.fx.push({ k: 'p', x: ponto.x, y: ponto.y, vx: (Math.random() - .5) * 220 + s.vx * .1, vy: -Math.random() * 160, t: .5 + Math.random() * .3, c: o.z === 'c' ? '#fff' : '#d7b98a' });
}
function acerto(o, s) {
    const dir = o.dir, frente = (s.x - o.x) * dir, cab = frente > o.d.len * .18, bonus = cab ? 1.5 : 1;
    G.streak++; const comb = 1 + .1 * Math.min(G.streak - 1, 10), val = Math.round(o.d.val * s.st.mul * bonus * comb / 5) * 5;
    G.ganho += val; SV.money += val; SV.hits++; G.acertos++; salvar();
    G.fx.push({ k: 't', x: o.x, y: o.y - 24, t: 1.3, txt: (cab ? '🎯 CABEÇA! ' : '') + '+' + R$(val) + (G.streak > 1 ? ` x${G.streak}` : ''), c: cab ? '#ffd54f' : '#9be37f' });
    nocaute(o, s, { x: s.x, y: s.y }); tom(cab ? 880 : 640, .12, .06, 'square'); setTimeout(() => tom(1040, .14, .05, 'triangle'), 70);
    const e = $('esDin'); if (e) e.textContent = R$(G.ganho);
}

// ------------------------------------------------ simulação
function loop(t) {
    if (!G || !G.on) return; raf = requestAnimationFrame(loop);
    const dt = Math.min(.04, (t - G.ult) / 1000); G.ult = t;
    if (!G.pausa && !G.fim) passo(dt); desenhar();
}
function passo(dtReal) {
    const dt = dtReal * (G.pull ? G.st.slow : 1); G.t += dt;
    G.tempo -= dtReal; const et = $('esTempo'); if (et) et.textContent = '⏱ ' + fmt(Math.max(0, G.tempo)); if (G.tempo <= 0) return fimRodada();
    for (const z of ['m', 'c', 'g']) { G.spawn[z] -= dt; const n = G.cr.filter(o => o.z === z && o.st === 'v').length; if (G.spawn[z] <= 0) { G.spawn[z] = z === 'g' ? 2.2 + Math.random() * 1.5 : 1.3 + Math.random() * 1.2; if (n < (z === 'g' ? 3 : 5)) spawn(z); } }
    for (const o of G.cr) {
        if (o.st === 'v') mover(o, dt);
        else if (o.st === 'ko') {
            o.vy += 900 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.ang += o.wv * dt;
            if (o.y >= o.landY) { o.y = o.landY; if (Math.abs(o.vy) > 70) { o.vy *= -.35; o.vx *= .6; o.wv *= .5; tom(120, .06, .04, 'sine'); } else { o.vy = 0; o.vx *= .8; o.wv *= .7; if (Math.abs(o.vx) < 14) { o.st = 'des'; o.ts = 0; o.ang = Math.round(o.ang / Math.PI) * Math.PI; } } }
        } else if (o.st === 'des') { o.ts += dt; if (o.ts > 2.2) { o.st = 'pisca'; o.ts = 0; } } else if (o.st === 'pisca') { o.ts += dt; if (o.ts > .3 * 6) o.st = 'fora'; }
    }
    G.cr = G.cr.filter(o => o.st !== 'fora');
    for (const s of G.pd) {
        s.vida += dt; s.ang += s.vx * dt * .05; const h = dt / Math.max(1, Math.ceil(Math.hypot(s.vx, s.vy) * dt / 4));
        const n = Math.max(1, Math.ceil(Math.hypot(s.vx, s.vy) * dt / 4)); 
        for (let i = 0; i < n && !s.morta; i++) {
            s.vx -= s.vx * s.drag * h; s.vy += (G_ - s.vy * s.drag) * h; s.x += s.vx * h; s.y += s.vy * h;
            for (const o of G.cr) { if (o.st !== 'v' || (s.ign && s.ign.includes(o))) continue; const hx = o.d.len / 2, cx = Math.max(o.x - hx, Math.min(o.x + hx, s.x)), dx = s.x - cx, dy = s.y - o.y; if (dx * dx + dy * dy <= (s.r + o.d.r) * (s.r + o.d.r)) { s.hits++; acerto(o, s); (s.ign = s.ign || []).push(o); if (s.pier > 0) { s.pier--; s.vx *= .8; } else { s.vx *= -.15; s.vy = Math.abs(s.vy) * .1 + 60; s.drag = .5; } break; } }
            if (s.y > H - 14) { s.y = H - 14; if (Math.abs(s.vy) > 120) { s.vy *= -.3; s.vx *= .6; } else { s.vy = 0; s.vx *= .9; s.solo += h; } }
        }
        if (s.x < -60 || s.x > W + 60 || s.vida > 6 || s.solo > .7) s.morta = true;
        if (s.morta && s.hits === 0 && G.streak > 0) { G.streak = 0; G.fx.push({ k: 't', x: 60, y: AY - 70, t: .9, txt: 'Errou!', c: '#ff8a80' }); }
    }
    G.pd = G.pd.filter(s => !s.morta);
    for (const f of G.fx) { f.t -= dtReal; if (f.k === 'p') { f.x += f.vx * dtReal; f.y += f.vy * dtReal; f.vy += 600 * dtReal; } else f.y -= 30 * dtReal; } G.fx = G.fx.filter(f => f.t > 0);
    const b = G.band; if (!G.pull) { const ax = AX - b.x, ay = AY - b.y; b.vx += ax * 260 * dtReal; b.vy += ay * 260 * dtReal; b.vx *= .88; b.vy *= .88; b.x += b.vx * dtReal; b.y += b.vy * dtReal; }
    for (const n of G.nuvens) { n.x += 6 * n.s * dtReal; if (n.x > W + 60) n.x = -80; }
}
function fimRodada() {
    G.fim = true; parar(); const novo = G.ganho > SV.best; if (novo) SV.best = G.ganho; salvar(); tom(520, .3, .06); setTimeout(() => tom(780, .4, .06), 200);
    tela = 'fim'; box.innerHTML = `<h1>Tempo esgotado!</h1><div class="es-res">Você ganhou<br><b>${R$(G.ganho)}</b><br>🎯 ${G.acertos} bichos acertados${novo ? '<br>🏆 Novo recorde de rodada!' : `<br>Melhor rodada: ${R$(SV.best)}`}<br>💰 Total na carteira: ${R$(SV.money)}</div>
    <button type="button" class="es-b big" data-a="jogar">🔁 Jogar de novo</button><button type="button" class="es-b" data-a="loja">🛒 Loja</button><button type="button" class="es-b sec" data-a="menu">Voltar</button>`;
}

// ------------------------------------------------ desenho
const E = (c, x, y, rx, ry, f, rot = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 6.2832); c.fill(); };
const Ln = (c, x1, y1, x2, y2, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
const olho = (c, x, y, r, ko) => { if (ko) { c.strokeStyle = '#222'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke(); } else { E(c, x, y, r, r, '#fff'); E(c, x + r * .3, y, r * .55, r * .55, '#111'); } };
const DRAW = {
    calango(c, t, ko) { const w = ko ? 0 : Math.sin(t * 10) * 2.5; c.strokeStyle = '#4e8a27'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-30, w * 2 + 5, -46, -w * 2); c.stroke(); c.lineWidth = 2.5; c.beginPath(); c.moveTo(-40, -w); c.lineTo(-52, -w * 2.5); c.stroke(); for (const [x, s] of [[-8, 1], [10, 1]]) { Ln(c, x, 3, x - 5 + w, 11, 3, '#4e8a27'); Ln(c, x, -3, x + 4 - w, -11, 3, '#4e8a27'); } E(c, 0, 0, 18, 6.5, '#6aa835'); E(c, -2, -2, 12, 2, '#a5d65e'); E(c, 20, -1, 8.5, 5.5, '#76b83d'); olho(c, 23, -3.5, 2.3, ko); if (!ko && Math.sin(t * 3) > .85) Ln(c, 28, 0, 34, 0, 1.2, '#d32f2f'); },
    aranha(c, t, ko) { const w = ko ? 0 : t * 12; for (let i = 0; i < 4; i++) { const a = -.9 + i * .6, m = Math.sin(w + i) * 2; for (const s of [-1, 1]) { Ln(c, s * 3, 0, s * 12 + m, -10 + i * 6 - 3, 1.8, '#222'); Ln(c, s * 12 + m, -10 + i * 6 - 3, s * 17, 6 + i * 3, 1.8, '#222'); } } E(c, -4, 0, 9, 8, '#3a2a2a'); E(c, -5, -2, 4, 3, '#7a1f1f'); E(c, 7, 0, 5.5, 5, '#2a1f1f'); olho(c, 9, -2, 1.8, ko); olho(c, 9, 2, 1.8, ko); },
    besouro(c, t, ko) { const w = ko ? 0 : Math.sin(t * 9) * 1.5; for (const y of [-5, 0, 5]) { Ln(c, -2 + y, 6, -4 + y + w, 12, 2, '#222'); Ln(c, -2 + y, -6, -4 + y - w, -12, 2, '#222'); } E(c, -2, 0, 13, 8.5, '#1d4d3a'); E(c, -2, -2, 11, 4, '#2e8b6a'); Ln(c, -14, 0, 10, 0, 1.2, '#0b2a20'); E(c, 12, 0, 5.5, 5, '#111'); Ln(c, 14, -3, 20, -8 + w, 1.4, '#111'); Ln(c, 14, 3, 20, 8 - w, 1.4, '#111'); olho(c, 14, -2, 1.5, ko); },
    barata(c, t, ko) { const w = ko ? 0 : Math.sin(t * 16) * 2; for (const x of [-6, 0, 6]) { Ln(c, x, 4, x - 3 + w, 10, 1.8, '#3b2412'); Ln(c, x, -4, x - 3 - w, -10, 1.8, '#3b2412'); } E(c, -1, 0, 12, 7, '#6b3f1b'); E(c, -1, -1, 9, 3, '#8d5a2b'); E(c, 11, 0, 5, 4.5, '#4e2c12'); Ln(c, 14, -2, 22, -8 + w, 1.2, '#3b2412'); Ln(c, 14, 2, 22, 8 - w, 1.2, '#3b2412'); olho(c, 13, -2, 1.5, ko); },
    passaro(c, t, ko, cor, esc) { const f = ko ? 0 : Math.sin(t * 14); E(c, -11, 2, 9, 3, cor[0], .35); E(c, 0, 0, 12 * esc, 8 * esc, cor[0]); E(c, 1, 3, 8 * esc, 4.5 * esc, cor[1]); E(c, 10 * esc, -4, 6 * esc, 5.5 * esc, cor[0]); c.fillStyle = '#ff9800'; c.beginPath(); c.moveTo(15 * esc, -5); c.lineTo(22 * esc, -3); c.lineTo(15 * esc, -2); c.fill(); olho(c, 12 * esc, -6, 1.9, ko); c.save(); c.translate(-2, -3); c.rotate(-.5 + f * .9); E(c, -2, -8, 5, 10, cor[0] === '#f2c500' ? '#d1a800' : '#3c2a14', .2); c.restore(); },
    beijaflor(c, t, ko) { const f = ko ? 0 : Math.sin(t * 40); E(c, -8, 2, 8, 2.4, '#0e6b3c', .3); E(c, 0, 0, 8, 5, '#1b9e5a'); E(c, 2, 2, 5, 3, '#c2185b'); E(c, 8, -3, 4.5, 4.2, '#2bbd73'); Ln(c, 11, -3, 22, -2, 1.2, '#222'); olho(c, 9, -4, 1.4, ko); c.save(); c.translate(-1, -3); c.globalAlpha = .55; E(c, -2, -8 * Math.abs(f) - 2, 3.5, 8, '#e0f7fa', -.3); c.restore(); },
    libelula(c, t, ko) { const f = ko ? 0 : Math.sin(t * 36); E(c, -4, 0, 15, 2.2, '#00897b'); E(c, 14, 0, 4, 3.6, '#00695c'); olho(c, 16, -1, 1.7, ko); c.globalAlpha = .6; for (const [x, s] of [[2, 1], [8, 1]]) { E(c, x - 4, -8 * Math.abs(f) - 2, 12, 3, '#b3e5fc', -.2 * s); E(c, x - 4, 8 * Math.abs(f) + 2, 12, 3, '#b3e5fc', .2 * s); } c.globalAlpha = 1; },
    baratavoa(c, t, ko) { const f = ko ? 0 : Math.abs(Math.sin(t * 22)); for (const x of [-5, 1, 7]) { Ln(c, x, 4, x - 2, 10, 1.6, '#3b2412'); Ln(c, x, -4, x - 2, -10, 1.6, '#3b2412'); } c.globalAlpha = .75; E(c, -5, -7 - 6 * f, 12, 5, '#c9a36a', -.3 * f - .1); E(c, -5, 7 + 6 * f, 12, 5, '#c9a36a', .3 * f + .1); c.globalAlpha = 1; E(c, 0, 0, 12, 6.5, '#6b3f1b'); E(c, 11, 0, 5, 4.5, '#4e2c12'); Ln(c, 14, -2, 21, -7, 1.1, '#3b2412'); olho(c, 13, -2, 1.5, ko); },
    marimbondo(c, t, ko) { const f = ko ? 0 : Math.abs(Math.sin(t * 40)); c.globalAlpha = .6; E(c, -1, -7 - 5 * f, 8, 4, '#e3f2fd', -.4); E(c, -1, 7 + 5 * f, 8, 4, '#e3f2fd', .4); c.globalAlpha = 1; E(c, -6, 0, 8, 5.6, '#fbc02d'); for (const x of [-9, -5, -1]) Ln(c, x, -5, x, 5, 2, '#111'); E(c, 4, 0, 4.5, 4.5, '#f9a825'); E(c, 9, 0, 4.2, 4.2, '#111'); Ln(c, -14, 0, -19, 2, 1.6, '#444'); olho(c, 10, -1.5, 1.4, ko); },
    rato(c, t, ko) { const w = ko ? 0 : Math.sin(t * 14) * 2; c.strokeStyle = '#d99a9a'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, 2); c.quadraticCurveTo(-26, 8 + w * 2, -38, -2 - w); c.stroke(); for (const x of [-7, 7]) { Ln(c, x, 6, x - 3 + w, 11, 2.6, '#7a7a80'); } E(c, -2, 0, 15, 8, '#8d8d94'); E(c, -2, 3, 10, 4, '#b5b5bb'); E(c, 14, 1, 7.5, 5.2, '#9a9aa1'); E(c, 21, 2, 2.4, 2.2, '#f48fb1'); E(c, 10, -6, 4, 4.4, '#e8a3b5'); olho(c, 16, -1.5, 1.8, ko); },
    sapo(c, t, ko, o) { const pulo = o.hop ? 1 : 0; Ln(c, -8, 4, -14, pulo ? 12 : 8, 4.5, '#5d7a2b'); E(c, -14, pulo ? 12 : 9, 6, 2.6, '#5d7a2b'); E(c, 0, 0, 14, 10, '#6b8e23'); E(c, 0, 4, 9, 5, '#b7c97a'); E(c, 10, -2, 8, 7, '#789f2a'); E(c, 9, -8, 4, 4, '#fff'); E(c, 14, -7, 3.6, 3.6, '#fff'); olho(c, 9, -8, 2, ko); olho(c, 14, -7, 2, ko); c.strokeStyle = '#3d4f17'; c.lineWidth = 1.4; c.beginPath(); c.arc(14, 0, 4, .2, 1.6); c.stroke(); E(c, -2, -4, 2, 1.6, '#4a5f1a'); E(c, 3, -5, 1.6, 1.4, '#4a5f1a'); },
    lacraia(c, t, ko) { const n = 11; for (let i = 0; i < n; i++) { const x = 28 - i * 5.4, y = ko ? 0 : Math.sin(t * 8 - i * .7) * 3, w = ko ? 0 : Math.sin(t * 16 - i) * 2; Ln(c, x, y - 4, x - 2 + w, y - 11, 1.5, '#7a2410'); Ln(c, x, y + 4, x - 2 - w, y + 11, 1.5, '#7a2410'); E(c, x, y, 3.6, 5.5, i % 2 ? '#c8461c' : '#e0592a'); } E(c, 31, 0, 5, 5, '#8c2c0f'); Ln(c, 34, -3, 40, -7, 1.3, '#4a1708'); Ln(c, 34, 3, 40, 7, 1.3, '#4a1708'); olho(c, 32, -2, 1.5, ko); }
};
function desenharBicho(c, o, ko) {
    const t = ko ? 0 : o.age * (o.z === 'c' ? 1 : 1.2), d = o.d;
    c.save(); c.translate(o.x, o.y); if (o.dir < 0 && !ko) c.scale(-1, 1); c.rotate(o.ang);
    if (o.tipo === 'sabia' || o.tipo === 'bemtevi' || o.tipo === 'canario') DRAW.passaro(c, t, ko, d.cor, o.tipo === 'canario' ? .85 : 1); else if (o.tipo === 'sapo') DRAW.sapo(c, t, ko, o); else DRAW[o.tipo](c, t, ko, o);
    c.restore();
}
function cenario(c) {
    const g = c.createLinearGradient(0, 0, 0, MURO0); g.addColorStop(0, '#4aa8e8'); g.addColorStop(1, '#bfe6fb'); c.fillStyle = g; c.fillRect(0, 0, W, MURO0);
    E(c, 300, 60, 26, 26, '#fff3b0'); c.globalAlpha = .25; E(c, 300, 60, 44, 44, '#fff3b0'); c.globalAlpha = 1;
    for (const n of G.nuvens) { c.fillStyle = 'rgba(255,255,255,.9)'; for (const [dx, dy, r] of [[0, 0, 18], [20, -6, 22], [42, 2, 16], [18, 8, 16]]) { c.beginPath(); c.arc(n.x + dx * n.s, n.y + dy * n.s, r * n.s, 0, 6.2832); c.fill(); } }
    c.fillStyle = '#7bb661'; c.beginPath(); c.moveTo(0, MURO0); c.quadraticCurveTo(80, 205, 170, MURO0 - 18); c.quadraticCurveTo(260, 190, W, MURO0 - 8); c.lineTo(W, MURO0); c.fill();
    // muro de tijolos
    c.fillStyle = '#b5543a'; c.fillRect(0, MURO0, W, MURO1 - MURO0); c.strokeStyle = 'rgba(70,25,15,.55)'; c.lineWidth = 1.4;
    for (let y = MURO0 + 20, r = 0; y < MURO1; y += 20, r++) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (r % 2) * 20; x < W; x += 40) { c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x, y); c.stroke(); } }
    c.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 26; i++) { c.fillRect((i * 97) % W, MURO0 + ((i * 53) % 140), 18, 8); }
    c.fillStyle = '#d8d2c6'; c.fillRect(0, MURO0 - 8, W, 12); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(0, MURO0 - 8, W, 3); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, MURO0 + 4, W, 8);
    c.fillStyle = '#4b7d2c'; c.beginPath(); c.moveTo(0, MURO1 - 6); for (let x = 0; x <= W; x += 12) c.lineTo(x, MURO1 - 6 - (x % 24 ? 6 : 2)); c.lineTo(W, MURO1 + 8); c.lineTo(0, MURO1 + 8); c.fill();
    const gc = c.createLinearGradient(0, MURO1, 0, H); gc.addColorStop(0, '#6aa84a'); gc.addColorStop(.2, '#8b6a3e'); gc.addColorStop(1, '#5a4125'); c.fillStyle = gc; c.fillRect(0, MURO1 + 6, W, H - MURO1);
    c.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 40; i++) E(c, (i * 71) % W, 430 + (i * 37) % 200, 5 + i % 5, 2, 'rgba(60,40,20,.35)');
}
function estilingue(c) {
    const b = G.band, st = G.st;
    Ln(c, AX, H - 24, AX, AY - 4, 12, '#5d3a1a'); Ln(c, AX, AY + 4, AX - 20, AY - 30, 9, '#6b4423'); Ln(c, AX, AY + 4, AX + 20, AY - 30, 9, '#6b4423');
    Ln(c, AX, H - 24, AX, AY - 4, 4, '#7a522b'); E(c, AX, H - 20, 18, 6, 'rgba(0,0,0,.3)');
    const tl = [AX - 20, AY - 30], tr = [AX + 20, AY - 30], bc = st.band.col;
    Ln(c, tl[0], tl[1], b.x - 4, b.y, 4.5, bc); c.globalAlpha = 1; E(c, b.x, b.y, 9, 6, '#7a4a22'); 
    if (G.pull || (b.snap || 0) > 0) { /* pedra na bolsa */ }
    Ln(c, tr[0], tr[1], b.x + 4, b.y, 4.5, bc);
    if (G.pull) E(c, b.x, b.y - 1, st.st.r, st.st.r * .85, st.st.col);
    Ln(c, tl[0], tl[1], tl[0] + 2, tl[1] - 3, 7, '#4a2c12'); Ln(c, tr[0], tr[1], tr[0] - 2, tr[1] - 3, 7, '#4a2c12');
    if (st.slow < 1 && G.pull) { c.strokeStyle = bc; c.globalAlpha = .5; c.lineWidth = 2; c.beginPath(); c.arc(b.x, b.y, 14, 0, 6.2832); c.stroke(); c.globalAlpha = 1; }
}
function desenhar() {
    const cv = $('esTab'); if (!cv || !G) return; const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, W, H);
    cenario(c);
    const vivos = G.cr.filter(o => o.st === 'v').sort((a, b) => a.y - b.y), kos = G.cr.filter(o => o.st !== 'v');
    for (const o of vivos) desenharBicho(c, o, false);
    for (const o of kos) {
        if (o.st === 'pisca' && Math.floor(o.ts / .15) % 2) continue; // 3 piscadas
        desenharBicho(c, o, true);
        if (o.st === 'des') for (let i = 0; i < 3; i++) { const a = G.t * 5 + i * 2.1; c.fillStyle = '#ffd54f'; c.font = '12px Arial'; c.textAlign = 'center'; c.fillText('★', o.x + Math.cos(a) * 14, o.y - o.d.r - 10 + Math.sin(a) * 4); }
    }
    for (const f of G.fx) if (f.k === 'p') { c.globalAlpha = Math.max(0, f.t * 2); E(c, f.x, f.y, 2.6, 2.6, f.c); c.globalAlpha = 1; }
    for (const s of G.pd) { c.save(); c.translate(s.x, s.y); c.rotate(s.ang); E(c, 0, 0, s.r, s.r * .88, s.st.col); E(c, -s.r * .3, -s.r * .3, s.r * .35, s.r * .25, 'rgba(255,255,255,.55)'); c.restore(); }
    if (G.pull) { const pts = trajetoria(); pts.forEach(([x, y], i) => { c.globalAlpha = 1 - i / (pts.length + 2); E(c, x, y, 2.6, 2.6, '#fff'); }); c.globalAlpha = 1; }
    estilingue(c);
    c.textAlign = 'center'; c.font = 'bold 15px Verdana,Arial'; for (const f of G.fx) if (f.k === 't') { c.globalAlpha = Math.min(1, f.t * 2); c.strokeStyle = '#000'; c.lineWidth = 3; c.strokeText(f.txt, Math.max(70, Math.min(W - 70, f.x)), f.y); c.fillStyle = f.c; c.fillText(f.txt, Math.max(70, Math.min(W - 70, f.x)), f.y); c.globalAlpha = 1; }
    if (G.streak > 1) { c.font = 'bold 14px Verdana,Arial'; c.fillStyle = '#ffd54f'; c.strokeStyle = '#000'; c.lineWidth = 3; c.textAlign = 'left'; c.strokeText('Sequência x' + G.streak, 8, 20); c.fillText('Sequência x' + G.streak, 8, 20); }
}
box.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, v = b.dataset.v, i = +b.dataset.i;
    if (a === 'jogar') jogar();
    else if (a === 'menu') menu();
    else if (a === 'hub') { parar(); mostrarTela('telaMaluco'); }
    else if (a === 'loja') { voltarJogo = false; loja(); }
    else if (a === 'lojaJ') { if (G && !G.fim) { G.pausa = true; voltarJogo = true; loja(); } }
    else if (a === 'retomar') retomar();
    else if (a === 'aba') { aba = v; loja(); }
    else if (a === 'comp') { const it = CAT[aba][i]; if (SV.money >= it.p && !SV.own[aba].includes(i)) { SV.money -= it.p; SV.own[aba].push(i); SV.eq[aba] = i; salvar(); tom(900, .15, .06); loja(); } }
    else if (a === 'eq') { SV.eq[aba] = i; salvar(); loja(); }
    else if (a === 'sair') { if (G && !G.fim) G.pausa = true; if (confirm('Sair da rodada? O dinheiro já ganho fica com você.')) { menu(); } else if (G && !G.fim) { G.pausa = false; G.ult = performance.now(); } }
});
const bt = $('btnHubEstilingue'); if (bt) bt.onclick = () => { JOGO = null; mostrarTela('telaEstilingue'); menu(); };
})();
