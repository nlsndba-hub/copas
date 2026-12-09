// RACHA CUCA — quebra-cabeça de deslizar (tela própria #telaRacha). Usa imagens sorteadas da pasta estampa/.
// Física: arraste a peça (ou a fileira até o buraco), a peça segue o dedo, trava nas bordas e, ao soltar, é puxada por uma mola até encaixar (ou voltar).
(() => {
'use strict';
const $ = id => document.getElementById(id);
const IMGS = ['0.png', '1.png', '2.png', '3.png', '4.png', '5.png', '6.jpg', '8.png', '10.png', '11.jpg', '12.png', '13.jpg', '14.png', '15.png', '100.png', '101.png', '102.png', '103.png', '104.png', '105.png', '106.png', '107.png', '108.png', '109.png'];
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
let N = [3, 4, 5].includes(ls.get('rcN', 4)) ? ls.get('rcN', 4) : 4, R = null, D = null, raf = 0, tmr = 0, AC = null;

const css = document.createElement('style');
css.textContent = `
#telaRacha{align-items:flex-start}
.rc-caixa{width:min(480px,100%);margin:auto;display:flex;flex-direction:column;gap:10px;color:#fff}
.rc-caixa h1{margin:2px 0;text-align:center;font-size:26px;color:#ffd54f}
.rc-b{font:inherit;font-size:13px;color:#fff;border:2px solid #c8a64b;border-radius:10px;padding:9px 8px;cursor:pointer;background:linear-gradient(135deg,#2e7d32,#174a1b)}
.rc-b.on{background:linear-gradient(135deg,#ffe082,#ffb300);color:#1b1b1b;font-weight:700}.rc-b.sec{background:rgba(0,0,0,.55)}
.rc-topo{display:flex;gap:8px;align-items:center}.rc-topo .rc-b:first-child{flex:0 0 46px}.rc-topo span{flex:1;text-align:center;font-size:14px;background:rgba(0,0,0,.55);border:1px solid #666;border-radius:8px;padding:8px 4px}
.rc-linha{display:flex;gap:6px}.rc-linha .rc-b{flex:1}
.rc-moldura{background:linear-gradient(145deg,#d32f2f,#a31515);border-radius:16px;padding:14px 14px 8px;box-shadow:0 6px 0 #6d0e0e,0 10px 24px rgba(0,0,0,.6),inset 0 2px 0 rgba(255,255,255,.25);width:min(100%,calc(100vh - 360px));min-width:270px;align-self:center;box-sizing:border-box}
.rc-grid{position:relative;width:100%;aspect-ratio:1;background:#3a0b0b center/cover;border-radius:6px;box-shadow:inset 0 3px 8px rgba(0,0,0,.7);touch-action:none;-webkit-user-select:none;user-select:none;overflow:hidden}
.rc-t{position:absolute;left:0;top:0;border:2px solid #f5ecd0;border-radius:4px;box-sizing:border-box;background-color:#f5ecd0;background-origin:border-box;background-clip:border-box;box-shadow:0 2px 3px rgba(0,0,0,.5);cursor:grab;will-change:transform;transition:opacity .7s}
.rc-t b{display:none;position:absolute;left:3px;top:2px;font-size:12px;color:#fff;background:rgba(0,0,0,.6);border-radius:4px;padding:0 4px}.rc-num .rc-t b{display:block}
.rc-t.tremer{animation:rctremer .25s}@keyframes rctremer{25%{margin-left:-4px}75%{margin-left:4px}}
.rc-ring{position:absolute;left:0;top:0;border-radius:50%;border:7px solid #151515;box-sizing:border-box;pointer-events:none;box-shadow:inset 0 0 6px #000,0 1px 0 rgba(255,255,255,.15)}
.rc-done .rc-t,.rc-done .rc-ring{opacity:0}
.rc-rot{font-weight:800;color:#111;font-size:15px;padding:8px 2px 4px;letter-spacing:.5px;text-align:left}
.rc-mod{align-self:center;width:84px;height:84px;border:3px solid #c8a64b;border-radius:8px;background:center/cover}
.rc-msg{text-align:center;font-size:17px;font-weight:700;color:#a5d6a7;background:rgba(0,0,0,.6);border:2px solid #ffd54f;border-radius:12px;padding:10px}`;
document.head.appendChild(css);
const ov = document.createElement('div'); ov.id = 'telaRacha'; ov.className = 'tela-overlay escondido';
ov.innerHTML = '<div class="rc-caixa" id="rcCaixa"></div>';
document.body.appendChild(ov);
if (typeof TELAS !== 'undefined' && !TELAS.includes('telaRacha')) TELAS.push('telaRacha');
const box = $('rcCaixa');

function tom(f, d = .05, v = .06) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; o.type = 'triangle'; g.gain.value = v; o.connect(g); g.connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d); o.stop(AC.currentTime + d); } catch (e) {} }
const fmt = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');

