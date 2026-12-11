// QUAL É A MÚSICA — tela própria #telaMusica (estilos injetados aqui; não mexe nos outros jogos). Músicas em musica_dados.js.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// ignora maiúsculas, acentos, vírgulas, pontos e demais sinais
const norm = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[-–—]/g, ' ').replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
const sorteio = n => window.crypto && crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] % n : Math.floor(Math.random() * n);
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = sorteio(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let fila = [], i = 0, pontos = 0, feito = false;

const css = document.createElement('style');
css.textContent = `
#telaMusica{align-items:flex-start;background:radial-gradient(#4a1b5e,#17082a)}
.mu-caixa{width:min(520px,100%);margin:auto;color:#fff;text-align:center;display:flex;flex-direction:column;gap:10px}
.mu-caixa h2,.mu-caixa p{margin:0}
.mu-letra{background:rgba(0,0,0,.35);border-radius:12px;padding:14px;line-height:1.9;font-size:17px}
.mu-falta{color:#ffd54f;letter-spacing:2px;word-spacing:8px;font-weight:700}
.mu-caixa input{width:100%;box-sizing:border-box;font-size:17px;padding:12px;border-radius:10px;border:2px solid #ffd54f}
.mu-ok{color:#8cff9a}.mu-erro{color:#ff9b9b}`;
document.head.appendChild(css);

const ov = document.createElement('div'); ov.id = 'telaMusica'; ov.className = 'tela-overlay escondido';
ov.innerHTML = '<div class="mu-caixa"></div>';
document.body.appendChild(ov);
if (typeof TELAS !== 'undefined' && !TELAS.includes('telaMusica')) TELAS.push('telaMusica');
const cx = ov.firstChild;
const voltar = '<button type="button" class="btn-sec" data-a="hub">Voltar</button>';

// cada partida começa por uma música diferente das que abriram as partidas anteriores
function iniciar() {
    const todas = window.MUSICAS || [];
    let usadas = [];
    try { usadas = JSON.parse(localStorage.getItem('musicaInicios')) || []; } catch (e) {}
    let livres = todas.filter(m => !usadas.includes(m[0]));
    if (!livres.length) { livres = todas.filter(m => m[0] !== usadas[usadas.length - 1]); usadas = []; }
    const primeira = shuf(livres.length ? livres : todas)[0];
    fila = primeira ? [primeira, ...shuf(todas.filter(m => m !== primeira))] : [];
    if (primeira) try { localStorage.setItem('musicaInicios', JSON.stringify([...usadas, primeira[0]])); } catch (e) {}
    i = 0; pontos = 0; rodada();
}

function rodada() {
    if (i >= fila.length) {
        cx.innerHTML = `<h2>🎵 Fim de jogo</h2><p>Você acertou ${pontos} de ${fila.length}.</p>
            <button type="button" class="btn-modo" data-a="novo">Jogar de novo</button>${voltar}`;
        return;
    }
    feito = false;
    const [nome, artista, linhas, falta] = fila[i];
    const letra = linhas.map((l, n) => n === falta
        ? `<div class="mu-falta" id="muFalta">${norm(l).split(' ').map(p => '_'.repeat(p.length)).join(' ')}</div>`
        : `<div>${esc(l)}</div>`).join('');
    cx.innerHTML = `<p>${i + 1} de ${fila.length} · Acertos: ${pontos}</p>
        <h2>${esc(nome)}</h2><p>${esc(artista)}</p>
        <div class="mu-letra">${letra}</div>
        <input id="muResp" placeholder="Complete a linha que falta" autocomplete="off" autocorrect="off" spellcheck="false">
        <p id="muMsg" aria-live="polite"></p>
        <button type="button" class="btn-modo" data-a="ok">Responder</button>
        <button type="button" class="btn-sec" data-a="ver">Não sei, mostrar resposta</button>${voltar}`;
}

function fim(acertou) {
    feito = true;
    if (acertou) pontos++;
    const [, , linhas, falta] = fila[i];
    $('muFalta').textContent = linhas[falta];
    $('muFalta').style.letterSpacing = 'normal';
    $('muMsg').className = acertou ? 'mu-ok' : 'mu-erro';
    $('muMsg').textContent = acertou ? 'Acertou!' : 'A resposta está na letra acima.';
    $('muResp').disabled = true;
    cx.querySelector('[data-a="ok"]').textContent = 'Próxima música';
    cx.querySelector('[data-a="ver"]').remove();
}

function responder() {
    if (feito) { i++; rodada(); return; }
    const r = norm($('muResp').value);
    if (!r) return;
    const [, , linhas, falta] = fila[i];
    if (r === norm(linhas[falta])) fim(true);
    else { $('muMsg').className = 'mu-erro'; $('muMsg').textContent = 'Ainda não. Confira as palavras e tente de novo.'; }
}

cx.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'ok') responder();
    else if (a === 'ver') fim(false);
    else if (a === 'novo') iniciar();
    else if (a === 'hub') mostrarTela('telaRaciocinio');
});
cx.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && e.target.id === 'muResp') responder(); });

const bt = $('btnHubMusica'); if (bt) bt.onclick = () => { JOGO = null; mostrarTela('telaMusica'); iniciar(); };
})();
