// ANAGRAMA — jogo de palavras embaralhadas (Brasil, anos 80 a 2026) + menu inicial (Carteado / Anagrama).
// Dados: 'Resposta|ano|dica'. Tela própria (#telaAnagrama), estilos injetados aqui; não mexe nos outros jogos nem na rádio.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const TEMAS = { comuns: { n: 'Palavras', i: '🔀', l: [
"Casa||Onde a gente mora","Carro||Tem quatro rodas e motor","Bola||Redonda, usada no futebol","Gato||Bichano que mia","Cachorro||Melhor amigo do homem","Mesa||Onde se faz a refeição","Cadeira||Para sentar","Janela||Abre para ver a rua","Porta||Entrada da casa","Livro||Tem páginas para ler","Caderno||Usado na escola para escrever","Lápis||Escreve e dá para apagar","Escola||Lugar de estudar","Amigo||Companheiro de confiança","Família||Pai, mãe e filhos","Criança||Pessoa pequena","Menino||Garoto","Menina||Garota","Mulher||Pessoa adulta do sexo feminino","Homem||Pessoa adulta do sexo masculino","Trabalho||Emprego, ofício","Dinheiro||Usado para comprar coisas","Banco||Guarda o dinheiro","Praia||Areia e mar","Mar||Água salgada e grande","Rio||Água que corre para o mar","Chuva||Cai das nuvens","Sol||Brilha de dia","Lua||Brilha à noite","Estrela||Pontinho brilhante no céu","Nuvem||Branca, fica no céu","Vento||Ar em movimento","Fogo||Queima e dá calor","Terra||Nosso planeta","Árvore||Tem tronco, galhos e folhas","Flor||Enfeita o jardim","Jardim||Lugar de plantas e flores","Folha||Parte verde da planta","Fruta||Banana, maçã e uva","Banana||Fruta amarela","Laranja||Fruta que vira suco","Maçã||Fruta vermelha ou verde","Uva||Fruta que vira vinho","Limão||Fruta azeda","Abacaxi||Fruta com coroa","Melancia||Fruta grande, verde por fora e vermelha por dentro","Morango||Fruta vermelha e pequena","Tomate||Vermelho, vai na salada","Batata||Pode ser frita ou cozida","Cenoura||Legume laranja","Cebola||Faz chorar quando corta","Alface||Folha da salada","Arroz||Acompanha o feijão","Feijão||Prato básico do brasileiro","Carne||Vem do boi","Frango||Ave assada ou frita","Peixe||Vive na água","Ovo||A galinha põe","Leite||Vem da vaca","Queijo||Feito de leite","Manteiga||Passa-se no pão","Pão||Vem da padaria","Bolo||Tem velinhas no aniversário","Doce||Contrário de salgado","Chocolate||Feito de cacau","Sorvete||Gelado, vem na casquinha","Café||Bebida quente da manhã","Suco||Bebida de fruta","Água||Mata a sede","Cerveja||Bebida do churrasco","Pizza||Redonda, vem em fatias","Macarrão||Massa com molho","Sopa||Prato quente de colher","Salada||Prato de verduras","Farinha||Pó para fazer bolo e pão","Açúcar||Deixa tudo doce","Sal||Tempero básico","Prato||Onde se serve a comida","Copo||Para beber","Garfo||Talher de pontas","Faca||Talher que corta","Colher||Talher para sopa","Panela||Para cozinhar","Fogão||Tem bocas e forno","Geladeira||Mantém os alimentos frios","Cama||Para dormir","Travesseiro||Apoia a cabeça na cama","Cobertor||Esquenta no frio","Banho||Tomado no chuveiro","Toalha||Seca o corpo","Sabonete||Limpa no banho","Camisa||Roupa do tronco com botões","Calça||Cobre as pernas","Sapato||Vai nos pés","Chinelo||Calçado aberto de praia","Meia||Vai dentro do sapato","Chapéu||Protege a cabeça do sol","Óculos||Ajuda a enxergar","Relógio||Mostra as horas","Celular||Telefone de bolso","Telefone||Serve para ligar","Computador||Tem teclado e mouse","Televisão||Passa novela e jogo","Rádio||Toca música no ar","Música||Tem melodia e letra","Dança||Movimento no ritmo","Festa||Tem bolo, música e convidados","Presente||Se ganha no aniversário","Natal||Festa de 25 de dezembro","Viagem||Passeio para longe","Avião||Voa com passageiros","Ônibus||Transporte coletivo da cidade","Bicicleta||Duas rodas e pedais","Moto||Duas rodas e motor","Caminhão||Carrega cargas pesadas","Estrada||Caminho para os carros","Cidade||Tem ruas e prédios","Rua||Onde passam os carros","Praça||Tem bancos e pombos","Mercado||Onde se faz compras de comida","Padaria||Vende pão fresquinho","Farmácia||Vende remédios","Hospital||Onde ficam os doentes","Médico||Cuida da saúde","Professor||Dá aula","Cantor||Quem canta","Futebol||Esporte com dois gols","Goleiro||Defende o gol","Jogador||Quem joga","Time||Grupo que joga junto","Campeão||Quem ganha o título","Cavalo||Animal que se monta","Vaca||Dá leite","Porco||Animal da fazenda que faz oinc","Galinha||Põe ovos","Macaco||Gosta de banana","Coelho||Orelhas grandes e pula","Elefante||Tem tromba","Leão||O rei da selva","Tartaruga||Tem casco e anda devagar","Borboleta||Inseto de asas coloridas","Formiga||Inseto pequenininho que carrega folhas","Abelha||Faz mel","Passarinho||Pequena ave que canta","Coração||Bate no peito","Cabeça||Fica em cima do pescoço","Sorriso||Mostra os dentes quando se está feliz","Beijo||Demonstração de carinho com os lábios","Amor||Sentimento de carinho","Saudade||Falta de alguém querido","Alegria||Sentimento de felicidade","Sonho||Vem enquanto se dorme","Segredo||Não se conta a ninguém","Semana||Tem sete dias","Domingo||Dia de descanso","Sábado||Dia antes do domingo","Manhã||Parte do dia depois do amanhecer","Noite||Quando escurece" ]}
};
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
// ---------- ACENTOS AUTOMÁTICOS + PALAVRAS COTIDIANAS ----------
const ACENT = {};
Object.values(TEMAS).forEach(t => t.l.forEach(x => { const r = x.split('|')[0].toUpperCase(); if (!/[ -]/.test(r) && norm(r) !== r) ACENT[norm(r)] = r; }));
'CÃO MÃE PÃO NÃO MÃO IRMÃO IRMÃ AVÓ CAFÉ VOCÊ TRÊS MÊS FÁCIL ÁGUA ÁRVORE ÔNIBUS MÚSICA MÚSICAS TAMBÉM ALÉM AMANHÃ CORAÇÃO CANÇÃO CANÇÕES PAIXÃO PAIXÕES ESTÁDIO TÉCNICO ÁRBITRO CAMPEÃO VITÓRIA FEITIÇO BALANÇO PALHAÇO ORELHÃO CAPITÃO PÊNALTI TÍTULOS PASTÉIS MÁSCARA PRÊMIOS CÂMERAS ESTÚDIO HEROÍNA COMÉDIA SÃO VÃO ATÉ AQUÍ LÁ SÓ JÁ PÉ FÉ CHÁ MÉDICO SÁBADO PÚBLICO ÚLTIMO ÓCULOS LÁPIS BEBÊ PAÍSES JOGÁ AVIÃO FEIJÃO LIMÃO SABÃO BALÃO CAMINHÃO MANHÃ CIDADÃO ALEMÃO IRMÃOS MÃES CÃES PÃES MÃOS NAÇÃO AÇÃO AÇÚCAR AÇAÍ FÉRIAS HISTÓRIA MEMÓRIA GLÓRIA ÓTIMO RÁPIDO'.split(' ').forEach(w => { ACENT[norm(w)] = ACENT[norm(w)] || w; });
['LA', 'AQUI', 'JA', 'SO', 'PE', 'FE', 'CHA', 'AVO', 'PAIS', 'AQUI'].forEach(k => { if (k === 'LA' || k === 'JA' || k === 'SO' || k === 'PE' || k === 'FE' || k === 'CHA' || k === 'AVO') return; delete ACENT[k]; });
delete ACENT.AQUI; delete ACENT.PAISES; delete ACENT.JOGA;
const ac = w => ACENT[w] || w;
const COMUM = new Set(('TER SER VER DAR VIR POR ATE ELA ELE ERA FOI SIM NAO BOA BOM MAU MAL MAR SOL LUA RIO CEU OVO UVA PAO COR DIA MES ANO PAI MAE AVO TIO TIA MAO DEDO OLHO BOCA CARA GOL REI LEI LUZ PAZ VOZ VEZ CEM MIL SAL MEL GELO FIO RUA CASA CARRO BOLA GATO MESA JOGO TIME CAMPO REDE LADO PARA ALTO BAIXO NOVO VELHO GRANDE AMOR VIDA TEMPO HORA ANOS DIAS NOITE TARDE CEDO LOGO AGORA SEMPRE NUNCA ONDE COMO QUEM QUAL TODO TODA TUDO NADA MUITO POUCO MAIS MENOS ALGO OUTRO ESTE ESTA ESSE ESSA ISSO ISTO AQUI ALI LA FAZER DIZER IR VAI VOU VAMOS TENHO TEM TEMOS SOU E SAO SERA SERIA TERIA ESTAR ESTOU ESTAMOS SAIR ENTRAR ABRIR FECHAR COMER BEBER DORMIR ACORDAR ANDAR CORRER PULAR NADAR JOGAR LER ESCREVER FALAR OUVIR OLHAR VER PEGAR LEVAR TRAZER DAR PEDIR COMPRAR VENDER PAGAR GANHAR PERDER ACHAR BUSCAR USAR AJUDAR AMAR GOSTAR QUERER PODER SABER CRER VIVER MORRER NASCER CRESCER TIRAR PUXAR EMPURRAR SENTAR LEVANTAR DEITAR CANTAR DANCAR RIR CHORAR GRITAR CHAMAR PARAR CAIR SUBIR DESCER VOLTAR CHEGAR PARTIR FICAR MORAR TRABALHAR ESTUDAR APRENDER ENSINAR BRINCAR PINTAR DESENHAR COZINHAR LIMPAR LAVAR SECAR MOLHAR QUEIMAR ACENDER APAGAR LIGAR TOCAR TREM BUS ONIBUS AVIAO BARCO MOTO BICICLETA CARRO RODA ROTA RUA PONTE PRACA PARQUE CIDADE PAIS MUNDO TERRA AGUA FOGO AR VENTO CHUVA NUVEM ARVORE FLOR FOLHA FRUTA PLANTA MATO PEDRA AREIA PRAIA ILHA LAGO MONTE SERRA VALE CAMPO ROCA SITIO FAZENDA PEIXE CAO GATO RATO PATO GALO VACA BOI PORCO CAVALO COELHO LOBO URSO LEAO TIGRE MACACO COBRA SAPO ABELHA FORMIGA MOSCA ANTA ARARA TUCANO PEITO BRACO PERNA JOELHO CABELO CABECA ROSTO NARIZ ORELHA DENTE LINGUA CORACAO CORPO PELE SANGUE OSSO UNHA FAMILIA FILHO FILHA IRMAO IRMA PRIMO PRIMA AVOS NETO NETA AMIGO AMIGA VIZINHO VIZINHA PESSOA GENTE HOMEM MULHER MENINO MENINA CRIANCA JOVEM IDOSO NOME CASAL CASAMENTO FESTA BOLO DOCE SALGADO LANCHE CAFE LEITE SUCO CHA ARROZ FEIJAO CARNE FRANGO PEIXE OVO PAO QUEIJO MANTEIGA SOPA SALADA MASSA MOLHO SAL ACUCAR OLEO SORVETE CHOCOLATE BOLACHA PASTEL PIZZA LASANHA MORANGO BANANA MACA LARANJA LIMAO UVA MELAO ABACAXI MAMAO TOMATE CEBOLA ALHO BATATA CENOURA MILHO TEMPERO COLHER GARFO FACA PRATO COPO PANELA FOGAO GELADEIRA MESA CADEIRA CAMA SOFA PORTA JANELA PAREDE TETO CHAO SALA COZINHA QUARTO BANHEIRO QUINTAL GARAGEM LIVRO CADERNO LAPIS CANETA PAPEL ESCOLA AULA NOTA PROVA TESTE LICAO ALUNO ALUNA CLASSE TURMA SERIE RELOGIO CELULAR TELEFONE RADIO TELA SENHA CHAVE CARTA RECADO MENSAGEM CONTATO AMIZADE SAUDADE ALEGRIA TRISTEZA MEDO RAIVA CALMA FELIZ BRAVO FORTE FRACO RAPIDO LENTO LEVE PESADO CHEIO VAZIO LIMPO SUJO QUENTE FRIO MORNO DOCE AZEDO BONITO FEIO CERTO ERRADO FACIL DIFICIL SIMPLES PERTO LONGE CEDO TARDE AZUL VERDE VERMELHO AMARELO BRANCO PRETO ROSA ROXO CINZA MARROM LARANJA ESPORTE FUTEBOL BOLA GOLEIRO JOGADOR TECNICO TORCIDA ESTADIO TIME CAMPEAO TITULO MEDALHA RECORDE CORRIDA PISCINA RAQUETE TENIS VOLEI BASQUETE LUTA NATACAO CAMINHADA TREINO PARTIDA EMPATE VITORIA DERROTA PONTO PREMIO SORTEIO DESAFIO MUSICA CANCAO CANTOR CANTORA BANDA SHOW VIOLAO GUITARRA BATERIA TECLADO FILME SERIE NOVELA PROGRAMA CANAL IMAGEM FOTO DESENHO PINTURA ARTE ARTISTA ATOR ATRIZ TEATRO CIRCO PALHACO MAGICO HISTORIA CONTO LENDA SEGREDO MISTERIO AVENTURA VIAGEM PASSEIO TURISMO HOTEL MALA MAPA BAIRRO AVENIDA ESTRADA RODOVIA IGREJA MERCADO LOJA FEIRA BANCO HOSPITAL PADARIA FARMACIA DINHEIRO PRECO CUSTO PAGAMENTO TROCO NEGOCIO TRABALHO EMPREGO SALARIO CHEFE COLEGA REUNIAO PROJETO PLANO IDEIA MOTIVO RAZAO VERDADE MENTIRA SORTE AZAR CHANCE PRAZO TEMPORADA ESTACAO VERAO INVERNO OUTONO PRIMAVERA SEMANA MES ANO HOJE ONTEM AMANHA MANHA').split(' '));
const RAIZES_OK = new Set('BILHETE COMEDIA SEGREDO TORCIDA CAMPEAO TECNICO BOLINHA BONECAS BALANCO BRINCAR DESENHO MONSTRO CASTELO MUSICAS ARTISTA JOGADOR VITORIA PARTIDA DESAFIO MASCARA VAMPIRO GIGANTE SOLDADO QUADROS PREMIOS SORTEIO SORVETE BOLACHA SALGADO LASANHA PASTEIS TEMPERO DOCINHO MORANGO BOLINHO CELULAR AMIZADE RECADOS CONTATO NAVEGAR SAUDADE ANTIGOS ATLETAS MEDALHA RECORDE CORRIDA PISCINA RAQUETE ESPORTE TORNEIO CAPITAL BAIRROS AVENIDA PASSEIO IGREJAS RODOVIA PARQUES FAZENDA TECLADO BATERIA CANTORA CANCOES ESTADIO GOLEIRO ARBITRO TITULOS ESCONDE PETECAS PIRATAS PALHACO FEITICO ESTUDIO CAMERAS HEROINA TRAILER DIRETOR ROTEIRO ESTREIA'.split(' '));
const emb = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const DIF = { facil: { n: 'Fácil', t: 90, m: 1 }, normal: { n: 'Normal', t: 60, m: 1.25 }, dificil: { n: 'Difícil', t: 40, m: 1.5 } };
const RODADAS = 10;
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
let cfg = Object.assign({ tema: 'misto', dif: 'normal', modo: 'pal' }, ls.get('anagCfg', {}));
if (cfg.modo !== 'pal' && cfg.modo !== 'cla') cfg.modo = 'pal';
cfg.tema = 'misto';
if (!DIF[cfg.dif]) cfg.dif = 'normal';
let S = null, P = null, tela = 'menu';

