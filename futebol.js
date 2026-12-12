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
const im = (u, c) => u ? `<img class="${c || ''}" src="${esc(u)}" alt="" onerror="this.style.visibility='hidden'">` : '';
const aquece = urls => urls.forEach(u => { if (u) { const i = new Image(); i.src = u; } });   // baixa as imagens antes de aparecerem

const JOGOS = {
    quem: { nome: 'Quem sou eu?', ico: '🕵️', desc: 'Descubra o jogador pelas pistas e pela foto embaçada.', dif: 2, N: 5 },
    estadio: { nome: 'De quem é esse estádio?', ico: '🏟️', desc: 'Veja o estádio e escolha o clube mandante.', dif: 2, N: 8 },
    carreira: { nome: 'Caminho da carreira', ico: '🛡️', desc: 'Escudos em ordem cronológica: qual jogador passou por todos?', dif: 3, N: 5 }
};
const LIGAS_UI = [['Brazilian Serie A', 'Brasileirão Série A', '🇧🇷'], ['English Premier League', 'Premier League', '🏴󠁧󠁢󠁥󠁮󠁧󠁿'], ['Spanish La Liga', 'La Liga', '🇪🇸'], ['Italian Serie A', 'Série A da Itália', '🇮🇹'],
    ['German Bundesliga', 'Bundesliga', '🇩🇪'], ['French Ligue 1', 'Ligue 1', '🇫🇷'], ['Portuguese Primeira Liga', 'Liga Portugal', '🇵🇹'], ['Argentinian Primera Division', 'Liga Argentina', '🇦🇷']];
const ligaNome = k => k === 'mundo' ? 'Mundo (todas as ligas)' : (LIGAS_UI.find(l => l[0] === k) || [0, k])[1];
const ESC = { quem: 'medio', carreira: 'medio', estadio: 'off' };
const BASE = { facil: 60, medio: 100, dificil: 150 }, INICIAIS = { facil: 3, medio: 2, dificil: 1 }, BLUR = { facil: 9, medio: 15, dificil: 22 };

const ov = document.createElement('div'); ov.id = 'telaFutebol'; ov.className = 'tela-overlay escondido';
ov.innerHTML = '<div class="fq-caixa"></div>'; document.body.appendChild(ov);
if (typeof TELAS !== 'undefined' && !TELAS.includes('telaFutebol')) TELAS.push('telaFutebol');
const cx = ov.firstChild;
let S = null;
const parar = () => { if (S && S.timer) clearInterval(S.timer); };
const sairJogo = () => { parar(); A.cancelar(); A.aoStatus = null; };   // cancela consultas pendentes ao sair

// ---------- central ----------
function central() {
    sairJogo(); S = null;
    const chips = (j, ops) => `<div class="fq-chips">${ops.map(([v, t]) => `<button type="button" class="fq-chip${ESC[j] === v ? ' on' : ''}" data-a="dif" data-j="${j}" data-v="${v}">${t}</button>`).join('')}</div>`;
    const niveis = [['facil', 'Fácil'], ['medio', 'Médio'], ['dificil', 'Difícil']];
    const extra = { quem: chips('quem', niveis), carreira: chips('carreira', niveis), estadio: chips('estadio', [['off', 'Sem cronômetro'], ['on', 'Cronômetro 20s']]) };
    cx.innerHTML = `<div class="fq-bar"><button type="button" class="fq-sair" data-a="menu">← Menu</button><h1 style="font-size:22px">⚽ Futebol Quiz</h1><span></span></div><div class="fq-cards">` +
        Object.keys(JOGOS).map(k => { const g = JOGOS[k], m = P.melhor(k);
            return `<div class="fq-card"><div class="fq-card-topo"><div class="fq-ilu">${g.ico}<span>⚽</span></div><div><strong>${g.nome}</strong><small>${g.desc}</small></div></div>
                <div class="fq-meta"><span>Dificuldade ${'●'.repeat(g.dif)}${'○'.repeat(3 - g.dif)}</span><span>${m ? 'Melhor: ' + m : 'Sem pontuação'}</span></div>${extra[k]}
                <button type="button" class="fq-btn" data-a="ini" data-j="${k}">Jogar</button></div>`; }).join('') + (window.FB_U && window.FB_U.cards ? window.FB_U.cards() : '') + '</div>';
}
window.FQ_CENTRAL = central;

