// FUTEBOL QUIZ (football-data.org v4) — camada de dados. Só este arquivo conversa com a API.
// Fila (plano grátis: 10 req/min), cache local por tipo de dado, tratamento de 403/429/rede. Nada é inventado: sem acesso = sem desafio.
// O token NÃO fica no código: cada pessoa cola o dela na tela (fica só neste aparelho). Se um dia houver proxy, defina window.FB_CONFIG = { base: 'https://seu-proxy/v4/' }.
(() => {
'use strict';
const COMPS = [['PL', 'Premier League', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 1], ['PD', 'La Liga', '🇪🇸', 1], ['SA', 'Série A (Itália)', '🇮🇹', 1], ['BL1', 'Bundesliga', '🇩🇪', 1], ['FL1', 'Ligue 1', '🇫🇷', 1],
    ['BSA', 'Brasileirão Série A', '🇧🇷', 0], ['PPL', 'Primeira Liga', '🇵🇹', 0], ['DED', 'Eredivisie', '🇳🇱', 0], ['ELC', 'Championship', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 0]];   // [código, nome, bandeira, "popular"]
const lerC = k => { try { return JSON.parse(localStorage.getItem('fbc:' + k)); } catch (e) { return null; } };
const token = () => { try { return (localStorage.getItem('fbToken') || '').trim(); } catch (e) { return ''; } };
const setToken = t => { try { localStorage.setItem('fbToken', String(t).trim()); } catch (e) {} };
// Modo padrão: proxy no Supabase (função "football"), token escondido no servidor. Defina window.FB_USAR_PROXY = false para voltar ao modo "colar token".
const cfgBase = () => (window.FB_CONFIG && FB_CONFIG.base) || (window.MIQ_SUPABASE && window.FB_USAR_PROXY !== false ? window.MIQ_SUPABASE.url + '/functions/v1/football/' : '');
const sessaoHdr = () => { try { return typeof usuarioAtual !== 'undefined' && usuarioAtual && typeof SES !== 'undefined' && SES.token ? { 'x-usuario': encodeURIComponent(usuarioAtual.usuario), 'x-token': encodeURIComponent(SES.token) } : {}; } catch (e) { return {}; } };   // token exclusivo da sessão de cada jogador
const proxy = () => !!cfgBase();
const base = () => proxy() ? cfgBase() : 'https://api.football-data.org/v4/';
const erro = (c, d) => Object.assign(new Error(c), { codigo: c, detalhe: d || '' });
const dormir = ms => new Promise(r => setTimeout(r, ms));
let fila = Promise.resolve(), ultimo = 0, ger = 0; const voo = {};
function limpar() {
    try { const ks = Object.keys(localStorage).filter(k => k.startsWith('fbc:')).map(k => [k, (JSON.parse(localStorage.getItem(k)) || {}).t || 0]).sort((a, b) => a[1] - b[1]);
        ks.slice(0, Math.ceil(ks.length / 2)).forEach(([k]) => localStorage.removeItem(k)); } catch (e) {}
}
function gravar(k, o) { const s = JSON.stringify(o); try { localStorage.setItem('fbc:' + k, s); } catch (e) { limpar(); try { localStorage.setItem('fbc:' + k, s); } catch (e2) {} } }
const espera = async (s, g) => { for (; s > 0; s--) { if (g !== ger) throw erro('CANCELADO'); if (api.aoStatus) api.aoStatus('Limite da API atingido. Tentando de novo em ' + s + 's…'); await dormir(1000); } if (api.aoStatus) api.aoStatus(''); };

function get(path, tx, ttl, so) {
    const c = lerC(path);
    if (c && (c.nd ? Date.now() - c.t < 864e5 : Date.now() - c.t < ttl)) return c.nd ? Promise.reject(erro('SEM_ACESSO')) : Promise.resolve(c.v);   // cache: não repete consulta
    if (so) return Promise.resolve(null);                                                                                                         // "só cache"
    if (voo[path]) return voo[path];
    const g = ger;
    const tarefa = async () => {
        if (!proxy() && !token()) throw erro('SEM_TOKEN');
        for (let t = 0; ; t++) {
            if (g !== ger) throw erro('CANCELADO');
            const esp = ultimo + 6300 - Date.now(); if (esp > 0) await dormir(esp);
            if (g !== ger) throw erro('CANCELADO');
            ultimo = Date.now();
            let r; try { r = await fetch(base() + path, { headers: proxy() ? Object.assign(window.MIQ_SUPABASE ? { apikey: MIQ_SUPABASE.anonKey } : {}, sessaoHdr()) : { 'X-Auth-Token': token() } }); } catch (e) { throw erro('REDE', e.message); }
            if (r.status === 429) { if (t >= 2) throw erro('LIMITE'); await espera(60, g); continue; }
            if (r.status === 404 && proxy() && !r.headers.get('x-fb-proxy')) throw erro('REDE', 'função "football" não encontrada no Supabase');
            if (r.status === 403 || r.status === 404) { gravar(path, { t: Date.now(), nd: 1 }); throw erro('SEM_ACESSO', r.status); }
            if (r.status === 401 && proxy()) throw erro('SESSAO');
            if (r.status === 400 || r.status === 401) { let m = ''; try { m = (await r.json()).message || ''; } catch (e) {} if (/token/i.test(m) || r.status === 401) throw erro('TOKEN', m); gravar(path, { t: Date.now(), nd: 1 }); throw erro('SEM_ACESSO', m); }
            if (!r.ok) throw erro('HTTP', r.status);
            const j = await r.json(), v = tx ? tx(j) : j; gravar(path, { t: Date.now(), v }); return v;
        }
    };
    const run = fila.then(tarefa); fila = run.catch(() => {});
    return voo[path] = run.catch(e => { if (c && c.v && !c.nd && e.codigo !== 'CANCELADO' && e.codigo !== 'TOKEN') return c.v; throw e; }).finally(() => { delete voo[path]; });   // se a rede falhar, usa o cache vencido
}
const D = 864e5, hoje = () => new Date().toISOString().slice(0, 10), ano = s => +String(s).slice(0, 4);
const competicao = c => get('competitions/' + c, j => ({ code: j.code, nome: j.name, atual: j.currentSeason ? ano(j.currentSeason.startDate) : null,
    temps: (j.seasons || []).map(s => ({ ano: ano(s.startDate), fim: s.endDate })) }), 7 * D);
const finalizadas = async c => (await competicao(c)).temps.filter(s => s.fim && s.fim < hoje()).sort((a, b) => b.ano - a.ano).slice(0, 4);
const rotulo = t => { const f = ano(t.fim); return f > t.ano ? t.ano + '/' + String(f).slice(2) : String(t.ano); };
const tabela = (c, a, so) => get('competitions/' + c + '/standings' + (a ? '?season=' + a : ''), j => { const s = (j.standings || []).find(x => x.type === 'TOTAL') || (j.standings || [])[0];
    return (s ? s.table : []).map(r => ({ pos: r.position, id: r.team.id, n: r.team.shortName || r.team.name, c: r.team.crest, pts: r.points, j: r.playedGames, v: r.won, e: r.draw, d: r.lost, gp: r.goalsFor, gc: r.goalsAgainst, sg: r.goalDifference })); }, a ? 60 * D : D, so);
const artilheiros = (c, a) => get('competitions/' + c + '/scorers?limit=15&season=' + a, j => (j.scorers || []).map(s => ({ id: s.player.id, n: s.player.name, nac: s.player.nationality, tn: s.team.shortName || s.team.name, tc: s.team.crest, g: s.goals, p: s.playedMatches })), 60 * D);
const partidas = (c, a) => get('competitions/' + c + '/matches?status=FINISHED&season=' + a, j => (j.matches || []).filter(m => m.score && m.score.fullTime && m.score.fullTime.home != null && m.score.fullTime.away != null).map(m => ({
    id: m.id, d: m.utcDate, md: m.matchday, st: m.stage, h: { id: m.homeTeam.id, n: m.homeTeam.shortName || m.homeTeam.name, c: m.homeTeam.crest }, a: { id: m.awayTeam.id, n: m.awayTeam.shortName || m.awayTeam.name, c: m.awayTeam.crest },
    gh: m.score.fullTime.home, ga: m.score.fullTime.away, ph: m.score.halfTime ? m.score.halfTime.home : null, pa: m.score.halfTime ? m.score.halfTime.away : null, dur: m.score.duration })), 60 * D);
const times = (c, so) => get('competitions/' + c + '/teams', j => (j.teams || []).map(t => ({ id: t.id, n: t.shortName || t.name, c: t.crest, est: t.venue || '',
    sq: (t.squad || []).map(p => ({ id: p.id, n: p.name, pos: p.position, b: p.dateOfBirth, nac: p.nationality })) })), 7 * D, so);
const api = window.FB_API = { COMPS, token, setToken, proxy, cancelar: () => { ger++; }, aoStatus: null, competicao, finalizadas, rotulo, tabela, artilheiros, partidas, times,
    limparCache: () => { try { Object.keys(localStorage).filter(k => k.startsWith('fbc:')).forEach(k => localStorage.removeItem(k)); } catch (e) {} } };
})();
