// FUTEBOL QUIZ — camada de dados (TheSportsDB v1, chave gratuita 123). Só este arquivo conversa com a API.
// Cuida de: fila de requisições (limite gratuito de 30/min), cache local, erros, respostas vazias e normalização.
(() => {
'use strict';
const chave = () => { try { return localStorage.getItem('fqChave') || '123'; } catch (e) { return '123'; } };
const BASE = () => 'https://www.thesportsdb.com/api/v1/json/' + chave() + '/';
const LIMITE_PASSADO = () => chave() === '123' ? 5 : 100; // a chave gratuita corta o histórico de clubes em 5 linhas
const TTL = 30 * 864e5, INTERVALO = 2500;
const LIGAS = ['Brazilian Serie A', 'English Premier League', 'Spanish La Liga', 'Italian Serie A', 'German Bundesliga', 'French Ligue 1', 'Portuguese Primeira Liga', 'Argentinian Primera Division'];
let fila = Promise.resolve(), ultimo = 0, ger = 0; const voo = {}, nomes = new Set();
const erro = (c, detalhe) => Object.assign(new Error(c), { codigo: c, detalhe: detalhe || '' });
const lerC = k => { try { return JSON.parse(localStorage.getItem('fqc:' + k)); } catch (e) { return null; } };
function limpar() {
    try {
        const ks = Object.keys(localStorage).filter(k => k.startsWith('fqc:')).map(k => [k, (lerC(k.slice(4)) || {}).t || 0]).sort((a, b) => a[1] - b[1]);
        ks.slice(0, Math.ceil(ks.length / 2)).forEach(([k]) => localStorage.removeItem(k));
    } catch (e) {}
}
function gravar(k, v) { try { localStorage.setItem('fqc:' + k, JSON.stringify({ t: Date.now(), v })); } catch (e) { limpar(); } }

const esperar = async (ms, g) => {                      // espera avisando na tela; sai na hora se o jogo foi cancelado
    for (let s = Math.ceil(ms / 1000); s > 0; s--) { if (g !== ger) throw erro('CANCELADO'); if (api.aoStatus) api.aoStatus('Servidor ocupado. Tentando de novo em ' + s + 's…'); await new Promise(r => setTimeout(r, 1000)); }
    if (api.aoStatus) api.aoStatus('');
};
function get(path) {
    const c = lerC(path);
    if (c && Date.now() - c.t < TTL) return Promise.resolve(c.v);          // cache: não repete consulta
    if (voo[path]) return voo[path];
    const g = ger;
    const uma = async () => {
        const espera = ultimo + INTERVALO - Date.now(); if (espera > 0) await new Promise(r => setTimeout(r, espera));
        if (g !== ger) throw erro('CANCELADO');
        ultimo = Date.now();
        const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 15000);
        try {
            const r = await fetch(BASE() + path, { signal: ctl.signal });
            if (r.status === 429) throw erro('LIMITE', 'resposta 429');
            if (!r.ok) throw erro('HTTP', 'resposta ' + r.status);
            const j = await r.json(); gravar(path, j); return j;
        } catch (e) { throw e.codigo ? e : erro('REDE', (e.name || 'erro') + (e.message ? ': ' + e.message : '')); } finally { clearTimeout(to); }
    };
    // O servidor gratuito bloqueia por excesso de consultas (e o navegador mostra isso como "falha de rede"): espera e tenta de novo sozinho.
    const tarefa = async () => {
        for (let t = 0; ; t++) {
            try { return await uma(); } catch (e) {
                const fatal = e.codigo === 'CANCELADO' || (e.codigo === 'HTTP' && !/ (408|5\d\d)$/.test(e.detalhe));
                if (fatal || t >= 3) throw e;
                await esperar(e.codigo === 'LIMITE' ? 35000 : [5000, 15000, 30000][t], g);
            }
        }
    };
    const run = fila.then(tarefa); fila = run.catch(() => {});
    return voo[path] = run.catch(e => { if (c) return c.v; throw e; }).finally(() => { delete voo[path]; });
}
const q = s => encodeURIComponent(String(s).replace(/ /g, '_'));
const img = (u, t) => u && /thesportsdb\.com/.test(u) ? u + (t ? '/' + t : '') : '';

// ---- normalização ----
const PT = window.FQ_PT || { pos: x => x || '', pais: x => x || '' };
const time = t => ({ id: t.idTeam, nome: t.strTeam, badge: img(t.strBadge, 'small'), estadio: t.strStadium || '', idVenue: t.idVenue && t.idVenue !== '0' ? t.idVenue : '',
    cidade: t.strLocation || '', pais: PT.pais(t.strCountry), liga: t.strLeague || '' });
const jogador = j => ({ id: j.idPlayer, nome: j.strPlayer, foto: img(j.strCutout || j.strThumb, 'small'), nac: PT.pais(j.strNationality), pos: PT.pos(j.strPosition),
    nasc: (j.dateBorn || '').slice(0, 4), atual: j.strTeam || '', idTime: j.idTeam });
const estadio = v => ({ id: v.idVenue, nome: v.strVenue, cidade: v.strLocation || '', pais: PT.pais(v.strCountry), capacidade: +v.intCapacity || 0, ano: v.intFormedYear || '', foto: img(v.strThumb, 'medium') });

async function times(liga) {
    const j = await get('search_all_teams.php?l=' + q(liga));
    return (j && j.teams || []).filter(t => t.strSport === 'Soccer' && t.strGender !== 'Female' && t.idTeam && t.strTeam).map(time);
}
async function elenco(idTime) {
    const j = await get('lookup_all_players.php?id=' + idTime);
    const l = (j && j.player || []).filter(p => p.idPlayer && p.strPlayer).map(jogador);
    l.forEach(p => nomes.add(p.nome)); return l;
}
async function passado(idJogador) { const j = await get('lookupformerteams.php?id=' + idJogador); return j && j.formerteams || []; }
async function venue(id) { const j = await get('lookupvenue.php?id=' + id); const v = j && j.venues && j.venues[0]; return v ? estadio(v) : null; }

// Sequência de clubes em ordem cronológica. Só devolve se o histórico parece COMPLETO (não cortado pelo limite da chave) e tem 3+ clubes.
function carreira(linhas, jog, timeAtual, exigeCompleto = true) {
    if (exigeCompleto && linhas.length >= LIMITE_PASSADO()) return null;
    const l = linhas.filter(x => x.strFormerTeam && /^\d{4}/.test(x.strJoined || '')).sort((a, b) => a.strJoined.localeCompare(b.strJoined) || String(a.strDeparted).localeCompare(String(b.strDeparted)));
    const seq = [];
    l.forEach(x => { const ult = seq[seq.length - 1]; if (ult && ult.id === x.idFormerTeam) { ult.fim = x.strDeparted || ult.fim; return; }
        seq.push({ id: x.idFormerTeam, nome: x.strFormerTeam, badge: img(x.strBadge, 'small'), ini: x.strJoined, fim: x.strDeparted || '' }); });
    if (timeAtual && seq.length && seq[seq.length - 1].nome !== timeAtual.nome) seq.push({ id: timeAtual.id, nome: timeAtual.nome, badge: timeAtual.badge, ini: '', fim: '', atual: true });
    return seq.length >= 3 ? seq : null;
}
// Validação do chute: ignora acento e maiúsculas; aceita nome completo, sobrenome ou partes do nome.
const norm = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
function casa(chute, nome) {
    const c = norm(chute), n = norm(nome); if (c.length < 3) return false;
    if (c === n) return true;
    const nt = n.split(' '); const ct = c.split(' ');
    return ct.every(x => x.length >= 3 && nt.includes(x)) && (ct.length > 1 || nt[0] === c || nt[nt.length - 1] === c);
}
const api = window.FQ_API = { cancelar: () => { ger++; }, aoStatus: null, LIGAS, times, elenco, passado, venue, carreira, casa, norm, nomes: () => [...nomes], limite: LIMITE_PASSADO };
})();