// ---------- escolha da liga (aparece ao iniciar qualquer jogo) ----------
function escolherLiga(jogo) {
    let ult = 'mundo'; try { ult = localStorage.getItem('fqLiga') || 'mundo'; } catch (e) {}
    const op = (k, nome, ic) => `<button type="button" class="fq-liga${k === ult ? ' on' : ''}" data-a="liga" data-j="${jogo}" data-l="${esc(k)}"><span>${ic}</span>${esc(nome)}</button>`;
    cx.innerHTML = `<div class="fq-bar"><button type="button" class="fq-sair" data-a="central">← Voltar</button><h1 style="font-size:20px">${JOGOS[jogo].nome}</h1><span></span></div>
        <h2>Qual liga?</h2><p style="opacity:.85">Os jogadores, clubes e estádios virão só dela.</p>
        <div class="fq-ligas">${op('mundo', 'Mundo (todas as ligas)', '🌍')}${LIGAS_UI.map(l => op(l[0], l[1], l[2])).join('')}</div>`;
}

// ---------- sorteios ----------
async function sortearJogador(exige, jogo, dif) {
    const jaVi = vistos(jogo);
    for (let t = 0; t < 6; t++) {
        const times = await A.times(pick(S.ligas)); if (!times.length) continue;
        const time = pick(times), elenco = (await A.elenco(time.id)).filter(j => j.nac && j.pos && !jaVi.includes(j.id));
        for (const j of shuf(elenco).slice(0, 3)) {
            if (!exige) { const d = { vid: j.id, j, time, seq: null, linhas: null }; aquece([j.foto, time.badge]); return d; }  // "Quem sou eu": não espera o histórico
            let linhas = []; try { linhas = await A.passado(j.id); } catch (e) { if (e.codigo === 'LIMITE') throw e; }
            const seq = A.carreira(linhas, j, time, true);
            if (!seq) continue;                                // sem histórico confiável: não gera o desafio
            aquece([j.foto].concat(seq.map(c => c.badge)));
            return { vid: j.id, j, time, seq, linhas };
        }
    }
    return null;
}
async function sortearEstadio() {
    const jaVi = vistos('estadio');
    for (let t = 0; t < 6; t++) {
        const ts = await A.times(pick(S.ligas)), cand = ts.filter(x => x.idVenue && x.estadio && !jaVi.includes(x.idVenue)); if (!cand.length) continue;
        const c = pick(cand), v = await A.venue(c.idVenue); if (!v || !v.nome) continue;
        const usados = new Set([c.nome]), dis = [];
        const junta = l => shuf(l).forEach(x => { if (dis.length < 3 && x.idVenue !== c.idVenue && !usados.has(x.nome)) { usados.add(x.nome); dis.push(x); } });
        junta(ts); if (dis.length < 3) junta(await A.times(pick(A.LIGAS)));   // alternativas da mesma liga; se faltar, de outra
        if (dis.length < 3) continue;
        const mand = ts.filter(x => x.idVenue === c.idVenue);
        aquece([v.foto].concat([c].concat(dis).map(x => x.badge)));
        return { vid: c.idVenue, c, v, mand, ops: shuf([c].concat(dis)), certos: new Set(mand.map(x => x.id)) };
    }
    return null;
}
const sortear = () => S.jogo === 'estadio' ? sortearEstadio() : sortearJogador(S.jogo === 'carreira', S.jogo, S.dif);

// ---------- fluxo ----------
function iniciar(jogo, liga) { A.cancelar(); try { localStorage.setItem('fqLiga', liga); } catch (e) {}
    S = { jogo, liga, ligas: liga === 'mundo' ? A.LIGAS : [liga], dif: ESC[jogo], N: JOGOS[jogo].N, i: 0, pts: 0, ac: 0, er: 0, seq: 0, t0: Date.now(), res: [], pre: null }; proximo(); }
