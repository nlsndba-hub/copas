// RÁDIO EM TODOS OS JOGOS — usa a MESMA barra (#radio + volume) do jogo de cartas: mesmos botões, seletores, espaço e visual.
// Os elementos reais são movidos para o topo das telas de jogo e devolvidos ao #topbar quando o jogo de cartas volta.
(() => {
'use strict';
const IDS = ['telaHub', 'telaJogo', 'telaJogos', 'telaBlackjack', 'telaCobrinha', 'telaAnagrama', 'telaMilhao', 'telaRaciocinio', 'telaCelularVelho', 'telaJogosAntigos', 'telaRacha', 'telaBrick', 'telaAqua', 'telaTetris', 'telaMemoria'];
const $ = id => document.getElementById(id);
const css = document.createElement('style');
css.textContent = `#radioMini{position:fixed;top:0;left:0;right:0;z-index:400;display:none;flex-wrap:wrap;gap:8px;align-items:stretch;box-sizing:border-box;padding:max(8px,env(safe-area-inset-top,0px)) max(8px,env(safe-area-inset-right,0px)) 4px max(8px,env(safe-area-inset-left,0px));background:rgba(0,0,0,.88)}
#radioMini #radio{max-width:100%}
@media(max-width:768px){#radioMini{gap:4px;padding-bottom:2px}#radioMini #radio{width:100%}}
body.com-radio #radioMini{display:flex}
body.com-radio .tela-overlay:not(#telaHub){padding-top:calc(var(--rh,86px) + 8px)}`;
document.head.appendChild(css);
const bar = document.createElement('div'); bar.id = 'radioMini'; document.body.appendChild(bar);
const radio = $('radio'), vol = $('controleVolume'), topbar = $('topbar');
function pos(emBarra) {
    if (!radio || !topbar) return;
    if (emBarra) { if (radio.parentNode !== bar) { bar.appendChild(radio); if (vol) bar.appendChild(vol); } }
    else if (radio.parentNode !== topbar) { topbar.insertBefore(radio, topbar.firstChild); if (vol) topbar.insertBefore(vol, radio.nextSibling); }
}
setInterval(() => {
    const vis = IDS.some(i => { const e = $(i); return e && !e.classList.contains('escondido'); });
    document.body.classList.toggle('com-radio', vis); pos(vis);
    if (vis) { const h = bar.offsetHeight; if (h && document.body.style.getPropertyValue('--rh') !== h + 'px') document.body.style.setProperty('--rh', h + 'px'); }
}, 300);
})();
