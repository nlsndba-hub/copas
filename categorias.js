// CATEGORIAS DO MENU INICIAL: Raciocínio (Anagrama, Show do Milhão), Celular do velho (Cobrinha), Jogos antigos (Racha Cuca).
(() => {
'use strict';
['telaRaciocinio', 'telaCelularVelho', 'telaJogosAntigos', 'telaRacha', 'telaMaluco'].forEach(t => { if (typeof TELAS !== 'undefined' && !TELAS.includes(t)) TELAS.push(t); });
const go = (id, t) => { const e = document.getElementById(id); if (e) e.onclick = () => mostrarTela(t); };
go('btnHubRaciocinio', 'telaRaciocinio'); go('btnHubCelular', 'telaCelularVelho'); go('btnHubAntigos', 'telaJogosAntigos'); go('btnHubMaluco', 'telaMaluco');
document.querySelectorAll('.btn-cat-voltar').forEach(b => b.onclick = () => mostrarTela('telaHub'));
})();
