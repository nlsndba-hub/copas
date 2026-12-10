// AJUSTES GERAIS: avisos sem janelas do navegador, teclado do celular e anagrama em uma tela.
(() => {
'use strict';
const st = document.createElement('style');
st.textContent = `
#avisoApp{position:fixed;left:50%;top:max(60px,env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:2000;width:min(420px,92vw);box-sizing:border-box;background:#111;color:#fff;border:2px solid #c8a64b;border-radius:12px;padding:12px;text-align:center;font-weight:bold}
.tela-overlay.com-teclado{align-items:flex-start!important;padding-bottom:60vh!important}
.tela-overlay.com-teclado>*{margin-top:0!important}
#telaMusica.com-teclado .mu-caixa{gap:6px}
#telaMusica.com-teclado .mu-letra{padding:8px;line-height:1.5;font-size:15px}
#telaAnagrama .ag-caixa{gap:6px}
#telaAnagrama .ag-caixa h1{font-size:22px;margin:0}
#telaAnagrama .ag-caixa .ag-tile{width:clamp(28px,calc((var(--av) - 6px*(var(--n,7) - 1))/var(--n,7)),46px);height:clamp(34px,6.5vh,50px);font-size:clamp(17px,3.4vh,26px)!important}
#telaAnagrama .ag-caixa .ag-tiles{gap:6px;margin:2px 0}
#telaAnagrama .ag-caixa .ag-slot{width:clamp(20px,calc((var(--av) - 4px*var(--n,7))/var(--n,7)),34px);height:clamp(28px,5vh,40px);font-size:clamp(15px,2.8vh,22px)!important}
#telaAnagrama .ag-caixa .ag-cur{min-height:40px;padding:4px}
#telaAnagrama .ag-caixa .ag-cur b{width:clamp(22px,7.5vw,32px);height:clamp(28px,5vh,36px);font-size:clamp(15px,2.8vh,22px)!important}
#telaAnagrama .ag-caixa .ag-pb{width:20px;height:23px;font-size:13px!important}
#telaAnagrama .ag-caixa .ag-pgrid{max-height:24vh}
#telaAnagrama .ag-caixa .ag-btn,#telaAnagrama .ag-caixa .ag-chip{padding:8px 6px;font-size:14px}
#telaAnagrama .ag-caixa .ag-dica{min-height:0;padding:6px}
#telaAnagrama .ag-caixa .ag-msg{min-height:20px;margin:0;font-size:15px}`;
document.head.appendChild(st);

// ---- sem janelas nativas (elas tiravam o jogo da tela cheia) ----
let tAviso = 0;
const aviso = msg => {
    let a = document.getElementById('avisoApp');
    if (!a) { a = document.createElement('div'); a.id = 'avisoApp'; a.setAttribute('role', 'status'); a.onclick = () => a.remove(); document.body.appendChild(a); }
    a.textContent = msg;
    clearTimeout(tAviso); tAviso = setTimeout(() => a.remove(), 4500);
};
window.alert = aviso;
// confirmação por segundo toque no mesmo botão
let pend = null;
window.confirm = msg => {
    const ev = window.event, b = ev && ev.target && ev.target.closest && ev.target.closest('button');
    if (!b) return false;
    const chave = b.id + '|' + (b.dataset.a || '') + '|' + msg;
    if (pend && pend.chave === chave && Date.now() - pend.t < 4000) { pend = null; const a = document.getElementById('avisoApp'); if (a) a.remove(); return true; }
    pend = { chave, t: Date.now() };
    aviso(msg + ' Toque de novo no mesmo botão para confirmar.');
    return false;
};

// ---- teclado: sobe o campo em que se está escrevendo ----
const toque = window.matchMedia && matchMedia('(pointer: coarse)').matches;
const campo = e => e && e.matches && e.matches('.tela-overlay input:not([type=checkbox]):not([type=radio]):not([type=range]), .tela-overlay textarea');
document.addEventListener('focusin', e => {
    if (!toque || !campo(e.target)) return;
    const el = e.target, ov = el.closest('.tela-overlay');
    ov.classList.add('com-teclado');
    [100, 400].forEach(ms => setTimeout(() => {
        if (document.activeElement !== el) return;
        // deixa o campo a ~35% da altura, acima do teclado
        ov.scrollTop += el.getBoundingClientRect().top - window.innerHeight * .35;
    }, ms));
});
document.addEventListener('focusout', e => {
    if (!campo(e.target)) return;
    const ov = e.target.closest('.tela-overlay');
    setTimeout(() => { if (!ov.contains(document.activeElement) || !campo(document.activeElement)) ov.classList.remove('com-teclado'); }, 300);
});

// ---- anagrama sempre cabe em uma tela ----
const tela = document.getElementById('telaAnagrama'), cx = document.getElementById('agCaixa');
if (tela && cx) {
    const caber = () => {
        if (tela.classList.contains('escondido')) return;
        cx.style.zoom = '';
        const c = getComputedStyle(tela), livre = tela.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom) - 8;
        if (cx.offsetHeight > livre) cx.style.zoom = Math.max(.6, livre / cx.offsetHeight);
    };
    new MutationObserver(caber).observe(cx, { childList: true });
    new MutationObserver(caber).observe(tela, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', caber);
}
})();
