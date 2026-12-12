// FUTEBOL QUIZ — pontuação, histórico e melhores marcas (guardados neste aparelho, como o resto do projeto).
(() => {
'use strict';
const K = 'fqPontos';
const ler = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } };
window.FQ_PTS = {
    melhor: jogo => (ler()[jogo] || {}).melhor || 0,
    historico: jogo => (ler()[jogo] || {}).partidas || [],
    bonus: seq => Math.min(Math.max(seq - 1, 0), 5) * 5,          // bônus por sequência: +5 a partir do 2º acerto seguido, até +25
    registrar(jogo, r) {
        const d = ler(), j = d[jogo] || { melhor: 0, partidas: [] };
        const recorde = r.pontos > j.melhor;
        j.melhor = Math.max(j.melhor, r.pontos);
        j.partidas = [Object.assign({ data: Date.now() }, r)].concat(j.partidas).slice(0, 20);
        d[jogo] = j; try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {}
        return recorde;
    }
};
})();
