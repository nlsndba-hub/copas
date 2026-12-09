// SHOW DO MILHÃO — tela própria #telaMilhao (estilos injetados aqui; não mexe nos outros jogos).
// 16 perguntas, 5 níveis de dificuldade (sobem conforme avançamos). Ajudas: Pular (3), Cartas, Universitários, Placas.
// Ao clicar em Jogar toca audio/107.mp3 (botão para parar). Perguntas em perguntas_milhao.js.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const PREMIOS = [1000, 2000, 3000, 4000, 5000, 10000, 20000, 30000, 40000, 50000, 100000, 200000, 300000, 400000, 500000, 1000000];
const NIV = ['', 'Fácil', 'Médio', 'Difícil', 'Muito difícil', 'Milhão'];
const nivDe = i => i < 3 ? 1 : i < 6 ? 2 : i < 9 ? 3 : i < 13 ? 4 : 5;
const RS = v => 'R$ ' + v.toLocaleString('pt-BR');
const parar$ = i => i ? PREMIOS[i - 1] : 0;
const errar$ = i => i === 15 ? 0 : Math.floor(parar$(i) / 2);
const L = 'ABCD';
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let S = null, tm = 0, au = null;

const css = document.createElement('style');
css.textContent = `
#telaMilhao{align-items:flex-start}
.ml-caixa{width:min(520px,100%);margin:auto;display:flex;flex-direction:column;gap:10px;color:#fff}
.ml-caixa h1{margin:2px 0;text-align:center;font-size:28px;color:#ffd54f;text-shadow:0 2px 0 #000}
.ml-sub{text-align:center;margin:0;color:#d9e8da;font-size:13px;line-height:1.5}
.ml-b{font:inherit;font-size:14px;color:#fff;border:2px solid #c8a64b;border-radius:10px;padding:10px 12px;cursor:pointer;background:linear-gradient(135deg,#2e7d32,#174a1b)}
.ml-b:active{transform:translateY(1px)}.ml-b:disabled{opacity:.4;cursor:default}
.ml-b.sec{background:rgba(0,0,0,.55);font-size:13px}.ml-b.big{font-size:18px;padding:14px;color:#1b1b1b;background:linear-gradient(135deg,#ffe082,#ffb300);font-weight:700}
.ml-topo{display:flex;gap:8px;justify-content:space-between}.ml-topo .ml-b{flex:1}.ml-topo .ml-b:first-child{flex:0 0 46px}
.ml-info{display:flex;justify-content:space-between;align-items:center;font-size:14px}
.ml-niv{padding:3px 10px;border-radius:99px;font-size:12px;font-weight:700;color:#1b1b1b;background:#a5d6a7}.ml-niv.n2{background:#fff59d}.ml-niv.n3{background:#ffcc80}.ml-niv.n4{background:#ef9a9a}.ml-niv.n5{background:#ffd54f;box-shadow:0 0 10px #ffd54f}
.ml-vals{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.ml-vals span{background:rgba(0,0,0,.55);border:1px solid #666;border-radius:8px;padding:5px 4px;text-align:center;font-size:11px;color:#d9e8da}
.ml-vals span b{display:block;font-size:13px;color:#fff;margin-top:2px}.ml-vals span.c{border-color:#ffd54f}.ml-vals span.c b{color:#ffd54f}
.ml-perg{padding:18px 14px;text-align:center;font-size:19px;line-height:1.35;font-weight:600;border:3px solid #c8a64b;border-radius:14px;background:linear-gradient(135deg,#1f5f24,#0f2f12);box-shadow:0 0 18px rgba(231,196,92,.35);min-height:96px;display:flex;align-items:center;justify-content:center}
.ml-ops{display:grid;grid-template-columns:1fr;gap:8px}
.ml-op{display:flex;align-items:center;gap:10px;text-align:left;font:inherit;font-size:16px;color:#fff;padding:12px;border:2px solid #c8a64b;border-radius:99px;background:linear-gradient(135deg,#2e7d32,#174a1b);cursor:pointer;min-height:48px}
.ml-op i{font-style:normal;font-weight:700;color:#ffd54f;flex:none;width:22px;text-align:center}
.ml-op.sel{background:linear-gradient(135deg,#ffe082,#ffb300);color:#1b1b1b}.ml-op.sel i{color:#1b1b1b}
.ml-op.certa{background:#2e9e34;border-color:#fff;animation:mlpisca .5s 3}.ml-op.errada{background:#c62828;border-color:#fff}
.ml-op.elim{visibility:hidden}.ml-op:disabled{cursor:default}
@keyframes mlpisca{50%{background:#8bd48e}}
@media(min-width:560px){.ml-ops{grid-template-columns:1fr 1fr}}
.ml-ajuda{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.ml-ajuda .ml-b{padding:8px 2px;font-size:11px;line-height:1.3}.ml-ajuda .ml-b span{display:block;font-size:20px}
.ml-dica{background:rgba(0,0,0,.6);border:1px solid #ffd54f;border-radius:10px;padding:10px;font-size:13px;line-height:1.6}
.ml-bar{display:flex;align-items:center;gap:6px}.ml-bar u{display:block;height:10px;background:#ffd54f;border-radius:5px;text-decoration:none}
.ml-msg{text-align:center;font-size:17px;font-weight:700;padding:8px}.ml-msg.ok{color:#a5d6a7}.ml-msg.no{color:#ef9a9a}
.ml-esc{background:rgba(0,0,0,.6);border:1px solid #666;border-radius:10px;padding:8px;display:grid;grid-template-columns:1fr 1fr;gap:3px 12px;font-size:12px}
.ml-esc div{display:flex;justify-content:space-between;padding:2px 6px;border-radius:5px}.ml-esc .at{background:#ffd54f;color:#1b1b1b;font-weight:700}.ml-esc .ok{color:#a5d6a7}.ml-esc .mk{color:#ffd54f}
.ml-res{background:rgba(0,0,0,.6);border:2px solid #c8a64b;border-radius:12px;padding:16px;text-align:center;line-height:1.8}.ml-res b{font-size:26px;color:#ffd54f;display:block}
.ml-sel{display:flex;gap:6px}.ml-sel .ml-b{flex:1}`;
document.head.appendChild(css);
const ov = document.createElement('div'); ov.id = 'telaMilhao'; ov.className = 'tela-overlay escondido';
ov.innerHTML = '<div class="ml-caixa" id="mlCaixa"></div>';
document.body.appendChild(ov);
if (typeof TELAS !== 'undefined' && !TELAS.includes('telaMilhao')) TELAS.push('telaMilhao');
const box = $('mlCaixa');

