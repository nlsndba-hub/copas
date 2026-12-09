// RÁDIO EM TODOS OS JOGOS — barra fina no topo das telas de jogo (Anagrama, Cobrinha, Show do Milhão, Blackjack, Truco etc.).
// Controla a MESMA rádio do jogo de cartas (ligarRadio/desligarRadio/tentarEstacao do script.js).
(() => {
'use strict';
const IDS = ['telaHub', 'telaJogo', 'telaJogos', 'telaBlackjack', 'telaCobrinha', 'telaAnagrama', 'telaMilhao', 'telaRaciocinio', 'telaCelularVelho', 'telaJogosAntigos', 'telaRacha'];
const css = document.createElement('style');
css.textContent = `#radioMini{position:fixed;top:0;left:0;right:0;height:38px;z-index:400;display:none;align-items:center;justify-content:center;gap:6px;padding:0 8px;background:rgba(0,0,0,.92);border-bottom:2px solid #c8a64b;color:#fff;font-size:13px}
#radioMini button{background:#4CAF50;border:none;color:#fff;width:30px;height:30px;border-radius:6px;cursor:pointer;font-size:13px;flex:none}
#radioMini button.on{background:#d32f2f}
#radioMini span{flex:1;max-width:340px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center}
body.com-radio #radioMini{display:flex}
body.com-radio .tela-overlay{padding-top:46px}`;
document.head.appendChild(css);
const bar = document.createElement('div'); bar.id = 'radioMini';
bar.innerHTML = '<button type="button" id="rmPlay" aria-label="Tocar rádio"><i class="fas fa-play"></i></button><button type="button" id="rmAnt" aria-label="Rádio anterior"><i class="fas fa-backward"></i></button><span id="rmNome">Rádio desligada</span><button type="button" id="rmProx" aria-label="Próxima rádio"><i class="fas fa-forward"></i></button>';
document.body.appendChild(bar);
const $ = id => document.getElementById(id);
$('rmPlay').onclick = () => $('btnRadio').click();
$('rmAnt').onclick = () => $('btnAnt').click();
$('rmProx').onclick = () => $('btnProx').click();
let ult = '';
setInterval(() => {
    const vis = IDS.some(i => { const e = $(i); return e && !e.classList.contains('escondido'); });
    document.body.classList.toggle('com-radio', vis);
    if (!vis) return;
    const on = $('btnRadio').classList.contains('on'), n = $('radioNome').textContent, k = on + n;
    if (k === ult) return; ult = k;
    $('rmNome').textContent = n; $('rmPlay').classList.toggle('on', on);
    $('rmPlay').innerHTML = `<i class="fas fa-${on ? 'stop' : 'play'}"></i>`;
}, 400);
})();
