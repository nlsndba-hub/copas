// BANCO DO SHOW DO MILHÃO — perguntas escritas à mão + perguntas montadas a partir de tabelas e contas (mais de 1000, níveis 1 a 5).
// Nível 1 Fácil · 2 Médio · 3 Difícil · 4 Muito difícil · 5 Milhão. Para acrescentar perguntas: linha "nível|pergunta|certa|errada1|errada2|errada3" em MAO.
const MILHAO_BANCO = (() => {
'use strict';
let s = 20261209; const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const T = t => t.trim().split('\n').map(l => l.trim().split('|'));
const B = [], vistos = new Set();
const add = (n, q, c, e) => { if (vistos.has(q)) return; vistos.add(q); B.push({ n: +n, q, c, e }); };
const prim = x => String(x).split(' ')[0];
const dist = (pool, c) => { const u = [...new Set(pool)].filter(x => x !== c && prim(x) !== prim(c)); return sh(u).slice(0, 3); };
const numDist = c => { const st = Math.max(1, Math.round(Math.abs(c) / 10)); const cand = sh([c - st, c + st, c - 2 * st, c + 2 * st, c + 1, c - 1, c + 10, c - 10, c + 3, c - 3, c * 2]); return [...new Set(cand)].filter(x => x !== c && x >= 0).slice(0, 3); };

// ---------- À MÃO ----------
const MAO = `
1|Qual é o maior planeta do Sistema Solar?|Júpiter|Saturno|Terra|Marte
1|Quantos dias tem um ano bissexto?|366|365|364|367
1|Qual animal é conhecido como o rei da selva?|Leão|Tigre|Urso|Elefante
1|Qual cor resulta da mistura de azul com amarelo?|Verde|Roxo|Laranja|Marrom
1|Quantos lados tem um hexágono?|6|5|7|8
1|Qual é o planeta mais próximo do Sol?|Mercúrio|Vênus|Terra|Marte
1|Quem descobriu o Brasil, em 1500?|Pedro Álvares Cabral|Cristóvão Colombo|Vasco da Gama|Dom Pedro I
1|Qual é o maior oceano do mundo?|Pacífico|Atlântico|Índico|Ártico
1|Qual é o maior país do mundo em área?|Rússia|Canadá|China|Estados Unidos
1|Qual gás as plantas absorvem na fotossíntese?|Gás carbônico|Oxigênio|Nitrogênio|Hidrogênio
1|Qual órgão bombeia o sangue pelo corpo?|Coração|Pulmão|Fígado|Rim
1|Qual é o satélite natural da Terra?|Lua|Sol|Marte|Vênus
1|Qual é o ingrediente principal do pão?|Farinha de trigo|Arroz|Milho|Batata
1|Qual instrumento musical tem teclas brancas e pretas?|Piano|Violão|Flauta|Bateria
1|Quantas cores tem o arco-íris?|7|5|6|8
1|Qual é o esporte em que Neymar se destaca?|Futebol|Basquete|Tênis|Vôlei
1|Em qual estação do ano as folhas mais caem das árvores?|Outono|Primavera|Verão|Inverno
1|Qual é o maior animal terrestre?|Elefante africano|Girafa|Rinoceronte|Hipopótamo
1|Quantos segundos tem um minuto?|60|30|100|120
1|Qual é a cor do losango da bandeira do Brasil?|Amarelo|Azul|Vermelho|Branco
1|Quem ficou conhecido como o Rei do Futebol?|Pelé|Garrincha|Zico|Romário
1|Qual alimento as abelhas produzem?|Mel|Leite|Queijo|Açúcar
1|Qual festa brasileira acontece antes da Quaresma?|Carnaval|Festa Junina|Natal|Réveillon
1|Quantos graus tem um ângulo reto?|90|45|180|60
1|Em qual ponto cardeal o Sol nasce?|Leste|Oeste|Norte|Sul
2|Quem proclamou a Independência do Brasil?|Dom Pedro I|Dom João VI|Tiradentes|Deodoro da Fonseca
2|Quem foi o primeiro presidente do Brasil?|Deodoro da Fonseca|Getúlio Vargas|Floriano Peixoto|Juscelino Kubitschek
2|Em que ano foi proclamada a República no Brasil?|1889|1822|1888|1900
2|Em que ano foi assinada a Lei Áurea?|1888|1889|1822|1870
2|Qual cidade é conhecida como Cidade Maravilhosa?|Rio de Janeiro|Salvador|São Paulo|Recife
2|Qual é o maior bioma brasileiro?|Amazônia|Cerrado|Mata Atlântica|Caatinga
2|Qual planeta é conhecido como Planeta Vermelho?|Marte|Vênus|Júpiter|Mercúrio
2|Quantos ossos tem o corpo de um humano adulto?|206|186|256|300
2|Qual é o osso mais longo do corpo humano?|Fêmur|Tíbia|Úmero|Costela
2|Quem chegou à Índia pelo mar em 1498?|Vasco da Gama|Pedro Álvares Cabral|Fernão de Magalhães|Cristóvão Colombo
2|Qual é o maior deserto quente do mundo?|Saara|Gobi|Kalahari|Atacama
2|Qual é a montanha mais alta do mundo?|Monte Everest|K2|Aconcágua|Kilimanjaro
2|Qual é a montanha mais alta da América do Sul?|Aconcágua|Chimborazo|Pico da Neblina|Monte Roraima
2|Qual é o ponto mais alto do Brasil?|Pico da Neblina|Pico da Bandeira|Monte Roraima|Pico do Itatiaia
2|Qual é o menor país do mundo?|Vaticano|Mônaco|San Marino|Liechtenstein
2|Qual é o idioma com mais falantes nativos no mundo?|Mandarim|Inglês|Espanhol|Hindi
2|Qual é o nome da galáxia onde fica o Sistema Solar?|Via Láctea|Andrômeda|Órion|Triângulo
2|Qual gás forma a maior parte da atmosfera da Terra?|Nitrogênio|Oxigênio|Gás carbônico|Hidrogênio
2|Qual metal é líquido à temperatura ambiente?|Mercúrio|Ferro|Chumbo|Alumínio
2|Qual é a fórmula química da água?|H₂O|CO₂|O₂|H₂O₂
2|Em qual país fica a Torre Eiffel?|França|Itália|Bélgica|Inglaterra
2|Qual é a unidade de medida da corrente elétrica?|Ampère|Volt|Watt|Ohm
2|Qual é o mamífero terrestre mais rápido?|Guepardo|Leão|Cavalo|Tigre
2|Quem foi o primeiro homem a pisar na Lua?|Neil Armstrong|Buzz Aldrin|Yuri Gagarin|Alan Shepard
2|Quem foi o primeiro ser humano a ir ao espaço?|Yuri Gagarin|Neil Armstrong|Buzz Aldrin|Alan Shepard
2|Quantas unidades federativas (estados mais o DF) tem o Brasil?|27|26|25|28
2|Em qual torneio de tênis se joga na grama de Londres?|Wimbledon|Roland Garros|US Open|Aberto da Austrália
2|Qual é o maior mamífero do mundo?|Baleia-azul|Elefante africano|Cachalote|Orca
2|Como se chama o processo em que as plantas produzem alimento com a luz?|Fotossíntese|Respiração|Digestão|Fermentação
2|Quantas patas tem uma aranha?|8|6|10|4
2|Qual é o maior estado brasileiro em área?|Amazonas|Pará|Mato Grosso|Minas Gerais
2|Qual é o menor estado brasileiro em área?|Sergipe|Alagoas|Espírito Santo|Rio de Janeiro
3|Quem foi o líder da Inconfidência Mineira, executado em 1792?|Tiradentes|Dom Pedro I|Frei Caneca|Zumbi dos Palmares
3|Em que ano o homem pisou na Lua pela primeira vez?|1969|1961|1972|1965
3|Em que ano caiu o Muro de Berlim?|1989|1991|1985|1979
3|Em que ano terminou a Segunda Guerra Mundial?|1945|1939|1950|1943
3|Em que ano começou a Primeira Guerra Mundial?|1914|1918|1905|1939
3|Quem era o presidente do Brasil quando Brasília foi inaugurada, em 1960?|Juscelino Kubitschek|Getúlio Vargas|Jânio Quadros|Café Filho
3|Quem era o presidente do Brasil quando o Real foi lançado, em 1994?|Itamar Franco|Fernando Collor|José Sarney|Fernando Henrique Cardoso
3|Qual rio atravessa Paris?|Sena|Reno|Tâmisa|Danúbio
3|Qual rio atravessa Londres?|Tâmisa|Sena|Tejo|Danúbio
3|Em qual cidade foram realizados os Jogos Olímpicos de 2016?|Rio de Janeiro|Londres|Pequim|Tóquio
3|Quem foi o primeiro presidente dos Estados Unidos?|George Washington|Abraham Lincoln|Thomas Jefferson|John Adams
3|Em que ano o Titanic afundou?|1912|1905|1920|1898
3|Quantos planetas tem o Sistema Solar?|8|9|7|10
3|Qual é, aproximadamente, a velocidade da luz no vácuo?|300 mil km/s|150 mil km/s|30 mil km/s|1 milhão km/s
3|Qual é o menor osso do corpo humano?|Estribo|Martelo|Bigorna|Falange
3|Qual vitamina o corpo produz com a exposição da pele ao sol?|Vitamina D|Vitamina C|Vitamina A|Vitamina B12
3|Quem chegou à América em 1492, em expedição financiada pela Espanha?|Cristóvão Colombo|Américo Vespúcio|Pedro Álvares Cabral|Fernão de Magalhães
3|Qual foi a primeira capital do Brasil?|Salvador|Rio de Janeiro|Brasília|Recife
3|Qual destas aves não voa?|Kiwi|Albatroz|Gavião|Beija-flor
3|Qual é o ponto mais profundo dos oceanos?|Fossa das Marianas|Fossa de Porto Rico|Fossa de Java|Fossa de Tonga
3|Quem liderou a Alemanha nazista?|Adolf Hitler|Benito Mussolini|Joseph Stálin|Francisco Franco
3|Quem liderou a luta pacífica pela independência da Índia?|Mahatma Gandhi|Jawaharlal Nehru|Buda|Rabindranath Tagore
3|Qual banda lançou o álbum Abbey Road?|The Beatles|Rolling Stones|Queen|Pink Floyd
3|Quem compôs "Garota de Ipanema" com Vinicius de Moraes?|Tom Jobim|Chico Buarque|Caetano Veloso|Gilberto Gil
3|Qual cantor ficou conhecido como o Rei do Pop?|Michael Jackson|Elvis Presley|Prince|Freddie Mercury
3|Qual país tem a maior população do mundo atualmente?|Índia|China|Estados Unidos|Indonésia
3|Qual é o elemento químico mais abundante do universo?|Hidrogênio|Hélio|Oxigênio|Carbono
3|Quem foi o último imperador do Brasil?|Dom Pedro II|Dom Pedro I|Dom João VI|Deodoro da Fonseca
3|Quem foi o primeiro imperador do Brasil?|Dom Pedro I|Dom Pedro II|Dom João VI|Deodoro da Fonseca
4|Qual tratado dividiu as terras da América entre Portugal e Espanha, em 1494?|Tratado de Tordesilhas|Tratado de Versalhes|Tratado de Madri|Tratado de Utrecht
4|Em que ano começou a Revolução Francesa?|1789|1776|1804|1815
4|Qual imperador francês foi derrotado em Waterloo?|Napoleão Bonaparte|Luís XIV|Carlos Magno|Luís XVI
4|Qual era a capital do Império Romano do Oriente?|Constantinopla|Atenas|Alexandria|Cartago
4|Qual civilização construiu Machu Picchu?|Inca|Maia|Asteca|Olmeca
4|Qual civilização construiu Chichén Itzá?|Maia|Inca|Asteca|Tolteca
4|Qual guerra, entre 1864 e 1870, envolveu o Brasil, a Argentina e o Uruguai?|Guerra do Paraguai|Guerra dos Farrapos|Guerra de Canudos|Guerra do Contestado
4|Quem foi o último grande líder do Quilombo dos Palmares, morto em 1695?|Zumbi|Ganga Zumba|Luiz Gama|Tiradentes
4|Qual presidente brasileiro morreu em 1954, no Palácio do Catete?|Getúlio Vargas|Jânio Quadros|Juscelino Kubitschek|João Goulart
4|Em que ano começou o regime militar no Brasil?|1964|1954|1968|1985
4|Em que ano foi promulgada a atual Constituição brasileira?|1988|1985|1991|1967
4|Qual hormônio regula o açúcar no sangue?|Insulina|Adrenalina|Cortisol|Tiroxina
4|Qual organela da célula produz a maior parte da energia (ATP)?|Mitocôndria|Ribossomo|Lisossomo|Núcleo
4|Quantos cromossomos tem uma célula humana comum?|46|23|48|44
4|"A toda ação corresponde uma reação igual e contrária" é qual lei?|Terceira lei de Newton|Primeira lei de Newton|Lei de Ohm|Lei de Kepler
4|Em qual camada da atmosfera ocorrem os fenômenos do clima?|Troposfera|Estratosfera|Mesosfera|Termosfera
4|Qual foi o primeiro satélite artificial, lançado em 1957?|Sputnik 1|Explorer 1|Vostok 1|Apollo 11
4|Qual cidade foi soterrada pelo Vesúvio em 79 d.C.?|Pompeia|Roma|Atenas|Cartago
4|Quem foi o mestre de Platão?|Sócrates|Aristóteles|Heráclito|Pitágoras
4|Quem escreveu "A República"?|Platão|Aristóteles|Sócrates|Homero
4|Qual é o maior lago de água doce do mundo em área?|Lago Superior|Lago Vitória|Lago Baikal|Lago Michigan
4|Quem comandou a primeira expedição a dar a volta ao mundo, iniciada em 1519?|Fernão de Magalhães|Vasco da Gama|Cristóvão Colombo|James Cook
4|Qual dinastia construiu a maior parte da Muralha da China que vemos hoje?|Ming|Han|Qin|Tang
4|Quem compôs "As Quatro Estações"?|Antonio Vivaldi|Johann Sebastian Bach|Mozart|Beethoven
4|Quem compôs a Nona Sinfonia, com a "Ode à Alegria"?|Ludwig van Beethoven|Mozart|Bach|Brahms
4|Quem foi o principal arquiteto dos prédios de Brasília?|Oscar Niemeyer|Lúcio Costa|Burle Marx|Le Corbusier
5|Quanto tempo a luz do Sol leva, aproximadamente, para chegar à Terra?|8 minutos|8 segundos|1 hora|1 minuto
5|Qual tratado encerrou a Primeira Guerra Mundial para a Alemanha, em 1919?|Tratado de Versalhes|Tratado de Tordesilhas|Tratado de Paris|Tratado de Viena
5|Qual era a antiga capital do Japão antes de Tóquio?|Quioto|Osaka|Nara|Nagoia
5|Qual rei francês ficou conhecido como Rei Sol?|Luís XIV|Luís XVI|Napoleão|Henrique IV
5|Qual cientista formulou o princípio da incerteza?|Werner Heisenberg|Niels Bohr|Erwin Schrödinger|Max Planck
5|Qual planeta abriga o Monte Olimpo, o maior vulcão do Sistema Solar?|Marte|Vênus|Júpiter|Terra
5|Qual lua de Saturno tem uma atmosfera densa?|Titã|Europa|Ganimedes|Io
5|Qual é o número atômico do carbono?|6|8|12|14
5|Quantos anos durou a Guerra dos Cem Anos?|116|100|99|87
5|Qual é o primeiro livro da Bíblia?|Gênesis|Êxodo|Salmos|Mateus
5|Quem liderou os bolcheviques na Revolução Russa de 1917?|Vladimir Lênin|Josef Stálin|Nicolau II|Rasputin
5|Qual escultor criou "O Pensador"?|Auguste Rodin|Michelangelo|Donatello|Bernini
5|Qual cadeia de montanhas separa a Europa da Ásia, na Rússia?|Montes Urais|Alpes|Cáucaso|Himalaia
5|Qual estreito separa a Espanha do Marrocos?|Estreito de Gibraltar|Estreito de Magalhães|Estreito de Bering|Estreito de Bósforo
5|Qual é a maior ilha do mundo?|Groenlândia|Madagascar|Bornéu|Nova Guiné
5|Qual mar, entre Israel e Jordânia, é famoso pela alta salinidade?|Mar Morto|Mar Vermelho|Mar Negro|Mar Cáspio
5|Qual presidente brasileiro renunciou em 1961, sete meses após tomar posse?|Jânio Quadros|João Goulart|Café Filho|Juscelino Kubitschek
5|Quem escreveu "Crítica da Razão Pura"?|Immanuel Kant|Hegel|Nietzsche|Descartes
5|Quem escreveu "O Príncipe"?|Nicolau Maquiavel|Thomas Hobbes|Jean-Jacques Rousseau|Montesquieu
5|Quem pintou "A Escola de Atenas"?|Rafael|Michelangelo|Leonardo da Vinci|Caravaggio
`;
T(MAO).forEach(([n, q, c, ...e]) => add(n, q, c, e));

// ---------- TABELAS ----------
const caps = T(`
1|Brasil|Brasília
1|Argentina|Buenos Aires
1|França|Paris
1|Itália|Roma
1|Espanha|Madri
1|Portugal|Lisboa
1|Alemanha|Berlim
1|Reino Unido|Londres
1|Japão|Tóquio
1|Estados Unidos|Washington D.C.
1|Chile|Santiago
1|Uruguai|Montevidéu
1|Rússia|Moscou
1|China|Pequim
1|México|Cidade do México
1|Egito|Cairo
2|Canadá|Ottawa
2|Austrália|Camberra
2|Peru|Lima
2|Colômbia|Bogotá
2|Venezuela|Caracas
2|Paraguai|Assunção
2|Grécia|Atenas
2|Turquia|Ancara
2|Índia|Nova Délhi
2|Coreia do Sul|Seul
2|Suécia|Estocolmo
2|Noruega|Oslo
2|Holanda|Amsterdã
2|Bélgica|Bruxelas
2|Áustria|Viena
2|Suíça|Berna
2|Polônia|Varsóvia
2|Cuba|Havana
2|Irlanda|Dublin
2|Tailândia|Bangkok
2|Marrocos|Rabat
3|Nova Zelândia|Wellington
3|Equador|Quito
3|Finlândia|Helsinque
3|Dinamarca|Copenhague
3|Hungria|Budapeste
3|República Tcheca|Praga
3|Ucrânia|Kiev
3|Arábia Saudita|Riad
3|Irã|Teerã
3|Iraque|Bagdá
3|Vietnã|Hanói
3|Indonésia|Jacarta
3|Filipinas|Manila
3|Quênia|Nairóbi
3|Nigéria|Abuja
3|África do Sul|Pretória
3|Angola|Luanda
3|Etiópia|Adis Abeba
3|Argélia|Argel
3|Romênia|Bucareste
3|Paquistão|Islamabade
4|Mongólia|Ulan Bator
4|Cazaquistão|Astana
4|Uzbequistão|Tasquente
4|Maldivas|Malé
4|Islândia|Reykjavik
4|Suriname|Paramaribo
4|Guiana|Georgetown
4|Moçambique|Maputo
4|Gana|Acra
4|Senegal|Dacar
4|Laos|Vientiane
4|Nepal|Katmandu
4|Camboja|Phnom Penh
4|Bielorrússia|Minsk
4|Sérvia|Belgrado
4|Croácia|Zagreb
4|Eslováquia|Bratislava
5|Butão|Timbu
5|Tanzânia|Dodoma
5|Camarões|Iaundé
5|Costa do Marfim|Yamoussoukro
5|Madagascar|Antananarivo
5|Quirguistão|Bisqueque
`);
caps.forEach(([n, p, c]) => { add(n, `${p}: qual é a sua capital?`, c, dist(caps.map(r => r[2]), c)); add(n, `${c} é a capital de qual país?`, p, dist(caps.map(r => r[1]), p)); });

const est = T(`
1|São Paulo|São Paulo|Sudeste
1|Rio de Janeiro|Rio de Janeiro|Sudeste
1|Minas Gerais|Belo Horizonte|Sudeste
1|Bahia|Salvador|Nordeste
1|Pernambuco|Recife|Nordeste
1|Ceará|Fortaleza|Nordeste
1|Rio Grande do Sul|Porto Alegre|Sul
1|Paraná|Curitiba|Sul
1|Amazonas|Manaus|Norte
2|Santa Catarina|Florianópolis|Sul
2|Goiás|Goiânia|Centro-Oeste
2|Pará|Belém|Norte
2|Maranhão|São Luís|Nordeste
2|Rio Grande do Norte|Natal|Nordeste
2|Paraíba|João Pessoa|Nordeste
2|Alagoas|Maceió|Nordeste
2|Espírito Santo|Vitória|Sudeste
3|Piauí|Teresina|Nordeste
3|Sergipe|Aracaju|Nordeste
3|Mato Grosso|Cuiabá|Centro-Oeste
3|Mato Grosso do Sul|Campo Grande|Centro-Oeste
3|Tocantins|Palmas|Norte
3|Rondônia|Porto Velho|Norte
3|Acre|Rio Branco|Norte
3|Amapá|Macapá|Norte
3|Roraima|Boa Vista|Norte
`);
const REG = ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul'];
est.forEach(([n, e, c, r]) => { add(n, `${e}: qual é a capital?`, c, dist(est.map(x => x[2]), c)); add(n, `${c} é a capital de qual estado?`, e, dist(est.map(x => x[1]), e)); add(+n + 1 > 4 ? 4 : +n + 1, `${e}: em qual região do Brasil fica?`, r, sh(REG.filter(x => x !== r)).slice(0, 3)); });

const els = T(`
1|H|Hidrogênio
1|O|Oxigênio
1|C|Carbono
1|Fe|Ferro
1|Au|Ouro
1|Ag|Prata
2|Na|Sódio
2|Cu|Cobre
2|Zn|Zinco
2|N|Nitrogênio
2|Ca|Cálcio
2|Cl|Cloro
2|He|Hélio
2|Al|Alumínio
2|S|Enxofre
3|K|Potássio
3|Pb|Chumbo
3|Sn|Estanho
3|Hg|Mercúrio
3|Ne|Neônio
3|Li|Lítio
3|Mg|Magnésio
3|Si|Silício
3|P|Fósforo
3|Pt|Platina
3|U|Urânio
4|W|Tungstênio
4|Ra|Rádio
4|Co|Cobalto
4|Ni|Níquel
4|Ti|Titânio
5|Sb|Antimônio
5|Mn|Manganês
5|Cr|Cromo
5|Ar|Argônio
`);
els.forEach(([n, y, nm]) => { add(n, `Qual é o símbolo químico do elemento ${nm}?`, y, sh(els.map(x => x[1]).filter(x => x !== y)).slice(0, 3)); add(n, `Qual elemento químico tem o símbolo ${y}?`, nm, sh(els.map(x => x[2]).filter(x => x !== nm)).slice(0, 3)); });

const copas = T(`
1|2022|Argentina|Catar
1|2018|França|Rússia
1|2014|Alemanha|Brasil
2|2010|Espanha|África do Sul
2|2006|Itália|Alemanha
2|2002|Brasil|Coreia do Sul e Japão
2|1998|França|França
2|1994|Brasil|Estados Unidos
3|1990|Alemanha Ocidental|Itália
3|1986|Argentina|México
3|1982|Itália|Espanha
3|1978|Argentina|Argentina
3|1974|Alemanha Ocidental|Alemanha Ocidental
3|1970|Brasil|México
4|1966|Inglaterra|Inglaterra
4|1962|Brasil|Chile
4|1958|Brasil|Suécia
4|1954|Alemanha Ocidental|Suíça
4|1950|Uruguai|Brasil
5|1938|Itália|França
5|1934|Itália|Itália
5|1930|Uruguai|Uruguai
`);
const campP = [...copas.map(r => r[2]), 'Holanda', 'Portugal', 'Croácia'], sedeP = [...copas.map(r => r[3]), 'Japão', 'Canadá', 'Portugal'];
copas.forEach(([n, a, c, h]) => { add(n, `Quem foi o campeão da Copa do Mundo de ${a}?`, c, dist(campP, c)); add(n, `Qual país sediou a Copa do Mundo de ${a}?`, h, dist(sedeP, h)); });

const par = (tab, fq, pool, extra = []) => tab.forEach(([n, a, b]) => add(n, fq(a), b, dist([...tab.map(r => r[2]), ...extra, ...(pool || [])], b)));
const CONT = ['África', 'América do Norte', 'América do Sul', 'Ásia', 'Europa', 'Oceania'];
T(`
1|Brasil|América do Sul
1|Japão|Ásia
1|França|Europa
1|Egito|África
1|Canadá|América do Norte
1|Austrália|Oceania
1|China|Ásia
1|Argentina|América do Sul
1|Índia|Ásia
1|África do Sul|África
1|Uruguai|América do Sul
1|Colômbia|América do Sul
2|México|América do Norte
2|Nigéria|África
2|Tailândia|Ásia
2|Quênia|África
2|Peru|América do Sul
2|Cuba|América do Norte
2|Nova Zelândia|Oceania
2|Noruega|Europa
2|Vietnã|Ásia
2|Marrocos|África
2|Paraguai|América do Sul
2|Suíça|Europa
2|Polônia|Europa
3|Panamá|América do Norte
3|Mongólia|Ásia
3|Etiópia|África
3|Angola|África
3|Costa Rica|América do Norte
3|Guatemala|América do Norte
3|Islândia|Europa
3|Madagascar|África
4|Fiji|Oceania
4|Papua-Nova Guiné|Oceania
4|Honduras|América do Norte
4|Butão|Ásia
5|Samoa|Oceania
5|Tonga|Oceania
`).forEach(([n, p, c]) => add(n, `${p} fica em qual continente?`, c, sh(CONT.filter(x => x !== c)).slice(0, 3)));

const aut = T(`
1|Dom Casmurro|Machado de Assis
1|Capitães da Areia|Jorge Amado
1|O Pequeno Príncipe|Antoine de Saint-Exupéry
1|Dom Quixote|Miguel de Cervantes
1|Os Lusíadas|Luís de Camões
1|Hamlet|William Shakespeare
1|Romeu e Julieta|William Shakespeare
1|O Alquimista|Paulo Coelho
1|Harry Potter e a Pedra Filosofal|J. K. Rowling
2|O Cortiço|Aluísio Azevedo
2|Memórias Póstumas de Brás Cubas|Machado de Assis
2|Vidas Secas|Graciliano Ramos
2|Gabriela, Cravo e Canela|Jorge Amado
2|O Guarani|José de Alencar
2|Iracema|José de Alencar
2|1984|George Orwell
2|A Revolução dos Bichos|George Orwell
2|O Senhor dos Anéis|J. R. R. Tolkien
2|A Divina Comédia|Dante Alighieri
2|Os Miseráveis|Victor Hugo
2|O Auto da Compadecida|Ariano Suassuna
3|Grande Sertão: Veredas|Guimarães Rosa
3|A Moreninha|Joaquim Manuel de Macedo
3|Cem Anos de Solidão|Gabriel García Márquez
3|Crime e Castigo|Fiódor Dostoiévski
3|Guerra e Paz|Liev Tolstói
3|Moby Dick|Herman Melville
3|Orgulho e Preconceito|Jane Austen
3|Macunaíma|Mário de Andrade
3|A Hora da Estrela|Clarice Lispector
3|Quincas Borba|Machado de Assis
3|A Metamorfose|Franz Kafka
4|Senhora|José de Alencar
4|Os Sertões|Euclides da Cunha
4|Fausto|Goethe
4|O Processo|Franz Kafka
5|O Ateneu|Raul Pompeia
5|Ulisses|James Joyce
`);
aut.forEach(([n, o, a]) => add(n, `Quem escreveu a obra ${o}?`, a, dist(aut.map(r => r[2]), a)));

const inv = T(`
1|Telefone|Alexander Graham Bell
1|O avião 14-Bis|Santos Dumont
1|A teoria da relatividade|Albert Einstein
1|A lei da gravitação universal|Isaac Newton
1|A teoria da evolução das espécies|Charles Darwin
2|A lâmpada incandescente comercial|Thomas Edison
2|A imprensa de tipos móveis|Johannes Gutenberg
2|A penicilina|Alexander Fleming
2|O telescópio astronômico|Galileu Galilei
3|A vacina antirrábica|Louis Pasteur
3|O para-raios|Benjamin Franklin
3|A dinamite|Alfred Nobel
3|As leis da hereditariedade|Gregor Mendel
3|O estudo da radioatividade|Marie Curie
3|O heliocentrismo|Nicolau Copérnico
3|A World Wide Web|Tim Berners-Lee
4|A pilha elétrica|Alessandro Volta
4|O cinematógrafo|Irmãos Lumière
4|Os raios X|Wilhelm Röntgen
4|A máquina a vapor aperfeiçoada|James Watt
4|A tabela periódica|Dmitri Mendeleiev
4|A vacina contra a varíola|Edward Jenner
4|O soro antiofídico no Brasil|Vital Brazil
4|A descoberta da doença de Chagas|Carlos Chagas
5|O projeto da máquina analítica|Charles Babbage
`);
inv.forEach(([n, o, a]) => add(n, `A quem se atribui: ${o}?`, a, dist(inv.map(r => r[2]), a)));

const pin = T(`
1|Mona Lisa|Leonardo da Vinci
1|Noite Estrelada|Vincent van Gogh
2|A Última Ceia|Leonardo da Vinci
2|O Grito|Edvard Munch
2|Guernica|Pablo Picasso
2|A Persistência da Memória|Salvador Dalí
2|Abaporu|Tarsila do Amaral
2|Os Girassóis|Vincent van Gogh
2|A Criação de Adão|Michelangelo
3|O Beijo|Gustav Klimt
3|O Nascimento de Vênus|Sandro Botticelli
4|As Meninas|Diego Velázquez
4|Moça com Brinco de Pérola|Johannes Vermeer
4|Impressão, Nascer do Sol|Claude Monet
4|O Lavrador de Café|Cândido Portinari
4|Operários|Tarsila do Amaral
4|A Ronda Noturna|Rembrandt
5|As Duas Fridas|Frida Kahlo
5|Les Demoiselles d'Avignon|Pablo Picasso
5|A Liberdade Guiando o Povo|Eugène Delacroix
`);
pin.forEach(([n, o, a]) => add(n, `Quem pintou a obra ${o}?`, a, dist(pin.map(r => r[2]), a)));

const idi = T(`
1|Brasil|Português
1|Portugal|Português
1|Argentina|Espanhol
1|Estados Unidos|Inglês
1|França|Francês
1|Itália|Italiano
1|Alemanha|Alemão
1|Japão|Japonês
1|Rússia|Russo
2|China|Mandarim
2|Angola|Português
2|Egito|Árabe
2|Grécia|Grego
2|Turquia|Turco
2|Holanda|Holandês
2|Suécia|Sueco
2|Polônia|Polonês
2|Coreia do Sul|Coreano
2|Venezuela|Espanhol
2|Cuba|Espanhol
3|Moçambique|Português
3|Irã|Persa
3|Israel|Hebraico
3|Hungria|Húngaro
3|Finlândia|Finlandês
3|Tailândia|Tailandês
3|Vietnã|Vietnamita
4|Cabo Verde|Português
4|Paquistão|Urdu
4|Bangladesh|Bengali
4|Indonésia|Indonésio
5|Etiópia|Amárico
`);
par(idi, p => `${p}: qual é a língua oficial mais falada?`, ['Sueco', 'Dinamarquês', 'Norueguês', 'Romeno', 'Tcheco', 'Croata', 'Swahili', 'Hindi']);

const moe = T(`
1|Brasil|Real
1|Estados Unidos|Dólar
1|Japão|Iene
1|Reino Unido|Libra esterlina
1|Alemanha|Euro
1|França|Euro
1|Itália|Euro
2|China|Yuan
2|Rússia|Rublo
2|Índia|Rupia
2|Suíça|Franco suíço
2|Portugal|Euro
3|Coreia do Sul|Won
3|Turquia|Lira turca
3|África do Sul|Rand
3|Suécia|Coroa sueca
3|Egito|Libra egípcia
4|Polônia|Zloty
4|Tailândia|Baht
4|Israel|Xequel
4|Hungria|Florim
4|República Tcheca|Coroa tcheca
4|Paraguai|Guarani
4|Arábia Saudita|Riyal
5|Vietnã|Dongue
5|Nigéria|Naira
5|Camboja|Riel
`);
par(moe, p => `${p}: qual é a moeda oficial?`, ['Peso mexicano', 'Dinar', 'Franco CFA', 'Ringgit']);

const ani = T(`
1|Golfinho|Mamífero
1|Tubarão|Peixe
1|Sapo|Anfíbio
1|Cobra|Réptil
1|Jacaré|Réptil
1|Tartaruga|Réptil
1|Pinguim|Ave
1|Avestruz|Ave
1|Borboleta|Inseto
1|Formiga|Inseto
1|Coruja|Ave
2|Baleia|Mamífero
2|Morcego|Mamífero
2|Aranha|Aracnídeo
2|Escorpião|Aracnídeo
2|Camarão|Crustáceo
2|Caranguejo|Crustáceo
2|Lagartixa|Réptil
2|Rã|Anfíbio
3|Salamandra|Anfíbio
3|Ornitorrinco|Mamífero
3|Cavalo-marinho|Peixe
3|Lula|Molusco
3|Polvo|Molusco
3|Baiacu|Peixe
4|Estrela-do-mar|Equinodermo
4|Água-viva|Cnidário
4|Minhoca|Anelídeo
5|Esponja-do-mar|Poríferos
`);
par(ani, a => `${a}: a qual grupo de animais pertence?`, ['Mamífero', 'Ave', 'Réptil', 'Anfíbio', 'Peixe', 'Inseto', 'Aracnídeo', 'Crustáceo', 'Molusco']);

const tim = T(`
1|Flamengo|Rio de Janeiro
1|Fluminense|Rio de Janeiro
1|Botafogo|Rio de Janeiro
1|Vasco da Gama|Rio de Janeiro
1|Corinthians|São Paulo
1|Palmeiras|São Paulo
1|São Paulo|São Paulo
2|Santos|Santos
1|Grêmio|Porto Alegre
1|Internacional|Porto Alegre
1|Cruzeiro|Belo Horizonte
2|Atlético Mineiro|Belo Horizonte
2|Bahia|Salvador
2|Fortaleza|Fortaleza
3|Vitória|Salvador
3|Sport|Recife
3|Ceará|Fortaleza
3|Coritiba|Curitiba
3|Athletico Paranaense|Curitiba
3|Goiás|Goiânia
4|Náutico|Recife
4|Santa Cruz|Recife
4|Paysandu|Belém
4|Remo|Belém
4|Chapecoense|Chapecó
4|Juventude|Caxias do Sul
4|Figueirense|Florianópolis
4|Avaí|Florianópolis
4|Ponte Preta|Campinas
5|Guarani|Campinas
5|Bragantino|Bragança Paulista
`);
par(tim, t => `${t}: de qual cidade é esse time?`, ['Brasília', 'Manaus', 'Cuiabá', 'Natal', 'Londrina']);

const fil = T(`
2|Titanic|James Cameron
2|Avatar|James Cameron
2|Tubarão|Steven Spielberg
2|Jurassic Park|Steven Spielberg
2|E.T. - O Extraterrestre|Steven Spielberg
3|Pulp Fiction|Quentin Tarantino
3|Psicose|Alfred Hitchcock
3|Cidade de Deus|Fernando Meirelles
3|Central do Brasil|Walter Salles
3|Tropa de Elite|José Padilha
3|O Poderoso Chefão|Francis Ford Coppola
3|A Origem|Christopher Nolan
3|Interestelar|Christopher Nolan
3|Star Wars: Uma Nova Esperança|George Lucas
3|De Volta para o Futuro|Robert Zemeckis
3|Tempos Modernos|Charlie Chaplin
4|Cidadão Kane|Orson Welles
4|Parasita|Bong Joon-ho
4|2001: Uma Odisseia no Espaço|Stanley Kubrick
4|O Iluminado|Stanley Kubrick
4|Taxi Driver|Martin Scorsese
4|Forrest Gump|Robert Zemeckis
5|Metrópolis|Fritz Lang
5|Casablanca|Michael Curtiz
`);
par(fil, f => `Quem dirigiu o filme ${f}?`, ['Ridley Scott', 'Woody Allen', 'Clint Eastwood', 'Tim Burton', 'Pedro Almodóvar']);

const ban = T(`
1|The Beatles|Reino Unido
2|ABBA|Suécia
2|Queen|Reino Unido
2|Rolling Stones|Reino Unido
2|Metallica|Estados Unidos
2|Nirvana|Estados Unidos
2|Coldplay|Reino Unido
2|Aerosmith|Estados Unidos
3|U2|Irlanda
3|AC/DC|Austrália
3|Scorpions|Alemanha
3|Pink Floyd|Reino Unido
3|Ramones|Estados Unidos
3|Rammstein|Alemanha
3|Kiss|Estados Unidos
3|Daft Punk|França
4|Kraftwerk|Alemanha
4|Roxette|Suécia
4|The Cranberries|Irlanda
5|A-ha|Noruega
5|Europe|Suécia
5|Gipsy Kings|França
`);
par(ban, b => `${b}: de qual país é essa banda?`, ['Canadá', 'Japão', 'Holanda', 'Brasil', 'Itália']);

const esp = T(`
1|Futebol|11
2|Vôlei|6
2|Basquete|5
2|Futsal|5
3|Handebol|7
3|Vôlei de praia|2
3|Beisebol|9
4|Rúgbi|15
4|Polo aquático|7
4|Hóquei no gelo|6
`);
esp.forEach(([n, e, c]) => add(n, `Quantos jogadores de um mesmo time ficam ao mesmo tempo em jogo no ${e}?`, c, sh(['2', '4', '5', '6', '7', '8', '9', '10', '11', '12', '15'].filter(x => x !== c)).slice(0, 3)));

const ing = T(`
1|window|janela
1|house|casa
1|dog|cachorro
1|cat|gato
1|book|livro
1|water|água
1|apple|maçã
1|friend|amigo
1|school|escola
1|tree|árvore
1|fish|peixe
1|moon|lua
1|night|noite
2|kitchen|cozinha
2|pillow|travesseiro
2|shoes|sapatos
2|knife|faca
2|fork|garfo
2|spoon|colher
2|bridge|ponte
2|cloud|nuvem
2|wolf|lobo
3|feather|pena
3|wheel|roda
3|thunder|trovão
3|stairs|escada
3|elbow|cotovelo
4|eyebrow|sobrancelha
4|ankle|tornozelo
4|lawn|gramado
4|envy|inveja
4|lend|emprestar
5|bargain|pechincha
5|thorn|espinho
5|ladder|escada de mão
5|seagull|gaivota
`);
par(ing, w => `O que significa a palavra inglesa "${w}"?`, ['colar', 'vento', 'pedra', 'chuva', 'cadeira', 'sapo']);

const rom = n => [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((a, [v, r]) => { while (n >= v) { a += r; n -= v; } return a; }, '');
[[1, [4, 6, 9, 12, 14, 15, 19]], [2, [24, 29, 34, 38, 44, 49, 54, 59, 64, 69]], [3, [74, 84, 89, 94, 99, 114, 124, 149, 189, 199]], [4, [249, 344, 399, 449, 499, 649, 849, 949, 1099]], [5, [1444, 1949, 1984, 1999, 2024, 2444, 2999, 3444]]].forEach(([n, ls]) => ls.forEach(v => {
    add(n, `Qual número é representado por ${rom(v)}?`, String(v), numDist(v).map(String));
    if (n >= 2) add(n, `Como se escreve ${v} em algarismos romanos?`, rom(v), [...new Set(numDist(v).map(rom))].filter(x => x !== rom(v)).slice(0, 3));
}));

// ---------- CONTAS ----------
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const mt = (n, q, c) => { const e = numDist(c); if (e.length === 3) add(n, q, String(c), e.map(String)); };
for (let i = 0; i < 40; i++) { let a = ri(10, 99), b = ri(10, 99); if (i % 2) { if (a < b) [a, b] = [b, a]; mt(1, `Quanto é ${a} − ${b}?`, a - b); } else mt(1, `Quanto é ${a} + ${b}?`, a + b); }
for (let i = 0; i < 40; i++) { const a = ri(6, 12), b = ri(6, 12); if (i % 3 === 2) mt(2, `Quanto é ${a * b} ÷ ${a}?`, b); else mt(2, `Quanto é ${a} × ${b}?`, a * b); }
for (let i = 0; i < 14; i++) { const p = [10, 20, 25, 50][ri(0, 3)], b = [40, 60, 80, 120, 160, 200, 240, 300, 400][ri(0, 8)]; mt(3, `Quanto é ${p}% de ${b}?`, p * b / 100); }
for (let k = 11; k <= 20; k++) mt(3, `Quanto é ${k}²?`, k * k);
for (let k = 9; k <= 16; k++) mt(3, `Qual é a raiz quadrada de ${k * k}?`, k);
for (let i = 0; i < 30; i++) { const a = ri(13, 29), b = ri(11, 19); mt(4, `Quanto é ${a} × ${b}?`, a * b); }
for (let i = 0; i < 14; i++) { const d = [3, 4, 5, 8][ri(0, 3)], nu = ri(1, d - 1), b = d * ri(5, 25); mt(4, `Quanto é ${nu}/${d} de ${b}?`, nu * b / d); }
for (let k = 3; k <= 9; k++) mt(4, `Quanto é ${k}³?`, k * k * k);
for (let n = 9; n <= 15; n++) mt(5, `Quanto é 2 elevado a ${n}?`, 2 ** n);
for (let i = 0; i < 10; i++) { const a = ri(2, 5), r = ri(2, 3); mt(5, `Qual é o próximo número da sequência ${a}, ${a * r}, ${a * r * r}, ${a * r ** 3}, ...?`, a * r ** 4); }
for (let i = 0; i < 14; i++) { const p = [12, 15, 35, 45, 75][ri(0, 4)], b = ri(6, 48) * 20, v = p * b / 100; if (Number.isInteger(v)) mt(5, `Quanto é ${p}% de ${b}?`, v); }
for (let i = 0; i < 20; i++) { const a = ri(31, 49), b = ri(21, 39); mt(5, `Quanto é ${a} × ${b}?`, a * b); }

B.forEach((q, i) => { q.id = i; });
return B;
})();