// ---------- estilos e tela ----------
const css = document.createElement('style');
css.textContent = `
#telaAnagrama{background:radial-gradient(#1b5e20,#0a2a0e);align-items:flex-start}
.ag-caixa{width:min(560px,100%);margin:auto;color:#fff;display:flex;flex-direction:column;gap:10px}
.ag-caixa h1{margin:4px 0;text-align:center}.ag-sub{text-align:center;margin:0;color:#cfe8d2;font-size:14px}
.ag-chips{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.ag-chip,.ag-btn{font:inherit;color:#fff;border:2px solid #c8a64b;border-radius:10px;padding:10px 8px;background:rgba(0,0,0,.35);cursor:pointer;font-weight:bold}
.ag-chip.on{background:linear-gradient(135deg,#2e7d32,#174a1b);box-shadow:0 0 10px rgba(231,196,92,.5)}
.ag-chip small{display:block;font-weight:normal;color:#e7c45c;font-size:11px}
.ag-seg{display:flex;gap:8px}.ag-seg .ag-chip{flex:1}
.ag-btn{background:#2e7d32;border-color:#8fd19e}.ag-btn.sec{background:#3a3a3a;border-color:#777}.ag-btn.big{padding:14px;font-size:18px;background:linear-gradient(135deg,#e7c45c,#b8912c);color:#1a1200;border-color:#fff3c4}
.ag-btn:disabled{opacity:.45}
.ag-topo{display:flex;align-items:center;gap:8px;justify-content:space-between;font-weight:bold}
.ag-topo span{background:rgba(0,0,0,.4);border-radius:8px;padding:4px 8px;font-size:14px}
.ag-barra{height:10px;border-radius:6px;background:rgba(0,0,0,.45);overflow:hidden}.ag-barra i{display:block;height:100%;width:100%;background:#7bd88f;transition:width .25s linear,background .3s}
.ag-barra i.baixo{background:#ff8a65}
.ag-dica{min-height:44px;background:rgba(0,0,0,.35);border:1px dashed #c8a64b;border-radius:10px;padding:8px 10px;text-align:center;font-size:14px}
.ag-pats{display:flex;flex-wrap:wrap;gap:6px 16px;justify-content:center}.ag-pal{display:flex;gap:4px;align-items:center}
.ag-slot{width:32px;height:38px;border-radius:7px;border:2px solid #8a7a3a;background:rgba(0,0,0,.4);color:#fff;font:bold 20px inherit;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer}
.ag-slot.ch{background:#2e7d32;border-color:#8fd19e}.ag-slot.lk{background:#8a6d1a;border-color:#e7c45c}.ag-slot.ok{background:#2e7d32;border-color:#b9f6ca}.ag-slot.er{background:#8e2a2a;border-color:#ff8a80}
.ag-hif{color:#e7c45c;font-weight:bold}
.ag-tiles{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:4px 0}
.ag-tile{width:44px;height:48px;border-radius:9px;border:none;background:linear-gradient(#fff6d6,#e7c45c);color:#2a1d00;font:bold 24px inherit;box-shadow:0 3px 0 #8a6d1a;cursor:pointer}
.ag-tile.u{visibility:hidden}
.ag-ctl{display:flex;flex-wrap:wrap;gap:8px}.ag-ctl .ag-btn{flex:1 1 80px}
.ag-msg{min-height:22px;text-align:center;font-weight:bold;margin:0}
.ag-res{background:rgba(0,0,0,.4);border:2px solid #c8a64b;border-radius:12px;padding:10px;text-align:center}
.ag-res b{font-size:20px;color:#e7c45c}.ag-res p{margin:4px 0}
.ag-shake{animation:agsh .35s}@keyframes agsh{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.ag-lista{display:flex;flex-direction:column;gap:4px;font-size:14px;max-height:34vh;overflow:auto}
.ag-lista div{display:flex;justify-content:space-between;gap:8px;background:rgba(0,0,0,.3);border-radius:8px;padding:5px 8px}
.ag-est{font-size:34px;text-align:center}
@media(max-height:640px){.ag-tile{height:42px}.ag-slot{height:34px}}`;
document.head.appendChild(css);
const ov = document.createElement('div'); ov.id = 'telaAnagrama'; ov.className = 'tela-overlay escondido';
ov.innerHTML = '<div class="ag-caixa" id="agCaixa"></div>';
document.body.appendChild(ov);
if (typeof TELAS !== 'undefined' && !TELAS.includes('telaAnagrama')) TELAS.push('telaAnagrama');
const box = $('agCaixa');

