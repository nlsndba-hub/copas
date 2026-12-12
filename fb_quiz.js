// FUTEBOL QUIZ (football-data.org) — minigames "Quem foi melhor?", "Adivinhe o artilheiro" e "Qual foi o placar?".
// Todas as perguntas nascem de dados reais devolvidos por fb_api.js; se faltar dado, o desafio não é criado (nada é simulado).
(() => {
'use strict';
const A = window.FB_API, P = window.FQ_PTS, cx = document.querySelector('#telaFutebol .fq-caixa'); if (!A || !P || !cx) return;
const $ = id => document.getElementById(id);
const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const rnd = n => window.crypto && crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] % n : Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const im = (u, c) => u ? `<img class="${c || ''}" src="${esc(u)}" alt="" onerror="this.style.visibility='hidden'">` : '';
const erro = c => Object.assign(new Error(c), { codigo: c });
const U = window.FB_U = { cx, esc, rnd, pick, shuf, im, retomar: null };
const central = () => { A.cancelar(); A.aoStatus = null; if (window.FQ_CENTRAL) window.FQ_CENTRAL(); };
const vistos = j => { try { return JSON.parse(localStorage.getItem('fbV:' + j)) || []; } catch (e) { return []; } };
const marcar = (j, k) => { try { localStorage.setItem('fbV:' + j, JSON.stringify([k].concat(vistos(j)).slice(0, 400))); } catch (e) {} };

// tela de erro/token reutilizável (também usada pelo Montar Time)
U.falha = (e, retry, fim) => {
    if (e.codigo === 'CANCELADO') return; U.retomar = retry;
    const tk = e.codigo === 'SEM_TOKEN' || e.codigo === 'TOKEN';
    const m = { SEM_TOKEN: 'Cole abaixo o seu token gratuito do football-data.org (ele fica só neste aparelho, não vai para o código).', SESSAO: 'Entre com o seu usuário e senha do jogo para usar o Futebol Quiz.', TOKEN: 'A API recusou o token. Confira e cole de novo.',
        LIMITE: 'A API bloqueou por excesso de consultas (plano grátis: 10 por minuto). Aguarde 1 minuto e tente de novo.', SEM_ACESSO: 'Seu plano não dá acesso a esses dados. Tente outra competição ou temporada.',
        REDE: 'Falha de conexão com a API' + (e.detalhe ? ' (' + esc(e.detalhe) + ')' : '') + '.', SEM_DADOS: 'Não consegui montar um desafio confiável com os dados disponíveis. Tente outra competição.' }[e.codigo] || 'Erro inesperado (' + esc(e.codigo || e.message) + ').';
    cx.innerHTML = `<div class="fq-bar"><button type="button" class="fq-sair" data-a="central">← Central</button><span></span><span></span></div><h2>😕 Ops</h2><p>${m}</p>` +
        (tk ? `<input id="fbTk" class="fb-in" placeholder="X-Auth-Token" autocomplete="off"><button type="button" class="fq-btn" data-a="fbtoken">Salvar token</button><small style="opacity:.8">Crie o token grátis em football-data.org → Register.</small>` : '') +
        (!tk && retry ? '<button type="button" class="fq-btn" data-a="fbretry">Tentar de novo</button>' : '') + (fim ? '<button type="button" class="fq-btn sec" data-a="fbfim">Encerrar e ver resultado</button>' : '');
};

const J = {
    melhor: { nome: 'Quem foi melhor?', ico: '🏆', desc: 'Dois clubes, mesma competição e temporada: quem terminou na frente?', dif: 2 },
    artilheiro: { nome: 'Adivinhe o artilheiro', ico: '👟', desc: 'Quatro nomes reais: quem foi o artilheiro da competição?', dif: 2 },
    placar: { nome: 'Qual foi o placar?', ico: '🥅', desc: 'Dois clubes, quatro placares: qual foi o resultado de verdade?', dif: 3 }
};
const BASE = { facil: 60, medio: 100, dificil: 150 }, N = 8, CFG = {}; Object.keys(J).forEach(k => { CFG[k] = { comp: 'all', dif: 'medio' }; });
let Q = null;
U.cardsQuiz = () => Object.keys(J).map(k => { const g = J[k], m = P.melhor('fb_' + k), n = P.historico('fb_' + k).length;
    return `<div class="fq-card"><div class="fq-card-topo"><div class="fq-ilu">${g.ico}<span>⚽</span></div><div><strong>${g.nome}</strong><small>${g.desc}</small></div></div>
        <div class="fq-meta"><span>Dificuldade ${'●'.repeat(g.dif)}${'○'.repeat(3 - g.dif)}</span><span>${m ? 'Melhor: ' + m : 'Sem pontuação'} · ${n} partida${n === 1 ? '' : 's'}</span></div>
        <button type="button" class="fq-btn" data-a="fbcfg" data-j="${k}">Jogar</button></div>`; }).join('');

function cfg(j) {
    A.cancelar(); Q = null; if (!A.token() && !A.proxy()) return U.falha(erro('SEM_TOKEN'), () => cfg(j));
    const C = CFG[j], chip = (a, v, t, on) => `<button type="button" class="fq-chip${on ? ' on' : ''}" data-a="${a}" data-j="${j}" data-v="${v}">${t}</button>`;
    cx.innerHTML = `<div class="fq-bar"><button type="button" class="fq-sair" data-a="central">← Voltar</button><h1 style="font-size:20px">${J[j].nome}</h1><span></span></div>
        <h2>Competição</h2><div class="fq-chips" style="justify-content:center">${chip('fbc', 'all', '🌍 Todas', C.comp === 'all')}${A.COMPS.map(c => chip('fbc', c[0], c[2] + ' ' + c[1], C.comp === c[0])).join('')}</div>
        <h2>Dificuldade</h2><div class="fq-chips" style="justify-content:center">${[['facil', 'Fácil'], ['medio', 'Médio'], ['dificil', 'Difícil']].map(d => chip('fbd', d[0], d[1], C.dif === d[0])).join('')}</div>
        <p style="opacity:.8;font-size:13px">${N} perguntas · dados reais da football-data.org · temporadas já encerradas</p>
        <button type="button" class="fq-btn" data-a="fbini" data-j="${j}">Começar</button>`;
}
const barra = () => `<div class="fq-bar"><button type="button" class="fq-sair" data-a="fbsair">✕ Sair</button><div class="fq-prog">${Array.from({ length: Q.N }, (_, k) => `<i class="${Q.res[k] === 1 ? 'ok' : Q.res[k] === 0 ? 'no' : k === Q.i - 1 ? 'at' : ''}"></i>`).join('')}</div><div class="fq-pts"><b>${Q.pts}</b> pts · 🔥${Q.seq}</div></div>`;
function ini(j) { A.cancelar(); Q = { j, comp: CFG[j].comp, dif: CFG[j].dif, N, i: 0, pts: 0, ac: 0, er: 0, seq: 0, ms: 0, res: [], t0: Date.now() }; proximo(); }
async function proximo() {
    if (Q.i >= Q.N) return fim(); const q0 = Q, txt = '⚽ Buscando dados reais…';
    cx.innerHTML = barra() + `<p class="fq-carga" id="fbCarga">${txt}</p>`; A.aoStatus = m => { const e = $('fbCarga'); if (e) e.textContent = m || txt; };
    try { const q = await GER[Q.j](); if (Q !== q0) return; if (!q) throw erro('SEM_DADOS'); Q.i++; mostrar(q); } catch (e) { if (Q === q0) U.falha(e, proximo, Q.i ? fim : null); }
}
function mostrar(q) {
    Q.q = q; Q.fechado = false;
    cx.innerHTML = barra() + `<h2>${q.tit}</h2>${q.topo || ''}<div id="fbCorpo"><div class="fq-ops">${q.ops.map((o, i) => `<button type="button" class="fq-op" data-a="fbop" data-i="${i}">${im(o.b)}<span>${esc(o.t)}</span></button>`).join('')}</div></div>`;
}
function responder(i) {
    if (!Q || Q.fechado) return; Q.fechado = true; const q = Q.q, ok = i === q.certa; let g = 0;
    if (ok) { Q.ac++; Q.seq++; Q.ms = Math.max(Q.ms, Q.seq); g = BASE[Q.dif] + P.bonus(Q.seq); Q.pts += g; Q.res[Q.i - 1] = 1; } else { Q.er++; Q.seq = 0; Q.res[Q.i - 1] = 0; }
    cx.querySelectorAll('.fq-op').forEach((b, k) => { b.disabled = true; if (k === q.certa) b.classList.add('certa'); else if (k === i) b.classList.add('errada'); });
    cx.querySelector('.fq-bar').outerHTML = barra();
    $('fbCorpo').insertAdjacentHTML('beforeend', `<div class="fq-rev"><h2 class="${ok ? 'fq-ok' : 'fq-erro'}">${ok ? '✅ Acertou! +' + g : '❌ Não foi dessa vez'}</h2>${q.rev}</div>
        <button type="button" class="fq-btn" style="margin-top:12px;width:100%" data-a="fbprox">${Q.i >= Q.N ? 'Ver resultado' : 'Próximo'}</button>`);
}
function fim() {
    A.cancelar(); const seg = Math.round((Date.now() - Q.t0) / 1000), tot = Q.ac + Q.er, apr = tot ? Math.round(100 * Q.ac / tot) : 0;
    const rec = P.registrar('fb_' + Q.j, { pontos: Q.pts, acertos: Q.ac, erros: Q.er, seg, dif: Q.dif });
    cx.innerHTML = `<div class="fq-bar"><button type="button" class="fq-sair" data-a="central">← Central</button><span></span><span></span></div><h1>${rec && Q.pts ? '🏆 Novo recorde!' : '🏁 Fim de jogo'}</h1><h2>${J[Q.j].nome}</h2>
        <div class="fq-rev"><strong style="font-size:34px">${Q.pts} pontos</strong><span>Acertos: ${Q.ac} · Erros: ${Q.er} · Aproveitamento: ${apr}%</span><span>Melhor sequência: 🔥${Q.ms}</span>
        <span>Tempo: ${Math.floor(seg / 60)}min ${seg % 60}s · Melhor pontuação: ${P.melhor('fb_' + Q.j)}</span></div>
        <button type="button" class="fq-btn" data-a="fbini" data-j="${Q.j}">Jogar novamente</button><button type="button" class="fq-btn sec" data-a="central">Voltar ao Futebol Quiz</button>`;
}

// ---------- geração das perguntas (só dados reais) ----------
async function escolha() {
    const pop = Q.comp === 'all' ? A.COMPS.filter(c => Q.dif !== 'facil' || c[3]) : A.COMPS.filter(c => c[0] === Q.comp);
    for (let t = 0; t < 6; t++) {
        const c = pick(pop); let ts; try { ts = await A.finalizadas(c[0]); } catch (e) { if (e.codigo === 'SEM_ACESSO') continue; throw e; }
        if (!ts.length) continue;
        const s = Q.dif === 'facil' ? ts[0] : Q.dif === 'medio' ? pick(ts.slice(0, 3)) : pick(ts.length > 1 ? ts.slice(1) : ts);
        return { c: c[0], nome: c[1], t: s, rot: A.rotulo(s) };
    }
    return null;
}
async function dados(fn) {                       // sorteia competição/temporada até achar uma que o plano libera
    for (let t = 0; t < 8; t++) { const e = await escolha(); if (!e) return null; try { return { e, v: await fn(e) }; } catch (x) { if (x.codigo !== 'SEM_ACESSO') throw x; } }
    return null;
}
const GER = {
    async melhor() {
        const f = { facil: [8, 19], medio: [4, 7], dificil: [1, 3] }[Q.dif], vis = vistos('melhor');
        for (let t = 0; t < 6; t++) {
            const d = await dados(e => A.tabela(e.c, e.t.ano)); if (!d) return null;
            const r = d.v.filter(x => x.pos).sort((a, b) => a.pos - b.pos), ps = []; if (r.length < 6) continue;
            for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const g = r[j].pos - r[i].pos; if (g >= f[0] && g <= f[1] && !vis.includes([d.e.c, d.e.t.ano, r[i].id, r[j].id].join('-'))) ps.push([r[i], r[j]]); }
            if (!ps.length) continue;
            const [a, b] = pick(ps); marcar('melhor', [d.e.c, d.e.t.ano, a.id, b.id].join('-')); const o = shuf([a, b]);
            const col = x => `<div class="fb-col">${im(x.c)}<b>${esc(x.n)}</b><strong>${x.pos}º lugar</strong><span>${x.pts} pts</span><span>${x.v}V ${x.e}E ${x.d}D</span><span>GP ${x.gp} · GC ${x.gc}</span><span>SG ${x.sg > 0 ? '+' : ''}${x.sg}</span></div>`;
            return { tit: `Quem terminou melhor colocado na ${esc(d.e.nome)} ${esc(d.e.rot)}?`, ops: o.map(x => ({ t: x.n, b: x.c })), certa: o[0].pos < o[1].pos ? 0 : 1,
                rev: `<div class="fb-cmp">${col(o[0])}${col(o[1])}</div><small>${esc(d.e.nome)} · ${esc(d.e.rot)}</small>` };
        }
        return null;
    },
    async artilheiro() {
        const vis = vistos('artilheiro');
        for (let t = 0; t < 6; t++) {
            const d = await dados(e => A.artilheiros(e.c, e.t.ano)); if (!d) return null;
            const r = d.v.slice().sort((a, b) => b.g - a.g), k = d.e.c + '-' + d.e.t.ano;
            if (r.length < 4 || r[0].g <= r[1].g || vis.includes(k)) continue;           // sem artilheiro único ou poucos nomes: não cria
            const top = r[0], seen = new Set([top.n]), pool = r.slice(1).filter(x => x.g < top.g && !seen.has(x.n) && seen.add(x.n)); if (pool.length < 3) continue;
            const dis = Q.dif === 'dificil' ? pool.slice(0, 3) : Q.dif === 'facil' ? pool.slice(-3) : shuf(pool).slice(0, 3);
            marcar('artilheiro', k); const o = shuf([top].concat(dis));
            return { tit: `Quem foi o artilheiro da ${esc(d.e.nome)} ${esc(d.e.rot)}?`, ops: o.map(x => ({ t: x.n })), certa: o.indexOf(top),
                rev: `<strong style="font-size:22px">${esc(top.n)}</strong><span style="display:flex;gap:6px;align-items:center">${im(top.tc)}${esc(top.tn)}</span><span>⚽ ${top.g} gols${top.p ? ' em ' + top.p + ' jogos' : ''}</span><small>${esc(d.e.nome)} · ${esc(d.e.rot)}${top.nac ? ' · ' + esc(top.nac) : ''}</small>` };
        }
        return null;
    },
    async placar() {
        const vis = vistos('placar');
        for (let t = 0; t < 6; t++) {
            const d = await dados(e => A.partidas(e.c, e.t.ano)); if (!d || d.v.length < 30) { if (!d) return null; continue; }
            const c = d.v.filter(m => !vis.includes(m.id)); if (!c.length) continue;
            const m = pick(c), cor = m.gh + ' x ' + m.ga, uniq = a => [...new Set(a)].filter(s => s !== cor), dist = s => { const p = s.split(' x '); return Math.abs(p[0] - m.gh) + Math.abs(p[1] - m.ga); };
            const pool = uniq(shuf(d.v.map(x => x.gh + ' x ' + x.ga))), viz = uniq(shuf([[m.gh + 1, m.ga], [m.gh, m.ga + 1], [m.gh - 1, m.ga], [m.gh, m.ga - 1], [m.ga, m.gh]].filter(p => p[0] >= 0 && p[1] >= 0).map(p => p.join(' x '))));
            const pref = Q.dif === 'dificil' ? viz.concat(pool) : Q.dif === 'facil' ? pool.filter(s => dist(s) >= 2).concat(pool) : viz.slice(0, 1).concat(pool);
            const dis = uniq(pref).slice(0, 3); if (dis.length < 3) continue;
            marcar('placar', m.id); const o = shuf([cor].concat(dis)), dt = new Date(m.d).toLocaleDateString('pt-BR');
            return { tit: `${esc(m.h.n)} x ${esc(m.a.n)}`, topo: `<div class="fb-vs">${im(m.h.c)}<span>x</span>${im(m.a.c)}</div><p style="opacity:.85">${esc(d.e.nome)} · Qual foi o resultado dessa partida?</p>`,
                ops: o.map(s => ({ t: s })), certa: o.indexOf(cor),
                rev: `<strong style="font-size:26px">${esc(m.h.n)} ${m.gh} x ${m.ga} ${esc(m.a.n)}</strong><span>📅 ${dt} · ${esc(d.e.nome)} ${esc(d.e.rot)}</span><span>Rodada ${m.md || '—'} · Mandante: ${esc(m.h.n)} · Visitante: ${esc(m.a.n)}</span>` +
                    (m.ph != null ? `<small>Intervalo: ${m.ph} x ${m.pa}</small>` : '') + (m.dur && m.dur !== 'REGULAR' ? `<small>Decidido na ${m.dur === 'PENALTY_SHOOTOUT' ? 'disputa de pênaltis' : 'prorrogação'}</small>` : '') };
        }
        return null;
    }
};

cx.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, j = b.dataset.j;
    if (a === 'central') { A.cancelar(); A.aoStatus = null; return; }
    if (a === 'fbcfg') cfg(j);
    else if (a === 'fbc') { CFG[j].comp = b.dataset.v; cfg(j); } else if (a === 'fbd') { CFG[j].dif = b.dataset.v; cfg(j); }
    else if (a === 'fbini') ini(j);
    else if (a === 'fbop') responder(+b.dataset.i);
    else if (a === 'fbprox') proximo();
    else if (a === 'fbfim') fim();
    else if (a === 'fbretry') { const r = U.retomar; if (r) r(); }
    else if (a === 'fbsair') { if (!Q || !Q.pts || confirm('Sair da partida?')) central(); }
    else if (a === 'fbtoken') { const v = ($('fbTk') || {}).value; if (v && v.trim().length > 10) { A.setToken(v); const r = U.retomar; if (r) r(); } }
});
})();
