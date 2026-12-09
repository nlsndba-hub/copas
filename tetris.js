// TETRIS — celular do velho (tela própria #telaTetris, mesma identidade da Cobrinha).
// Regras modernas: saco de 7 peças, rotação SRS com "wall kicks", fantasma, reserva (hold), queda suave/direta, atraso de trava, linhas piscando, níveis e recorde.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const COLS = 10, ROWS = 20, CS = 16, CW = 240, CH = 320, BX = 0;
const DIF = { facil: { n: 'Fácil', lv: 1, m: 1 }, normal: { n: 'Normal', lv: 4, m: 1.5 }, dificil: { n: 'Difícil', lv: 8, m: 2 } };
const FORM = { I: ['....', 'XXXX', '....', '....'], O: ['XX', 'XX'], T: ['.X.', 'XXX', '...'], S: ['.XX', 'XX.', '...'], Z: ['XX.', '.XX', '...'], J: ['X..', 'XXX', '...'], L: ['..X', 'XXX', '...'] };
const NOMES = 'IOTSZJL', PAD = { I: 0, O: 1, T: 2, S: 3, Z: 4, J: 5, L: 6 };
const KJ = { '01': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]], '10': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]], '12': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]], '21': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]], '23': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]], '32': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]], '30': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]], '03': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]] };
const KI = { '01': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]], '10': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]], '12': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]], '21': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]], '23': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]], '32': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]], '30': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]], '03': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]] };
// rotações pré-calculadas: ROT[tipo][r] = lista de [x,y]
const ROT = {}; for (const t of NOMES) { const f = FORM[t], n = f.length; let c = []; f.forEach((l, y) => l.split('').forEach((ch, x) => { if (ch === 'X') c.push([x, y]); })); ROT[t] = [c]; for (let r = 1; r < 4; r++) { c = c.map(([x, y]) => [n - 1 - y, x]); ROT[t].push(c); } }
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
let cfg = Object.assign({ dif: 'normal' }, ls.get('tetCfg', {})); if (!DIF[cfg.dif]) cfg.dif = 'normal';
let G = null, raf = 0, tela = 'menu', rep = {};

const css = document.createElement('style');
css.textContent = `
#telaTetris{background:#0f380f;align-items:flex-start}
.tt-caixa{--px:'Press Start 2P','Courier New',monospace;width:min(480px,100%);margin:auto;color:#9bbc0f;display:flex;flex-direction:column;gap:12px;font-family:var(--px)}
.tt-caixa *{font-family:var(--px)!important;border-radius:0!important}
.tt-caixa h1{margin:4px 0;text-align:center;font-size:20px;color:#9bbc0f;text-shadow:3px 3px 0 #306230;letter-spacing:1px}
.tt-sub{text-align:center;margin:0;color:#8bac0f;font-size:9px;line-height:1.7}
.tt-btn{font-size:10px;color:#9bbc0f;border:4px solid #9bbc0f;padding:10px 6px;background:#0f380f;cursor:pointer;box-shadow:4px 4px 0 #306230;text-transform:uppercase;touch-action:none;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}
.tt-btn:active,.tt-btn.p{transform:translate(3px,3px);box-shadow:1px 1px 0 #306230}
.tt-btn.on{background:#9bbc0f;color:#0f380f}.tt-btn small{display:block;margin-top:6px;font-size:7px;opacity:.85}
.tt-seg{display:flex;gap:10px}.tt-seg .tt-btn{flex:1}
.tt-btn.sec{border-color:#8bac0f;color:#8bac0f}.tt-btn.big{padding:16px;font-size:13px;background:#9bbc0f;color:#0f380f;border-color:#cadc9f}
.tt-topo{display:flex;align-items:center;gap:8px;justify-content:space-between;font-size:10px}
.tt-topo span{background:#306230;color:#cadc9f;padding:7px 8px;font-size:9px}
.tt-moldura{position:relative;border:6px solid #9bbc0f;box-shadow:0 0 0 4px #306230,6px 6px 0 4px #071f07;background:#9bbc0f}
.tt-moldura::after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(15,56,15,.10) 0 2px,transparent 2px 4px)}
.tt-tab{width:100%;aspect-ratio:3/4;display:block;image-rendering:pixelated;image-rendering:crisp-edges;touch-action:none}
.tt-pad{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.tt-pad .tt-btn{font-size:20px;padding:14px 2px}.tt-pad .tt-btn small{font-size:6px;margin-top:4px}
.tt-res{background:#306230;border:4px solid #9bbc0f;padding:14px;text-align:center;font-size:10px;line-height:2;color:#cadc9f}.tt-res p{margin:4px 0}
.tt-est{font-size:28px;text-align:center}
@media(pointer:coarse){.tt-moldura{width:min(100%,calc((100vh - 440px) * .75));min-width:230px;align-self:center}}
@media(hover:hover) and (pointer:fine){.tt-moldura{width:min(100%,calc((100vh - 270px) * .75));min-width:230px;align-self:center}.tt-pad{display:none}}`;
document.head.appendChild(css);
const ov = document.createElement('div'); ov.id = 'telaTetris'; ov.className = 'tela-overlay escondido';
ov.innerHTML = '<div class="tt-caixa" id="ttCaixa"></div>'; document.body.appendChild(ov);
if (typeof TELAS !== 'undefined' && !TELAS.includes('telaTetris')) TELAS.push('telaTetris');
const box = $('ttCaixa');