async function proximo() {
    parar();
    if (S.i >= S.N) return fim();
    const me = S;
    cx.innerHTML = `<div class="fq-bar"><button type="button" class="fq-sair" data-a="sair">✕ Sair</button><span></span><span></span></div><p class="fq-carga" id="fqCarga">⚽ Buscando o próximo desafio…</p>`;
    A.aoStatus = m => { const e = $('fqCarga'); if (e) e.textContent = m || '⚽ Buscando o próximo desafio…'; };
    try {
        let d = null;
        if (S.pre) { try { d = await S.pre; } catch (e) { d = null; } S.pre = null; }
        if (!d) d = await sortear();
        if (S !== me) return;
        if (!d) return falha('Não encontrei um desafio com dados confiáveis agora. Tente de novo.');
        S.d = d; S.i++; S.erC = 0; S.extra = 0; S.fechado = false; marcar(S.jogo, d.vid);
        S.jogo === 'estadio' ? telaEstadio() : telaJogador();
        if (S.i < S.N) { const p = sortear(); p.catch(() => {}); S.pre = p; }        // já busca o próximo enquanto você joga
    } catch (e) {
        if (S !== me || e.codigo === 'CANCELADO') return;
        console.error('Futebol Quiz:', e);
        const det = '<br><small style="opacity:.6">Detalhe técnico: ' + esc((e.codigo || 'erro interno') + ' ' + (e.detalhe || e.message || '')) + '</small>';
        falha(!e.codigo ? 'Ocorreu um erro inesperado no jogo.' + det : e.codigo === 'LIMITE' ? 'O servidor gratuito limitou as consultas. Aguarde cerca de 1 minuto e toque em tentar de novo.' + det : 'Não consegui falar com a base de dados (TheSportsDB). Pode ser limite de consultas ou internet; aguarde um pouco e tente de novo.' + det);
    }
}
function falha(msg) {
    cx.innerHTML = `<div class="fq-bar"><button type="button" class="fq-sair" data-a="sair">✕ Sair</button><span></span><span></span></div><h2>😕 Ops</h2><p>${msg}</p><button type="button" class="fq-btn" data-a="rep">Tentar de novo</button>
        ${S && S.i ? '<button type="button" class="fq-btn sec" data-a="fim">Encerrar e ver resultado</button>' : ''}<button type="button" class="fq-btn sec" data-a="central">Voltar</button>`;
}
const barra = () => `<div class="fq-bar"><button type="button" class="fq-sair" data-a="sair">✕ Sair</button><div class="fq-prog">${Array.from({ length: S.N }, (_, k) => `<i class="${S.res[k] === 1 ? 'ok' : S.res[k] === 0 ? 'no' : k === S.i - 1 ? 'at' : ''}"></i>`).join('')}</div><div class="fq-pts"><b>${S.pts}</b> pts · 🔥${S.seq}</div></div>`;
const atualizaBarra = () => { const b = cx.querySelector('.fq-bar'); if (b) b.outerHTML = barra(); };

