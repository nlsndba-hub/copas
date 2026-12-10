// RÁDIO EM TODOS OS JOGOS — usa a MESMA barra (#radio + volume) do jogo de cartas: mesmos botões, seletores, espaço e visual.
// Os elementos reais são movidos para o topo das telas de jogo e devolvidos ao #topbar quando o jogo de cartas volta.
(() => {
'use strict';
const IDS = ['telaJogos', 'telaBlackjack', 'telaCobrinha', 'telaBrick', 'telaTetris', 'telaEstilingue', 'telaInvaders', 'telaAnagrama', 'telaMilhao', 'telaMusica', 'telaRacha', 'telaAqua', 'telaMemoria']; // só DENTRO dos jogos (menus e categorias ficam sem a barra)
const $ = id => document.getElementById(id);
const css = document.createElement('style');
css.textContent = `#radioMini{position:fixed;top:0;left:0;right:0;z-index:400;display:none;flex-wrap:wrap;gap:8px;align-items:stretch;box-sizing:border-box;padding:max(8px,env(safe-area-inset-top,0px)) max(8px,env(safe-area-inset-right,0px)) 4px max(8px,env(safe-area-inset-left,0px));background:rgba(0,0,0,.88)}
#radioMini #radio{max-width:100%}
@media(max-width:768px){#radioMini{gap:4px;padding-bottom:2px}#radioMini #radio{width:100%}}
body.com-radio #radioMini{display:flex}
body.com-radio .tela-overlay{padding-top:calc(var(--rh,86px) + 8px)}`;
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

// BOTÃO DE TELA CHEIA — canto inferior direito, em qualquer tela do app.
(() => {
const de = document.documentElement, pode = !!(de.requestFullscreen || de.webkitRequestFullscreen);
if (!pode) return;
const st = document.createElement('style');
st.textContent = `#btnTelaCheia{position:fixed;right:max(10px,env(safe-area-inset-right,0px));bottom:max(10px,env(safe-area-inset-bottom,0px));z-index:900;width:44px;height:44px;border-radius:50%;border:2px solid #c8a64b;background:rgba(0,0,0,.72);color:#fff;font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;opacity:.8;touch-action:manipulation;-webkit-tap-highlight-color:transparent}#btnTelaCheia:active{transform:scale(.92);opacity:1}`;
document.head.appendChild(st);
const b = document.createElement('button'); b.type = 'button'; b.id = 'btnTelaCheia'; b.setAttribute('aria-label', 'Tela cheia'); b.title = 'Tela cheia';
const isFs = () => document.fullscreenElement || document.webkitFullscreenElement;
const ico = () => { b.innerHTML = `<i class="fas fa-${isFs() ? 'compress' : 'expand'}"></i>`; };
const entrar = () => { try { const r = (de.requestFullscreen || de.webkitRequestFullscreen).call(de); if (r && r.catch) r.catch(() => {}); } catch (e) {} };
// Fica em tela cheia até o usuário clicar no botão de tela cheia (ou Ctrl+clique): fechar jogo, voltar, caixas de confirmação etc. não tiram da tela cheia.
let quer = !!isFs();
b.onclick = () => { if (isFs()) { quer = false; try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} } else { quer = true; entrar(); } };
document.addEventListener('click', e => { if (e.ctrlKey && isFs()) quer = false; }, true);
const mudou = () => { ico(); if (isFs()) quer = true; else if (quer) entrar(); };
['fullscreenchange', 'webkitfullscreenchange'].forEach(t => document.addEventListener(t, mudou));
// se o navegador não deixou voltar sozinho (precisa de um toque), volta no próximo toque/tecla
['pointerup', 'touchend', 'keydown'].forEach(t => document.addEventListener(t, e => { if (quer && !isFs() && !(e.target.closest && e.target.closest('#btnTelaCheia'))) entrar(); }, true));
// caixas nativas (confirm/alert) tiram a tela cheia no navegador: religa assim que fecham
['confirm', 'alert', 'prompt'].forEach(n => { const o = window[n]; window[n] = function () { const r = o.apply(window, arguments); if (quer) setTimeout(() => { if (!isFs()) entrar(); }, 0); return r; }; });
ico(); document.body.appendChild(b);
})();