let AC = null;
function tom(f, d = .06, v = .04) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; o.type = 'square'; g.gain.value = v; o.connect(g); g.connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d); o.stop(AC.currentTime + d); } catch (e) {} }

function parar() { cancelAnimationFrame(raf); raf = 0; if (G) G.on = false; Object.values(rep).forEach(clearTimeout); rep = {}; }
function menu() {
    parar(); tela = 'menu';
    const rec = ls.get('tetRec', {}), difs = Object.entries(DIF).map(([k, d]) => `<button type="button" class="tt-btn${cfg.dif === k ? ' on' : ''}" data-a="dif" data-v="${k}">${d.n}<small>nível ${d.lv} · ×${d.m}</small></button>`).join('');
    box.innerHTML = `<div class="tt-topo"><button type="button" class="tt-btn sec" data-a="hub"><i class="fas fa-arrow-left"></i> Menu</button><span>🏆 Recorde: ${rec[cfg.dif] || 0}</span></div>
    <h1>TETRIS</h1><p class="tt-sub">Encaixe as peças e complete linhas. Quatro de uma vez é um TETRIS! A cada 10 linhas o jogo acelera. Use a reserva (HOLD) para guardar uma peça.</p>
    <div class="tt-seg">${difs}</div><button type="button" class="tt-btn big" data-a="jogar">▶ Jogar</button>
    <p class="tt-sub">Teclado: ◀ ▶ move · ▲ ou X gira · Z gira ao contrário · ▼ desce · Espaço queda direta · C guarda · P pausa. No celular use os botões.</p>`;
}
function saco() { const a = NOMES.split(''); for (let i = 6; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function proxima() { if (G.fila.length < 4) G.fila.push(...saco()); return G.fila.shift(); }
function surgir(t) {
    G.p = { t, r: 0, x: t === 'O' ? 4 : 3, y: t === 'I' ? -1 : 0 }; G.lock = 0; G.movs = 0; G.pode = true; G.acum = 0;
    if (colide(G.p)) fimJogo();
}
function celulas(p, r = p.r, x = p.x, y = p.y) { return ROT[p.t][r].map(([cx, cy]) => [cx + x, cy + y]); }
function colide(p, r = p.r, x = p.x, y = p.y) { return celulas(p, r, x, y).some(([cx, cy]) => cx < 0 || cx >= COLS || cy >= ROWS || (cy >= 0 && G.g[cy][cx])); }
function jogar() {
    ls.set('tetCfg', cfg); parar(); tela = 'jogo'; const d = DIF[cfg.dif];
    G = { g: Array.from({ length: ROWS }, () => Array(COLS).fill(0)), fila: [], p: null, hold: null, pode: true, pts: 0, linhas: 0, nivel: d.lv, ini: d.lv, acum: 0, lock: 0, movs: 0, pausa: false, fim: false, on: true, ult: 0, clr: null, tet: 0 };
    G.fila = saco(); surgir(proxima());
    box.innerHTML = `<div class="tt-topo"><button type="button" class="tt-btn sec" data-a="sair">✕</button><b>TETRIS</b><span id="ttInfo">⭐ 0</span><button type="button" class="tt-btn sec" data-a="pausa" id="ttPausa">⏸</button></div>
    <div class="tt-moldura"><canvas id="ttTab" class="tt-tab" width="${CW}" height="${CH}"></canvas></div>
    <div class="tt-pad"><button type="button" class="tt-btn" data-k="hold">⇄<small>GUARDAR</small></button><button type="button" class="tt-btn" data-k="rot">⟳<small>GIRAR</small></button><button type="button" class="tt-btn" data-k="drop">⤓<small>QUEDA</small></button>
    <button type="button" class="tt-btn" data-k="left">◀</button><button type="button" class="tt-btn" data-k="down">▼</button><button type="button" class="tt-btn" data-k="right">▶</button></div>`;
    box.querySelectorAll('button[data-k]').forEach(b => {
        const k = b.dataset.k, rep1 = ['left', 'right', 'down'].includes(k);
        b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('p'); try { b.setPointerCapture(e.pointerId); } catch (x) {} acao(k); if (rep1) { clearTimeout(rep[k]); rep[k] = setTimeout(function f() { acao(k); rep[k] = setTimeout(f, k === 'down' ? 45 : 60); }, 170); } });
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, () => { b.classList.remove('p'); clearTimeout(rep[k]); }));
    });
    G.ult = performance.now(); raf = requestAnimationFrame(loop);
}
function acao(k) {
    if (!G || G.fim || G.pausa || G.clr) return; const p = G.p;
    if (k === 'left' || k === 'right') { const dx = k === 'left' ? -1 : 1; if (!colide(p, p.r, p.x + dx)) { p.x += dx; tocou(); tom(200, .02, .02); } }
    else if (k === 'down') { if (!colide(p, p.r, p.x, p.y + 1)) { p.y++; G.pts += 1; G.acum = 0; info(); } }
    else if (k === 'rot' || k === 'rotc') girar(k === 'rot' ? 1 : 3);
    else if (k === 'drop') { let n = 0; while (!colide(p, p.r, p.x, p.y + 1)) { p.y++; n++; } G.pts += 2 * n; tom(120, .08, .05); travar(); }
    else if (k === 'hold') segurar();
}
function tocou() { if (G.p && colide(G.p, G.p.r, G.p.x, G.p.y + 1)) { if (G.movs < 15) { G.lock = 0; G.movs++; } } }
function girar(d) {
    const p = G.p; if (p.t === 'O') return; const n = (p.r + d) % 4, tab = (p.t === 'I' ? KI : KJ)[`${p.r}${n}`];
    for (const [kx, ky] of tab) if (!colide(p, n, p.x + kx, p.y - ky)) { p.r = n; p.x += kx; p.y -= ky; tocou(); tom(330, .03, .025); return; }
}
function segurar() {
    if (!G.pode) return; const t = G.p.t; if (G.hold) { const h = G.hold; G.hold = t; surgir(h); } else { G.hold = t; surgir(proxima()); } G.pode = false; tom(260, .06, .03);
}
function info() { const e = $('ttInfo'); if (e) e.textContent = `⭐ ${G.pts}`; }
function travar() {
    const p = G.p; celulas(p).forEach(([x, y]) => { if (y >= 0) G.g[y][x] = PAD[p.t] + 1; else return fimJogo(); });
    if (G.fim) return; tom(150, .06, .04);
    const rows = []; for (let y = 0; y < ROWS; y++) if (G.g[y].every(Boolean)) rows.push(y);
    G.p = null;
    if (rows.length) { G.clr = { rows, t: 0 }; tom([0, 520, 620, 740, 900][rows.length], .2, .06); } else surgir(proxima());
}
function fimClr() {
    const rows = G.clr.rows, n = rows.length; rows.forEach(y => { G.g.splice(y, 1); G.g.unshift(Array(COLS).fill(0)); });
    G.linhas += n; G.pts += Math.round([0, 100, 300, 500, 800][n] * G.nivel * DIF[cfg.dif].m); if (n === 4) G.tet++;
    G.nivel = G.ini + Math.floor(G.linhas / 10); G.clr = null; info(); surgir(proxima());
}
const queda = () => Math.max(40, Math.pow(.8 - (Math.min(G.nivel, 20) - 1) * .007, Math.min(G.nivel, 20) - 1) * 1000);
function loop(t) {
    if (!G || !G.on) return; raf = requestAnimationFrame(loop);
    const dt = Math.min(100, t - G.ult); G.ult = t;
    if (!G.pausa && !G.fim) {
        if (G.clr) { G.clr.t += dt; if (G.clr.t > 450) fimClr(); }
        else if (G.p) {
            const p = G.p;
            if (colide(p, p.r, p.x, p.y + 1)) { G.lock += dt; if (G.lock >= 500) travar(); }
            else { G.lock = 0; G.acum += dt; const q = queda(); while (G.acum >= q && !colide(p, p.r, p.x, p.y + 1)) { p.y++; G.acum -= q; } }
        }
    }
    desenhar();
}
function bloco(c, x, y, k, a = 1) {
    c.globalAlpha = a; c.fillStyle = '#0f380f'; c.fillRect(x, y, CS, CS); c.fillStyle = '#9bbc0f'; c.fillRect(x + 2, y + 2, CS - 4, CS - 4);
    c.fillStyle = '#306230';
    switch (k) {
        case 0: c.fillRect(x + 4, y + 4, CS - 8, CS - 8); break;
        case 1: c.fillRect(x + 2, y + 2, CS - 4, CS - 4); c.fillStyle = '#8bac0f'; c.fillRect(x + 4, y + 4, 4, 4); break;
        case 2: for (let i = 0; i < 3; i++) c.fillRect(x + 3, y + 3 + i * 4, CS - 6, 2); break;
        case 3: for (let i = 0; i < 3; i++) c.fillRect(x + 3 + i * 4, y + 3, 2, CS - 6); break;
        case 4: c.fillRect(x + 2, y + 2, CS - 4, CS - 4); c.fillStyle = '#9bbc0f'; c.fillRect(x + 6, y + 6, 4, 4); break;
        case 5: for (let i = 0; i < 4; i++) c.fillRect(x + 3 + i * 3, y + 3 + i * 3, 3, 3); c.fillRect(x + 3, y + 10, 3, 3); c.fillRect(x + 10, y + 3, 3, 3); break;
        default: c.fillRect(x + 3, y + 3, 4, 4); c.fillRect(x + 9, y + 3, 4, 4); c.fillRect(x + 3, y + 9, 4, 4); c.fillRect(x + 9, y + 9, 4, 4);
    }
    c.globalAlpha = 1;
}
function mini(c, t, cx, cy, s) {
    if (!t) return; const cel = ROT[t][0], xs = cel.map(a => a[0]), ys = cel.map(a => a[1]), w = Math.max(...xs) - Math.min(...xs) + 1, h = Math.max(...ys) - Math.min(...ys) + 1;
    cel.forEach(([x, y]) => { const px = cx - w * s / 2 + (x - Math.min(...xs)) * s, py = cy - h * s / 2 + (y - Math.min(...ys)) * s; c.fillStyle = '#0f380f'; c.fillRect(px, py, s, s); c.fillStyle = '#306230'; c.fillRect(px + 1, py + 1, s - 2, s - 2); });
}
function desenhar() {
    const cv = $('ttTab'); if (!cv || !G) return; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    c.fillStyle = '#9bbc0f'; c.fillRect(0, 0, CW, CH);
    c.fillStyle = '#8bac0f'; for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if ((x + y) % 2) c.fillRect(x * CS, y * CS, CS, CS);
    for (let y = 0; y < ROWS; y++) { const piscar = G.clr && G.clr.rows.includes(y); for (let x = 0; x < COLS; x++) { const v = G.g[y][x]; if (!v) continue; if (piscar) { if (Math.floor(G.clr.t / 75) % 2) { c.fillStyle = '#0f380f'; c.fillRect(x * CS, y * CS, CS, CS); } else { c.fillStyle = '#9bbc0f'; c.fillRect(x * CS, y * CS, CS, CS); } } else bloco(c, x * CS, y * CS, v - 1); } }
    if (G.p && !G.fim) {
        const p = G.p; let gy = p.y; while (!colide(p, p.r, p.x, gy + 1)) gy++;
        if (gy !== p.y) celulas(p, p.r, p.x, gy).forEach(([x, y]) => { if (y >= 0) { c.fillStyle = '#306230'; c.fillRect(x * CS + 1, y * CS + 1, CS - 2, 2); c.fillRect(x * CS + 1, y * CS + CS - 3, CS - 2, 2); c.fillRect(x * CS + 1, y * CS + 1, 2, CS - 2); c.fillRect(x * CS + CS - 3, y * CS + 1, 2, CS - 2); } });
        celulas(p).forEach(([x, y]) => { if (y >= 0) bloco(c, x * CS, y * CS, PAD[p.t]); });
    }
    // painel lateral
    const sx = COLS * CS; c.fillStyle = '#0f380f'; c.fillRect(sx, 0, 2, CH); c.fillStyle = '#9bbc0f'; c.fillRect(sx + 2, 0, CW - sx - 2, CH);
    c.fillStyle = '#0f380f'; c.font = "7px 'Press Start 2P','Courier New',monospace"; c.textAlign = 'center'; c.textBaseline = 'top'; const mx = sx + (CW - sx) / 2 + 1;
    c.fillText('PROXIMA', mx, 8); c.fillStyle = '#8bac0f'; c.fillRect(sx + 8, 20, 64, 36); c.fillRect(sx + 8, 62, 64, 20); c.fillRect(sx + 8, 90, 64, 20); c.fillStyle = '#0f380f';
    mini(c, G.fila[0], mx, 38, 8); mini(c, G.fila[1], mx - 16, 72, 5); mini(c, G.fila[2], mx + 16, 100, 5);
    c.fillText('GUARDAR', mx, 130); c.fillStyle = '#8bac0f'; c.fillRect(sx + 8, 142, 64, 36); c.fillStyle = '#0f380f'; if (G.hold) { c.globalAlpha = G.pode ? 1 : .4; mini(c, G.hold, mx, 160, 8); c.globalAlpha = 1; }
    c.fillText('NIVEL', mx, 194); c.fillText(String(G.nivel), mx, 206); c.fillText('LINHAS', mx, 226); c.fillText(String(G.linhas), mx, 238); c.fillText('PONTOS', mx, 258); c.fillText(String(G.pts), mx, 270);
    if (G.pausa) { c.fillStyle = 'rgba(15,56,15,.78)'; c.fillRect(0, 0, COLS * CS, CH); c.fillStyle = '#9bbc0f'; c.font = "14px 'Press Start 2P','Courier New',monospace"; c.textBaseline = 'middle'; c.fillText('PAUSA', COLS * CS / 2, CH / 2); }
}
function pausar() { if (!G || G.fim) return; G.pausa = !G.pausa; const b = $('ttPausa'); if (b) b.textContent = G.pausa ? '▶' : '⏸'; G.ult = performance.now(); }
function fimJogo() {
    if (G.fim) return; G.fim = true; G.p = G.p; tom(180, .45, .07); Object.values(rep).forEach(clearTimeout); desenhar();
    const rec = ls.get('tetRec', {}), novo = G.pts > (rec[cfg.dif] || 0); if (novo) { rec[cfg.dif] = G.pts; ls.set('tetRec', rec); }
    const est = G.linhas >= 60 ? '⭐⭐⭐' : G.linhas >= 30 ? '⭐⭐' : G.linhas >= 10 ? '⭐' : '💪';
    setTimeout(() => {
        if (tela !== 'jogo') return; tela = 'fim'; parar();
        box.innerHTML = `<h1>Fim de jogo!</h1><div class="tt-est">${est}</div><div class="tt-res"><b>${G.pts} pontos</b><p>${G.linhas} linhas · nível ${G.nivel}</p><p>${G.tet} tetris</p>${novo ? '<p><b>🏆 Novo recorde!</b></p>' : `<p>Recorde: ${rec[cfg.dif] || 0}</p>`}</div>
        <button type="button" class="tt-btn big" data-a="jogar">🔁 Jogar de novo</button><button type="button" class="tt-btn sec" data-a="menu">Mudar dificuldade</button><button type="button" class="tt-btn sec" data-a="hub">Voltar ao menu</button>`;
    }, 800);
}
box.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, v = b.dataset.v;
    if (a === 'dif') { cfg.dif = v; ls.set('tetCfg', cfg); menu(); }
    else if (a === 'jogar') jogar();
    else if (a === 'menu') menu();
    else if (a === 'hub') { parar(); mostrarTela('telaCelularVelho'); }
    else if (a === 'sair') { if (G && !G.fim) G.pausa = true; if (confirm('Sair da partida? A pontuação será perdida.')) menu(); else if (G && !G.fim) { G.pausa = false; G.ult = performance.now(); } }
    else if (a === 'pausa') pausar();
});
const KM = { ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'down', ArrowUp: 'rot', x: 'rot', X: 'rot', z: 'rotc', Z: 'rotc', ' ': 'drop', c: 'hold', C: 'hold', Shift: 'hold' };
let tk = {};
document.addEventListener('keydown', e => {
    if (ov.classList.contains('escondido') || tela !== 'jogo' || !G || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'p' || e.key === 'P') return pausar();
    const k = KM[e.key]; if (!k) return; e.preventDefault();
    if (e.repeat && !['left', 'right', 'down'].includes(k)) return; acao(k);
});
const bt = $('btnHubTetris'); if (bt) bt.onclick = () => { JOGO = null; mostrarTela('telaTetris'); menu(); };
})();