function novo(trocar) {
    cancelAnimationFrame(raf); clearInterval(tmr); D = null;
    let file = R && !trocar ? R.file : null;
    if (!file) { const ult = ls.get('rcUlt', ''); const op = IMGS.filter(f => f !== ult); file = op[Math.floor(Math.random() * op.length)]; ls.set('rcUlt', file); }
    const im = new Image(); const ini = () => { R = { n: N, file, w: im.naturalWidth || 1, h: im.naturalHeight || 1, tiles: [], els: {}, moves: 0, secs: 0, t0: 0, done: false, anim: false, num: R ? R.num : false, mod: R ? R.mod : true }; monta(); };
    im.onload = ini; im.onerror = ini; im.src = 'estampa/' + file;
}
function embaralha() {
    const n = R.n, t = Array.from({ length: n * n }, (_, i) => i < n * n - 1 ? i : -1); let e = n * n - 1, ant = -1;
    for (let k = 0; k < 60 * n; k++) {
        const viz = []; const r = Math.floor(e / n), c = e % n;
        if (r > 0) viz.push(e - n); if (r < n - 1) viz.push(e + n); if (c > 0) viz.push(e - 1); if (c < n - 1) viz.push(e + 1);
        const o = viz.filter(v => v !== ant), p = o[Math.floor(Math.random() * o.length)];
        t[e] = t[p]; t[p] = -1; ant = e; e = p;
    }
    if (resolvido(t)) return embaralha(); R.tiles = t;
}
const resolvido = t => t.every((v, i) => v === (i < t.length - 1 ? i : -1));
function monta() {
    const n = R.n, rec = ls.get('rcRec' + n, 0);
    box.innerHTML = `<div class="rc-topo"><button type="button" class="rc-b sec" data-a="hub"><i class="fas fa-arrow-left"></i></button><span>Movimentos: <b id="rcMov">0</b></span><span>⏱ <b id="rcTempo">00:00</b></span></div>
    <h1>🧩 RACHA CUCA</h1>
    <div class="rc-linha">${[3, 4, 5].map(k => `<button type="button" class="rc-b${k === n ? ' on' : ''}" data-a="n" data-v="${k}">${k}×${k}</button>`).join('')}</div>
    ${R.mod ? `<div class="rc-mod" style="background-image:url('estampa/${R.file}')"></div>` : ''}
    <div class="rc-moldura"><div class="rc-grid${R.num ? ' rc-num' : ''}" id="rcGrid"><div class="rc-ring" id="rcRing"></div></div><div class="rc-rot">Quebra Cabeça${rec ? ` · recorde ${rec}` : ''}</div></div>
    <div id="rcMsg"></div>
    <div class="rc-linha"><button type="button" class="rc-b" data-a="emb">🔀 Embaralhar</button><button type="button" class="rc-b" data-a="img">🖼 Outra imagem</button></div>
    <div class="rc-linha"><button type="button" class="rc-b sec" data-a="mod">👁 Modelo</button><button type="button" class="rc-b sec" data-a="num">🔢 Números</button></div>`;
    const g = $('rcGrid'); embaralha();
    for (let i = 0; i < n * n - 1; i++) { const el = document.createElement('div'); el.className = 'rc-t'; el.innerHTML = `<b>${i + 1}</b>`; g.appendChild(el); R.els[i] = el; }
    layout(); g.classList.remove('rc-done');
    clearInterval(tmr); tmr = setInterval(() => { if (R.t0 && !R.done) { R.secs = Math.floor((Date.now() - R.t0) / 1000); const e = $('rcTempo'); if (e) e.textContent = fmt(R.secs); } }, 500);
}
function geo() { const g = $('rcGrid'), W = g.clientWidth, n = R.n, cell = W / n, gap = Math.max(2, cell * .04); return { W, cell, gap }; }
function posiciona(id, x, y, G) { R.els[id].style.transform = `translate3d(${x * G.cell + G.gap / 2}px,${y * G.cell + G.gap / 2}px,0)`; }
function layout() {
    if (!R || !$('rcGrid')) return; const G = geo(), n = R.n, s = G.cell - G.gap;
    const W = G.W, bw = R.w >= R.h ? W * R.w / R.h : W, bh = R.w >= R.h ? W : W * R.h / R.w, ox = (W - bw) / 2, oy = (W - bh) / 2;
    R.tiles.forEach((id, i) => {
        if (id < 0) { const r = $('rcRing'); r.style.width = r.style.height = s * .7 + 'px'; r.style.transform = `translate3d(${(i % n) * G.cell + G.gap / 2 + s * .15}px,${Math.floor(i / n) * G.cell + G.gap / 2 + s * .15}px,0)`; return; }
        const el = R.els[id], c = id % n, r = Math.floor(id / n);
        el.style.width = el.style.height = s + 'px'; el.style.backgroundImage = `url('estampa/${R.file}')`; el.style.backgroundSize = `${bw}px ${bh}px`;
        el.style.backgroundPosition = `${ox - (c * G.cell + G.gap / 2)}px ${oy - (r * G.cell + G.gap / 2)}px`;
        posiciona(id, i % n, Math.floor(i / n), G);
    });
}
window.addEventListener('resize', layout);