// ---------- sons simples ----------
let AC = null;
function tom(f, d = .12, v = .05) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; o.type = 'triangle'; g.gain.value = v; o.connect(g); g.connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d); o.stop(AC.currentTime + d); } catch (e) {} }

// ---------- menu ----------
function menu() {
    tela = 'menu'; clearInterval(S && S.timer); clearInterval(P && P.timer);
    const pal = cfg.modo === 'pal', rec = ls.get('anagRec', {}), k = (pal ? 'p_' : '') + cfg.tema + '_' + cfg.dif;
    const PD = window.ANAG_PAL || {};
    const modos = `<button type="button" class="ag-chip${pal ? ' on' : ''}" data-a="modo" data-v="pal">🔤 Palavras<small>7 letras, ache várias</small></button><button type="button" class="ag-chip${!pal ? ' on' : ''}" data-a="modo" data-v="cla">🔀 Clássico<small>desembaralhe a resposta</small></button>`;
    const tp = pal ? TPAL : null;
    const difs = Object.entries(DIF).map(([k2, d]) => `<button type="button" class="ag-chip${cfg.dif === k2 ? ' on' : ''}" data-a="dif" data-v="${k2}">${d.n}<small>${pal ? tp[k2] : d.t}s · ×${d.m}</small></button>`).join('');
    box.innerHTML = `<div class="ag-topo"><button type="button" class="ag-btn sec" data-a="hub"><i class="fas fa-arrow-left"></i> Menu</button><span>🏆 Recorde: ${rec[k] || 0}</span></div>
    <h1>🔀 Anagrama</h1><div class="ag-seg">${modos}</div>
    <p class="ag-sub">${pal ? `Com as 7 letras, forme todas as palavras que puder (3 a 7 letras). ${RP} rodadas por partida.` : `Desembaralhe as letras: ${RODADAS} rodadas, palavras do dia a dia.`}</p>
    <div class="ag-seg">${difs}</div>
    <button type="button" class="ag-btn big" data-a="jogar">▶ Jogar</button>
    <p class="ag-sub">Toque nas letras ou digite no teclado${pal ? '. A palavra de 7 letras vale muito; extras valem 5 pontos; dica custa 15.' : '. Acerto rápido e sequência rendem mais pontos; dicas custam pontos.'}</p>`;
}

