// JOGO DA MEMÓRIA — "Jogos antigos" (tela própria #telaMemoria). Usa imagens sorteadas da pasta estampa/ (reduzidas para miniaturas, para ficar leve).
// 1 jogador (movimentos, tempo, recorde) ou 2 jogadores (alternam a vez; quem acerta joga de novo).
(() => {
'use strict';
const $ = id => document.getElementById(id);
const IMGS = ['0.png', '1.png', '2.png', '3.png', '4.png', '5.png', '6.jpg', '8.png', '10.png', '11.jpg', '12.png', '13.jpg', '14.png', '15.png', '100.png', '101.png', '102.png', '103.png', '104.png', '105.png', '106.png', '107.png', '108.png', '109.png'];
const DIF = { facil: { n: 'Fácil', q: 6, c: 3 }, normal: { n: 'Normal', q: 8, c: 4 }, dificil: { n: 'Difícil', q: 12, c: 4 } };
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
let cfg = Object.assign({ dif: 'normal', j: 1 }, ls.get('mmCfg', {})); if (!DIF[cfg.dif]) cfg.dif = 'normal'; if (cfg.j !== 2) cfg.j = 1;
let G = null, tmr = 0, tela = 'menu', AC = null; const cache = {};

const css = document.createElement('style');
css.textContent = `
#telaMemoria{align-items:flex-start}
.mm-caixa{width:min(480px,100%);margin:auto;display:flex;flex-direction:column;gap:10px;color:#fff}
.mm-caixa h1{margin:2px 0;text-align:center;font-size:26px;color:#ffd54f}
.mm-sub{text-align:center;margin:0;font-size:13px;color:#ddd;line-height:1.5}
.mm-b{font:inherit;font-size:13px;color:#fff;border:2px solid #c8a64b;border-radius:10px;padding:9px 8px;cursor:pointer;background:linear-gradient(135deg,#2e7d32,#174a1b)}
.mm-b.on{background:linear-gradient(135deg,#ffe082,#ffb300);color:#1b1b1b;font-weight:700}.mm-b.sec{background:rgba(0,0,0,.55)}.mm-b.big{font-size:17px;padding:13px}
.mm-b small{display:block;font-size:11px;opacity:.85}
.mm-linha{display:flex;gap:6px}.mm-linha .mm-b{flex:1}
.mm-topo{display:flex;gap:8px;align-items:center}.mm-topo .mm-b:first-child{flex:0 0 46px}
.mm-topo span{flex:1;text-align:center;font-size:14px;background:rgba(0,0,0,.55);border:1px solid #666;border-radius:8px;padding:8px 4px}
.mm-placar{display:flex;gap:8px}.mm-placar div{flex:1;text-align:center;font-size:14px;border:2px solid #666;border-radius:10px;padding:6px;background:rgba(0,0,0,.55)}
.mm-placar div.vez{border-color:#ffd54f;background:rgba(255,213,79,.18);box-shadow:0 0 10px rgba(255,213,79,.5);font-weight:700}
.mm-moldura{background:linear-gradient(145deg,#d32f2f,#a31515);border-radius:16px;padding:12px;box-shadow:0 6px 0 #6d0e0e,0 10px 24px rgba(0,0,0,.6),inset 0 2px 0 rgba(255,255,255,.25);align-self:center;box-sizing:border-box;width:100%}
.mm-grade{display:grid;gap:8px;background:#3a0b0b;border-radius:8px;padding:8px;box-shadow:inset 0 3px 8px rgba(0,0,0,.7);-webkit-user-select:none;user-select:none}
.mm-c{position:relative;aspect-ratio:1;perspective:600px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.mm-in{position:absolute;inset:0;transition:transform .45s cubic-bezier(.4,.2,.2,1);transform-style:preserve-3d}
.mm-c.aberta .mm-in,.mm-c.par .mm-in{transform:rotateY(180deg)}
.mm-f,.mm-v{position:absolute;inset:0;border-radius:8px;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-sizing:border-box}
.mm-v{background:radial-gradient(circle at 50% 50%,#ffd54f 0 9%,transparent 10%),repeating-linear-gradient(45deg,#e53935 0 6px,#c62828 6px 12px);border:3px solid #f5ecd0;box-shadow:0 3px 4px rgba(0,0,0,.5),inset 0 0 0 2px #c8a64b}
.mm-v::after{content:'★';position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#b71c1c;font-size:clamp(14px,5vw,26px);text-shadow:0 1px 0 #fff3}
.mm-f{transform:rotateY(180deg);background:#f5ecd0 center/cover no-repeat;border:3px solid #f5ecd0;box-shadow:0 3px 4px rgba(0,0,0,.5)}
.mm-c.par .mm-f{border-color:#66bb6a;box-shadow:0 0 12px #66bb6a}.mm-c.par{animation:mmpop .4s}
.mm-c.erro .mm-f{border-color:#ef5350}.mm-c.dica .mm-in{transform:rotateY(180deg)}
@keyframes mmpop{50%{transform:scale(1.08)}}
.mm-msg{text-align:center;font-size:16px;font-weight:700;color:#a5d6a7;background:rgba(0,0,0,.6);border:2px solid #ffd54f;border-radius:12px;padding:10px;line-height:1.6}
.mm-load{text-align:center;padding:40px 0;font-size:15px;color:#ffd54f}`;
document.head.appendChild(css);
const ov = document.createElement('div'); ov.id = 'telaMemoria'; ov.className = 'tela-overlay escondido';
ov.innerHTML = '<div class="mm-caixa" id="mmCaixa"></div>'; document.body.appendChild(ov);
if (typeof TELAS !== 'undefined' && !TELAS.includes('telaMemoria')) TELAS.push('telaMemoria');
const box = $('mmCaixa');
function tom(f, d = .12, v = .06) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; o.type = 'sine'; g.gain.value = v; o.connect(g); g.connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d); o.stop(AC.currentTime + d); } catch (e) {} }
const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const emb = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function miniatura(f) {
    if (cache[f]) return Promise.resolve(cache[f]);
    return new Promise(res => {
        const im = new Image(); im.onload = () => {
            try { const s = 200, c = document.createElement('canvas'); c.width = c.height = s; const m = Math.min(im.naturalWidth, im.naturalHeight), sx = (im.naturalWidth - m) / 2, sy = (im.naturalHeight - m) / 2; c.getContext('2d').drawImage(im, sx, sy, m, m, 0, 0, s, s); cache[f] = c.toDataURL('image/jpeg', .82); }
            catch (e) { cache[f] = 'estampa/' + f; } res(cache[f]);
        }; im.onerror = () => res('estampa/' + f); im.src = 'estampa/' + f;
    });
}
function parar() { clearInterval(tmr); tmr = 0; if (G) { G.on = false; clearTimeout(G.to); } }
function menu() {
    parar(); tela = 'menu';
    const rec = ls.get('mmRec', {}), difs = Object.entries(DIF).map(([k, d]) => `<button type="button" class="mm-b${cfg.dif === k ? ' on' : ''}" data-a="dif" data-v="${k}">${d.n}<small>${d.q} pares</small></button>`).join('');
    box.innerHTML = `<div class="mm-topo"><button type="button" class="mm-b sec" data-a="hub"><i class="fas fa-arrow-left"></i></button><span>🏆 Recorde: ${rec[cfg.dif] ? rec[cfg.dif] + ' jogadas' : '--'}</span></div>
    <h1>🃏 Jogo da Memória</h1><p class="mm-sub">Vire duas cartas por vez e encontre os pares de imagens. Errou? As cartas viram de volta — memorize a posição!</p>
    <div class="mm-linha"><button type="button" class="mm-b${cfg.j === 1 ? ' on' : ''}" data-a="j" data-v="1">👤 1 jogador</button><button type="button" class="mm-b${cfg.j === 2 ? ' on' : ''}" data-a="j" data-v="2">👥 2 jogadores</button></div>
    <div class="mm-linha">${difs}</div><button type="button" class="mm-b big" data-a="jogar">▶ Jogar</button>`;
}
async function jogar() {
    ls.set('mmCfg', cfg); parar(); tela = 'jogo'; const d = DIF[cfg.dif], id = Symbol();
    box.innerHTML = '<div class="mm-load">Embaralhando as cartas…</div>'; G = { id, on: false };
    const arqs = emb(IMGS.slice()).slice(0, d.q), urls = await Promise.all(arqs.map(miniatura));
    if (!G || G.id !== id || tela !== 'jogo') return;
    const cartas = emb(urls.flatMap((u, i) => [{ p: i, u }, { p: i, u }]));
    G = { id, on: true, d, cartas: cartas.map((c, i) => ({ ...c, i, st: 0 })), sel: [], trava: false, mov: 0, ac: 0, seq: 0, pts: [0, 0], vez: 0, pares: [0, 0], t0: Date.now(), secs: 0, fim: false, to: 0 };
    const dois = cfg.j === 2;
    box.innerHTML = `<div class="mm-topo"><button type="button" class="mm-b sec" data-a="sair">✕</button><span id="mmInfo"></span><button type="button" class="mm-b sec" data-a="reiniciar">↻</button></div>
    ${dois ? '<div class="mm-placar"><div id="mmP0"></div><div id="mmP1"></div></div>' : ''}
    <div class="mm-moldura" style="width:min(100%,calc((100vh - ${dois ? 330 : 270}px) * ${d.c / (cartas.length / d.c)}))"><div class="mm-grade" id="mmGrade" style="grid-template-columns:repeat(${d.c},1fr)">${G.cartas.map(c => `<div class="mm-c" data-i="${c.i}"><div class="mm-in"><div class="mm-v"></div><div class="mm-f" style="background-image:url('${c.u}')"></div></div></div>`).join('')}</div></div>
    <div id="mmMsg"></div>`;
    tmr = setInterval(() => { if (G && G.on && !G.fim) { G.secs = Math.floor((Date.now() - G.t0) / 1000); info(); } }, 500); info();
}
function info() {
    if (!G || !G.cartas) return; const e = $('mmInfo'); if (!e) return;
    if (cfg.j === 2) { e.textContent = `⏱ ${fmt(G.secs)} · ${G.mov} jogadas`; for (let k = 0; k < 2; k++) { const p = $('mmP' + k); if (p) { p.textContent = `Jogador ${k + 1}: ${G.pares[k]} par${G.pares[k] === 1 ? '' : 'es'} · ${G.pts[k]} pts`; p.classList.toggle('vez', G.vez === k && !G.fim); } } }
    else e.textContent = `⏱ ${fmt(G.secs)} · ${G.mov} jogadas · ⭐ ${G.pts[0]}`;
}
const el = i => box.querySelector(`.mm-c[data-i="${i}"]`);
function virar(i) {
    if (!G || !G.on || G.fim || G.trava) return; const c = G.cartas[i]; if (!c || c.st) return;
    c.st = 1; el(i).classList.add('aberta'); G.sel.push(i); tom(440 + i * 3, .08, .04);
    if (G.sel.length === 2) {
        G.mov++; const [a, b] = G.sel.map(k => G.cartas[k]);
        if (a.p === b.p) {
            G.trava = true; G.seq++; G.pts[G.vez] += 100 + 50 * (G.seq - 1); G.pares[G.vez]++;
            G.to = setTimeout(() => { G.sel.forEach(k => { G.cartas[k].st = 2; const e = el(k); if (e) { e.classList.remove('aberta'); e.classList.add('par'); } }); G.sel = []; G.trava = false; tom(660, .12, .06); setTimeout(() => tom(880, .16, .06), 100); info(); if (G.cartas.every(x => x.st === 2)) fim(); }, 450);
        } else {
            G.trava = true; G.seq = 0;
            G.to = setTimeout(() => { G.sel.forEach(k => { G.cartas[k].st = 0; const e = el(k); if (e) e.classList.remove('aberta'); }); G.sel = []; G.trava = false; if (cfg.j === 2) G.vez = 1 - G.vez; tom(200, .15, .05); info(); }, 950);
        }
        info();
    }
}
function fim() {
    G.fim = true; clearInterval(tmr); G.secs = Math.floor((Date.now() - G.t0) / 1000); info(); [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tom(f, .2, .07), i * 140));
    let html;
    if (cfg.j === 2) { const [a, b] = G.pares, w = a === b ? 'Empate!' : `🏆 Jogador ${a > b ? 1 : 2} venceu!`; html = `${w}<br>${a} × ${b} pares · ${G.secs ? fmt(G.secs) : '0:00'}`; }
    else { const rec = ls.get('mmRec', {}), novo = !rec[cfg.dif] || G.mov < rec[cfg.dif]; if (novo) { rec[cfg.dif] = G.mov; ls.set('mmRec', rec); } const min = G.d.q, est = G.mov <= min * 1.6 ? '⭐⭐⭐' : G.mov <= min * 2.6 ? '⭐⭐' : '⭐'; html = `🎉 ${est}<br>${G.mov} jogadas em ${fmt(G.secs)} · ${G.pts[0]} pontos${novo ? '<br>🏆 Novo recorde!' : `<br>Recorde: ${rec[cfg.dif]} jogadas`}`; }
    $('mmMsg').innerHTML = `<div class="mm-msg">${html}</div><div class="mm-linha" style="margin-top:10px"><button type="button" class="mm-b big" data-a="jogar">🔁 Jogar de novo</button><button type="button" class="mm-b sec" data-a="menu">Opções</button></div>`;
    $('mmMsg').scrollIntoView({ behavior: 'smooth', block: 'end' });
}
box.addEventListener('click', e => {
    const card = e.target.closest('.mm-c'); if (card) return virar(+card.dataset.i);
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, v = b.dataset.v;
    if (a === 'dif') { cfg.dif = v; ls.set('mmCfg', cfg); menu(); }
    else if (a === 'j') { cfg.j = +v; ls.set('mmCfg', cfg); menu(); }
    else if (a === 'jogar' || a === 'reiniciar') jogar();
    else if (a === 'menu') menu();
    else if (a === 'hub') { parar(); mostrarTela('telaJogosAntigos'); }
    else if (a === 'sair') { if (G && G.cartas && !G.fim && !confirm('Sair da partida?')) return; menu(); }
});
const bt = $('btnHubMemoria'); if (bt) bt.onclick = () => { JOGO = null; mostrarTela('telaMemoria'); menu(); };
})();