function aplica(p) { const G = geo(), n = R.n; D.grupo.forEach(([id, i]) => posiciona(id, (i % n) + D.dx * p, Math.floor(i / n) + D.dy * p, G)); }
function comeca(e) {
    if (!R || R.done || R.anim) return; const el = e.target.closest('.rc-t'); if (!el) return; const id = +Object.keys(R.els).find(k => R.els[k] === el), n = R.n;
    const ti = R.tiles.indexOf(id), ei = R.tiles.indexOf(-1), tr = Math.floor(ti / n), tc = ti % n, er = Math.floor(ei / n), ec = ei % n;
    let dx = 0, dy = 0, passo; if (tr === er) { dx = ec > tc ? 1 : -1; passo = dx; } else if (tc === ec) { dy = er > tr ? 1 : -1; passo = dy * n; } else { el.classList.remove('tremer'); void el.offsetWidth; el.classList.add('tremer'); tom(120, .06, .04); return; }
    const grupo = []; for (let i = ti; i !== ei; i += passo) grupo.push([R.tiles[i], i]);
    $('rcGrid').setPointerCapture(e.pointerId);
    D = { grupo, dx, dy, passo, sx: e.clientX, sy: e.clientY, p: 0, v: 0, max: 0, t: performance.now(), id: e.pointerId };
}
function move(e) {
    if (!D || e.pointerId !== D.id || R.anim) return; const G = geo(), proj = ((e.clientX - D.sx) * D.dx + (e.clientY - D.sy) * D.dy) / G.cell, p = Math.max(0, Math.min(1, proj)), now = performance.now(), dt = Math.max(.001, (now - D.t) / 1000);
    D.v = D.v * .6 + ((p - D.p) / dt) * .4; D.p = p; D.t = now; D.max = Math.max(D.max, p); aplica(p);
}
function solta(e, cancel) {
    if (!D || e.pointerId !== D.id || R.anim) return; const alvo = cancel ? 0 : (D.max < .06 ? 1 : (D.p + D.v * .12 > .5 ? 1 : 0));
    R.anim = true; let p = D.p, v = D.v, ult = performance.now(); const k = 420, c = 36;
    const passo = t => {
        const dt = Math.min(.033, (t - ult) / 1000); ult = t; v += (k * (alvo - p) - c * v) * dt; p += v * dt;
        if (p >= 1) { p = 1; v = 0; } if (p <= 0) { p = 0; v = 0; } D.p = p; aplica(p);
        if (Math.abs(alvo - p) < .003 && Math.abs(v) < .05) fimMov(alvo); else raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
}
function fimMov(alvo) {
    if (alvo === 1) {
        const ei = R.tiles.indexOf(-1), g = D.grupo.slice().reverse(); // do mais perto do buraco para o mais longe
        g.forEach(([id, i]) => { R.tiles[i + D.passo] = id; }); R.tiles[D.grupo[0][1]] = -1; void ei;
        R.moves++; if (!R.t0) R.t0 = Date.now(); $('rcMov').textContent = R.moves; tom(200, .05, .08); try { navigator.vibrate && navigator.vibrate(8); } catch (x) {}
    }
    D = null; R.anim = false; layout();
    if (alvo === 1 && resolvido(R.tiles)) vitoria();
}
function vitoria() {
    R.done = true; R.secs = Math.floor((Date.now() - R.t0) / 1000); $('rcTempo').textContent = fmt(R.secs); $('rcGrid').style.backgroundImage = `url('estampa/${R.file}')`; $('rcGrid').classList.add('rc-done');
    const rec = ls.get('rcRec' + R.n, 0), novoRec = !rec || R.moves < rec; if (novoRec) ls.set('rcRec' + R.n, R.moves);
    $('rcMsg').innerHTML = `<div class="rc-msg">🎉 Resolvido em ${R.moves} movimentos e ${fmt(R.secs)}!${novoRec ? '<br>🏆 Novo recorde!' : ''}</div>`;
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tom(f, .18, .08), i * 140));
}
box.addEventListener('pointerdown', e => { if (e.target.closest('#rcGrid')) { e.preventDefault(); comeca(e); } });
box.addEventListener('pointermove', e => { if (e.target.closest('#rcGrid') || D) move(e); });
box.addEventListener('pointerup', e => solta(e, false));
box.addEventListener('pointercancel', e => solta(e, true));
box.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'hub') { cancelAnimationFrame(raf); clearInterval(tmr); D = null; if (R) R.anim = false; mostrarTela('telaJogosAntigos'); }
    else if (a === 'n') { N = +b.dataset.v; ls.set('rcN', N); novo(false); }
    else if (a === 'emb') novo(false);
    else if (a === 'img') novo(true);
    else if (a === 'mod') { R.mod = !R.mod; const msg = $('rcMsg').innerHTML; monta(); $('rcMsg').innerHTML = ''; void msg; }
    else if (a === 'num') { R.num = !R.num; $('rcGrid').classList.toggle('rc-num', R.num); }
});
const bt = $('btnHubRacha'); if (bt) bt.onclick = () => { JOGO = null; mostrarTela('telaRacha'); novo(true); };
})();