// ---------- jogo ----------
function sortear() {
    const chaves = cfg.tema === 'misto' ? Object.keys(TEMAS) : [cfg.tema];
    let vistos = new Set(ls.get('anagVistos', []));
    const pool = [];
    chaves.forEach(k => TEMAS[k].l.forEach(x => { const [r, a, d] = x.split('|'); pool.push({ k, r, a, d }); }));
    let livres = pool.filter(p => !vistos.has(p.r));
    if (livres.length < RODADAS) { pool.forEach(p => vistos.delete(p.r)); livres = pool.slice(); }
    livres = emb(livres);
    const cap = chaves.length > 1 ? 2 : RODADAS, cont = {}, esc = [];
    livres.forEach(p => { if (esc.length < RODADAS && (cont[p.k] || 0) < cap) { esc.push(p); cont[p.k] = (cont[p.k] || 0) + 1; } });
    livres.forEach(p => { if (esc.length < RODADAS && !esc.includes(p)) esc.push(p); });
    esc.forEach(p => vistos.add(p.r));
    ls.set('anagVistos', [...vistos].slice(-500));
    return emb(esc);
}
function jogar() {
    ls.set('anagCfg', cfg);
    if (cfg.modo === 'pal') return jogarPal();
    S = { lista: sortear(), i: 0, pts: 0, seq: 0, melhorSeq: 0, acertos: 0, hist: [], timer: null, r: null };
    rodada();
}
function rodada() {
    const it = S.lista[S.i], alvo = norm(it.r), d = DIF[cfg.dif];
    let l, disp = [...String(it.r).toUpperCase()].filter(ch => norm(ch)); if (disp.length !== alvo.length) disp = alvo.split('');
    const base = alvo.split('').map((c, k) => ({ c, d: disp[k] }));
    for (let t = 0; t < 80; t++) { l = emb(base); const fixas = l.filter((x, k) => x.c === alvo[k]).length; if (l.map(x => x.c).join('') !== alvo && fixas <= Math.max(1, alvo.length * .2)) break; }
    S.r = { it, alvo, disp, tiles: l.map(x => ({ c: x.c, d: x.d, u: false })), slots: Array(alvo.length).fill(-1), trav: Array(alvo.length).fill(false), dicas: 0, custo: 0, fim: null, t0: Date.now(), tot: d.t, rest: d.t, ganho: 0, erro: false, msg: '' };
    tela = 'jogo'; clearInterval(S.timer); S.timer = setInterval(tick, 250); pintar();
}
function tick() {
    const r = S && S.r; if (!r || r.fim || tela !== 'jogo') return;
    r.rest = r.tot - (Date.now() - r.t0) / 1000;
    if (r.rest <= 0) { r.rest = 0; return terminar('tempo'); }
    const b = $('agBarra'), n = $('agTempo');
    if (b) { b.style.width = (r.rest / r.tot * 100) + '%'; b.classList.toggle('baixo', r.rest < r.tot * .25); }
    if (n) n.textContent = Math.ceil(r.rest) + 's';
}
function padraoHTML(r) {
    // agrupa por palavras (separadas por espaço ou hífen) mantendo a posição de cada letra
    const partes = r.it.r.split(/([ -])/); let k = 0, out = '<div class="ag-pats">', grupo = '';
    const fecha = () => { if (grupo) { out += `<div class="ag-pal">${grupo}</div>`; grupo = ''; } };
    partes.forEach(p => {
        if (p === ' ') { fecha(); return; }
        if (p === '-') { grupo += '<span class="ag-hif">-</span>'; return; }
        const n = norm(p).length;
        for (let j = 0; j < n; j++, k++) {
            const ti = r.slots[k], letra = ti >= 0 ? r.tiles[ti].c : '', letraD = ti >= 0 ? r.tiles[ti].d : '';
            let cl = 'ag-slot'; if (r.fim) cl += r.fim === 'acerto' ? ' ok' : (letra === r.alvo[k] ? ' ok' : ' er'); else if (r.trav[k]) cl += ' lk'; else if (letra) cl += ' ch';
            grupo += `<button type="button" class="${cl}" data-a="slot" data-v="${k}">${r.fim && r.fim !== 'acerto' ? r.disp[k] : letraD}</button>`;
        }
    });
    fecha(); return out + '</div>';
}
function pintar() {
    const r = S.r, d = r.dicas;
    const dica = d > 0 ? `💡 ${r.it.d}${r.it.a ? ' · ' + r.it.a : ''}` : `Toque em Dica para uma pista`;
    let corpo;
    if (r.fim) {
        const tit = r.fim === 'acerto' ? '✅ Acertou!' : r.fim === 'tempo' ? '⏰ Tempo esgotado' : '⏭ Pulou';
        const ult = S.i === RODADAS - 1;
        corpo = `<div class="ag-res"><b>${tit}</b><p>${r.it.r}${r.it.a ? ' (' + r.it.a + ')' : ''}</p><p>${r.it.d}</p>${r.fim === 'acerto' ? `<p><b>+${r.ganho}</b> pontos${S.seq > 1 ? ` · sequência ${S.seq}🔥` : ''}</p>` : ''}</div>
        <button type="button" class="ag-btn big" data-a="prox">${ult ? 'Ver resultado' : 'Próxima ▶'}</button>`;
    } else {
        corpo = `<div class="ag-tiles" style="--n:${r.tiles.length}">${r.tiles.map((x, i) => `<button type="button" class="ag-tile${x.u ? ' u' : ''}" data-a="tile" data-v="${i}">${x.d}</button>`).join('')}</div>
        <p class="ag-msg" id="agMsg">${r.msg}</p>
        <div class="ag-ctl"><button type="button" class="ag-btn sec" data-a="emb">🔀 Embaralhar</button><button type="button" class="ag-btn sec" data-a="lim">⌫ Limpar</button>
        <button type="button" class="ag-btn" data-a="dica">💡 Dica (-${d === 0 ? 15 : 25})</button><button type="button" class="ag-btn sec" data-a="pular">⏭ Pular</button></div>`;
    }
    box.innerHTML = `<div class="ag-topo"><button type="button" class="ag-btn sec" data-a="sair">✕</button><b>🔀 Anagrama</b><span>${S.i + 1}/${RODADAS}</span><span>⭐ ${S.pts}</span></div>
    <div class="ag-barra"><i id="agBarra" style="width:${r.rest / r.tot * 100}%"></i></div><div class="ag-sub" id="agTempo">${Math.ceil(r.rest)}s</div>
    <div class="ag-dica">${dica}</div><div id="agSlots" style="--n:${r.alvo.length}" class="${r.erro ? 'ag-shake' : ''}">${padraoHTML(r)}</div>${corpo}`;
    r.erro = false;
}
function colocar(ti) {
    const r = S.r; if (r.fim || r.tiles[ti].u) return;
    const k = r.slots.indexOf(-1); if (k < 0) return;
    r.slots[k] = ti; r.tiles[ti].u = true; r.msg = ''; tom(520 + k * 12, .06); pintar();
    if (r.slots.every(x => x >= 0)) conferir();
}
function tirar(k) { const r = S.r; if (r.fim || r.trav[k] || r.slots[k] < 0) return; r.tiles[r.slots[k]].u = false; r.slots[k] = -1; r.msg = ''; pintar(); }
function apagar() { const r = S.r; for (let k = r.slots.length - 1; k >= 0; k--) if (r.slots[k] >= 0 && !r.trav[k]) return tirar(k); }
function limpar() { const r = S.r; if (r.fim) return; r.slots.forEach((ti, k) => { if (ti >= 0 && !r.trav[k]) { r.tiles[ti].u = false; r.slots[k] = -1; } }); r.msg = ''; pintar(); }
function embaralhar() {
    const r = S.r; if (r.fim) return; limpar();
    const livres = r.tiles.map((x, i) => i).filter(i => !r.tiles[i].u), cs = emb(livres.map(i => [r.tiles[i].c, r.tiles[i].d]));
    livres.forEach((i, n) => { r.tiles[i].c = cs[n][0]; r.tiles[i].d = cs[n][1]; }); pintar();
}
function conferir() {
    const r = S.r, p = r.slots.map(i => r.tiles[i].c).join('');
    if (p === r.alvo) return terminar('acerto');
    r.erro = true; r.msg = '❌ Ainda não é essa — ajuste as letras'; tom(160, .25, .07); try { navigator.vibrate && navigator.vibrate(60); } catch (e) {}
    pintar();
}
function dica() {
    const r = S.r; if (r.fim) return;
    if (r.dicas === 0) { r.dicas = 1; r.custo += 15; return pintar(); }
    if (r.trav.filter(Boolean).length >= r.alvo.length - 1) { r.msg = 'Sem mais dicas de letra!'; return pintar(); }
    let k = -1;
    for (let j = 0; j < r.alvo.length; j++) if (!r.trav[j] && (r.slots[j] < 0 || r.tiles[r.slots[j]].c !== r.alvo[j])) { k = j; break; }
    if (k < 0) return;
    if (r.slots[k] >= 0) { r.tiles[r.slots[k]].u = false; r.slots[k] = -1; }
    const L = r.alvo[k]; let ti = r.tiles.findIndex(x => x.c === L && x.d === r.disp[k] && !x.u); if (ti < 0) ti = r.tiles.findIndex(x => x.c === L && !x.u);
    if (ti < 0) { const j = r.slots.findIndex((s, q) => s >= 0 && !r.trav[q] && r.tiles[s].c === L); if (j < 0) return; ti = r.slots[j]; r.slots[j] = -1; r.tiles[ti].u = false; }
    r.slots[k] = ti; r.tiles[ti].u = true; r.trav[k] = true; r.dicas++; r.custo += 25; r.msg = '';
    tom(700, .1); pintar(); if (r.slots.every(x => x >= 0)) conferir();
}
function terminar(tipo) {
    const r = S.r; if (r.fim) return; r.fim = tipo; clearInterval(S.timer);
    if (tipo === 'acerto') {
        S.seq++; S.acertos++; S.melhorSeq = Math.max(S.melhorSeq, S.seq);
        const base = 100 + Math.round(100 * Math.max(0, r.rest) / r.tot), bonus = (Math.min(S.seq, 6) - 1) * 10;
        r.ganho = Math.round(Math.max(20, base + bonus - r.custo) * DIF[cfg.dif].m); S.pts += r.ganho;
        tom(660, .1); setTimeout(() => tom(880, .18), 110);
    } else { S.seq = 0; tom(200, .3, .06); }
    S.hist.push({ it: r.it, tipo, pts: r.ganho });
    pintar();
}
function proxima() { if (S.i >= RODADAS - 1) return final(); S.i++; rodada(); }
function final() {
    tela = 'fim'; clearInterval(S.timer);
    const rec = ls.get('anagRec', {}), k = cfg.tema + '_' + cfg.dif, novo = S.pts > (rec[k] || 0);
    if (novo) { rec[k] = S.pts; ls.set('anagRec', rec); }
    const est = S.acertos >= 9 ? '⭐⭐⭐' : S.acertos >= 6 ? '⭐⭐' : S.acertos >= 3 ? '⭐' : '💪';
    box.innerHTML = `<h1>Fim de jogo!</h1><div class="ag-est">${est}</div>
    <div class="ag-res"><b>${S.pts} pontos</b><p>${S.acertos} de ${RODADAS} palavras · melhor sequência ${S.melhorSeq}🔥</p>${novo ? '<p><b>🏆 Novo recorde!</b></p>' : `<p>Recorde: ${rec[k]}</p>`}</div>
    <div class="ag-lista">${S.hist.map(h => `<div><span>${h.tipo === 'acerto' ? '✅' : h.tipo === 'tempo' ? '⏰' : '⏭'} ${h.it.r}</span><span>${h.pts ? '+' + h.pts : '—'}</span></div>`).join('')}</div>
    <button type="button" class="ag-btn big" data-a="jogar">🔁 Jogar de novo</button><button type="button" class="ag-btn sec" data-a="menu">Mudar modo / dificuldade</button><button type="button" class="ag-btn sec" data-a="hub">Voltar ao menu inicial</button>`;
}