let AC = null;
function tom(seq) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); seq.forEach(([f, t, d]) => { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; o.type = 'triangle'; o.connect(g); g.connect(AC.destination); const a = AC.currentTime + t; g.gain.setValueAtTime(.08, a); g.gain.exponentialRampToValueAtTime(.0001, a + d); o.start(a); o.stop(a + d); }); } catch (e) {} }

function tocarAudio() {
    pararAudio(); const a = new Audio('audio/107.mp3'); au = a;
    a.onended = () => { if (au === a) { au = null; marcarAudio(); } };
    a.play().catch(() => { if (au === a) { au = null; marcarAudio(); } }); marcarAudio();
}
function pararAudio() { if (au) { try { au.pause(); } catch (e) {} au = null; } marcarAudio(); }
function marcarAudio() { const b = $('mlAud'); if (b) b.textContent = au ? '⏹ Parar áudio' : '▶ Áudio'; }

function sortear(n) {
    const B = MILHAO_BANCO, vistas = new Set(ls.get('mlVistas', []));
    let c = B.filter(q => q.n === n && !vistas.has(q.id));
    if (!c.length) { B.forEach(q => { if (q.n === n) vistas.delete(q.id); }); c = B.filter(q => q.n === n); }
    if (!c.length) c = B.filter(q => Math.abs(q.n - n) <= 1);
    const q = c[Math.floor(Math.random() * c.length)];
    vistas.add(q.id); ls.set('mlVistas', [...vistas].slice(-800));
    return { q: q.q, n: q.n, o: shuf([q.c, ...q.e]).map(t => ({ t, ok: t === q.c })) };
}
function novaPergunta() { S.q = sortear(nivDe(S.i)); S.sel = null; S.fase = 'perg'; S.elim = []; S.dica = ''; S.msg = ''; }

