// RESPOSTA SEM PERGUNTA — tela própria #telaResposta. Perguntas em resposta_dados.js.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const RODADAS = 10, META = 100;
const norm = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[-–—]/g, ' ').replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim().replace(/^(o|a|os|as|um|uma) /, '');
const sorteio = n => window.crypto && crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] % n : Math.floor(Math.random() * n);
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = sorteio(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let S = null;

const css = document.createElement('style');
css.textContent = `
#telaResposta{align-items:flex-start;background:radial-gradient(#0d47a1,#061a3d)}
.rs-caixa{width:min(520px,100%);margin:auto;color:#fff;text-align:center;display:flex;flex-direction:column;gap:8px}
.rs-caixa h2,.rs-caixa p{margin:0}
.rs-placas{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.rs-placa{min-width:62px;min-height:36px;padding:4px 8px;border-radius:8px;font:bold 15px inherit;border:2px solid #fff3c4;background:linear-gradient(#e7c45c,#b8912c);color:#1a1200;cursor:pointer}
.rs-placa.aberta{background:#fff;border-color:#fff;color:#000;cursor:default}
.rs-linha{display:flex;gap:6px}
.rs-linha input{flex:1;min-width:0;font-size:17px;padding:10px;border-radius:10px;border:2px solid #ffd54f}
#telaResposta.com-teclado .rs-topo{display:none}`;
document.head.appendChild(css);

const ov = document.createElement('div'); ov.id = 'telaResposta'; ov.className = 'tela-overlay escondido';
ov.innerHTML = '<div class="rs-caixa"></div>';
document.body.appendChild(ov);
if (typeof TELAS !== 'undefined' && !TELAS.includes('telaResposta')) TELAS.push('telaResposta');
const cx = ov.firstChild;
const voltar = '<button type="button" class="btn-sec" data-a="hub">Voltar</button>';

// perguntas ainda não vistas vêm primeiro
function sortear() {
    // 6 gerais + 2 de capitais + 2 extras, embaralhadas
    const capitais = window.RESPOSTAS_CAPITAIS || [];
    const c = pegar(capitais, capitais.length ? 2 : 0, 'respostaCapVistas')
        .concat(pegar(window.RESPOSTAS_EXTRAS || [], 2, 'respostaExtraVistas'));
    return shuf(pegar(window.RESPOSTAS || [], RODADAS - c.length, 'respostaVistas').concat(c));
}
function pegar(todas, qtd, chave) {
    let vistas = [];
    try { vistas = JSON.parse(localStorage.getItem(chave)) || []; } catch (e) {}
    let novas = shuf(todas.filter(q => !vistas.includes(q)));
    if (novas.length < qtd) { novas = novas.concat(shuf(todas.filter(q => vistas.includes(q)))); vistas = []; }
    const fila = novas.slice(0, qtd);
    try { localStorage.setItem(chave, JSON.stringify(vistas.concat(fila))); } catch (e) {}
    return fila;
}
function iniciar() { S = { fila: sortear(), i: 0, total: 0 }; rodada(); }
const valor = () => Math.max(1, 14 - S.abertas);

function rodada() {
    const [pergunta, ...resp] = S.fila[S.i].split('|');
    Object.assign(S, { palavras: pergunta.split(' '), resp, abertas: 0, chute: true, fim: false });
    cx.innerHTML = `<div class="rs-topo"><h2>❓ Resposta sem pergunta</h2><p>Pergunta ${S.i + 1} de ${S.fila.length} · Total: <b id="rsTotal">${S.total}</b> (meta ${META})</p></div>
        <div class="rs-placas">${S.palavras.map((p, n) => `<button type="button" class="rs-placa" data-a="abrir" data-n="${n}">${n + 1}</button>`).join('')}</div>
        <p id="rsMsg" aria-live="polite">Abra uma placa ou já tente a resposta.</p>
        <div class="rs-linha"><input id="rsResp" placeholder="Sua resposta" autocomplete="off" autocorrect="off" spellcheck="false"><button type="button" class="btn-modo" data-a="chutar" style="width:auto;margin:0">Chutar</button></div>
        <p id="rsValor">Vale 14 pontos</p>
        <button type="button" class="btn-sec" data-a="desistir" id="rsAcao">Desistir desta</button>${voltar}`;
}

function abrir(b) {
    if (S.fim || b.classList.contains('aberta')) return;
    b.textContent = S.palavras[+b.dataset.n]; b.classList.add('aberta');
    S.abertas++; S.chute = true;
    $('rsValor').textContent = `Vale ${valor()} ponto${valor() > 1 ? 's' : ''}`;
    $('rsMsg').textContent = 'Pode chutar ou abrir outra placa.';
}

function encerrar(pts) {
    S.fim = true; S.total += pts;
    cx.querySelectorAll('.rs-placa').forEach((b, n) => { b.textContent = S.palavras[n]; b.classList.add('aberta'); });
    $('rsTotal').textContent = S.total;
    $('rsMsg').textContent = pts ? `Acertou! +${pts} pontos. Total: ${S.total}` : `Sem pontos. Era: ${S.resp[0]}. Total: ${S.total}`;
    $('rsValor').textContent = '';
    cx.querySelector('.rs-linha').remove();
    $('rsAcao').textContent = S.i === S.fila.length - 1 ? 'Ver resultado' : 'Próxima pergunta';
    $('rsAcao').dataset.a = 'prox'; $('rsAcao').className = 'btn-modo';
}

function chutar() {
    if (S.fim) return;
    const r = norm($('rsResp').value);
    if (!r) return;
    if (!S.chute) { $('rsMsg').textContent = 'Abra mais uma placa para chutar de novo.'; return; }
    if (S.resp.some(x => norm(x) === r)) { $('rsResp').blur(); return encerrar(valor()); }
    S.chute = false; $('rsResp').value = '';
    if (S.abertas === S.palavras.length) return encerrar(0);
    $('rsResp').blur();
    $('rsMsg').textContent = 'Errou. Abra mais uma placa.';
}

function final() {
    cx.innerHTML = `<h2>${S.total >= META ? '🏆 Você venceu!' : 'Não foi desta vez'}</h2>
        <p>Você fez ${S.total} pontos. Para vencer são ${META} ou mais.</p>
        <button type="button" class="btn-modo" data-a="novo">Jogar de novo</button>${voltar}`;
}

cx.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'abrir') abrir(b);
    else if (a === 'chutar') chutar();
    else if (a === 'desistir') { if (confirm('Desistir desta pergunta?')) encerrar(0); }
    else if (a === 'prox') { S.i++; if (S.i < S.fila.length) rodada(); else final(); }
    else if (a === 'novo') iniciar();
    else if (a === 'hub') mostrarTela('telaRaciocinio');
});
cx.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && e.target.id === 'rsResp') chutar(); });

const bt = $('btnHubResposta'); if (bt) bt.onclick = () => { JOGO = null; mostrarTela('telaResposta'); iniciar(); };
})();
