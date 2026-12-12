// FUTEBOL QUIZ — central e os três jogos (Quem sou eu?, De quem é esse estádio?, Caminho da carreira).
// Dados vêm de futebol_api.js; pontos de futebol_pontos.js. Nada aqui inventa informação: só mostra o que a API devolveu.
(() => {
'use strict';
const A = window.FQ_API, P = window.FQ_PTS, $ = id => document.getElementById(id);
const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const rnd = n => window.crypto && crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] % n : Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const vistos = j => { try { return JSON.parse(localStorage.getItem('fqVistos:' + j)) || []; } catch (e) { return []; } };
const marcar = (j, id) => { try { localStorage.setItem('fqVistos:' + j, JSON.stringify([id].concat(vistos(j)).slice(0, 300))); } catch (e) {} };
const im = (u, c) => u ? `<img class="${c || ''}" src="${esc(u)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : '';

const JOGOS = {
    quem: { nome: 'Quem sou eu?', ico: '🕵️', desc: 'Descubra o jogador pelas pistas. Cada dica e cada erro custam pontos.', dif: 2, N: 5 },
    estadio: { nome: 'De quem é esse estádio?', ico: '🏟️', desc: 'Veja o estádio e escolha o clube mandante entre quatro opções.', dif: 2, N: 8 },
    carreira: { nome: 'Caminho da carreira', ico: '🛡️', desc: 'Escudos em ordem cronológica: qual jogador passou por todos?', dif: 3, N: 5 }
};
const ESC = { quem: 'medio', carreira: 'medio', estadio: 'off' };
const BASE = { facil: 60, medio: 100, dificil: 150 }, INICIAIS = { facil: 3, medio: 2, dificil: 1 };

const ov = document.createElement('div'); ov.id = 'telaFutebol'; ov.className = 'tela-overlay escondido';
ov.innerHTML = '<div class="fq-caixa"></div>'; document.body.appendChild(ov);
if (typeof TELAS !== 'undefined' && !TELAS.includes('telaFutebol')) TELAS.push('telaFutebol');
const cx = ov.firstChild;
let S = null;
const parar = () => { if (S && S.timer) clearInterval(S.timer); };

// ---------- central ----------
function central() {
    parar(); S = null;
    const chips = (j, ops) => `<div class="fq-chips">${ops.map(([v, t]) => `<button type="button" class="fq-chip${ESC[j] === v ? ' on' : ''}" data-a="dif" data-j="${j}" data-v="${v}">${t}</button>`).join('')}</div>`;
    const niveis = [['facil', 'Fácil'], ['medio', 'Médio'], ['dificil', 'Difícil']];
    const extra = { quem: chips('quem', niveis), carreira: chips('carreira', niveis), estadio: chips('estadio', [['off', 'Sem cronômetro'], ['on', 'Cronômetro 20s']]) };
    cx.innerHTML = `<button type="button" class="btn-voltar-jogo" data-a="menu"><i class="fas fa-arrow-left"></i> Menu</button>
        <h1>⚽ Futebol Quiz</h1><p class="sub">Escolha o desafio.</p><div class="fq-cards">` +
        Object.keys(JOGOS).map(k => { const g = JOGOS[k], m = P.melhor(k);
            return `<div class="fq-card"><div class="fq-ilu">${g.ico}<span>⚽</span></div><div class="fq-info"><strong>${g.nome}</strong><small>${g.desc}</small>
                <div class="fq-dif" title="Dificuldade">${'●'.repeat(g.dif)}${'○'.repeat(3 - g.dif)}</div>
                <div class="fq-melhor">${m ? 'Melhor pontuação: ' + m : 'Ainda sem pontuação'}</div>${extra[k]}
                <button type="button" class="fq-btn" data-a="ini" data-j="${k}">Jogar</button></div></div>`; }).join('') + '</div>';
}

// ---------- sorteios ----------
async function sortearJogador(exige) {
    const jaVi = vistos(S.jogo);
    for (let t = 0; t < 6; t++) {
        const times = await A.times(pick(A.LIGAS)); if (!times.length) continue;
        const time = pick(times), elenco = (await A.elenco(time.id)).filter(j => j.nac && j.pos && !jaVi.includes(j.id));
        for (const j of shuf(elenco).slice(0, 3)) {
            let linhas = []; try { linhas = await A.passado(j.id); } catch (e) { if (exige || e.codigo === 'LIMITE') throw e; }
            const seq = A.carreira(linhas, j, time, exige);
            if (exige && !seq) continue;                      // sem histórico confiável: não gera o desafio
            return { vid: j.id, j, time, seq, linhas };
        }
    }
    return null;
}
async function sortearEstadio() {
    const jaVi = vistos('estadio');
    for (let t = 0; t < 6; t++) {
        const ts = await A.times(pick(A.LIGAS)), cand = ts.filter(x => x.idVenue && x.estadio && !jaVi.includes(x.idVenue)); if (!cand.length) continue;
        const c = pick(cand), v = await A.venue(c.idVenue); if (!v || !v.nome) continue;
        const outros = (await A.times(pick(A.LIGAS))).concat(ts), usados = new Set([c.nome]), dis = [];
        shuf(outros).forEach(x => { if (dis.length < 3 && x.idVenue !== c.idVenue && !usados.has(x.nome)) { usados.add(x.nome); dis.push(x); } });
        if (dis.length < 3) continue;
        const mand = ts.filter(x => x.idVenue === c.idVenue);
        return { vid: c.idVenue, c, v, mand, ops: shuf([c].concat(dis)), certos: new Set(mand.map(x => x.id)) };
    }
    return null;
}

// ---------- fluxo ----------
function iniciar(jogo) { S = { jogo, dif: ESC[jogo], N: JOGOS[jogo].N, i: 0, pts: 0, ac: 0, er: 0, seq: 0, t0: Date.now() }; proximo(); }
async function proximo() {
    parar();
    if (S.i >= S.N) return fim();
    cx.innerHTML = '<p class="fq-carga">⚽ Buscando o próximo desafio…</p>';
    try {
        const d = S.jogo === 'estadio' ? await sortearEstadio() : await sortearJogador(S.jogo === 'carreira');
        if (!d) return falha('Não encontrei um desafio com dados confiáveis agora. Tente de novo.');
        S.d = d; S.i++; S.erC = 0; S.extra = 0; S.fechado = false; marcar(S.jogo, d.vid);
        S.jogo === 'estadio' ? telaEstadio() : telaJogador();
    } catch (e) {
        falha(e.codigo === 'LIMITE' ? 'Muitas consultas ao servidor gratuito. Aguarde cerca de 1 minuto e tente de novo.' : 'Não consegui falar com a base de dados. Confira a internet e tente de novo.');
    }
}
function falha(msg) {
    cx.innerHTML = `<h2>😕 Ops</h2><p>${msg}</p><button type="button" class="fq-btn" data-a="rep">Tentar de novo</button>
        ${S && S.i ? '<button type="button" class="fq-btn sec" data-a="fim">Encerrar e ver resultado</button>' : ''}<button type="button" class="fq-btn sec" data-a="central">Voltar</button>`;
}
const topo = () => `<div class="fq-topo"><span>Desafio ${S.i} de ${S.N}</span><span>🔥 ${S.seq}</span><span>Pontos: ${S.pts}</span></div>`;

// ---------- Quem sou eu? / Caminho da carreira ----------
function pistas() {
    const { j, time, seq, linhas } = S.d, p = [];
    if (S.jogo === 'carreira') {
        if (j.nac) p.push({ t: 'Nacionalidade', v: j.nac }); if (j.pos) p.push({ t: 'Posição', v: j.pos }); if (j.nasc) p.push({ t: 'Nascimento', v: 'Nasceu em ' + j.nasc });
        return p;
    }
    p.push({ t: 'Nacionalidade', v: j.nac }, { t: 'Posição', v: j.pos });
    if (j.nasc) p.push({ t: 'Nascimento', v: 'Nasceu em ' + j.nasc });
    if (j.atual) p.push({ t: 'Clube atual', v: j.atual, b: time.badge });
    const ant = (linhas || []).filter(x => x.strFormerTeam).map(x => x.strFormerTeam).filter((x, i, a) => a.indexOf(x) === i);
    if (ant.length) p.push({ t: 'Clubes anteriores', v: ant.join(', ') + (linhas.length >= A.limite() ? ' (lista parcial)' : '') });
    if (j.foto) p.push({ t: 'Foto', foto: j.foto });
    return p;
}
const vale = () => Math.max(10, BASE[S.dif] - (S.jogo === 'carreira' ? 15 : 10) * S.extra - 10 * S.erC);
function telaJogador() {
    const d = S.d, ps = pistas(); S.ps = ps;
    S.vis = S.jogo === 'carreira' ? (S.dif === 'facil' ? 1 : 0) : Math.min(INICIAIS[S.dif], ps.length);
    S.extra = 0;
    const nomes = A.nomes().filter(n => n !== d.j.nome); nomes.push(d.j.nome);
    const trilha = S.jogo === 'carreira' ? `<div class="fq-trilha">${d.seq.map((c, i) => (i ? '<span class="fq-seta">→</span>' : '') +
        `<div class="fq-clube">${im(c.badge)}${S.dif === 'dificil' ? '' : `<span>${esc(c.nome)}</span>`}<em>${c.atual ? 'atual' : esc(c.ini) + (c.fim && c.fim !== c.ini ? '–' + esc(c.fim) : '')}</em></div>`).join('')}</div>` : '';
    cx.innerHTML = `${topo()}<h2>${S.jogo === 'quem' ? 'Quem sou eu?' : 'Quem fez este caminho?'}</h2>${trilha}<div class="fq-pistas" id="fqPistas"></div>
        <p id="fqVale"></p>
        <input id="fqChute" list="fqNomes" placeholder="Nome do jogador" autocomplete="off" autocorrect="off" spellcheck="false">
        <datalist id="fqNomes">${shuf(nomes).slice(0, 400).map(n => `<option value="${esc(n)}">`).join('')}</datalist>
        <p id="fqMsg" aria-live="polite"></p>
        <div class="fq-linha"><button type="button" class="fq-btn" data-a="chutar">Responder</button><button type="button" class="fq-btn sec" data-a="pista" id="fqMais">Nova pista</button></div>
        <button type="button" class="fq-btn sec" data-a="desistir">Não sei, mostrar resposta</button>`;
    pintarPistas();
}
function pintarPistas() {
    $('fqPistas').innerHTML = S.ps.slice(0, S.vis).map(p => `<div class="fq-pista">${p.foto ? `<img style="height:70px;width:70px;border-radius:8px;object-fit:cover" src="${esc(p.foto)}" alt="" onerror="this.style.visibility='hidden'">` : im(p.b)}<span><b>${p.t}:</b> ${p.foto ? 'foto do jogador' : esc(p.v)}</span></div>`).join('');
    $('fqVale').innerHTML = `Vale <b>${vale()}</b> pontos · Tentativas restantes: ${3 - S.erC}`;
    const m = $('fqMais'); if (S.vis >= S.ps.length) { m.disabled = true; m.textContent = 'Sem mais pistas'; } else m.textContent = `Nova pista (−${S.jogo === 'carreira' ? 15 : 10})`;
}
function chutar() {
    if (S.fechado) return;
    const v = $('fqChute').value; if (!v.trim()) return;
    if (A.casa(v, S.d.j.nome)) { S.seq++; const g = vale() + P.bonus(S.seq); S.pts += g; S.ac++; return revelarJ(true, g); }
    S.erC++; S.er++; S.seq = 0; $('fqChute').value = '';
    if (S.erC >= 3) return revelarJ(false);
    $('fqMsg').className = 'fq-erro'; $('fqMsg').textContent = 'Não é esse. Tente outra vez.'; pintarPistas();
}
function revelarJ(ok, ganho) {
    S.fechado = true; const { j, time, seq } = S.d;
    const carr = seq ? `<small>${seq.map(c => esc(c.nome) + (c.ini ? ` (${esc(c.ini)}${c.fim && c.fim !== c.ini ? '–' + esc(c.fim) : ''})` : ' (atual)')).join(' → ')}</small>` : '';
    cx.innerHTML = `${topo()}<div class="fq-rev"><h2 class="${ok ? 'fq-ok' : 'fq-erro'}">${ok ? `✅ Acertou! +${ganho}` : '❌ Era:'}</h2>
        ${im(j.foto, 'fq-rosto')}<strong style="font-size:20px">${esc(j.nome)}</strong>
        <span>${esc(j.nac)} · ${esc(j.pos)}${j.nasc ? ' · nasc. ' + esc(j.nasc) : ''}</span>
        <span>${im(time.badge)} ${esc(j.atual || time.nome)}</span>${carr}</div>
        <button type="button" class="fq-btn" data-a="prox">${S.i >= S.N ? 'Ver resultado' : 'Próximo desafio'}</button>`;
}

// ---------- De quem é esse estádio? ----------
function telaEstadio() {
    const { v, ops } = S.d, alt = `<div class="fq-alt">🏟️ Estádio${v.capacidade ? ' com capacidade para <b>' + v.capacidade.toLocaleString('pt-BR') + '</b> pessoas' : ''}<br>${esc([v.cidade, v.pais].filter(Boolean).join(' · '))}${v.ano ? '<br>Inaugurado em ' + esc(v.ano) : ''}</div>`;
    S.t = 20;
    cx.innerHTML = `${topo()}<h2>De quem é esse estádio?</h2>${S.dif === 'on' ? '<p id="fqTempo">⏱️ 20s</p>' : ''}
        <div class="fq-foto-box${v.foto ? '' : ' semfoto'}">${v.foto ? `<img src="${esc(v.foto)}" alt="Foto do estádio" onerror="this.parentNode.classList.add('semfoto')">` : ''}${alt}</div>
        <div class="fq-ops">${ops.map((o, i) => `<button type="button" class="fq-op" data-a="op" data-i="${i}">${im(o.badge)}<span>${esc(o.nome)}</span></button>`).join('')}</div><p id="fqMsg" aria-live="polite"></p>`;
    if (S.dif === 'on') S.timer = setInterval(() => { S.t--; const e = $('fqTempo'); if (e) e.textContent = '⏱️ ' + S.t + 's'; if (S.t <= 0) responder(-1); }, 1000);
}
function responder(i) {
    if (S.fechado) return; S.fechado = true; parar();
    const { v, ops, certos, mand } = S.d, ok = i >= 0 && certos.has(ops[i].id);
    let g = 0;
    if (ok) { S.seq++; g = 10 + P.bonus(S.seq) + (S.dif === 'on' ? Math.floor(S.t / 4) : 0); S.pts += g; S.ac++; } else { S.seq = 0; S.er++; }
    cx.querySelectorAll('.fq-op').forEach((b, k) => { b.disabled = true; if (certos.has(ops[k].id)) b.classList.add('certa'); else if (k === i) b.classList.add('errada'); });
    const info = `<div class="fq-rev"><h2 class="${ok ? 'fq-ok' : 'fq-erro'}">${ok ? '✅ Acertou! +' + g : i < 0 ? '⏱️ Tempo esgotado' : '❌ Errou'}</h2><strong>${esc(v.nome)}</strong>
        <span>${esc([v.cidade, v.pais].filter(Boolean).join(' · '))}</span>${v.capacidade ? `<span>Capacidade: ${v.capacidade.toLocaleString('pt-BR')}</span>` : ''}
        <span>Mandante: ${esc(mand.map(x => x.nome).join(' e '))}</span></div>
        <button type="button" class="fq-btn" data-a="prox">${S.i >= S.N ? 'Ver resultado' : 'Próximo'}</button>`;
    $('fqMsg').outerHTML = info;
    const t = $('fqTempo'); if (t) t.remove();
    const top = cx.querySelector('.fq-topo'); if (top) top.innerHTML = `<span>Desafio ${S.i} de ${S.N}</span><span>🔥 ${S.seq}</span><span>Pontos: ${S.pts}</span>`;
}

// ---------- resultado ----------
function fim() {
    parar();
    const seg = Math.round((Date.now() - S.t0) / 1000);
    const rec = P.registrar(S.jogo, { pontos: S.pts, acertos: S.ac, erros: S.er, seg, dif: S.dif });
    cx.innerHTML = `<h1>${rec && S.pts ? '🏆 Novo recorde!' : '🏁 Fim de jogo'}</h1><h2>${JOGOS[S.jogo].nome}</h2>
        <div class="fq-rev"><strong style="font-size:28px">${S.pts} pontos</strong><span>Acertos: ${S.ac} · Erros: ${S.er}</span>
        <span>Tempo: ${Math.floor(seg / 60)}min ${seg % 60}s</span><span>Melhor pontuação: ${P.melhor(S.jogo)}</span></div>
        <button type="button" class="fq-btn" data-a="ini" data-j="${S.jogo}">Jogar novamente</button><button type="button" class="fq-btn sec" data-a="central">Voltar ao Futebol Quiz</button>`;
}

cx.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a;
    if (a === 'menu') { parar(); mostrarTela('telaHub'); }
    else if (a === 'dif') { ESC[b.dataset.j] = b.dataset.v; b.parentNode.querySelectorAll('.fq-chip').forEach(c => c.classList.toggle('on', c === b)); }
    else if (a === 'ini') iniciar(b.dataset.j);
    else if (a === 'rep') { S.i = Math.max(0, S.i); proximo(); }
    else if (a === 'prox') proximo();
    else if (a === 'fim') fim();
    else if (a === 'central') central();
    else if (a === 'chutar') chutar();
    else if (a === 'pista') { if (!S.fechado && S.vis < S.ps.length) { S.vis++; S.extra++; pintarPistas(); } }
    else if (a === 'desistir') { if (!S.fechado) { S.er++; S.seq = 0; revelarJ(false); } }
    else if (a === 'op') responder(+b.dataset.i);
});
cx.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && e.target.id === 'fqChute') chutar(); });
const bt = $('btnHubFutebol'); if (bt) bt.onclick = () => { JOGO = null; mostrarTela('telaFutebol'); central(); };
})();
