// ANAGRAMA — jogo de palavras embaralhadas (Brasil, anos 80 a 2026) + menu inicial (Carteado / Anagrama).
// Dados: 'Resposta|ano|dica'. Tela própria (#telaAnagrama), estilos injetados aqui; não mexe nos outros jogos nem na rádio.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const TEMAS = {
filmes: { n: 'Filmes', i: '🎬', l: [
"Cidade de Deus|2002|Favela carioca de Buscapé e Zé Pequeno","Tropa de Elite|2007|Capitão Nascimento e o BOPE","Central do Brasil|1998|Dora e o menino Josué",
"O Auto da Compadecida|2000|João Grilo e Chicó","Minha Mãe é uma Peça|2013|Dona Hermínia, vivida por Paulo Gustavo","De Volta para o Futuro|1985|DeLorean que viaja no tempo",
"Titanic|1997|Jack, Rose e o iceberg","O Rei Leão|1994|Simba, Mufasa e Hakuna Matata","Toy Story|1995|Woody e Buzz Lightyear","Esqueceram de Mim|1990|Kevin sozinho em casa no Natal",
"Curtindo a Vida Adoidado|1986|Ferris Bueller matando aula","Os Goonies|1985|Turma atrás do tesouro do pirata Willy Caolho","Procurando Nemo|2003|Peixe-palhaço perdido e Dory","Jurassic Park|1993|Dinossauros em uma ilha",
"Divertida Mente|2015|Alegria, Tristeza e Raiva na cabeça de Riley","Ainda Estou Aqui|2024|Fernanda Torres, Oscar de filme internacional","Bacurau|2019|Povoado do sertão que se defende","Os Caça-Fantasmas|1984|Quem você vai chamar?",
"Carandiru|2003|Filme sobre o presídio paulistano","Os Vingadores|2012|Heróis da Marvel reunidos","Karatê Kid|1984|Daniel San e o Sr. Miyagi" ]},
novelas: { n: 'Novelas', i: '📺', l: [
"Vale Tudo|1988|Quem matou Odete Roitman?","Roque Santeiro|1985|Sinhozinho Malta e a cidade de Asa Branca","Pantanal|1990|Juma Marruá e o Velho do Rio","O Clone|2001|Jade, Lucas e o Marrocos",
"Avenida Brasil|2012|Carminha, Nina e o lixão","Renascer|1993|José Inocêncio e as terras de cacau","Mulheres de Areia|1993|As gêmeas Ruth e Raquel","Terra Nostra|1999|Imigrantes italianos no café",
"A Usurpadora|1998|Paola e Paulina, no SBT","Carrossel|2012|Turma da professora Helena, no SBT","Chiquititas|1997|Órfãs do Raio de Luz, no SBT","América|2005|Sol e Tarso, sonho americano",
"Senhora do Destino|2004|Nazaré Tedesco, a vilã","Fina Estampa|2011|Griselda, a Pereirão","Império|2014|Comendador José Alfredo","Laços de Família|2000|Helena, Camila e a leucemia",
"Cheias de Charme|2012|As empreguetes","Páginas da Vida|2006|Manoel Carlos e a menina Clara" ]},
times: { n: 'Times e Futebol', i: '⚽', l: [
"Flamengo|1981|Zico e o título mundial","Corinthians|2012|Mundial sobre o Chelsea","Palmeiras|1999|Libertadores com Marcos no gol","São Paulo|1992|Bicampeão mundial de Raí",
"Santos|2011|Libertadores de Neymar e Ganso","Fluminense|2023|Primeira Libertadores do Tricolor","Vasco da Gama|1998|Libertadores de Juninho Pernambucano","Botafogo|2024|Libertadores e Brasileirão",
"Grêmio|1995|Libertadores com Felipão","Internacional|2006|Mundial sobre o Barcelona","Atlético Mineiro|2013|Libertadores nos pênaltis","Cruzeiro|1997|Libertadores da Raposa",
"Athletico Paranaense|2018|Campeão da Sul-Americana","Seleção Brasileira|1994|Tetra nos EUA com Romário","Sport Recife|1987|Campeão brasileiro, Leão da Ilha","Coritiba|1985|Brasileirão do Coxa-Branca" ]},
brincadeiras: { n: 'Brincadeiras de Criança', i: '🪀', l: [
"Pega-pega||Quem é pego vira o pegador","Esconde-esconde||Conta até dez e procura","Amarelinha||Pular nos quadrados desenhados no chão","Pular corda||Duas batem e uma pula",
"Queimada||Bola que elimina quem for atingido","Cabra-cega||Venda nos olhos para achar os amigos","Bola de gude||Bolinhas de vidro no chão de terra","Elástico||Pular com elástico preso às pernas",
"Telefone sem fio||Mensagem que muda a cada ouvido","Batata quente||Objeto passado até a música parar","Mãe da rua||Atravessar sem ser pego","Barra-bandeira||Dois times e um lenço no meio",
"Jogo da velha||Três em linha, X e O","Ciranda cirandinha||Roda cantada de mãos dadas","Peteca||Rebater com a palma da mão","Bambolê||Arco girando na cintura",
"Dança das cadeiras||Sempre falta uma quando a música para","Cinco Marias||Saquinhos ou pedrinhas jogados para o alto","Passa anel||Mãos juntas escondendo o anel","Corre cotia||Cantiga com lenço jogado atrás" ]},
desenhos: { n: 'Desenhos e TV Infantil', i: '🧸', l: [
"Chaves|1984|Menino do barril, no SBT","Castelo Rá-Tim-Bum|1994|Nino, o aprendiz de feiticeiro","Xou da Xuxa|1986|Programa infantil da rainha dos baixinhos","Cavaleiros do Zodíaco|1994|Seiya e a armadura de Pégaso",
"Caverna do Dragão|1983|Seis jovens e o Mestre dos Magos","He-Man|1983|Eu tenho a força!","Thundercats|1985|Leão-O e a Espada de Prognóstico","Os Simpsons|1989|Família de Springfield",
"Pokémon|1997|Ash e Pikachu","Bob Esponja|1999|Mora num abacaxi no fundo do mar","Hora de Aventura|2010|Finn e Jake","Galinha Pintadinha|2006|Fenômeno do YouTube infantil",
"TV Colosso|1993|Gato Gatíneo e o Calçolas","Turma do Balão Mágico|1983|Grupo infantil de música dos anos 80","Cocoricó|1996|Seriado de bichos na TV Cultura","Peppa Pig|2004|Porquinha britânica que ama poças de lama",
"Os Padrinhos Mágicos|2001|Timmy Turner e as varinhas","Patrulha Canina|2013|Chase, Marshall e Skye" ]},
musica: { n: 'Música Brasileira', i: '🎵', l: [
"Legião Urbana|1985|Banda de Renato Russo, de Brasília","Os Paralamas do Sucesso|1983|Banda de Herbert Vianna","Barão Vermelho|1982|Primeira banda de Cazuza","Capital Inicial|1982|Banda de Dinho Ouro Preto",
"Engenheiros do Hawaii|1985|Banda gaúcha de Humberto Gessinger","Raimundos|1994|Punk com forró","Charlie Brown Jr|1992|Banda de Chorão, de Santos","Skank|1992|Banda mineira de Samuel Rosa",
"Los Hermanos|1999|Banda do hit Anna Júlia","Mamonas Assassinas|1995|Pelados em Santos","Sandy e Júnior|1998|Dupla de irmãos","É o Tchan|1995|Grupo da Dança da Garrafa",
"Banda Calypso|1999|Joelma e Chimbinha","Zeca Pagodinho|1986|Deixa a vida me levar","Marília Mendonça|2015|Rainha da sofrência","Anitta|2013|Show das Poderosas",
"Michel Teló|2011|Ai Se Eu Te Pego","Planet Hemp|1995|Banda de Marcelo D2","Chitãozinho e Xororó|1990|Dupla de Evidências","Cazuza|1985|Exagerado",
"Ivete Sangalo|1999|Ex-vocalista da Banda Eva","Luan Santana|2009|Meteoro" ]},
games: { n: 'Videogames', i: '🎮', l: [
"Super Mario|1985|Encanador que salva a Princesa Peach","Mortal Kombat|1992|Fatality!","Street Fighter|1991|Hadouken, Ryu e Ken","Pac-Man|1980|Come bolinhas fugindo dos fantasmas",
"Donkey Kong|1981|Macaco que joga barris","Crash Bandicoot|1996|Marsupial do PlayStation","Minecraft|2011|Cubos e creepers","Fortnite|2017|Battle royale com construção",
"Free Fire|2017|Battle royale muito popular no Brasil","Among Us|2018|Quem é o impostor?","Counter-Strike|1999|Terroristas contra antiterroristas","League of Legends|2009|MOBA com campeões e Summoners Rift",
"Candy Crush|2012|Combinar doces no celular","Angry Birds|2009|Pássaros contra porcos","Pokémon Go|2016|Caçar monstrinhos na rua","Tetris|1984|Blocos que caem e encaixam",
"Mega Drive|1988|Console da Sega, de Sonic","Super Nintendo|1990|Console de Super Mario World","Game Boy|1989|Portátil da Nintendo","Master System|1986|Console da Sega, de Alex Kidd","PlayStation|1994|Console da Sony" ]},
personagens: { n: 'Personagens', i: '🦸', l: [
"Seu Madruga||Vizinho do Chaves que deve o aluguel","Chapolin Colorado||Não contavam com minha astúcia","Dona Florinda||Mãe do Quico, apaixonada pelo professor","Professor Girafales||Mestre da escolinha da Vila",
"Cebolinha||Troca o R pelo L, da Turma da Mônica","Chico Bento||Caipira da Turma da Mônica","Saci Pererê||Lenda de uma perna só e gorro vermelho","Curupira||Protetor da mata de pés virados",
"Mula sem Cabeça||Lenda com fogo saindo do pescoço","Harry Potter|1997|Menino bruxo da cicatriz","Hermione Granger|1997|Melhor amiga do bruxo","Jack Sparrow|2003|Capitão pirata do Caribe",
"Darth Vader|1977|Eu sou seu pai","Buzz Lightyear|1995|Ao infinito e além","Homem-Aranha||Peter Parker, o amigão da vizinhança","Mulher-Maravilha||Amazona Diana",
"Capitão América||Escudo e super-soldado","Mestre dos Magos|1983|Guia dos jovens da Caverna do Dragão" ]},
tv: { n: 'Programas de TV', i: '📡', l: [
"Domingão do Faustão|1989|Auditório de domingo da Globo","Casseta e Planeta|1992|Urgente! Humor da Globo","TV Pirata|1988|Humor da Globo dos anos 80","Show do Milhão|1999|Silvio Santos e a pergunta do milhão",
"Big Brother Brasil|2002|Confinamento e paredão","Zorra Total|1999|Humor da Globo aos sábados","A Praça é Nossa|1987|Humor do SBT, Carlos Alberto de Nóbrega","Sai de Baixo|1996|Sitcom de Caco Antibes",
"Malhação|1995|Novela jovem da Globo","Pânico na TV|2003|Humor da RedeTV","MasterChef Brasil|2014|Competição de cozinha da Band","The Voice Brasil|2012|Cadeiras que giram",
"Linha Direta|1999|Casos reais de crimes","Câmera Café|2003|Escritório em um café","Tela Quente|1985|Filme das noites de segunda","Sessão da Tarde|1974|Filmes depois do almoço",
"Altas Horas|2000|Serginho Groisman, nas madrugadas","Programa do Jô|2000|Entrevistas com o Gordo no sofá","A Fazenda|2009|Reality rural da Record","Fantástico|1973|A Show da Vida, aos domingos","Mais Você|1999|Ana Maria Braga e Louro José" ]},
comidas: { n: 'Comidas e Guloseimas', i: '🍫', l: [
"Brigadeiro||Doce de festa de leite condensado","Pão de Queijo||Mineirice de polvilho","Feijoada||Feijão preto com carnes, no sábado","Coxinha||Salgado em formato de gota",
"Acarajé||Bolinho baiano frito no dendê","Pudim de Leite||Sobremesa com calda de caramelo","Pé de Moleque||Doce crocante de amendoim","Quindim||Doce amarelo de gema e coco",
"Paçoca||Doce esfarelado de amendoim","Moqueca||Peixe com leite de coco e dendê","Baião de Dois||Arroz e feijão-de-corda nordestino","Bolinho de Chuva||Frito com açúcar e canela",
"Toddynho||Achocolatado de caixinha na lancheira","Danoninho||Sobremesa de morango das crianças","Sonho de Valsa||Bombom do bem-casado","Chokito||Barra de chocolate com caramelo",
"Guaraná Antarctica||Refrigerante com um guarani","Tubaína||Refrigerante de festa antiga","Ki-Suco||Pó para fazer suco","Maria-mole||Doce branco coberto de coco" ]},
nostalgia: { n: 'Internet e Nostalgia', i: '📱', l: [
"Orkut|2004|Rede dos scraps e comunidades","MSN Messenger|1999|Bate-papo com nudge","Fotolog|2002|Rede de fotos dos anos 2000","Tamagotchi|1996|Bichinho virtual de chaveiro",
"Orelhão||Telefone público em forma de concha","Fita Cassete||Gravava músicas do rádio","Videolocadora||Alugava filmes em VHS","Walkman|1979|Tocador portátil de fitas",
"Discman|1984|Tocador portátil de CD","Bate-papo UOL|1996|Salas de conversa da internet","Napster|1999|Baixava músicas pelo computador","YouTube|2005|Vídeos para todo mundo",
"Instagram|2010|Fotos e stories","WhatsApp|2009|Mensagens com o ícone verde","TikTok|2016|Vídeos curtos e dancinhas","Telegram|2013|App de mensagens do aviãozinho de papel",
"Discord|2015|Chat de jogadores","Facebook|2004|Rede de Mark Zuckerberg","Netflix||Streaming vermelho, no Brasil desde 2011","Spotify|2008|Streaming verde de música","Lan House||Jogar em rede por hora" ]},
esporte: { n: 'Esportistas', i: '🏅', l: [
"Ayrton Senna|1988|Primeiro título mundial de Fórmula 1","Romário|1994|Craque do Tetra","Ronaldo Fenômeno|2002|Artilheiro do Penta","Ronaldinho Gaúcho|2005|Bola de Ouro",
"Gustavo Kuerten|1997|Guga, campeão em Roland Garros","Oscar Schmidt|1987|Mão Santa do basquete","Cesar Cielo|2008|Ouro nos 50m livres em Pequim","Rebeca Andrade|2024|Ouro no solo em Paris",
"Gabriel Medina|2014|Primeiro título mundial de surfe","Daiane dos Santos|2003|Campeã mundial no solo, do duplo twist","Sócrates|1982|Doutor da Democracia Corinthiana","Taffarel|1994|Goleiro do Tetra",
"Rogério Ceni|2005|Goleiro artilheiro do São Paulo","Bebeto|1994|Embalando o bebê na comemoração","Vinícius Júnior|2024|Melhor do mundo pela FIFA","Neymar Júnior|2013|Estreou no Barcelona",
"Felipe Massa|2008|Quase campeão em Interlagos","Rubens Barrichello|2002|Vice-campeão pela Ferrari" ]},
lugares: { n: 'Lugares do Brasil', i: '🗺️', l: [
"Cristo Redentor|2007|Uma das Sete Maravilhas modernas","Pão de Açúcar||Bondinho no Rio de Janeiro","Foz do Iguaçu||Cataratas na fronteira com Argentina","Fernando de Noronha||Arquipélago de Pernambuco",
"Lençóis Maranhenses||Dunas brancas e lagoas","Jericoacoara||Vilarejo cearense de dunas e pôr do sol","Copacabana||Calçadão famoso do Rio","Maracanã|2014|Palco da final da Copa",
"Beto Carrero World|1991|Parque de Penha, em Santa Catarina","Hopi Hari|1999|Parque de Vinhedo, em São Paulo","Playcenter|1973|Parque de diversões paulistano","Pelourinho||Centro histórico de Salvador",
"Chapada Diamantina||Serras e cachoeiras na Bahia","Gramado||Cidade serrana do Natal Luz","Porto de Galinhas||Piscinas naturais de Pernambuco","Ouro Preto||Cidade barroca mineira","Paraty||Centro histórico e baía no Rio","Florianópolis||Ilha da Magia" ]}
};
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
const emb = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const DIF = { facil: { n: 'Fácil', t: 90, m: 1 }, normal: { n: 'Normal', t: 60, m: 1.25 }, dificil: { n: 'Difícil', t: 40, m: 1.5 } };
const RODADAS = 10;
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
let cfg = Object.assign({ tema: 'misto', dif: 'normal', modo: 'pal' }, ls.get('anagCfg', {}));
if (cfg.modo !== 'pal' && cfg.modo !== 'cla') cfg.modo = 'pal';
if (cfg.tema !== 'misto' && !TEMAS[cfg.tema]) cfg.tema = 'misto';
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
    const chips = ['misto', ...Object.keys(TEMAS)].map(t => {
        const o = t === 'misto' ? { n: 'Misto', i: '🎲' } : TEMAS[t];
        const q = pal ? (t === 'misto' ? Object.values(PD).reduce((s, x) => s + x.length, 0) : (PD[t] || []).length) + ' desafios'
            : (t === 'misto' ? Object.values(TEMAS).reduce((s, x) => s + x.l.length, 0) : TEMAS[t].l.length) + ' palavras';
        return `<button type="button" class="ag-chip${cfg.tema === t ? ' on' : ''}" data-a="tema" data-v="${t}">${o.i} ${o.n}<small>${q}</small></button>`;
    }).join('');
    const modos = `<button type="button" class="ag-chip${pal ? ' on' : ''}" data-a="modo" data-v="pal">🔤 Palavras<small>7 letras, ache várias</small></button><button type="button" class="ag-chip${!pal ? ' on' : ''}" data-a="modo" data-v="cla">🔀 Clássico<small>desembaralhe a resposta</small></button>`;
    const tp = pal ? TPAL : null;
    const difs = Object.entries(DIF).map(([k2, d]) => `<button type="button" class="ag-chip${cfg.dif === k2 ? ' on' : ''}" data-a="dif" data-v="${k2}">${d.n}<small>${pal ? tp[k2] : d.t}s · ×${d.m}</small></button>`).join('');
    box.innerHTML = `<div class="ag-topo"><button type="button" class="ag-btn sec" data-a="hub"><i class="fas fa-arrow-left"></i> Menu</button><span>🏆 Recorde: ${rec[k] || 0}</span></div>
    <h1>🔀 Anagrama</h1><div class="ag-seg">${modos}</div>
    <p class="ag-sub">${pal ? `Com as 7 letras, forme todas as palavras que puder (3 a 7 letras). ${RP} rodadas por partida.` : `Desembaralhe as letras: ${RODADAS} rodadas, do Brasil dos anos 80 a 2026.`}</p>
    <div class="ag-chips">${chips}</div><div class="ag-seg">${difs}</div>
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
    let l;
    for (let t = 0; t < 80; t++) { l = emb(alvo.split('')); const fixas = l.filter((c, k) => c === alvo[k]).length; if (l.join('') !== alvo && fixas <= Math.max(1, alvo.length * .2)) break; }
    S.r = { it, alvo, tiles: l.map(c => ({ c, u: false })), slots: Array(alvo.length).fill(-1), trav: Array(alvo.length).fill(false), dicas: 0, custo: 0, fim: null, t0: Date.now(), tot: d.t, rest: d.t, ganho: 0, erro: false, msg: '' };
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
            const ti = r.slots[k], letra = ti >= 0 ? r.tiles[ti].c : '';
            let cl = 'ag-slot'; if (r.fim) cl += r.fim === 'acerto' ? ' ok' : (letra === r.alvo[k] ? ' ok' : ' er'); else if (r.trav[k]) cl += ' lk'; else if (letra) cl += ' ch';
            grupo += `<button type="button" class="${cl}" data-a="slot" data-v="${k}">${r.fim && r.fim !== 'acerto' ? r.alvo[k] : letra}</button>`;
        }
    });
    fecha(); return out + '</div>';
}
function pintar() {
    const r = S.r, t = TEMAS[r.it.k], d = r.dicas;
    const dica = d > 0 ? `💡 ${r.it.d}${r.it.a ? ' · ' + r.it.a : ''}` : `Tema: ${t.i} ${t.n}${r.it.a ? '' : ''} · toque em Dica para uma pista`;
    let corpo;
    if (r.fim) {
        const tit = r.fim === 'acerto' ? '✅ Acertou!' : r.fim === 'tempo' ? '⏰ Tempo esgotado' : '⏭ Pulou';
        const ult = S.i === RODADAS - 1;
        corpo = `<div class="ag-res"><b>${tit}</b><p>${r.it.r}${r.it.a ? ' (' + r.it.a + ')' : ''}</p><p>${r.it.d}</p>${r.fim === 'acerto' ? `<p><b>+${r.ganho}</b> pontos${S.seq > 1 ? ` · sequência ${S.seq}🔥` : ''}</p>` : ''}</div>
        <button type="button" class="ag-btn big" data-a="prox">${ult ? 'Ver resultado' : 'Próxima ▶'}</button>`;
    } else {
        corpo = `<div class="ag-tiles">${r.tiles.map((x, i) => `<button type="button" class="ag-tile${x.u ? ' u' : ''}" data-a="tile" data-v="${i}">${x.c}</button>`).join('')}</div>
        <p class="ag-msg" id="agMsg">${r.msg}</p>
        <div class="ag-ctl"><button type="button" class="ag-btn sec" data-a="emb">🔀 Embaralhar</button><button type="button" class="ag-btn sec" data-a="lim">⌫ Limpar</button>
        <button type="button" class="ag-btn" data-a="dica">💡 Dica (-${d === 0 ? 15 : 25})</button><button type="button" class="ag-btn sec" data-a="pular">⏭ Pular</button></div>`;
    }
    box.innerHTML = `<div class="ag-topo"><button type="button" class="ag-btn sec" data-a="sair">✕</button><b>${t.i} ${t.n}</b><span>${S.i + 1}/${RODADAS}</span><span>⭐ ${S.pts}</span></div>
    <div class="ag-barra"><i id="agBarra" style="width:${r.rest / r.tot * 100}%"></i></div><div class="ag-sub" id="agTempo">${Math.ceil(r.rest)}s</div>
    <div class="ag-dica">${dica}</div><div id="agSlots" class="${r.erro ? 'ag-shake' : ''}">${padraoHTML(r)}</div>${corpo}`;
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
    const livres = r.tiles.map((x, i) => i).filter(i => !r.tiles[i].u), cs = emb(livres.map(i => r.tiles[i].c));
    livres.forEach((i, n) => { r.tiles[i].c = cs[n]; }); pintar();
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
    const L = r.alvo[k]; let ti = r.tiles.findIndex(x => x.c === L && !x.u);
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
    <button type="button" class="ag-btn big" data-a="jogar">🔁 Jogar de novo</button><button type="button" class="ag-btn sec" data-a="menu">Mudar tema / dificuldade</button><button type="button" class="ag-btn sec" data-a="hub">Voltar ao menu inicial</button>`;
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
function sortearPal() {
    const dados = window.ANAG_PAL || {}, chaves = (cfg.tema === 'misto' ? Object.keys(TEMAS) : [cfg.tema]).filter(k => dados[k] && dados[k].length);
    const vistos = new Set(ls.get('anagVistosPal', [])), pool = [];
    chaves.forEach(k => dados[k].forEach(s => pool.push({ k, s, r: s.split(':')[0] })));
    let livres = pool.filter(p => !vistos.has(p.r));
    if (livres.length < RP) { pool.forEach(p => vistos.delete(p.r)); livres = pool.slice(); }
    livres = emb(livres); const esc = [], usados = new Set();
    livres.forEach(p => { if (esc.length < RP && !usados.has(p.k)) { esc.push(p); usados.add(p.k); } });
    livres.forEach(p => { if (esc.length < RP && !esc.includes(p)) esc.push(p); });
    esc.forEach(p => vistos.add(p.r)); ls.set('anagVistosPal', [...vistos].slice(-300));
    return esc.map(p => { const [r, resto] = p.s.split(':'), [m, e] = resto.split('|'); return { k: p.k, r, main: m.split(','), ex: e ? e.split(',') : [] }; });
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
function gridPal(r) {
    const cols = {}; r.it.main.forEach(w => { (cols[w.length] = cols[w.length] || []).push(w); });
    return '<div class="ag-pgrid">' + Object.keys(cols).sort((x, y) => x - y).map(n => `<div class="ag-pcol"><h4>${n} LETRAS</h4>${cols[n].map(w => {
        const ach = r.achadas.has(w), h = r.dica[w] || 0;
        return '<div class="ag-pw">' + w.split('').map((c, k) => `<span class="ag-pb${ach ? ' f' : r.fim ? ' m' : k < h ? ' h' : ''}">${ach || r.fim || k < h ? c : '·'}</span>`).join('') + '</div>';
    }).join('')}</div>`).join('') + '</div>';
}
function pintarPal() {
    const r = P.r, t = TEMAS[r.it.k], tot = r.it.main.length;
    let corpo;
    if (r.fim) {
        const ult = P.i === RP - 1, tit = r.fim === 'completo' ? '🏆 Achou todas!' : r.fim === 'tempo' ? '⏰ Tempo esgotado' : '✔ Rodada encerrada';
        corpo = `<div class="ag-res"><b>${tit}</b><p>${r.achadas.size} de ${tot} palavras · ${r.extras.size} extras</p><p><b>+${r.ganho}</b> pontos nesta rodada</p></div>
        <button type="button" class="ag-btn big" data-a="p_prox">${ult ? 'Ver resultado' : 'Próxima ▶'}</button>`;
    } else {
        corpo = `<div class="ag-tiles">${r.tiles.map((x, i) => `<button type="button" class="ag-tile${x.u ? ' d' : ''}" data-a="p_tile" data-v="${i}">${x.c}</button>`).join('')}</div>
        <div class="ag-ctl"><button type="button" class="ag-btn sec" data-a="p_emb">🔀 Embaralhar</button><button type="button" class="ag-btn sec" data-a="p_dica">💡 Dica (-15)</button></div>
        <div class="ag-cur ${r.erro ? 'ag-shake' : ''}">${r.cur.length ? r.cur.map(i => `<b>${r.tiles[i].c}</b>`).join('') : 'Toque nas letras para formar uma palavra'}</div>
        <p class="ag-msg">${r.msg}</p>
        <div class="ag-ctl"><button type="button" class="ag-btn sec" data-a="p_apagar">⌫ Apagar</button><button type="button" class="ag-btn ag-env" data-a="p_enviar">ENVIAR</button><button type="button" class="ag-btn sec" data-a="p_fim">Concluir</button></div>`;
    }
    box.innerHTML = `<div class="ag-topo"><button type="button" class="ag-btn sec" data-a="sair">✕</button><b>${t.i} ${t.n}</b><span>${P.i + 1}/${RP}</span><span>⭐ ${P.pts}</span></div>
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
        limparPal(); r.msg = `✅ ${w} +${g}${w.length === 7 ? ' — palavra de 7 letras!' : ''}`; tom(660, .1); setTimeout(() => tom(880, .15), 100);
        if (r.achadas.size === r.it.main.length) { addPts(Math.round(50 * m)); return fimPal('completo'); }
    } else if (r.it.ex.includes(w)) {
        r.extras.add(w); addPts(5); limparPal(); r.msg = `✨ Extra: ${w} +5`; tom(600, .1);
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
    <div class="ag-lista">${P.hist.map(h => `<div><span>${TEMAS[h.it.k].i} ${h.it.r} · ${h.a}/${h.t}${h.e ? ' +' + h.e + ' extras' : ''}</span><span>${h.pts}</span></div>`).join('')}</div>
    <button type="button" class="ag-btn big" data-a="jogar">🔁 Jogar de novo</button><button type="button" class="ag-btn sec" data-a="menu">Mudar tema / dificuldade</button><button type="button" class="ag-btn sec" data-a="hub">Voltar ao menu inicial</button>`;
}
function palClick(a, v) {
    if (!P || !P.r) return; const r = P.r;
    if (a === 'p_prox') { if (P.i >= RP - 1) finalPal(); else { P.i++; rodadaPal(); } return; }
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
    else if (a === 'hub') { clearInterval(S && S.timer); clearInterval(P && P.timer); mostrarTela('telaHub'); }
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