// ---------- Quem sou eu? / Caminho da carreira ----------
function pistas() {
    const { j, time } = S.d, p = [];
    p.push({ t: 'Nacionalidade', v: j.nac }, { t: 'Posição', v: j.pos });
    if (j.nasc) p.push({ t: 'Nascimento', v: 'Nasceu em ' + j.nasc });
    if (S.jogo === 'quem' && j.atual) p.push({ t: 'Clube atual', v: j.atual, b: time.badge });
    return p;
}
const vale = () => Math.max(10, BASE[S.dif] - (S.jogo === 'carreira' ? 15 : 10) * S.extra - 10 * S.erC);
function telaJogador() {
    const d = S.d; S.ps = pistas();
    S.vis = S.jogo === 'carreira' ? (S.dif === 'facil' ? 1 : 0) : Math.min(INICIAIS[S.dif], S.ps.length);
    if (S.jogo === 'quem') buscarAnteriores(S.d);
    const nomes = A.nomes().filter(n => n !== d.j.nome); nomes.push(d.j.nome);
    const trilha = S.jogo === 'carreira' ? `<div class="fq-trilha">${d.seq.map((c, i) => (i ? '<span class="fq-seta">→</span>' : '') +
        `<div class="fq-clube">${im(c.badge)}${S.dif === 'dificil' ? '' : `<span>${esc(c.nome)}</span>`}<em>${c.atual ? 'atual' : esc(c.ini) + (c.fim && c.fim !== c.ini ? '–' + esc(c.fim) : '')}</em></div>`).join('')}</div>` : '';
    cx.innerHTML = `${barra()}
        <div class="fq-hero${d.j.foto ? '' : ' sem'}${S.jogo === 'carreira' ? ' menor' : ''}" id="fqHero">${d.j.foto ? `<img class="fq-foto" id="fqFoto" src="${esc(d.j.foto)}" alt="" style="filter:blur(${BLUR[S.dif]}px)" onerror="this.parentNode.classList.add('sem')">` : ''}<div class="fq-ph">👤</div>
        <div class="fq-selo" id="fqVale"></div></div>${trilha}
        <div id="fqCorpo"><div class="fq-grid" id="fqPistas"></div>
        <div class="fq-acoes" style="margin-top:12px">
        <input id="fqChute" list="fqNomes" placeholder="Digite o nome do jogador" autocomplete="off" autocorrect="off" spellcheck="false">
        <datalist id="fqNomes">${shuf(nomes).slice(0, 400).map(n => `<option value="${esc(n)}">`).join('')}</datalist>
        <p id="fqMsg" aria-live="polite"></p>
        <div class="fq-linha"><button type="button" class="fq-btn" data-a="chutar">Responder</button><button type="button" class="fq-btn sec" data-a="pista" id="fqMais">Nova pista</button></div>
        <button type="button" class="fq-btn sec" data-a="desistir">Não sei, mostrar resposta</button></div></div>`;
    pintarPistas();
}
// histórico de clubes chega em segundo plano e vira mais uma pista, sem atrasar o início
function buscarAnteriores(d) {
    A.passado(d.j.id).then(linhas => {
        if (S.d !== d) return;
        const ant = linhas.filter(x => x.strFormerTeam).map(x => x.strFormerTeam).filter((x, i, a) => a.indexOf(x) === i);
        if (!ant.length) return;
        S.ps.push({ t: 'Clubes anteriores', v: ant.join(', ') + (linhas.length >= A.limite() ? ' (lista parcial)' : ''), larga: true });
        if ($('fqPistas') && !S.fechado) pintarPistas();
    }).catch(() => {});
}
function pintarPistas() {
    $('fqPistas').innerHTML = S.ps.slice(0, S.vis).map(p => `<div class="fq-pista${p.larga || p.b ? ' larga' : ''}"><small>${p.t}</small><span>${im(p.b)}${esc(p.v)}</span></div>`).join('') || '<p style="grid-column:1/-1;opacity:.8">Sem pistas ainda. Olhe a foto e os escudos!</p>';
    $('fqVale').innerHTML = `Vale <b>${vale()}</b> pts · ${3 - S.erC} tentativa${3 - S.erC > 1 ? 's' : ''}`;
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
    S.fechado = true; S.res[S.i - 1] = ok ? 1 : 0; const { j, time, seq } = S.d;
    const h = $('fqHero'); h.classList.add('aberta'); const f = $('fqFoto'); if (f) f.style.filter = 'none';       // mostra a foto
    const carr = seq ? `<small>${seq.map(c => esc(c.nome) + (c.ini ? ` (${esc(c.ini)}${c.fim && c.fim !== c.ini ? '–' + esc(c.fim) : ''})` : ' (atual)')).join(' → ')}</small>` : '';
    $('fqVale').style.display = 'none'; atualizaBarra();
    $('fqCorpo').innerHTML = `<div class="fq-rev"><h2 class="${ok ? 'fq-ok' : 'fq-erro'}">${ok ? `✅ Acertou! +${ganho}` : '❌ Era:'}</h2>
        <strong style="font-size:22px">${esc(j.nome)}</strong><span>${esc(j.nac)} · ${esc(j.pos)}${j.nasc ? ' · nasc. ' + esc(j.nasc) : ''}</span>
        <span style="display:flex;gap:6px;align-items:center">${im(time.badge, '')}${esc(j.atual || time.nome)}</span>${carr}</div>
        <button type="button" class="fq-btn" style="margin-top:12px;width:100%" data-a="prox">${S.i >= S.N ? 'Ver resultado' : 'Próximo desafio'}</button>`;
    cx.querySelectorAll('#fqCorpo img').forEach(i => { i.style.height = '24px'; });
}