// ---------- MODO PALAVRAS (7 letras, achar várias palavras) ----------
const RP = 3, TPAL = { facil: 150, normal: 120, dificil: 90 };
const css2 = document.createElement('style');
css2.textContent = `.ag-tile.d{opacity:.3;box-shadow:none}
.ag-cur{min-height:46px;display:flex;gap:5px;justify-content:center;align-items:center;flex-wrap:wrap;background:rgba(0,0,0,.35);border:2px solid #c8a64b;border-radius:12px;padding:6px;color:#cfe8d2;font-size:13px}
.ag-cur b{width:30px;height:34px;border-radius:7px;background:linear-gradient(#fff6d6,#e7c45c);color:#2a1d00;font:bold 19px inherit;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 0 #8a6d1a}
.ag-env{background:#e8792b!important;border-color:#ffd0a8!important;flex:1.4 1 110px!important}
.ag-pgrid{display:flex;flex-wrap:wrap;gap:10px 18px;justify-content:center}
.ag-pcol h4{margin:0 0 4px;font-size:10px;letter-spacing:1px;color:#cfe8d2}
.ag-pw{display:flex;gap:2px;margin-bottom:4px}
.ag-pb{width:19px;height:21px;border:1.5px solid rgba(255,255,255,.35);border-radius:4px;font:bold 12px inherit;display:flex;align-items:center;justify-content:center;color:transparent}
.ag-pb.f{background:linear-gradient(#fff6d6,#e7c45c);border-color:#8a6d1a;color:#2a1d00}
.ag-pb.h{color:#e7c45c;border-color:#e7c45c}.ag-pb.m{color:#ff8a80;border-color:#ff8a80}`;
document.head.appendChild(css2);
const css3 = document.createElement('style');
css3.textContent = `.ag-caixa{--leg:Verdana,'Atkinson Hyperlegible',Lexend,Tahoma,Arial,sans-serif;font-family:var(--leg)}
.ag-caixa .ag-tile,.ag-caixa .ag-slot,.ag-caixa .ag-cur b,.ag-caixa .ag-pb,.ag-caixa .ag-ext b{font-family:var(--leg)!important;font-weight:800!important;letter-spacing:.02em;text-transform:uppercase}
.ag-caixa .ag-tile{width:min(58px,12.5vw);height:min(62px,13.5vw);font-size:min(34px,7.4vw)!important;line-height:1;background:#fffbe8;color:#000;border:3px solid #3b2a00;border-radius:12px;box-shadow:0 4px 0 #6b4f00;margin:2px}
.ag-caixa .ag-tile:active{transform:translateY(3px);box-shadow:0 1px 0 #6b4f00}
.ag-caixa .ag-tiles{gap:9px}
.ag-caixa .ag-slot{width:min(42px,9.6vw);height:min(52px,11.5vw);font-size:min(28px,6.4vw)!important;color:#fff;border-width:3px}
.ag-caixa .ag-slot.ch{background:#1b5e20;border-color:#fff}
.ag-caixa .ag-cur{min-height:56px;font-size:15px;line-height:1.5}
.ag-caixa .ag-cur b{width:min(42px,10vw);height:min(48px,11vw);font-size:min(28px,6.4vw)!important;background:#fffbe8;color:#000;border:2px solid #3b2a00}
.ag-caixa .ag-pb{width:24px;height:28px;font-size:17px!important;border-width:2px}
.ag-caixa .ag-pb.f{background:#fffbe8;color:#000;border-color:#3b2a00}
.ag-caixa .ag-pcol h4{font-size:12px;letter-spacing:.08em}
.ag-caixa .ag-dica,.ag-caixa .ag-msg,.ag-caixa .ag-sub{font-size:16px;line-height:1.55}
.ag-caixa .ag-msg{min-height:26px;font-size:17px}
.ag-caixa .ag-btn,.ag-caixa .ag-chip{font-family:var(--leg);font-size:15px;padding:12px 8px;letter-spacing:.02em}
.ag-ext{margin-top:8px;text-align:center;font-size:14px;line-height:2;color:#e7c45c}
.ag-ext b{display:inline-block;margin:2px 4px;padding:2px 8px;background:#fffbe8;color:#000;border:2px solid #3b2a00;border-radius:8px;font-size:16px}
@media(max-height:640px){.ag-caixa .ag-tile{height:min(54px,12vw)}}`;
document.head.appendChild(css3);
const css4 = document.createElement('style');
css4.textContent = `.ag-caixa{--av:calc(min(100vw,560px) - 28px)}
.ag-caixa .ag-tiles{flex-wrap:wrap;gap:6px;margin:4px 0}
.ag-caixa .ag-tile{flex:0 0 auto;width:clamp(28px,calc((var(--av) - 6px*(var(--n,7) - 1))/var(--n,7)),54px);height:clamp(36px,calc((var(--av) - 6px*(var(--n,7) - 1))/var(--n,7)*1.1),60px);font-size:clamp(18px,calc((var(--av) - 6px*(var(--n,7) - 1))/var(--n,7)*.62),32px)!important;margin:0;padding:0;border-width:2px;border-radius:9px}
.ag-caixa .ag-pats{gap:8px 14px}.ag-caixa .ag-pal{gap:3px;flex-wrap:nowrap}
.ag-caixa .ag-slot{flex:0 0 auto;width:clamp(22px,calc((var(--av) - 4px*var(--n,7))/var(--n,7)),42px);height:clamp(30px,calc((var(--av) - 4px*var(--n,7))/var(--n,7)*1.25),52px);font-size:clamp(16px,calc((var(--av) - 4px*var(--n,7))/var(--n,7)*.7),28px)!important;border-width:2px;padding:0;margin:0}
.ag-caixa .ag-cur{gap:3px}.ag-caixa .ag-cur b{width:clamp(24px,8.5vw,38px);height:clamp(30px,10vw,44px);font-size:clamp(16px,5.6vw,26px)!important}
.ag-caixa .ag-pgrid{gap:10px 12px;max-height:36vh;overflow-y:auto;align-content:flex-start;justify-content:center;padding:2px}
.ag-caixa .ag-pcol{flex:0 0 auto}.ag-caixa .ag-pw{flex-wrap:nowrap;gap:2px;margin-bottom:3px}
.ag-caixa .ag-pb{flex:0 0 auto;width:20px;height:24px;font-size:14px!important;border-width:1.5px;padding:0;line-height:1}
.ag-caixa .ag-ctl{gap:6px}.ag-caixa .ag-ctl .ag-btn{flex:1 1 70px;padding:10px 4px;font-size:14px}
.ag-caixa .ag-dica,.ag-caixa .ag-sub{font-size:14px;line-height:1.4}.ag-caixa .ag-dica{min-height:36px}`;
document.head.appendChild(css4);
function sortearPal() {
    const dados = window.ANAG_PAL || {}, chaves = Object.keys(dados).filter(k => dados[k] && dados[k].length);
    const vistos = new Set(ls.get('anagVistosPal', [])), pool = [];
    chaves.forEach(k => dados[k].forEach(s => { const r = s.split(':')[0]; if (RAIZES_OK.has(r) && new Set(s.split(':')[1].split('|')[0].split(',').filter(w => w === r || COMUM.has(w))).size >= 5) pool.push({ k, s, r }); }));
    let livres = pool.filter(p => !vistos.has(p.r));
    if (livres.length < RP) { pool.forEach(p => vistos.delete(p.r)); livres = pool.slice(); }
    livres = emb(livres); const esc = [], usados = new Set();
    livres.forEach(p => { if (esc.length < RP && !usados.has(p.k)) { esc.push(p); usados.add(p.k); } });
    livres.forEach(p => { if (esc.length < RP && !esc.includes(p)) esc.push(p); });
    esc.forEach(p => vistos.add(p.r)); ls.set('anagVistosPal', [...vistos].slice(-300));
    return esc.map(p => { const [r, resto] = p.s.split(':'), [m, e] = resto.split('|'), todas = m.split(',').concat(e ? e.split(',') : []);
        const main = [...new Set(m.split(',').filter(w => w === r || COMUM.has(w)))]; const ex = todas.filter(w => !main.includes(w));
        return { k: p.k, r, main, ex }; });
}
function jogarPal() {
    if (!window.ANAG_PAL) { alert('Dados do jogo não carregados (anagrama_pal.js).'); return; }
    P = { lista: sortearPal(), i: 0, pts: 0, hist: [], timer: null, r: null }; rodadaPal();
}
function rodadaPal() {
    const it = P.lista[P.i], tot = TPAL[cfg.dif]; let l;
    for (let t = 0; t < 80; t++) { l = emb(it.r.split('')); if (l.join('') !== it.r) break; }
    P.r = { it, tiles: l.map(c => ({ c, u: false })), cur: [], achadas: new Set(), extras: new Set(), dica: {}, rest: tot, tot, t0: Date.now(), msg: '', fim: null, ganho: 0, erro: false };
    tela = 'pal'; clearInterval(P.timer); P.timer = setInterval(tickPal, 250); pintarPal();
}
function tickPal() {
    const r = P && P.r; if (!r || r.fim || tela !== 'pal') return;
    r.rest = r.tot - (Date.now() - r.t0) / 1000;
    if (r.rest <= 0) { r.rest = 0; return fimPal('tempo'); }
    const b = $('agBarra'), n = $('agTempo');
    if (b) { b.style.width = (r.rest / r.tot * 100) + '%'; b.classList.toggle('baixo', r.rest < r.tot * .25); }
    if (n) n.textContent = Math.ceil(r.rest) + 's';
}
const SIG = window.ANAG_SIG || {};
const sigBox = w => w ? `<div class="ag-sig"><b>${ac(w)}</b>${SIG[w] ? ' — ' + SIG[w] : ' — palavra válida do português'}</div>` : '';
function gridPal(r) {
    r.ordem = [];
    const cols = {}; r.it.main.forEach(w => { (cols[w.length] = cols[w.length] || []).push(w); }); (r.fim ? [...r.extras] : []).forEach(w => { (cols[w.length] = cols[w.length] || []).push(w); });
    return '<div class="ag-pgrid">' + Object.keys(cols).sort((x, y) => x - y).map(n => `<div class="ag-pcol"><h4>${n} LETRAS</h4>${cols[n].map(w => {
        const ach = r.achadas.has(w) || r.extras.has(w), h = r.dica[w] || 0;
        const dw = ac(w), cl = ach || r.fim; if (cl) r.ordem.push(w); return '<div class="ag-pw' + (cl ? ' ag-clk' : '') + '"' + (cl ? ` data-a="p_sig" data-v="${r.ordem.length - 1}"` : '') + '>' + w.split('').map((c, k) => `<span class="ag-pb${ach ? ' f' : r.fim ? ' m' : k < h ? ' h' : ''}">${ach || r.fim || k < h ? dw[k] : '·'}</span>`).join('') + '</div>';
    }).join('')}</div>`).join('') + '</div>' + (r.fim && r.extras.size ? `<div class="ag-ext">✨ Extras que você achou: ${[...r.extras].map(w => { r.ordem.push(w); return `<b class="ag-clk" data-a="p_sig" data-v="${r.ordem.length - 1}">${ac(w)}</b>`; }).join('')}</div>` : '');
}
function pintarPal() {
    const r = P.r, tot = r.it.main.length;
    let corpo;
    if (r.fim) {
        const ult = P.i === RP - 1, tit = r.fim === 'completo' ? '🏆 Achou todas!' : r.fim === 'tempo' ? '⏰ Tempo esgotado' : '✔ Rodada encerrada';
        corpo = `<div class="ag-res"><b>${tit}</b><p>${r.achadas.size} de ${tot} palavras · ${r.extras.size} extras</p><p><b>+${r.ganho}</b> pontos nesta rodada</p></div>
        ${sigBox(r.sig)}<div class="ag-sub">📖 Toque numa palavra da grade para ver o significado</div>
        <button type="button" class="ag-btn big" data-a="p_prox">${ult ? 'Ver resultado' : 'Próxima ▶'}</button>`;
    } else {
        corpo = `<div class="ag-tiles" style="--n:${r.tiles.length}">${r.tiles.map((x, i) => `<button type="button" class="ag-tile${x.u ? ' d' : ''}" data-a="p_tile" data-v="${i}">${x.c}</button>`).join('')}</div>
        <div class="ag-ctl"><button type="button" class="ag-btn sec" data-a="p_emb">🔀 Embaralhar</button><button type="button" class="ag-btn sec" data-a="p_dica">💡 Dica (-15)</button></div>
        <div class="ag-cur ${r.erro ? 'ag-shake' : ''}">${r.cur.length ? ac(r.cur.map(i => r.tiles[i].c).join('')).split('').map(c => `<b>${c}</b>`).join('') : 'Toque nas letras para formar uma palavra'}</div>
        <p class="ag-msg">${r.msg}</p>${sigBox(r.sig)}
        <div class="ag-ctl"><button type="button" class="ag-btn sec" data-a="p_apagar">⌫ Apagar</button><button type="button" class="ag-btn ag-env" data-a="p_enviar">ENVIAR</button><button type="button" class="ag-btn sec" data-a="p_fim">Concluir</button></div>`;
    }
    box.innerHTML = `<div class="ag-topo"><button type="button" class="ag-btn sec" data-a="sair">✕</button><b>🔤 Palavras</b><span>${P.i + 1}/${RP}</span><span>⭐ ${P.pts}</span></div>
    <div class="ag-barra"><i id="agBarra" style="width:${r.rest / r.tot * 100}%"></i></div><div class="ag-sub" id="agTempo">${Math.ceil(r.rest)}s · ${r.achadas.size}/${tot} palavras</div>
    ${gridPal(r)}${corpo}`;
    r.erro = false;
}
const addPts = g => { P.pts = Math.max(0, P.pts + g); P.r.ganho += g; };
function limparPal() { const r = P.r; r.cur.forEach(i => { r.tiles[i].u = false; }); r.cur = []; }
function enviarPal() {
    const r = P.r; if (r.fim) return; const w = r.cur.map(i => r.tiles[i].c).join(''), m = DIF[cfg.dif].m;
    if (w.length < 3) { r.msg = 'Use pelo menos 3 letras'; r.erro = true; return pintarPal(); }
    if (r.achadas.has(w) || r.extras.has(w)) { limparPal(); r.msg = 'Você já achou essa 🙂'; return pintarPal(); }
    if (r.it.main.includes(w)) {
        r.achadas.add(w); const g = Math.round((w.length === 7 ? 150 : w.length * 10) * m); addPts(g);
        limparPal(); r.sig = w; r.msg = `✅ ${ac(w)} +${g}${w.length === 7 ? ' — palavra de 7 letras!' : ''}`; tom(660, .1); setTimeout(() => tom(880, .15), 100);
        if (r.achadas.size === r.it.main.length) { addPts(Math.round(50 * m)); return fimPal('completo'); }
    } else if (r.it.ex.includes(w)) {
        r.extras.add(w); addPts(5); limparPal(); r.sig = w; r.msg = `✨ Extra: ${ac(w)} +5`; tom(600, .1);
    } else { r.erro = true; r.msg = '❌ Palavra não reconhecida'; tom(160, .25, .07); limparPal(); }
    pintarPal();
}
function dicaPal() {
    const r = P.r; if (r.fim) return;
    const falta = r.it.main.filter(w => !r.achadas.has(w) && (r.dica[w] || 0) < w.length - 1);
    if (!falta.length) { r.msg = 'Sem dicas disponíveis'; return pintarPal(); }
    const w = falta.find(x => r.dica[x]) || falta[Math.floor(Math.random() * falta.length)];
    r.dica[w] = (r.dica[w] || 0) + 1; addPts(-15); r.msg = `💡 Dica: palavra de ${w.length} letras começa com ${w.slice(0, r.dica[w])}`; tom(700, .1); pintarPal();
}
function fimPal(tipo) {
    const r = P.r; if (r.fim) return; r.fim = tipo; clearInterval(P.timer);
    P.hist.push({ it: r.it, a: r.achadas.size, t: r.it.main.length, e: r.extras.size, pts: r.ganho }); pintarPal();
}
function finalPal() {
    tela = 'palfim'; clearInterval(P.timer);
    const rec = ls.get('anagRec', {}), k = 'p_' + cfg.tema + '_' + cfg.dif, novo = P.pts > (rec[k] || 0);
    if (novo) { rec[k] = P.pts; ls.set('anagRec', rec); }
    const A = P.hist.reduce((s, h) => s + h.a, 0), T = P.hist.reduce((s, h) => s + h.t, 0), q = T ? A / T : 0;
    const est = q >= .8 ? '⭐⭐⭐' : q >= .55 ? '⭐⭐' : q >= .3 ? '⭐' : '💪';
    box.innerHTML = `<h1>Fim de jogo!</h1><div class="ag-est">${est}</div>
    <div class="ag-res"><b>${P.pts} pontos</b><p>${A} de ${T} palavras encontradas</p>${novo ? '<p><b>🏆 Novo recorde!</b></p>' : `<p>Recorde: ${rec[k]}</p>`}</div>
    <div class="ag-lista">${P.hist.map(h => `<div><span>${h.it.r} · ${h.a}/${h.t}${h.e ? ' +' + h.e + ' extras' : ''}</span><span>${h.pts}</span></div>`).join('')}</div>
    <button type="button" class="ag-btn big" data-a="jogar">🔁 Jogar de novo</button><button type="button" class="ag-btn sec" data-a="menu">Mudar modo / dificuldade</button><button type="button" class="ag-btn sec" data-a="hub">Voltar ao menu inicial</button>`;
}
function palClick(a, v) {
    if (!P || !P.r) return; const r = P.r;
    if (a === 'p_prox') { if (P.i >= RP - 1) finalPal(); else { P.i++; rodadaPal(); } return; }
    if (a === 'p_sig') { r.sig = r.ordem[v]; return pintarPal(); }
    if (r.fim) return;
    if (a === 'p_tile') { if (!r.tiles[v].u) { r.tiles[v].u = true; r.cur.push(v); r.msg = ''; pintarPal(); } }
    else if (a === 'p_apagar') { const i = r.cur.pop(); if (i !== undefined) r.tiles[i].u = false; r.msg = ''; pintarPal(); }
    else if (a === 'p_enviar') enviarPal();
    else if (a === 'p_emb') { limparPal(); const cs = emb(r.tiles.map(x => x.c)); r.tiles.forEach((x, i) => { x.c = cs[i]; }); pintarPal(); }
    else if (a === 'p_dica') dicaPal();
    else if (a === 'p_fim') { if (confirm('Concluir esta rodada?')) fimPal('fim'); }
}