function menu() {
    clearTimeout(tm); S = null; pararAudio();
    const r = ls.get('mlRec', 0);
    box.innerHTML = `<div class="ml-topo"><button type="button" class="ml-b sec" data-a="hub"><i class="fas fa-arrow-left"></i></button><button type="button" class="ml-b sec" style="cursor:default">🏆 Melhor prêmio: ${RS(r)}</button></div>
    <h1>💰 SHOW DO MILHÃO</h1><p class="ml-sub">16 perguntas, de R$ 1 mil a R$ 1 milhão. A dificuldade sobe a cada etapa: Fácil, Médio, Difícil, Muito difícil e Milhão.</p>
    <div class="ml-esc">${PREMIOS.map((p, i) => `<div class="${i === 15 ? 'mk' : ''}"><span>${i + 1}</span><span>${RS(p)}</span></div>`).join('')}</div>
    <p class="ml-sub">Você pode <b>parar</b> e levar o prêmio atual. Se <b>errar</b>, leva metade do que acumulou (na do milhão, leva zero). Ajudas: 3 pulos, Cartas, Universitários e Placas.</p>
    <button type="button" class="ml-b big" data-a="jogar">▶ Jogar</button>`;
}
function jogar() {
    S = { i: 0, pulos: 3, cartas: true, univ: true, placas: true, escada: false };
    novaPergunta(); tocarAudio(); tela();
}
function tela() {
    const q = S.q, rev = S.fase === 'rev', trava = S.fase !== 'perg';
    const ops = q.o.map((o, k) => {
        let c = 'ml-op'; if (S.elim.includes(k)) c += ' elim';
        if (rev) { if (o.ok) c += ' certa'; else if (S.sel === k) c += ' errada'; } else if (S.sel === k) c += ' sel';
        return `<button type="button" class="${c}" data-a="op" data-k="${k}" ${trava || S.elim.includes(k) ? 'disabled' : ''}><i>${L[k]}</i><span>${esc(o.t)}</span></button>`;
    }).join('');
    const esc2 = S.escada ? `<div class="ml-esc">${PREMIOS.map((p, i) => `<div class="${i === S.i ? 'at' : i < S.i ? 'ok' : (i === 4 || i === 9 || i === 15 ? 'mk' : '')}"><span>${i + 1}</span><span>${RS(p)}</span></div>`).join('')}</div>` : '';
    let acoes = '';
    if (S.fase === 'perg') acoes = `<div class="ml-sel"><button type="button" class="ml-b big" data-a="conf" ${S.sel === null ? 'disabled' : ''}>✔ Confirmar${S.sel === null ? '' : ' ' + L[S.sel]}</button></div><button type="button" class="ml-b sec" data-a="parar">✋ Parar e levar ${RS(parar$(S.i))}</button>`;
    else if (S.fase === 'rev') acoes = S.q.o[S.sel].ok ? `<div class="ml-msg ok">✅ Resposta certa! Você garantiu ${RS(PREMIOS[S.i])}</div><button type="button" class="ml-b big" data-a="prox">${S.i === 15 ? '🏆 Ver prêmio' : 'Próxima pergunta ▶'}</button>` : `<div class="ml-msg no">❌ Resposta errada!</div><button type="button" class="ml-b big" data-a="prox">Ver resultado</button>`;
    else acoes = `<div class="ml-msg">Resposta final: ${L[S.sel]}… 🤞</div>`;
    const aj = (a, ic, nm, ok, ex = '') => `<button type="button" class="ml-b sec" data-a="${a}" ${ok && S.fase === 'perg' ? '' : 'disabled'}><span>${ic}</span>${nm}${ex}</button>`;
    box.innerHTML = `<div class="ml-topo"><button type="button" class="ml-b sec" data-a="sair">✕</button><button type="button" class="ml-b sec" data-a="audio" id="mlAud">${au ? '⏹ Parar áudio' : '▶ Áudio'}</button><button type="button" class="ml-b sec" data-a="escada">💰 Escada</button></div>
    <div class="ml-info"><b>Pergunta ${S.i + 1} de 16</b><span class="ml-niv n${nivDe(S.i)}">Nível: ${NIV[nivDe(S.i)]}</span></div>
    <div class="ml-vals"><span>Errar<b>${RS(errar$(S.i))}</b></span><span class="c">Parar<b>${RS(parar$(S.i))}</b></span><span>Acertar<b>${RS(PREMIOS[S.i])}</b></span></div>${esc2}
    <div class="ml-perg">${esc(q.q)}</div><div class="ml-ops">${ops}</div>${S.dica ? `<div class="ml-dica">${S.dica}</div>` : ''}
    <div class="ml-ajuda">${aj('pular', '⏭', 'Pular', S.pulos > 0, ` (${S.pulos})`)}${aj('cartas', '🃏', 'Cartas', S.cartas)}${aj('univ', '🎓', 'Universit.', S.univ)}${aj('placas', '🪧', 'Placas', S.placas)}</div>${acoes}`;
}
const vivas = () => S.q.o.map((o, k) => k).filter(k => !S.elim.includes(k));
function ajuda(a) {
    if (!S || S.fase !== 'perg') return; const n = S.q.n, certa = S.q.o.findIndex(o => o.ok);
    if (a === 'pular' && S.pulos > 0) { S.pulos--; novaPergunta(); S.dica = '⏭ Pergunta pulada: veja a nova!'; }
    else if (a === 'cartas' && S.cartas) {
        S.cartas = false; const k = Math.floor(Math.random() * 4), erradas = shuf(vivas().filter(x => x !== certa)).slice(0, k); S.elim.push(...erradas); if (erradas.includes(S.sel)) S.sel = null;
        S.dica = `🃏 Você tirou a carta <b>${k}</b>: ${k ? `${k} alternativa${k > 1 ? 's' : ''} errada${k > 1 ? 's' : ''} eliminada${k > 1 ? 's' : ''}.` : 'nenhuma alternativa eliminada.'}`;
    } else if (a === 'univ' && S.univ) {
        S.univ = false; const p = [.92, .82, .7, .55, .45][n - 1], v = vivas(), erro = v.filter(x => x !== certa);
        const op = [1, 2, 3].map(i => `Universitário ${i}: acho que é a <b>${L[Math.random() < p || !erro.length ? certa : erro[Math.floor(Math.random() * erro.length)]]}</b>`);
        S.dica = '🎓 ' + op.join('<br>');
    } else if (a === 'placas' && S.placas) {
        S.placas = false; const v = vivas(), w = [70, 58, 45, 35, 28][n - 1] + Math.random() * 15, pc = {}; let rest = 100 - w; const outros = v.filter(x => x !== certa), pesos = outros.map(() => Math.random() + .2), soma = pesos.reduce((x, y) => x + y, 0) || 1;
        v.forEach(k => { pc[k] = k === certa ? (outros.length ? w : 100) : rest * pesos[outros.indexOf(k)] / soma; });
        S.dica = '🪧 Placas da plateia:' + v.map(k => `<div class="ml-bar"><b>${L[k]}</b><u style="width:${Math.round(pc[k] * .7)}%"></u>${Math.round(pc[k])}%</div>`).join('');
    }
    tela();
}
function confirmar() {
    if (!S || S.fase !== 'perg' || S.sel === null) return; S.fase = 'susp'; tela(); tom([[330, 0, .25], [330, .35, .25], [330, .7, .25]]);
    const meu = S; tm = setTimeout(() => {
        if (S !== meu) return; S.fase = 'rev'; const ok = S.q.o[S.sel].ok; tom(ok ? [[523, 0, .15], [659, .15, .15], [784, .3, .3]] : [[220, 0, .3], [165, .3, .5]]); tela();
    }, 1800);
}
function fim(tipo) {
    clearTimeout(tm); pararAudio(); const i = S.i;
    const v = tipo === 'ganhou' ? 1000000 : tipo === 'parou' ? parar$(i) : errar$(i);
    const rec = ls.get('mlRec', 0), novo = v > rec; if (novo) ls.set('mlRec', v);
    const certa = S.q.o.find(o => o.ok).t;
    box.innerHTML = `<h1>${tipo === 'ganhou' ? '🏆 MILIONÁRIO!' : tipo === 'parou' ? '✋ Você parou' : '😢 Fim de jogo'}</h1>
    <div class="ml-res">${tipo === 'ganhou' ? 'Você respondeu as 16 perguntas e levou' : tipo === 'parou' ? `Parou na pergunta ${i + 1} e levou` : `Errou a pergunta ${i + 1} (resposta certa: <b style="font-size:16px">${esc(certa)}</b>) e levou`}<b>${RS(v)}</b>${novo && v ? '<div>🏆 Novo melhor prêmio!</div>' : `<div>Melhor prêmio: ${RS(Math.max(rec, v))}</div>`}</div>
    <button type="button" class="ml-b big" data-a="jogar">🔁 Jogar de novo</button><button type="button" class="ml-b sec" data-a="menu">Regras e prêmios</button><button type="button" class="ml-b sec" data-a="hub">Voltar ao menu inicial</button>`;
    S = null;
}
box.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a;
    if (a === 'jogar') jogar();
    else if (a === 'menu') menu();
    else if (a === 'hub') { clearTimeout(tm); S = null; pararAudio(); mostrarTela('telaRaciocinio'); }
    else if (a === 'audio') { au ? pararAudio() : tocarAudio(); }
    else if (a === 'escada') { S.escada = !S.escada; tela(); }
    else if (a === 'op') { if (S && S.fase === 'perg') { S.sel = +b.dataset.k; tela(); } }
    else if (a === 'conf') confirmar();
    else if (a === 'parar') { if (confirm(`Parar e levar ${RS(parar$(S.i))}?`)) fim('parou'); }
    else if (a === 'prox') { if (S.q.o[S.sel].ok) { if (S.i === 15) fim('ganhou'); else { S.i++; novaPergunta(); tela(); } } else fim('errou'); }
    else if (a === 'sair') { if (confirm('Sair da partida? O prêmio será perdido.')) menu(); }
    else ajuda(a);
});
document.addEventListener('keydown', e => {
    if (ov.classList.contains('escondido') || !S || S.fase !== 'perg' || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = 'abcd'.indexOf(e.key.toLowerCase()); if (k >= 0 && !S.elim.includes(k)) { S.sel = k; tela(); } else if (e.key === 'Enter') confirmar();
});
const bt = $('btnHubMilhao'); if (bt) bt.onclick = () => { JOGO = null; mostrarTela('telaMilhao'); menu(); };
})();