// ---------- De quem é esse estádio? ----------
function telaEstadio() {
    const { v, ops } = S.d, alt = `<div class="fq-alt">🏟️ Estádio${v.capacidade ? ' com capacidade para <b>' + v.capacidade.toLocaleString('pt-BR') + '</b> pessoas' : ''}<br>${esc([v.cidade, v.pais].filter(Boolean).join(' · '))}${v.ano ? '<br>Inaugurado em ' + esc(v.ano) : ''}</div>`;
    S.t = 20;
    cx.innerHTML = `${barra()}<div class="fq-hero est${v.foto ? '' : ' sem'}" id="fqHero">${v.foto ? `<img class="fq-foto" src="${esc(v.foto)}" alt="Foto do estádio" onerror="this.parentNode.classList.add('sem')">` : ''}${alt}${S.dif === 'on' ? '<div class="fq-tempo" id="fqTempo">⏱️ 20s</div>' : ''}</div>
        <h2>De quem é esse estádio?</h2><div id="fqCorpo"><div class="fq-ops">${ops.map((o, i) => `<button type="button" class="fq-op" data-a="op" data-i="${i}">${im(o.badge)}<span>${esc(o.nome)}</span></button>`).join('')}</div></div>`;
    if (S.dif === 'on') S.timer = setInterval(() => { S.t--; const e = $('fqTempo'); if (e) e.textContent = '⏱️ ' + S.t + 's'; if (S.t <= 0) responder(-1); }, 1000);
}
function responder(i) {
    if (S.fechado) return; S.fechado = true; parar();
    const { v, ops, certos, mand } = S.d, ok = i >= 0 && certos.has(ops[i].id);
    let g = 0;
    if (ok) { S.seq++; g = 10 + P.bonus(S.seq) + (S.dif === 'on' ? Math.floor(S.t / 4) : 0); S.pts += g; S.ac++; } else { S.seq = 0; S.er++; }
    S.res[S.i - 1] = ok ? 1 : 0;
    cx.querySelectorAll('.fq-op').forEach((b, k) => { b.disabled = true; if (certos.has(ops[k].id)) b.classList.add('certa'); else if (k === i) b.classList.add('errada'); });
    const t = $('fqTempo'); if (t) t.remove(); atualizaBarra();
    $('fqCorpo').insertAdjacentHTML('beforeend', `<div class="fq-rev" style="margin-top:12px"><h2 class="${ok ? 'fq-ok' : 'fq-erro'}">${ok ? '✅ Acertou! +' + g : i < 0 ? '⏱️ Tempo esgotado' : '❌ Errou'}</h2><strong>${esc(v.nome)}</strong>
        <span>${esc([v.cidade, v.pais].filter(Boolean).join(' · '))}</span>${v.capacidade ? `<span>Capacidade: ${v.capacidade.toLocaleString('pt-BR')}</span>` : ''}
        <span>Mandante: ${esc(mand.map(x => x.nome).join(' e '))}</span></div>
        <button type="button" class="fq-btn" style="margin-top:12px;width:100%" data-a="prox">${S.i >= S.N ? 'Ver resultado' : 'Próximo'}</button>`);
}

// ---------- resultado ----------
function fim() {
    parar();
    const seg = Math.round((Date.now() - S.t0) / 1000);
    const rec = P.registrar(S.jogo, { pontos: S.pts, acertos: S.ac, erros: S.er, seg, dif: S.dif });
    cx.innerHTML = `<div class="fq-bar"><button type="button" class="fq-sair" data-a="central">← Central</button><span></span><span></span></div><h1>${rec && S.pts ? '🏆 Novo recorde!' : '🏁 Fim de jogo'}</h1><h2>${JOGOS[S.jogo].nome}</h2><p style="opacity:.8">${esc(ligaNome(S.liga))}</p>
        <div class="fq-rev"><strong style="font-size:34px">${S.pts} pontos</strong><span>Acertos: ${S.ac} · Erros: ${S.er}</span>
        <span>Tempo: ${Math.floor(seg / 60)}min ${seg % 60}s</span><span>Melhor pontuação: ${P.melhor(S.jogo)}</span></div>
        <button type="button" class="fq-btn" data-a="ini" data-j="${S.jogo}" data-l="${esc(S.liga)}">Jogar novamente</button><button type="button" class="fq-btn sec" data-a="central">Voltar ao Futebol Quiz</button>`;
}

cx.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a;
    if (a === 'menu') { sairJogo(); mostrarTela('telaHub'); }
    else if (a === 'sair') { if (!S || (S.pts === 0 && S.i <= 1) || confirm('Sair da partida?')) central(); }
    else if (a === 'dif') { ESC[b.dataset.j] = b.dataset.v; b.parentNode.querySelectorAll('.fq-chip').forEach(c => c.classList.toggle('on', c === b)); }
    else if (a === 'ini') b.dataset.l ? iniciar(b.dataset.j, b.dataset.l) : escolherLiga(b.dataset.j);
    else if (a === 'liga') iniciar(b.dataset.j, b.dataset.l);
    else if (a === 'rep') proximo();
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