// ---------- eventos ----------
box.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a, v = b.dataset.v;
    if (a === 'tema') { cfg.tema = v; ls.set('anagCfg', cfg); menu(); }
    else if (a === 'modo') { cfg.modo = v; ls.set('anagCfg', cfg); menu(); }
    else if (a === 'dif') { cfg.dif = v; ls.set('anagCfg', cfg); menu(); }
    else if (a === 'jogar') jogar();
    else if (a === 'menu') menu();
    else if (a === 'hub') { clearInterval(S && S.timer); clearInterval(P && P.timer); mostrarTela('telaRaciocinio'); }
    else if (a === 'sair') { if (confirm('Sair da partida? A pontuação será perdida.')) menu(); }
    else if (a.slice(0, 2) === 'p_') palClick(a, +v);
    else if (!S || !S.r) return;
    else if (a === 'tile') colocar(+v);
    else if (a === 'slot') tirar(+v);
    else if (a === 'emb') embaralhar();
    else if (a === 'lim') limpar();
    else if (a === 'dica') dica();
    else if (a === 'pular') terminar('pulo');
    else if (a === 'prox') proxima();
});
document.addEventListener('keydown', e => {
    if (!ov.classList.contains('escondido') && tela === 'pal' && P && P.r) {
        const t0 = e.target && e.target.tagName; if (t0 === 'INPUT' || t0 === 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Enter') { e.preventDefault(); P.r.fim ? palClick('p_prox') : enviarPal(); }
        else if (P.r.fim) return;
        else if (e.key === 'Backspace') { e.preventDefault(); palClick('p_apagar'); }
        else if (e.key === ' ') { e.preventDefault(); palClick('p_emb'); }
        else if (e.key.length === 1) { const c = norm(e.key); if (c.length === 1) { const ti = P.r.tiles.findIndex(x => x.c === c && !x.u); if (ti >= 0) palClick('p_tile', ti); } }
        return;
    }
    if (ov.classList.contains('escondido') || tela !== 'jogo' || !S || !S.r) return;
    const t = e.target && e.target.tagName; if (t === 'INPUT' || t === 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter') { e.preventDefault(); if (S.r.fim) proxima(); return; }
    if (S.r.fim) return;
    if (e.key === 'Backspace') { e.preventDefault(); apagar(); return; }
    if (e.key.length === 1) { const c = norm(e.key); if (c.length === 1) { const ti = S.r.tiles.findIndex(x => x.c === c && !x.u); if (ti >= 0) colocar(ti); } }
});

// ---------- menu inicial (após o login) ----------
const on = (id, f) => { const el = $(id); if (el) el.onclick = f; };
on('btnHubCarteado', () => mostrarTela('telaJogo'));
on('btnCarteadoVoltar', () => mostrarTela('telaHub'));
on('btnHubAnagrama', () => { JOGO = null; mostrarTela('telaAnagrama'); menu(); });
on('btnHubSair', () => deslogar('', true));
})();
const css5 = document.createElement('style');
css5.textContent = `.ag-caixa{width:min(760px,100%);gap:12px;padding:6px 4px;--av:calc(min(100vw,760px) - 28px)}
.ag-caixa .ag-pgrid{max-height:none;overflow:visible;gap:14px 20px;padding:6px 2px}
.ag-caixa .ag-pw{gap:3px;margin-bottom:6px}
.ag-caixa .ag-pb{width:26px;height:31px;font-size:17px!important;border-radius:6px}
.ag-caixa .ag-pcol h4{margin:0 0 6px;font-size:12px}
.ag-caixa .ag-tiles{gap:9px;margin:8px 0}
.ag-caixa .ag-tile{width:clamp(34px,calc((var(--av) - 9px*(var(--n,7) - 1))/var(--n,7)),66px);height:clamp(42px,calc((var(--av) - 9px*(var(--n,7) - 1))/var(--n,7)*1.15),74px);font-size:clamp(22px,calc((var(--av) - 9px*(var(--n,7) - 1))/var(--n,7)*.66),38px)!important}
.ag-caixa .ag-cur{min-height:62px;padding:8px}
.ag-caixa .ag-cur b{width:clamp(28px,9vw,46px);height:clamp(34px,11vw,54px);font-size:clamp(18px,6vw,30px)!important}
.ag-caixa .ag-ctl{gap:10px}.ag-caixa .ag-ctl .ag-btn{padding:13px 6px;font-size:16px}
.ag-caixa .ag-msg{min-height:28px;margin:2px 0}
.ag-sig{background:rgba(0,0,0,.4);border:2px solid #e7c45c;border-radius:12px;padding:10px 12px;font-size:16px;line-height:1.45;text-align:left}
.ag-sig b{color:#e7c45c;font-size:18px}
.ag-clk{cursor:pointer}.ag-pw.ag-clk:hover .ag-pb{border-color:#fff}
.ag-ext b.ag-clk{cursor:pointer}
@media(min-width:700px){.ag-caixa .ag-pb{width:30px;height:36px;font-size:19px!important}}`;
document.head.appendChild(css5);
