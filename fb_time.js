// FUTEBOL QUIZ — "Montar meu time" (estilo Brasfoot) com elencos reais da football-data.org.
// IMPORTANTE: a API NÃO fornece overall nem skills. Aqui o OVERALL/skills são ESTIMADOS por fórmula (força do clube na tabela atual, liga, idade, posição
// e uma pequena variação fixa por jogador). É regra de jogo, não dado oficial. Nomes, clubes, posições, idades e nacionalidades são reais.
(() => {
'use strict';
const A = window.FB_API, U = window.FB_U; if (!A || !U) return;
const { cx, esc, rnd, pick, shuf, im } = U, $ = id => document.getElementById(id), K = 'fbTime';
const FORM = { '4-3-3': [4, 3, 3], '4-4-2': [4, 4, 2], '3-5-2': [3, 5, 2], '4-5-1': [4, 5, 1], '3-4-3': [3, 4, 3], '5-3-2': [5, 3, 2] };
const GN = { G: 'GOL', D: 'DEF', M: 'MEI', A: 'ATA' }, LB = { PL: 3, PD: 3, SA: 2, BL1: 2, FL1: 1, PPL: 0, DED: -1, BSA: -2, ELC: -3 };
const POS = [[/goal/, 'G', 'GOL'], [/defensive mid/, 'M', 'VOL'], [/attacking mid/, 'M', 'MEI'], [/left mid/, 'M', 'ME'], [/right mid/, 'M', 'MD'], [/centre-back|center-back/, 'D', 'ZAG'], [/left-back/, 'D', 'LE'], [/right-back/, 'D', 'LD'],
    [/left wing/, 'A', 'PE'], [/right wing/, 'A', 'PD'], [/centre-forward|center-forward|striker/, 'A', 'CA'], [/midfield/, 'M', 'MC'], [/defen/, 'D', 'DEF'], [/forward|offen|attack/, 'A', 'ATA']];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const h = (id, k) => { let x = Math.imul((id | 0) + k * 7919, 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return (x >>> 0) / 4294967296; };   // variação fixa por jogador
const idade = b => { if (!b) return null; const d = new Date(b); return isNaN(d) ? null : Math.floor((Date.now() - d) / 31557600000); };
const cur = n => { const t = String(n).split(' '); return t.length > 1 && t[t.length - 1].length > 2 ? t[t.length - 1] : n; };
const cLabel = c => { const x = A.COMPS.find(k => k[0] === c); return x ? x[2] + ' ' + x[1] : c; };

// ---------- jogadores e ligas ----------
function jog(p, t, lg, s) {
    const g = (POS.find(x => x[0].test(String(p.pos || '').toLowerCase())) || [])[1]; if (!g || !p.id || !p.n) return null;
    const pl = POS.find(x => x[0].test(String(p.pos).toLowerCase()))[2], age = idade(p.b), id = p.id;
    const af = age == null ? 0 : age < 19 ? -6 : age < 22 ? -3 : age < 25 ? -1 : age <= 30 ? 2 : age <= 33 ? 0 : -3;
    const ov = clamp(Math.round(52 + 24 * s + (LB[lg] || 0) + af + (h(id, 1) - .5) * 12), 40, 90), v = k => (h(id, k) - .5) * 6;
    const b = { G: [ov - 45, ov - 35, ov, ov - 6], D: [ov - 18, ov - 8, ov + 2, ov], M: [ov - 6, ov + 2, ov - 9, ov - 2], A: [ov + 2, ov - 9, ov - 26, ov - 2] }[g];   // [atk, mid, def, fis]
    const k = (x, i) => clamp(Math.round(x + v(i)), 20, 95);
    return { id, n: p.n, g, pl, b: p.b || '', idade: age, nac: p.nac || '', tid: t.id, tn: t.n, tc: t.c, lg, ov, atk: k(b[0], 2), mid: k(b[1], 3), def: k(b[2], 4), fis: k(b[3] + (age > 32 ? -6 : age != null && age < 21 ? -2 : 2), 5) };
}
const LIGAS = {};
async function carregarLiga(code, so) {
    if (LIGAS[code]) return LIGAS[code];
    const ts = await A.times(code, so); if (!ts) return null;
    let tab = []; try { tab = await A.tabela(code, null, so); } catch (e) { if (e.codigo !== 'SEM_ACESSO') throw e; }
    if (so && tab === null) return null; tab = tab || [];
    const s = {}, ord = tab.filter(x => x.j > 0).sort((a, b) => b.pts / b.j - a.pts / a.j || b.sg - a.sg); ord.forEach((x, i) => { s[x.id] = ord.length > 1 ? 1 - i / (ord.length - 1) : .5; });
    const times = ts.map(t => ({ id: t.id, n: t.n, c: t.c, jog: t.sq.map(p => jog(p, t, code, s[t.id] == null ? .5 : s[t.id])).filter(Boolean) })).filter(t => t.jog.length >= 14);
    if (!times.length) { const e = new Error('SEM_DADOS'); e.codigo = 'SEM_DADOS'; throw e; }
    return LIGAS[code] = { code, times };
}
const pool = () => { const m = new Map(); Object.values(LIGAS).forEach(L => L.times.forEach(t => t.jog.forEach(p => m.set(p.id, p)))); return [...m.values()]; };

// ---------- escalação e força ----------
const slots = f => ['G'].concat(Array(FORM[f][0]).fill('D'), Array(FORM[f][1]).fill('M'), Array(FORM[f][2]).fill('A'));
function auto(el, f) {
    const used = new Set(), lin = [];
    [['G', 1], ['D', FORM[f][0]], ['M', FORM[f][1]], ['A', FORM[f][2]]].forEach(([g, n]) => {
        const pk = el.filter(p => p.g === g).sort((a, b) => b.ov - a.ov).slice(0, n);
        while (pk.length < n) { const o = el.filter(p => !used.has(p.id) && !pk.includes(p) && !lin.includes(p.id)).sort((a, b) => b.ov - a.ov)[0]; if (!o) break; pk.push(o); }
        pk.forEach(p => { used.add(p.id); lin.push(p.id); });
    });
    return lin;
}
const WA = { G: 0, D: .25, M: .7, A: 1.3 }, WM = { G: 0, D: .4, M: 1.2, A: .4 }, WD = { G: 1.5, D: 1.2, M: .5, A: .1 };
function forca(ps, sl) {                      // as skills de cada jogador, ponderadas pela posição que ele ocupa no campo
    let a = 0, wa = 0, m = 0, wm = 0, d = 0, wd = 0, fis = 0, ov = 0;
    ps.forEach((p, i) => { const g = sl[i]; a += WA[g] * p.atk; wa += WA[g]; m += WM[g] * p.mid; wm += WM[g]; d += WD[g] * p.def; wd += WD[g]; fis += p.fis; ov += p.ov; });
    const aj = (fis / ps.length - 70) * .15;
    return { att: a / wa + aj, mid: m / wm, def: d / wd + aj, ov: ov / ps.length };
}
const OFF = -2;                               // calibrado: dois times iguais ≈ 2,6 gols por jogo
const lam = (x, y, casa) => 1.3 * Math.exp(((.7 * x.att + .3 * x.mid) - (.7 * y.def + .3 * y.mid) - OFF) / 36) * (casa ? 1.12 : .92);
const gol = l => { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= (rnd(1e6) + .5) / 1e6; } while (p > L && k < 10); return k - 1; };
function rodadas(n) {
    const ids = [...Array(n).keys()]; if (n % 2) ids.push(-1); const m = ids.length, R = [];
    for (let r = 0; r < m - 1; r++) { const rr = []; for (let i = 0; i < m / 2; i++) { const a = ids[i], b = ids[m - 1 - i]; if (a >= 0 && b >= 0) rr.push(r % 2 ? [b, a] : [a, b]); } R.push(rr); ids.splice(1, 0, ids.pop()); }
    return R.concat(R.map(rr => rr.map(([x, y]) => [y, x])));
}
function tabela(T) {
    const t = T.times.map((x, i) => ({ i, n: x.n, c: x.c, eu: x.eu, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, pts: 0 }));
    T.res.forEach(rr => rr.forEach(([a, b, x, y]) => { const A_ = t[a], B = t[b]; A_.j++; B.j++; A_.gp += x; A_.gc += y; B.gp += y; B.gc += x;
        if (x > y) { A_.v++; A_.pts += 3; B.d++; } else if (x < y) { B.v++; B.pts += 3; A_.d++; } else { A_.e++; B.e++; A_.pts++; B.pts++; } }));
    return t.sort((a, b) => b.pts - a.pts || (b.gp - b.gc) - (a.gp - a.gc) || b.gp - a.gp || a.n.localeCompare(b.n));
}

// ---------- estado ----------
const novo = () => ({ comp: 'PL', manual: false, time: null, elenco: [], form: '4-3-3', lin: [], T: null });
let W = novo(), M = null;
const salvar = () => { try { localStorage.setItem(K, JSON.stringify(W)); } catch (e) {} };
const carregar = () => { try { const s = JSON.parse(localStorage.getItem(K)); return s && s.time ? s : null; } catch (e) { return null; } };
const byId = id => W.elenco.find(p => p.id === id);
const forcaMeu = () => forca(W.lin.map(byId), slots(W.form));
const bar = (a, t, l) => `<div class="fq-bar"><button type="button" class="fq-sair" data-a="${a}">${l || '← Voltar'}</button><h1 style="font-size:18px">${t || ''}</h1><span></span></div>`;
const carga = t => { cx.innerHTML = bar('central', 'Montar meu time', '← Central') + `<p class="fq-carga" id="fbCarga">${t}</p>`; A.aoStatus = m => { const e = $('fbCarga'); if (e) e.textContent = m || t; }; };
const linha = (p, ac, ex) => `<${ac ? 'button type="button"' : 'div'} class="fb-jl" ${ac || ''}><b class="ov">${p.ov}</b><div><strong>${esc(p.n)}</strong><small>${p.pl} · ${p.idade == null ? '?' : p.idade + ' anos'} · ${esc(p.tn)}</small>
    <small>ATQ ${p.atk} · MEI ${p.mid} · DEF ${p.def} · FIS ${p.fis}</small></div>${ex || ''}</${ac ? 'button' : 'div'}>`;

U.cards = () => U.cardsQuiz() + (() => { const s = carregar();
    return `<div class="fq-card"><div class="fq-card-topo"><div class="fq-ilu">🧢<span>⚽</span></div><div><strong>Montar meu time</strong><small>Escolha um clube, ajuste a escalação e dispute a liga rodada a rodada, estilo Brasfoot.</small></div></div>
        <div class="fq-meta"><span>Dificuldade ●●●</span><span>${s ? 'Carreira: ' + esc(s.time.n) + (s.T ? ' · rodada ' + s.T.r + '/' + s.T.fix.length : '') : 'Nova carreira'}</span></div>
        <button type="button" class="fq-btn" data-a="ftabrir">${s ? 'Continuar / nova carreira' : 'Jogar'}</button></div>`; })();

// ---------- telas ----------
function menu() {
    A.cancelar(); if (!A.token() && !A.proxy()) return U.falha({ codigo: 'SEM_TOKEN' }, menu);
    const s = carregar(); if (!s) { W = novo(); return setup(); }
    cx.innerHTML = bar('central', '🧢 Montar meu time', '← Central') + `<div class="fq-rev"><strong>${esc(s.time.n)}</strong><span>${esc(cLabel(s.comp))}</span><span>${s.T ? 'Rodada ' + s.T.r + ' de ' + s.T.fix.length : 'Temporada ainda não iniciada'}</span></div>
        <button type="button" class="fq-btn" data-a="ftcont">Continuar</button><button type="button" class="fq-btn sec" data-a="ftnovo">Nova carreira</button>`;
}
function setup() {
    A.cancelar(); const t = W.time;
    cx.innerHTML = bar(W.T ? 'ftvolt' : 'central', 'Meu time', W.T ? '← Temporada' : '← Central') + (W.T ? '' : `<button type="button" class="fq-btn sec" data-a="ftcomps">🏆 Competição: ${esc(cLabel(W.comp))} (trocar)</button>`) +
        (W.T ? '' : `<button type="button" class="fq-btn${t ? ' sec' : ''}" data-a="ftligas">${t ? '🔄 Trocar de time (' + esc(t.n) + ')' : '👕 Escolher meu time'}</button>`) + (t ? editor() : '');
}
function slotBtn(i) { const p = byId(W.lin[i]); return p ? `<button type="button" class="fb-slot" data-a="ftslot" data-i="${i}"><b class="ov">${p.ov}</b><span>${esc(cur(p.n))}</span><small>${p.pl}</small></button>` : `<button type="button" class="fb-slot" data-a="ftslot" data-i="${i}"><b class="ov">+</b></button>`; }
function editor() {
    const sl = slots(W.form), f = forcaMeu(), banco = W.elenco.filter(p => !W.lin.includes(p.id)).sort((a, b) => b.ov - a.ov);
    return `<div class="fq-chips" style="justify-content:center">${Object.keys(FORM).map(x => `<button type="button" class="fq-chip${x === W.form ? ' on' : ''}" data-a="ftform" data-v="${x}">${x}</button>`).join('')}</div>
        <div class="fb-info">⚔️ ATQ ${Math.round(f.att)} · 🎯 MEI ${Math.round(f.mid)} · 🛡️ DEF ${Math.round(f.def)} · ⭐ OVR ${Math.round(f.ov)}</div>
        <div class="fb-campo">${['A', 'M', 'D', 'G'].map(g => `<div class="fb-linha">${sl.map((s, i) => s === g ? slotBtn(i) : '').join('')}</div>`).join('')}</div>
        <small style="opacity:.8">Toque num jogador para trocar por um reserva ou buscar no mercado.</small>
        <h2>Reservas (${banco.length})</h2><div class="fb-lista">${banco.map(p => linha(p)).join('')}</div>
        ${W.T ? '<button type="button" class="fq-btn" data-a="ftvolt">Voltar à temporada</button>' : `<button type="button" class="fq-btn" data-a="ftiniciar">▶ Iniciar ${esc(cLabel(W.comp))}</button>`}`;
}
const gridLigas = (a) => `<div class="fq-ligas">${A.COMPS.map(c => `<button type="button" class="fq-liga${a === 'ftcomp' && c[0] === W.comp ? ' on' : ''}" data-a="${a}" data-c="${c[0]}"><span>${c[2]}</span>${esc(c[1])}</button>`).join('')}</div>`;
async function abrirLiga(c) {
    carga('⚽ Carregando elencos…');
    try { await carregarLiga(c); timesTela(c); } catch (e) { U.falha(e, () => abrirLiga(c)); }
}
function timesTela(c) {
    const L = LIGAS[c], ovt = t => Math.round(forca(auto(t.jog, '4-3-3').map(id => t.jog.find(p => p.id === id)), slots('4-3-3')).ov);
    cx.innerHTML = bar('ftligas', cLabel(c)) + `<h2>Escolha seu time</h2><div class="fq-ops">${L.times.slice().sort((a, b) => a.n.localeCompare(b.n)).map(t => `<button type="button" class="fq-op" data-a="ftescolhe" data-c="${c}" data-t="${t.id}">${im(t.c)}<span>${esc(t.n)}</span><small>OVR ${ovt(t)}</small></button>`).join('')}</div>`;
}
function slotTela(i) {
    const g = slots(W.form)[i], p = byId(W.lin[i]), banco = W.elenco.filter(x => !W.lin.includes(x.id)).sort((a, b) => (b.g === g) - (a.g === g) || b.ov - a.ov);
    cx.innerHTML = bar('ftsetup', 'Posição: ' + GN[g]) + (p ? linha(p) : '') + `<button type="button" class="fq-btn" data-a="ftmerc" data-i="${i}">🔎 Buscar no mercado</button><h2>Trocar por reserva</h2>
        <div class="fb-lista">${banco.map(x => linha(x, `data-a="fttroca" data-i="${i}" data-p="${x.id}"`, x.g === g ? '' : '<em class="fb-fora">fora de posição</em>')).join('') || '<small>Sem reservas.</small>'}</div>`;
}
async function merc(i) {
    for (const c of A.COMPS) { try { await carregarLiga(c[0], true); } catch (e) {} }           // só o que já está em cache, sem gastar requisições
    M = { i, pag: 1, f: { nome: '', time: '', min: '', max: '', liga: '', pos: slots(W.form)[i] } }; mercTela();
}
function mercTela() {
    const f = M.f, op = (v, t, s) => `<option value="${v}"${s ? ' selected' : ''}>${t}</option>`;
    cx.innerHTML = bar('ftslot" data-i="' + M.i, 'Mercado') + `<div class="fb-filtro"><input id="fbN" placeholder="Nome contém…" value="${esc(f.nome)}"><input id="fbT" placeholder="Time contém…" value="${esc(f.time)}">
        <input id="fbMin" type="number" inputmode="numeric" placeholder="Idade mín." value="${esc(f.min)}"><input id="fbMax" type="number" inputmode="numeric" placeholder="Idade máx." value="${esc(f.max)}">
        <select id="fbL">${op('', '🌍 Todas as ligas carregadas', !f.liga)}${A.COMPS.map(c => op(c[0], c[2] + ' ' + c[1] + (LIGAS[c[0]] ? ' ✓' : ' (carregar)'), f.liga === c[0])).join('')}</select>
        <select id="fbP">${op('', 'Qualquer posição', !f.pos)}${['G', 'D', 'M', 'A'].map(g => op(g, GN[g], f.pos === g)).join('')}</select></div>
        <div class="fq-linha"><button type="button" class="fq-btn" data-a="ftbusca">Buscar</button><button type="button" class="fq-btn sec" data-a="fttodas">Carregar todas as ligas</button></div>
        <small id="fbSt" style="opacity:.85">${Object.keys(LIGAS).length} de ${A.COMPS.length} ligas carregadas (${pool().length} jogadores). Cada liga nova gasta 2 consultas da API.</small><div class="fb-lista" id="fbRes"></div>`;
    lista();
}
function lerF() { M.f = { nome: $('fbN').value, time: $('fbT').value, min: $('fbMin').value, max: $('fbMax').value, liga: $('fbL').value, pos: $('fbP').value }; }
function lista() {
    const f = M.f, n = norm(f.nome), t = norm(f.time);
    const l = pool().filter(p => !W.lin.includes(p.id) && (!f.liga || p.lg === f.liga) && (!f.pos || p.g === f.pos) && (!n || norm(p.n).includes(n)) && (!t || norm(p.tn).includes(t)) &&
        (f.min === '' || (p.idade != null && p.idade >= +f.min)) && (f.max === '' || (p.idade != null && p.idade <= +f.max))).sort((a, b) => b.ov - a.ov), v = l.slice(0, 30 * M.pag);
    $('fbRes').innerHTML = `<small>${l.length} jogador(es) encontrado(s)</small>` + v.map(p => linha(p, `data-a="ftcontrata" data-p="${p.id}"`)).join('') + (l.length > v.length ? '<button type="button" class="fq-btn sec" data-a="ftmais">Ver mais</button>' : '');
}
async function carregarVarias(cs) {
    lerF(); const st = $('fbSt');
    for (const c of cs) {
        if (LIGAS[c]) continue; if (st) st.textContent = '⚽ Carregando ' + cLabel(c) + '…'; A.aoStatus = m => { if (st && m) st.textContent = m; };
        try { await carregarLiga(c); } catch (e) { if (e.codigo === 'SEM_ACESSO' || e.codigo === 'SEM_DADOS') { if (st) st.textContent = cLabel(c) + ' indisponível no seu plano.'; continue; } return U.falha(e, mercTela); }
    }
    A.aoStatus = null; mercTela();
}

// ---------- temporada ----------
async function iniciar() {
    carga('⚽ Montando a competição…');
    try {
        const L = await carregarLiga(W.comp), sl = slots('4-3-3');
        const times = L.times.filter(t => t.id !== W.time.id).map(t => ({ n: t.n, c: t.c, f: forca(auto(t.jog, '4-3-3').map(id => t.jog.find(p => p.id === id)), sl) }));
        times.push({ n: W.time.n, c: W.time.c, eu: 1, f: forcaMeu() });
        W.T = { comp: W.comp, times, me: times.length - 1, fix: rodadas(times.length), res: [], r: 0 }; salvar(); temporada();
    } catch (e) { U.falha(e, iniciar); }
}
function simRodada() {
    const T = W.T; if (T.r >= T.fix.length) return; T.times[T.me].f = forcaMeu();
    T.res.push(T.fix[T.r].map(([a, b]) => [a, b, gol(lam(T.times[a].f, T.times[b].f, 1)), gol(lam(T.times[b].f, T.times[a].f, 0))])); T.r++;
}
function temporada() {
    A.cancelar(); const T = W.T, tb = tabela(T), fim = T.r >= T.fix.length, ult = T.res[T.r - 1], nm = i => esc(T.times[i].n);
    let s = bar('central', esc(cLabel(T.comp)), '← Central') + `<p>${fim ? '🏁 Temporada encerrada' : 'Rodada ' + (T.r + 1) + ' de ' + T.fix.length}</p>`;
    if (fim) { const eu = tb.findIndex(x => x.eu) + 1; s += `<div class="fq-rev"><h2>🏆 Campeão: ${esc(tb[0].n)}</h2><span>${tb[0].eu ? 'É O SEU TIME! 🎉' : 'Seu time terminou em ' + eu + 'º lugar com ' + tb[eu - 1].pts + ' pontos'}</span></div>
        <button type="button" class="fq-btn" data-a="ftreiniciar">🔁 Nova temporada (mesmo time)</button><button type="button" class="fq-btn sec" data-a="ftsetup">👕 Escalação</button><button type="button" class="fq-btn sec" data-a="ftnovo">Nova carreira</button>`; }
    else { const meu = T.fix[T.r].find(x => x[0] === T.me || x[1] === T.me);
        s += (meu ? `<div class="fb-info">Próximo jogo: ${nm(meu[0])} x ${nm(meu[1])}</div>` : '<div class="fb-info">Seu time folga nesta rodada.</div>') +
            `<div class="fq-linha"><button type="button" class="fq-btn" data-a="ftsim">▶ Simular rodada</button><button type="button" class="fq-btn sec" data-a="ftsimtudo">⏩ Simular tudo</button></div><button type="button" class="fq-btn sec" data-a="ftsetup">👕 Escalação</button>`; }
    if (ult) s += `<h2>Rodada ${T.r}</h2><div class="fb-jogos">${ult.map(([a, b, x, y]) => `<div class="fb-jg${a === T.me || b === T.me ? ' eu' : ''}"><span>${nm(a)}</span><b>${x} x ${y}</b><span>${nm(b)}</span></div>`).join('')}</div>`;
    s += `<h2>Classificação</h2><div class="fb-tabw"><table class="fb-tab"><tr><th>#</th><th class="t">Time</th><th>P</th><th>J</th><th>V</th><th>E</th><th>D</th><th>SG</th></tr>` +
        tb.map((x, i) => `<tr class="${x.eu ? 'eu' : ''}"><td>${i + 1}</td><td class="t">${im(x.c)}${esc(x.n)}</td><td><b>${x.pts}</b></td><td>${x.j}</td><td>${x.v}</td><td>${x.e}</td><td>${x.d}</td><td>${x.gp - x.gc}</td></tr>`).join('') + '</table></div>';
    cx.innerHTML = s;
}

cx.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a; if (a.slice(0, 2) !== 'ft') return; const d = b.dataset;
    if (a === 'ftabrir') menu();
    else if (a === 'ftcont') { W = carregar(); W.T ? temporada() : setup(); }
    else if (a === 'ftnovo') { if (!carregar() || confirm('Apagar a carreira salva e começar outra?')) { try { localStorage.removeItem(K); } catch (x) {} W = novo(); setup(); } }
    else if (a === 'ftsetup') setup(); else if (a === 'ftvolt') temporada();
    else if (a === 'ftcomps') cx.innerHTML = bar('ftsetup', 'Competição') + '<h2>Qual competição vamos disputar?</h2><p style="opacity:.85;font-size:13px">Os adversários são os clubes reais dela.</p>' + gridLigas('ftcomp');
    else if (a === 'ftcomp') { W.comp = d.c; W.manual = true; salvar(); setup(); }
    else if (a === 'ftligas') cx.innerHTML = bar('ftsetup', 'Meu time') + '<h2>De qual liga é o seu time?</h2>' + gridLigas('ftliga');
    else if (a === 'ftliga') abrirLiga(d.c);
    else if (a === 'ftescolhe') { const t = LIGAS[d.c].times.find(x => x.id === +d.t); W.time = { id: t.id, n: t.n, c: t.c, lg: d.c }; W.elenco = JSON.parse(JSON.stringify(t.jog)).sort((x, y) => y.ov - x.ov);
        W.form = '4-3-3'; W.lin = auto(W.elenco, W.form); if (!W.manual) W.comp = d.c; salvar(); setup(); }
    else if (a === 'ftform') { W.form = d.v; W.lin = auto(W.elenco, W.form); salvar(); setup(); }
    else if (a === 'ftslot') slotTela(+d.i);
    else if (a === 'fttroca') { W.lin[+d.i] = +d.p; salvar(); setup(); }
    else if (a === 'ftmerc') merc(+d.i);
    else if (a === 'ftbusca') { lerF(); M.pag = 1; lista(); }
    else if (a === 'ftmais') { M.pag++; lista(); }
    else if (a === 'fttodas') carregarVarias(A.COMPS.map(c => c[0]));
    else if (a === 'ftcontrata') { const p = pool().find(x => x.id === +d.p); if (p) { if (!byId(p.id)) W.elenco.push(JSON.parse(JSON.stringify(p))); W.lin[M.i] = p.id; salvar(); setup(); } }
    else if (a === 'ftiniciar') iniciar();
    else if (a === 'ftsim') { simRodada(); salvar(); temporada(); }
    else if (a === 'ftsimtudo') { while (W.T.r < W.T.fix.length) simRodada(); salvar(); temporada(); }
    else if (a === 'ftreiniciar') { W.T = null; salvar(); iniciar(); }
});
cx.addEventListener('change', e => { if (e.target.id === 'fbL' && M && e.target.value && !LIGAS[e.target.value]) carregarVarias([e.target.value]); });
cx.addEventListener('keydown', e => { if (e.key === 'Enter' && M && e.target.closest && e.target.closest('.fb-filtro')) { lerF(); M.pag = 1; lista(); } });
window.FB_TIME_TEST = { jog, auto, forca, lam, gol, rodadas, tabela, slots, OFF };
})();
