// ESTILINGUE — categoria "Jogo de maluco" (tela própria #telaEstilingue).
// Céu, muro e chão com bichos passando. Puxe o estilingue e solte: pedra com gravidade e arrasto, colisão com o corpo dos bichos (cabeça vale mais),
// bicho nocauteado cai, quica, desmaia com estrelinhas e some piscando 3 vezes. Dinheiro fica salvo e vale na loja (estilingues, pedras, elásticos).
(() => {
'use strict';
const $ = id => document.getElementById(id);
const W = 360, H = 640, G_ = 760, K = 11.5, AX = 180, AY = 548, MISS = 20, ROUND = 180, MURO0 = 250, MURO1 = 400;
// ---- catálogo: os itens originais mantêm o índice (saves e combos antigos continuam valendo); preços originais pela metade.
// Cada categoria tem 50 itens. dmg = força de dano (bichos têm vida), crit = chance de crítico (dano x2), rl = tiro rápido, am = mira extra.
const r2 = v => Math.round(v * 100) / 100, pr10 = v => v < 1000 ? Math.round(v / 10) * 10 : Math.round(v / 50) * 50;
const SLINGS = [
    { n: 'Galho Simples', d: 'O clássico de quintal.', p: 0, pow: 1, pull: 1, aim: 12, rl: 0 },
    { n: 'Y de Goiabeira', d: 'Madeira boa de puxar.', p: 90, pow: 1.1, pull: 1, aim: 16, rl: .1 },
    { n: 'Alumínio Pro', d: 'Leve e firme.', p: 350, pow: 1.2, pull: 1.1, aim: 22, rl: .2 },
    { n: 'Carbono Tático', d: 'Fibra de carbono de respeito.', p: 1150, pow: 1.3, pull: 1.2, aim: 34, rl: .3 },
    { n: 'Estilingue Duplo', d: 'Dispara 2 pedras paralelas por tiro.', p: 1900, pow: 1.1, pull: 1.1, aim: 24, rl: .1, multi: 2 },
    { n: 'Leque Trigêmeo', d: 'Dispara 3 pedras em leque por tiro.', p: 3750, pow: 1.2, pull: 1.2, aim: 30, rl: .2, multi: 3, fan: 1 }];
const STONES = [
    { n: 'Pedra Comum', d: 'Serve para começar.', p: 0, r: 6, drag: .12, mul: 1, knock: 1, pierce: 0, col: '#8d8d8d' },
    { n: 'Seixo de Rio', d: 'Lisinho: menos arrasto e +10% de grana.', p: 75, r: 6, drag: .04, mul: 1.1, knock: 1, pierce: 0, col: '#b9c2c9' },
    { n: 'Pedra Pesada', d: 'Grande, derruba longe, +20% de grana.', p: 260, r: 9, drag: .09, mul: 1.2, knock: 1.7, pierce: 0, col: '#5d5750' },
    { n: 'Bolinha de Aço', d: 'Atravessa o 1º bicho. +35% de grana.', p: 950, r: 6.5, drag: .02, mul: 1.35, knock: 1.2, pierce: 1, col: '#cfd8dc' },
    { n: 'Pedra de Fogo', d: 'Rastro de fogo! Queima bichos perto do alvo.', p: 1300, r: 7, drag: .06, mul: 1.25, knock: 1.2, pierce: 0, burn: 28, col: '#ff6d00', tr: ['#ff6d00', '#ffd54f', '#ff3d00'] },
    { n: 'Pedra de Gelo', d: 'Congela a camada do alvo por 2,5s.', p: 1500, r: 7, drag: .05, mul: 1.2, knock: 1, pierce: 0, frz: 2.5, col: '#81d4fa', tr: ['#b3e5fc', '#e1f5fe', '#4fc3f7'] },
    { n: 'Pedra Explosiva', d: 'Explode e derruba tudo em volta.', p: 2600, r: 8, drag: .08, mul: 1.3, knock: 1.5, pierce: 0, boom: 52, col: '#d84315', tr: ['#9e9e9e', '#ff9800', '#616161'] },
    { n: 'Pedra Dourada', d: 'Ganho x2,2 por bicho.', p: 3000, r: 7, drag: .06, mul: 2.2, knock: 1, pierce: 0, col: '#ffca28', tr: ['#ffd54f', '#fff8e1'] },
    { n: 'Pedra Elétrica', d: 'Raio salta para mais 2 bichos da camada.', p: 3600, r: 6.5, drag: .03, mul: 1.4, knock: 1, pierce: 0, chain: 2, col: '#fff176', tr: ['#fff176', '#ffffff', '#80d8ff'] }];
const BANDS = [
    { n: 'Elástico Comum', d: 'De dinheiro de bala.', p: 0, pow: 1, pull: 1, slow: 1, rl: 0, col: '#b71c1c' },
    { n: 'Látex Reforçado', d: 'Mais força e puxa mais.', p: 150, pow: 1.1, pull: 1.1, slow: 1, rl: .15, col: '#e65100' },
    { n: 'Elástico Espacial', d: 'Mira em câmera lenta leve.', p: 700, pow: 1.2, pull: 1.25, slow: .65, rl: .3, col: '#00acc1' },
    { n: 'Elástico Quântico', d: 'Tempo quase parado ao mirar.', p: 2250, pow: 1.35, pull: 1.4, slow: .35, rl: .4, col: '#8e24aa' },
    { n: 'Elástico Relâmpago', d: 'Puxa bastante e recarrega rápido.', p: 1900, pow: 1.15, pull: 1.2, slow: .8, rl: .6, col: '#ffee58' }];
const trOf = x => x.burn ? ['#ff6d00', '#ffd54f', '#ff3d00'] : x.frz ? ['#b3e5fc', '#e1f5fe', '#4fc3f7'] : x.boom ? ['#9e9e9e', '#ff9800', '#616161'] : x.chain ? ['#fff176', '#ffffff', '#80d8ff'] : x.psn ? ['#76ff03', '#c6ff00', '#33691e'] : x.hom ? ['#b388ff', '#7c4dff', '#ea80fc'] : x.slw ? ['#ffe082', '#ffb300'] : x.mul > 2 ? ['#ffd54f', '#fff8e1'] : null;
[['Bambu Flexível'], ['Madeira de Lei'], ['Ferro Forjado'], ['Aço Inox'], ['Titânio Leve'], ['Fibra de Vidro'], ['Gêmeos de Aço', { multi: 2 }], ['Y de Ipê'], ['Garra de Falcão', { crit: .08 }], ['Latão Antigo'], ['Cobre Tensionado'], ['Aço Damasco'], ['Nióbio Brasileiro'], ['Leque Pentágono', { multi: 3, fan: 1 }], ['Grafeno'], ['Liga Naval'], ['Galho Assombrado', { crit: .1 }], ['Cromo Esportivo'], ['Sniper Silencioso', { crit: .15 }], ['Osso de Mamute'], ['Gêmeos Dourados', { multi: 2, dmg: 1.4 }], ['Kevlar Tático'], ['Ônix Negro', { crit: .1 }], ['Ressaca do Mar'], ['Chifre de Rinoceronte'], ['Leque Solar', { multi: 4, fan: 1 }], ['Plasma Compacto'], ['Mola Hidráulica'], ['Cristal Prisma', { crit: .12 }], ['Rubi Flamejante'], ['Safira Gélida'], ['Esmeralda Viva'], ['Trio Sincronizado', { multi: 3 }], ['Meteorito'], ['Estilingue Orbital'], ['Fenda Dimensional', { crit: .15 }], ['Leque Estelar', { multi: 5, fan: 1 }], ['Quasar'], ['Singularidade'], ['Mão do Destino', { crit: .2 }], ['Lendário de Quintal'], ['Estilingue do Titã'], ['Divino Y'], ['Chuva de Pedras', { multi: 6, fan: 1 }]]
    .forEach(([n, ex], j) => SLINGS.push(Object.assign({ n, p: pr10(450 * 1.12 ** j), pow: r2(1.05 + j * .012), pull: r2(1 + j * .01), aim: 16 + j, rl: r2(.05 + j * .02), dmg: r2(1 + j * .015) }, ex || {})));
[['Granito', '#9e9e9e'], ['Basalto', '#455a64', { knock: 1.7 }], ['Quartzo', '#e1bee7', { crit: .1 }], ['Obsidiana', '#212121', { pierce: 1, crit: .08 }], ['Pedra de Brasa', '#ff7043', { burn: 34 }], ['Pedra de Musgo', '#7cb342', { psn: 3 }], ['Pedra Pegajosa', '#aed581', { slw: 2.5 }], ['Gelo Seco', '#b3e5fc', { frz: 3 }], ['Pedra Ímã', '#7e57c2', { hom: 1 }], ['Bomba Caseira', '#bf360c', { boom: 58 }],
['Faísca', '#fff59d', { chain: 3 }], ['Pedra de Cobre', '#d4845a', { mul: 1.6 }], ['Jade', '#26a69a', { psn: 4, dmg: 1.15 }], ['Pedra de Lava', '#ff5722', { burn: 46 }], ['Magnetita', '#5e35b1', { hom: 1.6, pierce: 1 }], ['Âmbar', '#ffb300', { slw: 3.5 }], ['Pedra Tóxica', '#64dd17', { psn: 5 }], ['Rubi', '#e53935', { burn: 55, crit: .1 }], ['Safira', '#1e88e5', { frz: 3.5 }], ['Esmeralda', '#00c853', { psn: 6, hom: 1 }],
['Dinamite', '#d50000', { boom: 70 }], ['Trovão', '#ffee58', { chain: 4 }], ['Ouro Branco', '#f5f5f5', { mul: 2.6 }], ['Pedra Sniper', '#78909c', { pierce: 3, crit: .2 }], ['Napalm', '#ff6f00', { burn: 70, psn: 3 }], ['Cometa', '#4dd0e1', { burn: 50, pierce: 2 }], ['Geleira', '#80deea', { frz: 4, slw: 3 }], ['Vespa', '#fdd835', { hom: 2.2, psn: 4 }], ['Granada', '#558b2f', { boom: 85 }], ['Raio Globular', '#e040fb', { chain: 5, boom: 30 }],
['Diamante', '#e0f7fa', { dmg: 1.5, crit: .15 }], ['Plasma', '#00e5ff', { burn: 60, chain: 3 }], ['Veneno Real', '#76ff03', { psn: 8, slw: 2 }], ['Buraco Negro', '#311b92', { hom: 3, pierce: 4 }], ['Meteoro', '#6d4c41', { boom: 100, burn: 50 }], ['Zero Absoluto', '#e1f5fe', { frz: 5, slw: 4, pierce: 2 }], ['Tempestade', '#9fa8da', { chain: 7 }], ['Pedra Filosofal', '#ffd600', { mul: 3.6, crit: .15 }], ['Antimatéria', '#ab47bc', { boom: 120, pierce: 3 }], ['Sol em Pedra', '#ff9100', { burn: 90, boom: 60 }], ['Pedra do Infinito', '#ffffff', { dmg: 1.6, pierce: 5, chain: 4, crit: .25, hom: 1.5, burn: 60 }]]
    .forEach(([n, col, ex], j) => { const x = Object.assign({ n, p: pr10(120 * 1.155 ** j), r: r2(6 + (j % 4) * .7), drag: Math.max(.02, r2(.07 - j * .0012)), mul: r2(1.2 + j * .02), knock: r2(1 + (j % 5) * .12), pierce: 0, dmg: r2(1 + j * .02), col }, ex || {}); if (ex && ex.dmg) x.dmg = r2((1 + j * .02) * ex.dmg); x.tr = trOf(x); STONES.push(x); });
['Borracha Dura', 'Faixa Esportiva', 'Látex Premium', 'Nylon Trançado', 'Silicone Médico', 'Elástico Turbo', 'Fibra de Carbono', 'Mola de Aço', 'Elástico Magnético', 'Tira de Pneu', 'Cinto de Segurança', 'Elástico Veloz', 'Kevlar Flex', 'Polímero Azul', 'Elástico Sônico', 'Faixa Ninja', 'Cabo de Bungee', 'Neoprene Pro', 'Elástico Solar', 'Fita de Titânio', 'Elástico Lunar', 'Gel Reativo', 'Elástico Hipnótico', 'Fibra Orgânica', 'Cordão de Aranha', 'Elástico Atômico', 'Faixa Aurora', 'Tendão de Dragão', 'Elástico Cósmico', 'Mola Nuclear', 'Fio de Vento', 'Elástico Prisma', 'Cordão do Tempo', 'Elástico Holográfico', 'Faixa Vulcânica', 'Elástico Polar', 'Tensor Galáctico', 'Elástico Mítico', 'Fibra de Nebulosa', 'Elástico Infinito', 'Tensão Zero', 'Faixa do Caos', 'Elástico Supremo', 'Raio de Estrela', 'Elástico Onipotente']
    .forEach((n, j) => BANDS.push({ n, p: pr10(100 * 1.14 ** j), pow: r2(1.05 + j * .012), pull: r2(1.05 + j * .01), slow: Math.max(.15, r2(.95 - j * .02)), rl: r2(.05 + j * .022), crit: j > 8 ? r2(Math.min(.2, (j - 8) * .005)) : 0, dmg: r2(1 + j * .008), am: Math.round(j * .25), col: `hsl(${(j * 37) % 360},75%,55%)` }));
for (const L of [SLINGS, STONES, BANDS]) L.forEach(x => { x.dmg = x.dmg || 1; });
// ---- reequilíbrio: cada item novo tem um PERFIL (ganha num lado, perde no outro). O mais caro nem sempre é o melhor: o conjunto e os combos decidem.
SLINGS.forEach(x => { if (x.multi > 1) x.dmg = r2(x.dmg * (1 - .07 * (x.multi - 1))); });
const PERF = {
    sling: [['🔨 Pesado', 'mais dano, recarga lenta', x => { x.dmg = r2(x.dmg * 1.35); x.rl = r2(x.rl * .3); }], ['⚡ Ágil', 'recarga rápida, menos dano', x => { x.rl = r2(x.rl + .35); x.dmg = r2(x.dmg * .8); }], ['🎯 Preciso', 'mira e crítico, menos força', x => { x.aim += 12; x.crit = r2((x.crit || 0) + .06); x.pow = r2(x.pow * .9); }], ['💪 Potente', 'mais força, puxa menos', x => { x.pow = r2(x.pow * 1.2); x.pull = r2(x.pull * .9); }], ['⚖ Estável', 'mira boa e dano extra', x => { x.aim += 8; x.dmg = r2(x.dmg * 1.1); }], ['🍀 Sortudo', 'crítico alto, menos dano', x => { x.crit = r2((x.crit || 0) + .1); x.dmg = r2(x.dmg * .85); }]],
    band: [['🔩 Tensão máxima', 'força alta, recarga lenta', x => { x.pow = r2(x.pow * 1.15); x.pull = r2(x.pull * .9); x.rl = r2(x.rl * .5); }], ['⚡ Gatilho', 'recarga rápida, menos dano', x => { x.rl = r2(x.rl + .3); x.pow = r2(x.pow * .9); x.dmg = r2(x.dmg * .9); }], ['🔭 Foco', 'mira mais lenta e firme, menos dano', x => { x.slow = Math.max(.15, r2(x.slow * .8)); x.am = (x.am || 0) + 6; x.dmg = r2(x.dmg * .9); }], ['🍀 Sorte', 'crítico, menos força', x => { x.crit = r2((x.crit || 0) + .08); x.pow = r2(x.pow * .92); }], ['💥 Brutal', 'dano alto, recarga lenta', x => { x.dmg = r2(x.dmg * 1.2); x.rl = r2(x.rl * .4); x.pull = r2(x.pull * .92); }]],
    stone: [['🪨 Densa', 'dano alto, voa menos, recarga lenta', x => { x.dmg = r2(x.dmg * 1.3); x.drag += .03; x.rl = -.12; }], ['🪶 Aerodinâmica', 'voa longe, menos dano', x => { x.drag = Math.max(.02, r2(x.drag * .5)); x.dmg = r2(x.dmg * .8); }], ['💰 Rica', 'muita grana, menos dano', x => { x.mul = r2(x.mul * 1.35); x.dmg = r2(x.dmg * .75); }], ['🧪 Instável', 'efeito mais forte, menos dano', x => { let a = 0; for (const k of ['burn', 'frz', 'boom', 'chain', 'psn', 'slw']) if (x[k]) { x[k] = r2(x[k] * 1.35); a = 1; } x.dmg = r2(x.dmg * (a ? .85 : 1.1)); }], ['📍 Perfurante', 'atravessa +1, menos dano', x => { x.pierce = (x.pierce || 0) + 1; x.dmg = r2(x.dmg * .85); }], ['🦴 Quebra-ossos', 'derruba longe e crítico, recarga lenta', x => { x.knock = r2(x.knock * 1.5); x.crit = r2((x.crit || 0) + .05); x.rl = -.1; }]]
};
[[SLINGS, 'sling', 6], [STONES, 'stone', 9], [BANDS, 'band', 5]].forEach(([L, k, b]) => L.forEach((x, i) => { if (i < b) return; const pf = PERF[k][(i * 5 + 2) % PERF[k].length]; pf[2](x); x.d = '⚖ ' + pf[0] + ': ' + pf[1] + '.'; }));
// ---- descrição automática (mostra os números reais de cada item)
const pc = v => '+' + Math.round((v - 1) * 100) + '%';
function descr(it, k) {
    const a = [];
    if (it.pow > 1) a.push('💪 força ' + pc(it.pow)); if (it.pull > 1) a.push('↔ puxa ' + pc(it.pull));
    if (k === 'band' && it.slow < 1) a.push('🐢 mira a ' + Math.round(it.slow * 100) + '% do tempo');
    if (it.multi > 1) a.push('🪨 ' + it.multi + ' pedras' + (it.fan ? ' em leque' : ''));
    if (it.dmg > 1) a.push('💥 dano x' + r2(it.dmg)); if (it.crit) a.push('💢 crítico ' + Math.round(it.crit * 100) + '%');
    if (it.mul > 1) a.push('💰 grana x' + r2(it.mul)); if (it.pierce) a.push('🔘 atravessa ' + it.pierce);
    if (it.burn) a.push('🔥 fogo ' + it.burn); if (it.frz) a.push('❄ gelo ' + it.frz + 's'); if (it.boom) a.push('💣 explosão ' + it.boom);
    if (it.chain) a.push('⚡ ' + it.chain + ' raios'); if (it.psn) a.push('☠ veneno ' + it.psn + 's'); if (it.slw) a.push('🐌 lentidão ' + it.slw + 's'); if (it.hom) a.push('🧲 teleguiada');
    if (it.rl > .05) a.push('⏱ tiro rápido ' + pc(1 + it.rl)); if (it.rl < -.05) a.push('🐌 recarga +' + Math.round(-it.rl * 100) + '%'); if (k === 'sling') a.push('🎯 mira ' + it.aim); if (it.am) a.push('🎯 mira +' + it.am);
    return a.join(' · ');
}
// ---- combos: os 6 originais (valores fixos) + 94 gerados (somam bônus). Todos os combos que baterem com o equipado ficam ativos juntos.
const COMBOS = [
    { n: 'Chuva de Fogo', d: 'Pedra de Fogo + estilingue de várias pedras: chamas em área maior.', t: i => i.st === 4 && i.multi > 1, pr: { burn: 60 } },
    { n: 'Nevasca', d: 'Pedra de Gelo + Elástico Espacial/Quântico: congela todas as camadas por 3,5s.', t: i => i.st === 5 && (i.bd === 2 || i.bd === 3), pr: { frz: 3.5, frzAll: 1 } },
    { n: 'Bomba de Quintal', d: 'Pedra Explosiva + Carbono Tático: explosão gigante que atravessa.', t: i => i.st === 6 && i.sl === 3, pr: { boom: 95, pier: 1 } },
    { n: 'Tempestade', d: 'Pedra Elétrica + Elástico Relâmpago: raio salta por 5 bichos.', t: i => i.st === 8 && i.bd === 4, pr: { chain: 5 } },
    { n: 'Rei Midas', d: 'Pedra Dourada + Elástico Quântico: ganho x3.', t: i => i.st === 7 && i.bd === 3, pr: { mulx: 3 } },
    { n: 'Metralha', d: 'Bolinha de Aço + Leque Trigêmeo: as 3 atravessam todos os bichos.', t: i => i.st === 3 && i.sl === 5, pr: { pier: 99 } }];
const SPECIALS = { bn: ['Buraco Negro', '🕳️'], raio: ['Raios do Céu', '🌩️'], esp: ['Chuva de Espinhos', '🌵'], est: ['Explosão Estelar', '🌟'], vento: ['Vento Desnorteante', '🌪️'], chuva: ['Chuva', '🌧️'], mete: ['Meteoros', '☄️'], laser: ['Laser Cruzado', '🔴'], aur: ['Aurora (grana x2)', '🌌'], eco: ['Eco', '🔁'], enx: ['Enxame', '🐝'] };
const SPCD = { bn: 5, raio: 1.5, esp: 3, est: 2, vento: 6, chuva: 8, mete: 3, laser: 2, aur: 9, eco: 1.2, enx: 3 };
const iN = (L, n) => { const i = L.findIndex(x => x.n === n); if (i < 0) console.warn('combo sem item', n); return i; };
const SPD = { bn: 'suga os bichos num buraco negro e colapsa', raio: '3 raios caem do céu', esp: 'espinhos caem sobre a região', est: 'ondas de estrelas em volta', vento: 'bichos voam sem rumo por 4s', chuva: 'bichos 50% mais lentos por 6s', mete: '3 meteoros explodem', laser: 'laser em cruz atinge a linha toda', aur: 'ganho x2 por 6s', eco: 'o golpe se repete 2x perto', enx: 'abelhas caçam 4 bichos' };
const EF = [['Inferno', { burn: 30 }], ['Nevasca', { frz: 1.5, frzAll: 1 }], ['Explosão', { boom: 30 }], ['Tempestade', { chain: 2 }], ['Midas', { mulx: 1.5 }], ['Força Bruta', { dmgx: 1.6 }], ['Peçonha', { psn: 3 }], ['Gatilho Rápido', { fast: .8 }], ['Olho de Águia', { crit: .15 }], ['Perfurante', { pier: 2 }], ['Teleguiado', { hom: 1.2 }], ['Atordoar', { slw: 2.5 }], ['Buraco Negro', { sp: 'bn' }], ['Raios', { sp: 'raio', chain: 1 }], ['Chuva de Espinhos', { sp: 'esp' }], ['Explosão Estelar', { sp: 'est' }], ['Vento Desnorteante', { sp: 'vento' }], ['Chuva', { sp: 'chuva' }], ['Meteoros', { sp: 'mete' }], ['Laser', { sp: 'laser' }], ['Aurora', { sp: 'aur', mulx: 1.3 }], ['Eco', { sp: 'eco' }], ['Enxame', { sp: 'enx', slw: 1.5 }]];
const LB_AD = { sp: v => [].concat(v).map(x => SPECIALS[x][1] + ' ' + SPECIALS[x][0]).join(' + '), burn: v => '🔥 +' + v + ' fogo', frz: v => '❄ +' + v + 's gelo', frzAll: () => 'todas as camadas', boom: v => '💣 +' + v + ' explosão', chain: v => '⚡ +' + v + ' raios', mulx: v => '💰 grana x' + v, dmgx: v => '💥 dano x' + v, psn: v => '☠ +' + v + 's veneno', fast: () => '⏱ tiro mais rápido', crit: v => '💢 +' + Math.round(v * 100) + '% crítico', pier: v => '🔘 +' + v + ' atravessa', hom: () => '🧲 pedra teleguiada', slw: v => '🐌 +' + v + 's lentidão' };
const curto = n => n.replace(/^(Pedra de |Pedra |Bolinha de )/, '');
[['Singularidade', 'Buraco Negro', 'bd', 'Elástico Quântico', { sp: 'bn', pier: 1 }], ['Fúria de Zeus', 'Trovão', 'bd', 'Elástico Relâmpago', { sp: 'raio', chain: 2 }], ['Chuva de Espinhos', 'Obsidiana', 'sl', 'Leque Trigêmeo', { sp: 'esp', crit: .1 }], ['Explosão Estelar', 'Cometa', 'bd', 'Elástico Cósmico', { sp: 'est', burn: 20 }], ['Vento Desnorteante', 'Faísca', 'bd', 'Fio de Vento', { sp: 'vento', chain: 2 }], ['Dia de Chuva', 'Pedra de Musgo', 'bd', 'Gel Reativo', { sp: 'chuva', psn: 3 }], ['Chuva de Meteoros', 'Meteoro', 'sl', 'Estilingue do Titã', { sp: 'mete' }], ['Laser Cruzado', 'Plasma', 'sl', 'Estilingue Orbital', { sp: 'laser', crit: .1 }], ['Aurora Boreal', 'Diamante', 'bd', 'Faixa Aurora', { sp: 'aur', mulx: 1.4 }], ['Eco da Montanha', 'Quartzo', 'bd', 'Elástico Sônico', { sp: 'eco', dmgx: 1.2 }], ['Enxame Vingador', 'Vespa', 'sl', 'Leque Solar', { sp: 'enx', psn: 4 }],
    ['Tempestade Perfeita', 'Tempestade', 'bd', 'Elástico Supremo', { sp: ['raio', 'chuva', 'vento'], chain: 3 }], ['Fim dos Tempos', 'Antimatéria', 'bd', 'Elástico Infinito', { sp: ['bn', 'est'], boom: 40 }], ['Céu em Chamas', 'Sol em Pedra', 'sl', 'Chuva de Pedras', { sp: ['mete', 'est'], burn: 40 }], ['Pedra do Infinito', 'Pedra do Infinito', 'bd', 'Elástico Onipotente', { sp: ['bn', 'raio', 'esp', 'mete'], dmgx: 1.5 }]].forEach(([n, st, tp, it, ad]) => { const a = iN(STONES, st), b = iN(tp === 'sl' ? SLINGS : BANDS, it); if (a < 0 || b < 0) return; COMBOS.push({ n: '⭐ ' + n, d: STONES[a].n + ' + ' + (tp === 'sl' ? SLINGS : BANDS)[b].n + ' → ' + Object.keys(ad).map(k => LB_AD[k](ad[k])).join(', '), t: i => i.st === a && i[tp] === b, ad }); });
for (let s = 1; s <= 47; s++) for (const tp of ['sl', 'bd']) {
    const L = tp === 'sl' ? SLINGS : BANDS, a = Math.max(1, Math.min(49, s + ((s * (tp === 'sl' ? 3 : 5)) % 7) - 3)), [en, ex] = EF[(s * 5 + (tp === 'sl' ? 0 : 7)) % EF.length], f = 1 + s * .02, ad = {};
    for (const k in ex) { const v = ex[k]; ad[k] = k === 'sp' ? v : k === 'frzAll' ? 1 : (k === 'mulx' || k === 'dmgx') ? r2(1 + (v - 1) * f) : ['burn', 'boom', 'chain', 'pier'].includes(k) ? Math.max(1, Math.round(v * f)) : r2(v * f); }
    COMBOS.push({ n: en + ': ' + curto(STONES[s].n) + ' + ' + curto(L[a].n), d: STONES[s].n + ' + ' + L[a].n + ' → ' + Object.keys(ad).map(k => LB_AD[k](ad[k])).join(', '), t: i => i.st === s && i[tp] === a, ad });
}
const CAT = { sling: SLINGS, stone: STONES, band: BANDS };
// ---- bichos: z = zona; len/r = cápsula de colisão; v = velocidade; val = R$
const T = {
    bemtevi: { z: 'c', len: 26, r: 9, v: [60, 90], val: 45, cor: ['#7b5a32', '#f4c20d'] }, sabia: { z: 'c', len: 26, r: 9, v: [55, 85], val: 35, cor: ['#6d5a45', '#e0782e'] }, canario: { z: 'c', len: 22, r: 8, v: [70, 100], val: 60, cor: ['#f2c500', '#ffe45c'] }, beijaflor: { z: 'c', len: 16, r: 6, v: [90, 140], val: 120, cor: ['#1b9e5a', '#c2185b'] },
    pombo: { z: 'c', len: 30, r: 10, v: [50, 75], val: 40 }, morcego: { z: 'c', len: 30, r: 9, v: [70, 110], val: 90 }, libelula: { z: 'c', len: 34, r: 6, v: [80, 120], val: 70 }, marimbondo: { z: 'c', len: 20, r: 7, v: [95, 130], val: 80 }
};
const NOMES = { calango: 'Calango', aranha: 'Aranha', besouro: 'Besouro', barata: 'Barata', bemtevi: 'Bem-te-vi', sabia: 'Sabiá', canario: 'Canário', beijaflor: 'Beija-flor', libelula: 'Libélula', baratavoa: 'Barata voadora', marimbondo: 'Marimbondo', rato: 'Rato', sapo: 'Sapo', lacraia: 'Lacraia' };
const ZON = { c: ['bemtevi', 'sabia', 'canario', 'pombo', 'pombo', 'morcego', 'morcego', 'beijaflor', 'libelula', 'marimbondo'] };
// ---- especiais (rar: 1 raro, 2 ultra raro, 3 lendário, 4 pomo, 5 chefe)
const META = 10, RV_T = 10;
const RAR = [['Comuns', '#cfd8dc'], ['Incomuns', '#81c784'], ['Raros', '#4fc3f7'], ['Super raros', '#7c4dff'], ['Ultra raros', '#e040fb'], ['Lendários', '#ff9100']];
// [chave, nome, rar, comprimento, raio, vMin, vMax, valor, vida, cor, barriga, asa, bico, enfeite]
[['tucano', 'Tucano', 1, 32, 10, 70, 95, 250, 2, '#1b1b1f', '#fff8e1', '#111111', '#ff9800', 'bicao'], ['arara', 'Arara-azul', 1, 36, 10, 75, 100, 300, 2, '#1565c0', '#ffca28', '#0d47a1', '#263238', 'cauda'], ['coruja', 'Coruja', 1, 30, 12, 55, 80, 280, 3, '#8d6e63', '#d7ccc8', '#5d4037', '#ffb300', 'coruja'],
 ['flamingo', 'Flamingo', 2, 36, 10, 80, 110, 800, 4, '#f06292', '#f8bbd0', '#d81b60', '#212121', 'pernas'], ['pavao', 'Pavão', 2, 38, 11, 65, 90, 900, 5, '#00897b', '#1e88e5', '#00695c', '#cfd8dc', 'leque'], ['albino', 'Corvo Albino', 2, 32, 10, 110, 140, 1000, 4, '#f5f5f5', '#e0e0e0', '#bdbdbd', '#ef9a9a', 'crista'],
 ['fenix', 'Fênix', 3, 40, 12, 95, 125, 2500, 8, '#ff5722', '#ffd54f', '#e64a19', '#ffecb3', 'fogo'], ['dragao', 'Dragãozinho', 3, 42, 12, 85, 115, 3000, 10, '#2e7d32', '#c5e1a5', '#6a1b9a', '#a5d6a7', 'chifres'], ['trovao', 'Ave do Trovão', 3, 42, 12, 105, 135, 3500, 9, '#283593', '#90caf9', '#fff176', '#ffee58', 'crista'],
 ['pomo', 'Pomo de Ouro', 4, 20, 9, 150, 200, 1500, 1, '#ffc107', '#fff59d', '#fffde7', '#795548', '']]
    .forEach(([k, n, rar, len, r, v0, v1, val, hp, c1, c2, asa, bico, enf]) => { T[k] = { z: 'c', rar, len, r, v: [v0, v1], val, hp, cor: [c1, c2], asa, bico, enf }; NOMES[k] = n; });
Object.assign(NOMES, { pombo: 'Pombo', morcego: 'Morcego' });
const HP0 = { bemtevi: 1, sabia: 1, canario: 1, beijaflor: 1, libelula: 1, pombo: 2, morcego: 2, marimbondo: 2 };
const NOVOS = [ // por raridade: Nome|desenho|cor1|cor2
`Pardal|p|#8d6e63|#d7ccc8,Andorinha|p|#1a237e|#eceff1,Rolinha|p|#a1887f|#d7ccc8,Tico-tico|p|#795548|#ff8a65,Curió|p|#212121|#6d4c41,Coleirinho|p|#546e7a|#fafafa,Joao-de-barro|p|#b5651d|#e0a96d,Sanhaço|p|#5c8fb8|#b3d4ea,Pintassilgo|p|#c6b800|#212121,Cambacica|p|#455a64|#ffee58,Corruíra|p|#8d5a2b|#d7a86e,Tiziu|p|#1c1c2e|#3949ab,Bigodinho|p|#263238|#ffffff,Caga-sebo|p|#689f38|#dce775,Anu-preto|a|#161616|#37474f,Quero-quero|pernas|#90a4ae|#fafafa,Gaivota|a|#eceff1|#cfd8dc,Mosca|mosca|#37474f|#b71c1c,Pernilongo|mosca|#8d8d8d|#424242,Abelha|abelha|#fbc02d|#212121,Borboleta Amarela|borb|#ffee58|#f9a825,Joaninha|joana|#e53935|#111111,Besouro Voador|joana|#2e7d32|#0b2a12`,
`Cardeal|crista|#d32f2f|#ffcdd2,Gralha-azul|a|#1565c0|#0d47a1,Pica-pau|crista|#212121|#e53935,Periquito|cauda|#43a047|#c6ff00,Calopsita|crista|#bdbdbd|#fff176,Maritaca|cauda|#2e7d32|#ef5350,Saíra-sete-cores|a|#00bcd4|#ff9800,Tiê-sangue|a|#c62828|#212121,Martim-pescador|bicao|#0277bd|#ff8a65,Garça|pernas|#fafafa|#eceff1,Pelicano|bicao|#eceff1|#ffe082,Pato-selvagem|a|#2e7d32|#8d6e63,Ganso|pernas|#e0e0e0|#bdbdbd,Gavião-carijó|a|#78909c|#eeeeee,Falcão|a|#6d4c41|#ffe0b2,Morcego-vampiro|morc|#4e0d0d|#7f1d1d,Borboleta-azul|borb|#2979ff|#0d47a1,Borboleta-monarca|borb|#ff8f00|#bf360c,Mariposa|borb|#a1887f|#5d4037,Vagalume|vaga|#3e2723|#eeff41,Avião de Papel|papel|#fafafa|#90a4ae,Bexiga|bexiga|#e53935|#ff8a80,Pipa|pipa|#e53935|#ffeb3b,Guarda-chuva Perdido|guarda|#8e24aa|#ce93d8`,
`Curiango|coruja|#6d5a45|#bcaaa4,Seriema|pernas|#a1887f|#d7ccc8,Condor|a|#212121|#eceff1,Cisne Negro|pernas|#111111|#424242,Tuiuiú|pernas|#fafafa|#d32f2f,Cacatua|crista|#fafafa|#fff59d,Morcego-albino|morc|#eeeeee|#f8bbd0,Avião Teco-teco|aviao|#e53935|#fafafa,Balão de São João|balao|#ff7043|#ffd54f,Balão de Ar Quente|balao|#1e88e5|#ffeb3b,Drone|drone|#37474f|#00e5ff,Helicóptero|heli|#2e7d32|#a5d6a7,Asa-delta|asad|#ff6f00|#1565c0,Paraquedista|paraq|#43a047|#ffee58,Planador|aviao|#eceff1|#29b6f6`,
`Harpia|crista|#455a64|#eceff1,Quetzal|cauda|#00a152|#d50000,Ave-do-paraíso|leque|#ff8f00|#fff59d,Vassoura da Bruxa|bruxa|#4a148c|#76ff03,Avião a Jato|jato|#cfd8dc|#1565c0,Dirigível|dirig|#b0bec5|#e53935,Foguete|foguete|#fafafa|#e53935,Tapete Voador|tapete|#8e24aa|#ffca28,Biplano Antigo|aviao|#ffb300|#5d4037`,
`Disco Voador|ovni|#90a4ae|#76ff03,Satélite|satel|#ffca28|#1976d2,Trenó Voador|treno|#c62828|#ffd54f,Cometa|cometa|#40c4ff|#e1f5fe,Morcego de Cristal|morc|#80deea|#e0f7fa,Coruja das Neves|coruja|#fafafa|#e3f2fd,Borboleta de Ouro|borb|#ffd600|#fff8e1,Águia Dourada|crista|#ffb300|#fff176`,
`Grifo|chifres|#c8a165|#fff3e0,Ave do Arco-íris|cauda|#ff4081|#18ffff,Estrela Cadente|cometa|#ffea00|#ffffff`];
const ASAS = { a: '', crista: 'crista', cauda: 'cauda', bicao: 'bicao', leque: 'leque', pernas: 'pernas', coruja: 'coruja', fogo: 'fogo', chifres: 'chifres' };
// tamanho [comprimento, raio] dos desenhos especiais
const MED = { mosca: [20, 7], abelha: [22, 8], borb: [24, 11], joana: [22, 9], vaga: [22, 8], morc: [30, 9], papel: [34, 8], bexiga: [20, 13], pipa: [28, 13], guarda: [28, 12], aviao: [48, 10], balao: [28, 17], drone: [34, 8], heli: [48, 11], asad: [46, 9], paraq: [28, 17], bruxa: [50, 11], jato: [52, 8], dirig: [54, 14], foguete: [46, 9], tapete: [46, 9], ovni: [44, 10], satel: [50, 9], treno: [50, 11], cometa: [40, 10] };
NOVOS.forEach((lista, rar) => lista.split(',').forEach((txt, j) => {
    const [n, art, c1, c2] = txt.split('|'), k = 'x' + rar + '_' + j, ave = art === 'p' || art in ASAS, [len, r] = MED[art] || (art === 'p' ? [24, 9] : [34, 10]);
    T[k] = { z: 'c', len, r, cor: [c1, c2], pv: [6 + j % 9, 3 + j % 5, 1 + rar % 2 * .5, 3, 40 + (j % 4) * 20] };
    if (art === 'p') T[k].art = 'p'; else if (ave) Object.assign(T[k], { asa: c2, bico: art === 'bicao' ? '#ff9800' : '#ffb300', enf: ASAS[art] }); else T[k].art = art;
    NOMES[k] = n;
}));
// valor, vida e velocidade saem da raridade (os antigos entram na mesma tabela)
const ANTIGOS = [['bemtevi', 'sabia', 'canario', 'pombo', 'morcego', 'libelula', 'marimbondo'], ['beijaflor'], ['tucano', 'arara', 'coruja'], ['flamingo', 'pavao', 'albino'], ['pomo'], ['fenix', 'dragao', 'trovao']];
const TIERS = ANTIGOS.map((a, rar) => [...a, ...Object.keys(T).filter(k => k.startsWith('x' + rar + '_'))]);
TIERS.forEach((l, rar) => l.forEach((k, j) => {
    const d = T[k], novo = k[0] === 'x'; d.rar = rar;
    d.val = [35, 90, 260, 650, 1400, 3500][rar] + (j % 6) * [8, 12, 30, 60, 120, 400][rar];
    d.hp = novo ? [1, 1, 2, 3, 5, 8][rar] + (j % 4 === 3 ? 1 : 0) : (d.hp || HP0[k]);
    if (novo) { const v = [52, 62, 70, 82, 100, 115][rar] + (j % 5) * 7; d.v = [v, v + 28]; }
}));
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
let SV = Object.assign({ money: 0, own: { sling: [0], stone: [0], band: [0] }, eq: { sling: 0, stone: 0, band: 0 }, hits: 0, best: 0, fase: 1, trof: {} }, ls.get('esSave', {}));
const salvar = () => ls.set('esSave', SV);
let G = null, raf = 0, tela = 'menu', aba = 'sling', voltarJogo = false, AC = null;
const R$ = n => 'R$ ' + Math.round(n).toLocaleString('pt-BR');
const stats = () => {
    const s = SLINGS[SV.eq.sling], b = BANDS[SV.eq.band], st = STONES[SV.eq.stone], multi = s.multi || 1, ix = { sl: SV.eq.sling, st: SV.eq.stone, bd: SV.eq.band, multi }, cbs = COMBOS.filter(c => c.t(ix)),
        pr = { burn: st.burn || 0, frz: st.frz || 0, boom: st.boom || 0, chain: st.chain || 0, psn: st.psn || 0, slw: st.slw || 0, hom: st.hom || 0, sp: [], crit: 0, mulx: 1, dmgx: 1, fast: 0, pier: 0 };
    for (const c of cbs) { if (c.pr) Object.assign(pr, c.pr); if (c.ad) for (const k in c.ad) pr[k] = k === 'sp' ? [...new Set([...pr.sp, ...[].concat(c.ad.sp)])] : (k === 'mulx' || k === 'dmgx') ? pr[k] * c.ad[k] : (pr[k] || 0) + c.ad[k]; }
    const rlT = Math.max(-.3, (s.rl || 0) + (b.rl || 0) + (st.rl || 0) + pr.fast);
    return { pow: s.pow * b.pow, pull: 80 * s.pull * b.pull, aim: Math.min(60, s.aim + (b.am || 0)), slow: b.slow, band: b, st, sling: s, multi, pr, combo: cbs[0], combos: cbs, dmg: st.dmg * s.dmg * b.dmg * pr.dmgx, crit: Math.min(.75, (s.crit || 0) + (b.crit || 0) + (st.crit || 0) + pr.crit), cd: Math.max(.08, .5 / (1 + rlT * 1.5)) };
};

const css = document.createElement('style');
css.textContent = `
#telaEstilingue{background:linear-gradient(#29506b,#14283a);align-items:flex-start}
.es-caixa{width:min(520px,100%);margin:auto;color:#fff;display:flex;flex-direction:column;gap:10px;font-family:Verdana,Tahoma,Arial,sans-serif}
.es-caixa h1{margin:2px 0;text-align:center;font-size:26px;color:#ffd54f;text-shadow:2px 2px 0 #7a4b00}
.es-sub{text-align:center;margin:0;color:#cfe3f3;font-size:14px;line-height:1.5}
.es-b{font:inherit;font-size:14px;font-weight:700;color:#fff;border:2px solid #ffd54f;border-radius:12px;padding:10px 8px;cursor:pointer;background:linear-gradient(#e65100,#a33b00);box-shadow:0 4px 0 #5a2100;touch-action:manipulation}
.es-b:active{transform:translateY(3px);box-shadow:0 1px 0 #5a2100}.es-b.sec{background:rgba(0,0,0,.45);border-color:#8aa;box-shadow:none}.es-b.big{font-size:18px;padding:14px;background:linear-gradient(#43a047,#1b5e20);box-shadow:0 4px 0 #0c3a10}
.es-b:disabled{opacity:.5}
.es-topo{display:flex;align-items:center;gap:8px;justify-content:space-between}.es-topo span{background:rgba(0,0,0,.5);border-radius:10px;padding:7px 10px;font-weight:700;font-size:14px}
.es-din{color:#9be37f}
.es-moldura{border:4px solid #3e2a14;border-radius:10px;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.6);align-self:center;width:min(100%,calc((100vh - 170px) * .5625));min-width:250px;line-height:0;background:#000}
.es-tab{width:100%;aspect-ratio:${W}/${H};display:block;touch-action:none}
.es-res{background:rgba(0,0,0,.45);border:2px solid #ffd54f;border-radius:14px;padding:14px;text-align:center;line-height:1.8}.es-res b{font-size:22px;color:#9be37f}
.es-abas{display:flex;gap:6px}.es-abas .es-b{flex:1;font-size:12px;padding:9px 2px}.es-abas .es-b.on{background:linear-gradient(#ffd54f,#ffb300);color:#222;border-color:#fff}
.es-item{display:flex;gap:10px;align-items:center;background:rgba(0,0,0,.4);border:2px solid #456;border-radius:12px;padding:10px}.es-item.eq{border-color:#9be37f;background:rgba(40,120,50,.35)}
.es-item .ic{font-size:30px;width:42px;text-align:center}.es-item .tx{flex:1;font-size:13px;line-height:1.4}.es-item .tx b{font-size:15px;color:#ffd54f}
.es-item .es-b{min-width:98px;font-size:13px}
.es-lista{display:flex;flex-direction:column;gap:8px}
#telaEstilingue.es-fixa{overflow:hidden}#telaEstilingue.es-fixa .es-caixa{height:100%;margin:0 auto;gap:8px}#telaEstilingue.es-fixa .es-caixa>*{flex-shrink:0}#telaEstilingue.es-fixa .es-caixa>.es-lista{flex:1 1 0;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-bottom:10px}
.es-grade{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.es-trof{background:rgba(0,0,0,.4);border:2px solid;border-radius:10px;padding:6px 2px;text-align:center;font-size:11px}.es-trof canvas{width:90px;max-width:100%;display:block;margin:auto}.es-trof canvas.oculto{filter:brightness(0);opacity:.45}`;
document.head.appendChild(css);
const ov = document.createElement('div'); ov.id = 'telaEstilingue'; ov.className = 'tela-overlay escondido';
ov.innerHTML = '<div class="es-caixa" id="esCaixa"></div>'; document.body.appendChild(ov);
if (typeof TELAS !== 'undefined' && !TELAS.includes('telaEstilingue')) TELAS.push('telaEstilingue');
const box = $('esCaixa');

function tom(f, d = .08, v = .05, t = 'triangle', f2) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; if (f2) o.frequency.exponentialRampToValueAtTime(f2, AC.currentTime + d); o.type = t; g.gain.value = v; o.connect(g); g.connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d); o.stop(AC.currentTime + d); } catch (e) {} }
function parar() { ov.classList.remove('es-fixa'); cancelAnimationFrame(raf); raf = 0; if (G) G.on = false; }

// ------------------------------------------------ telas
function menu() {
    parar(); G = null; voltarJogo = false; tela = 'menu'; salvar();
    box.innerHTML = `<div class="es-topo"><button type="button" class="es-b sec" data-a="hub"><i class="fas fa-arrow-left"></i> Menu</button><span class="es-din">${R$(SV.money)}</span></div>
    <h1>🎯 ESTILINGUE</h1><p class="es-sub" style="font-size:11px">versão 5</p><p class="es-sub">Pássaros, pombos, morcegos e outros bichos voadores cruzam o céu. Puxe o elástico, solte a pedra e ganhe dinheiro! Cabeçada vale mais, e acertos em sequência rendem bônus. Mas atenção: errar o tiro custa dinheiro! Os bichos se assustam e desviam quando a pedra passa perto! Procure os bichos dourados (valem x5). Gaste na loja para melhorar o estilingue, as pedras e os elásticos.</p>
    <div class="es-res">Fase atual: <b>${SV.fase}</b><br>Fase de ${ROUND / 60} min; no fim vem o chefe gigante<br>${META} abates seguidos = revoada<br>🏆 Melhor rodada: <b>${R$(SV.best)}</b><br>🎯 Bichos acertados: ${SV.hits}</div>
    <button type="button" class="es-b big" data-a="jogar">▶ Jogar fase ${SV.fase}</button><button type="button" class="es-b" data-a="loja">🛒 Loja</button><button type="button" class="es-b" data-a="trofeus">🏆 Conquistas</button>${SV.fase > 1 ? '<button type="button" class="es-b sec" data-a="zerar">↺ Recomeçar da fase 1</button>' : ''}
    <p class="es-sub">Arraste na tela para trás (como num estilingue de verdade) e solte. Segure para ver a mira de rastro: estilingues e elásticos melhores mostram um rastro maior. Elites 💪 aguentam vários tiros. No chefe 👑, só o ponto vermelho tira vida.</p>`;
}
const ICO = { sling: ['🪵', '🌿', '🔩', '⚙️', '🔱', '🎆'], stone: ['🪨', '⚪', '⬛', '🔘', '🔥', '🧊', '💣', '🟡', '⚡'], band: ['〰️', '🟧', '🔷', '🟣', '🌩️'] }, POOL = { sling: ['🪵', '🌿', '🔩', '⚙️', '🛠️', '🏹', '⚔️', '🎯'], band: ['〰️', '🟧', '🔷', '🟣', '🧵', '🎗️', '🌀', '🔶'] };
const icone = (k, i) => { if (ICO[k][i]) return ICO[k][i]; const x = CAT[k][i]; if (k === 'stone') return x.burn ? '🔥' : x.frz ? '🧊' : x.boom ? '💣' : x.chain ? '⚡' : x.psn ? '☠️' : x.slw ? '🐌' : x.hom ? '🧲' : x.mul > 2 ? '🟡' : x.pierce ? '🔘' : x.crit ? '💎' : '🪨'; return POOL[k][i % POOL[k].length]; };
let lojaAba = '';
function loja() {
    const ant = box.querySelector('.es-lista'), rolo = ant && tela === 'loja' && lojaAba === aba ? ant.scrollTop : 0; lojaAba = aba;
    parar(); tela = 'loja'; const e = SV.eq, own = SV.own, S = stats();
    const abas = [['sling', '🪵 Estilingues'], ['stone', '🪨 Pedras'], ['band', '🚀 Elásticos'], ['combo', '✨ Combos'], ['trofeus', '🏆 Conquistas']].map(([k, n]) => `<button type="button" class="es-b${aba === k ? ' on' : ' sec'}" data-a="aba" data-v="${k}">${n}</button>`).join('');
    const resumo = `<p class="es-sub">💥 Dano x${r2(S.dmg)} · ⏱ tiro a cada ${S.cd.toFixed(2)}s · 🎯 mira ${S.aim} · 💢 crítico ${Math.round(S.crit * 100)}% · ✨ combos ativos: ${S.combos.length}</p>`;
    const lista = aba === 'combo' ? [...COMBOS].sort((x, y) => S.combos.includes(y) - S.combos.includes(x)).map(c => { const on = S.combos.includes(c); return `<div class="es-item${on ? ' eq' : ''}"><div class="ic">✨</div><div class="tx"><b>${c.n}</b><br>${c.d}</div><button type="button" class="es-b sec" disabled>${on ? 'Ativo' : 'Combine'}</button></div>`; }).join('') : CAT[aba].map((it, i) => i).sort((x, y) => CAT[aba][x].p - CAT[aba][y].p || x - y).map(i => {
        const it = CAT[aba][i], tem = own[aba].includes(i), eqp = e[aba] === i, btn = eqp ? '<button type="button" class="es-b sec" disabled>Equipado</button>' : tem ? `<button type="button" class="es-b" data-a="eq" data-i="${i}">Equipar</button>` : `<button type="button" class="es-b" data-a="comp" data-i="${i}" ${SV.money < it.p ? 'disabled' : ''}>${R$(it.p)}</button>`;
        return `<div class="es-item${eqp ? ' eq' : ''}"><div class="ic">${aba === 'sling' ? `<canvas data-s="${i}" width="84" height="132" style="width:42px"></canvas>` : icone(aba, i)}</div><div class="tx"><b>${it.n}</b><br>${it.d ? it.d + '<br>' : ''}<small style="opacity:.85">${descr(it, aba)}</small></div>${btn}</div>`;
    }).join('');
    box.innerHTML = `<div class="es-topo"><button type="button" class="es-b sec" data-a="${voltarJogo ? 'retomar' : 'menu'}"><i class="fas fa-arrow-left"></i> ${voltarJogo ? 'Voltar ao jogo' : 'Voltar'}</button><span class="es-din">${R$(SV.money)}</span></div>
    <h1>🛒 LOJA</h1>${resumo}<div class="es-abas">${abas}</div><div class="es-lista">${lista}</div>`;
    ov.classList.add('es-fixa'); const nl = box.querySelector('.es-lista'); if (nl) nl.scrollTop = rolo;
    box.querySelectorAll('canvas[data-s]').forEach(cv => { const c = cv.getContext('2d'); c.setTransform(.82, 0, 0, .82, 42 - AX * .82, 66 - (AY + 14) * .82); forquilha(c, +cv.dataset.s); });
}
function sala() {
    parar(); if (!voltarJogo) G = null; tela = 'trofeus';
    const card = (k, rar) => { const n = SV.trof[k] || 0; return `<div class="es-trof" style="border-color:${n ? RAR[rar][1] : '#456'}"><canvas data-k="${k}" width="180" height="128"${n ? '' : ' class="oculto"'}></canvas><b>${n ? NOMES[k] : '???'}</b><br>${n ? '× ' + n : 'não abatido'}</div>`; };
    const keys = TIERS.flat(), tem = keys.filter(k => SV.trof[k]).length;
    box.innerHTML = `<div class="es-topo"><button type="button" class="es-b sec" data-a="${voltarJogo ? 'retomar' : 'menu'}"><i class="fas fa-arrow-left"></i> Voltar</button><span>${tem + CHEFES.filter((x, i) => SV.trof['b' + i]).length}/${keys.length + CHEFES.length}</span></div><h1>🏆 CONQUISTAS</h1>`
        + RAR.map(([nome, cor], r) => `<h3 style="margin:4px 0;color:${cor}">${nome} (${TIERS[r].filter(k => SV.trof[k]).length}/${TIERS[r].length})</h3><div class="es-grade">${TIERS[r].map(k => card(k, r)).join('')}</div>`).join('')
        + `<h3 style="margin:4px 0;color:#ff5252">Chefes gigantes (${CHEFES.filter((x, i) => SV.trof['b' + i]).length}/${CHEFES.length})</h3><div class="es-grade">${CHEFES.map((ch, i) => { const n = SV.trof['b' + i] || 0; return `<div class="es-trof" style="border-color:${n ? '#ff5252' : '#456'}"><canvas data-b="${i}" width="180" height="128"${n ? '' : ' class="oculto"'}></canvas><b>${n ? ch.n : '???'}</b><br>${n ? '× ' + n : 'fase ' + (i + 1)}</div>`; }).join('')}</div>`
        + `<div class="es-res">💪 Elites: ${SV.trof._elite || 0} · ⭐ Dourados: ${SV.trof._dourado || 0}</div>`;
    box.querySelectorAll('canvas[data-b]').forEach(cv => { const c = cv.getContext('2d'); c.setTransform(.55, 0, 0, .55, 90, 66); CHEFES[+cv.dataset.b].d(c, 0); });
    box.querySelectorAll('canvas[data-k]').forEach(cv => { const c = cv.getContext('2d'), d = T[cv.dataset.k]; c.setTransform(2, 0, 0, 2, 0, 0); desenharBicho(c, { tipo: cv.dataset.k, d, z: 'c', x: 45, y: 36, dir: 1, ang: 0, age: .1, sc: Math.min(1.2, 52 / (d.len * 1.22 + 14)) }, false, 1); });
}
function jogar() { parar(); voltarJogo = false; tela = 'jogo'; const st = stats(); G = { fase: SV.fase || 1, seq: 0, rv: 0, rvP: 0, chefe: null, cr: [], pd: [], fx: [], ev: [], cmp: [], sc: {}, chuva: 0, vento: 0, aur: 0, pull: null, frz: { g: 0, m: 0, c: 0 }, recMax: 2, band: { x: AX, y: AY, vx: 0, vy: 0 }, t: 0, tempo: ROUND, spawn: { c: .5 }, streak: 0, ganho: 0, acertos: 0, pausa: false, fim: false, on: true, ult: 0, rec: 0, nuvens: Array.from({ length: 5 }, (_, i) => ({ x: i * 80, y: 30 + Math.random() * 110, s: .7 + Math.random() * .8 })), st }; for (let i = 0; i < 6; i++) spawn('c', true); montar(); G.ult = performance.now(); raf = requestAnimationFrame(loop); }
function retomar() { voltarJogo = false; tela = 'jogo'; G.st = stats(); G.pausa = false; G.on = true; montar(); G.ult = performance.now(); raf = requestAnimationFrame(loop); }
function montar() {
    ov.classList.remove('es-fixa');
    box.innerHTML = `<div class="es-topo"><button type="button" class="es-b sec" data-a="sair">✕</button><span class="es-din" id="esDin">${R$(G.ganho)}</span><span id="esTempo">⏱ ${fmt(G.tempo)}</span><button type="button" class="es-b sec" data-a="lojaJ">🛒</button><button type="button" class="es-b sec" data-a="trofJ">🏆</button></div>
    <div class="es-moldura"><canvas id="esTab" class="es-tab" width="${W * 2}" height="${H * 2}"></canvas></div>`;
    const cv = $('esTab'), pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); if (G.pausa || G.fim || G.rec > 0) return; const p = pos(e);
        try { cv.setPointerCapture(e.pointerId); } catch (x) {} G.pid = e.pointerId; puxar(p); });
    cv.addEventListener('pointermove', e => { if (G.pull && e.pointerId === G.pid) puxar(pos(e)); });
    const solta = e => { if (G && G.pull && e.pointerId === G.pid) soltar(); };
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, solta));
}
const camada = s => { const d = s.vida * 520; return d < 230 ? 'g' : d < 600 ? 'm' : 'c'; };
const esc = s => 1;
const fmt = s => { s = Math.ceil(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

// ------------------------------------------------ estilingue
function puxar(p) {
    let dx = p.x - AX, dy = p.y - AY, d = Math.hypot(dx, dy), m = G.st.pull;
    if (d > m) { dx *= m / d; dy *= m / d; d = m; }
    let x = AX + dx, y = AY + dy; x = Math.max(10, Math.min(W - 10, x)); y = Math.max(AY - 30, Math.min(H - 12, y));
    G.pull = { x, y }; G.band.x = x; G.band.y = y; G.band.vx = G.band.vy = 0;
}
function disparos(p, dx, dy) {
    const s = G.st, k = K * s.pow, m = s.multi, out = [], d = Math.hypot(dx, dy) || 1;
    for (let i = 0; i < m; i++) {
        const off = i - (m - 1) / 2; let vx = dx * k, vy = dy * k, x = p.x, y = p.y;
        if (s.sling.fan) { const a = off * .17, ca = Math.cos(a), sa = Math.sin(a), nx = vx * ca - vy * sa; vy = vx * sa + vy * ca; vx = nx; } else if (m > 1) { x += -dy / d * off * 16; y += dx / d * off * 16; }
        out.push({ x, y, vx, vy });
    }
    return out;
}
function soltar() {
    const p = G.pull; G.pull = null; const dx = AX - p.x, dy = AY - p.y, d = Math.hypot(dx, dy);
    G.band.vx = dx * 18; G.band.vy = dy * 18; G.band.snap = .35;
    if (d < 14) return; const s = G.st, sh = { n: s.multi, hit: false };
    for (const q of disparos(p, dx, dy)) G.pd.push({ x: q.x, y: q.y, vx: q.vx, vy: q.vy, r: s.st.r, drag: s.st.drag * .4, st: s.st, pr: s.pr, sh, tp: [], hits: 0, pier: (s.st.pierce || 0) + (s.pr.pier || 0), vida: 0, solo: 0, ang: 0 });
    G.rec = s.cd; // tiro rápido: tempo de recarga até poder puxar de novo
    tom(180 + d * 2, .14, .06, 'triangle', 520);
}
function falha() {
    const loss = Math.round(MISS * G.st.st.mul / 5) * 5, pg = Math.min(loss, SV.money); SV.money -= pg; G.ganho -= pg; G.streak = 0; G.seq = 0; salvar();
    G.fx.push({ k: 't', x: AX, y: AY - 70, t: 1, txt: 'Errou! −' + R$(pg), c: '#ff8a80' }); tom(150, .18, .06, 'sawtooth', 90);
    const e = $('esDin'); if (e) e.textContent = R$(G.ganho);
}

// ------------------------------------------------ bichos
function spawn(z, inicio, forcado, rv) {
    const tipo = forcado || sorteia(inicio), d = T[tipo], v = d.v[0] + Math.random() * (d.v[1] - d.v[0]);
    let dir = Math.random() < .5 ? 1 : -1; 
    let x = inicio ? 60 + Math.random() * (W - 40) : (dir > 0 ? -50 : W + 50), y;
    
    if (z === 'm') y = [285, 325, 365][Math.floor(Math.random() * 3)]; else if (z === 'c') y = 70 + Math.random() * 330; else y = 232 + Math.random() * 4;
    const o = { tipo, z, d, x, y, y0: y, by: y, ty: y, dir, v, ph: Math.random() * 6.28, age: Math.random() * 5, st: 'v', vx: 0, vy: 0, ang: 0, wv: 0, par: Math.random() * 2, hop: 0, landY: 540 + Math.random() * 50 };
    o.sc = 1.15; o.hp = o.hp0 = d.hp || 1; o.vm = 1; o.v *= 1 + Math.min(.5, (G.fase - 1) * .05);
    if (d.rar >= 4 && !rv) o.voltas = 2; if (tipo === 'pomo') { o.voltas = 3; o.sc = 1; }
    if (rv) { o.rv = 1; o.hp = o.hp0 = 1; o.sc = .9; o.dir = rv; o.x = rv > 0 ? -20 - Math.random() * 60 : W + 20 + Math.random() * 60; o.y = o.by = o.ty = 50 + Math.random() * 350; o.v = 130 + Math.random() * 90; }
    if (!inicio && !forcado && d.rar < 2) { const r = Math.random(); if (r < .15) { o.elite = 1; o.sc = 1.4; o.hp = o.hp0 = Math.ceil(o.hp * 2.5); o.vm = 3; } else if (r < .22) { o.gold = true; o.v *= 1.3; } }
    G.cr.push(o);
    if (d.rar >= 2 && !rv) aviso(['', '', '✨ RARO: ', '🔮 SUPER RARO: ', '💎 ULTRA RARO: ', '🔥 LENDÁRIO: '][d.rar] + NOMES[tipo] + '!', RAR[d.rar][1], d.rar > 2 ? 1.8 : 1);
}
function aviso(txt, c, t = 1.8) { G.fx.push({ k: 't', x: W / 2, y: 110 + (G.fx.filter(f => f.k === 't' && f.x === W / 2).length % 3) * 24, t, txt, c }); if (t > 1) tom(700, .25, .05, 'triangle', 1400); }
const pega = l => l[Math.floor(Math.random() * l.length)];
function sorteia(inicio) { // comum 58% · incomum 25% · raro 10% · super 4,5% · ultra 1,9% · lendário 0,6% (raros sobem um pouco a cada fase)
    if (inicio) return pega(TIERS[0]); if (G.chefe) return pega(TIERS[Math.random() < .75 ? 0 : 1]);
    const r = Math.random(), b = 1 + Math.min(1, (G.fase - 1) * .08), rar = r < .006 * b ? 5 : r < .025 * b ? 4 : r < .07 * b ? 3 : r < .17 * b ? 2 : r < .42 ? 1 : 0;
    return pega(TIERS[rar]);
}
const PV = { bemtevi: [9, 5, 1.2, 2.5, 45], sabia: [9, 5, 1.2, 2.5, 45], canario: [11, 5, 1, 2, 55], pombo: [7, 4, 2, 4, 28], morcego: [16, 9, .3, .8, 150], beijaflor: [30, 2, .4, 1.1, 110], libelula: [24, 2, .4, 1.2, 100], marimbondo: [22, 8, .3, .8, 120], tucano: [9, 6, 1.2, 2.5, 60], arara: [8, 7, 1.5, 3, 60], coruja: [6, 4, 2, 3.5, 35], flamingo: [6, 6, 1.5, 3, 55], pavao: [7, 5, 1.5, 3, 45], albino: [13, 6, .6, 1.4, 110], fenix: [10, 9, .8, 1.6, 130], dragao: [8, 10, .8, 1.8, 110], trovao: [16, 8, .4, 1, 170], pomo: [22, 9, .25, .6, 260], urubu: [4, 4, 1.5, 3, 40], gaviao: [6, 5, 1, 2, 70], morcegao: [8, 8, .8, 1.6, 80] };
function mover(o, dt) {
    if (G.frz[o.z] > 0) return;
    const P = o.d.pv || PV[o.tipo], sp = o.v * (o.scare > 0 ? 1.8 : 1) * (o.slw > 0 ? .4 : 1) * (G.chuva > 0 ? .5 : 1) * (G.vento > 0 ? 1.25 : 1); o.age += dt;
    if (G.vento > 0) { o.cf = (o.cf || 0) - dt; if (o.cf <= 0) { o.cf = .3 + Math.random() * .5; if (Math.random() < .5) o.dir *= -1; o.ty = 40 + Math.random() * 390; o.par = .2; } } if (o.slw > 0) o.slw -= dt; o.scare = Math.max(0, (o.scare || 0) - dt);
    o.par -= dt; if (o.par < 0) { o.par = P[2] + Math.random() * (P[3] - P[2]); o.ty = 60 + Math.random() * 340; if (o.tipo === 'beijaflor') o.pausa = !o.pausa; }
    const want = Math.max(-P[4], Math.min(P[4], (o.ty - o.by) * 1.6)); o.vy += (want - o.vy) * Math.min(1, dt * 4);
    o.by = Math.max(40, Math.min(430, o.by + o.vy * dt));
    if (!(o.tipo === 'beijaflor' && o.pausa && !(o.scare > 0))) o.x += o.dir * sp * dt;
    o.y = o.by + Math.sin(o.age * P[0] + o.ph) * P[1];
    if ((o.dir > 0 && o.x > W + 70) || (o.dir < 0 && o.x < -70)) { if (o.voltas > 0) { o.voltas--; o.dir *= -1; } else o.st = 'fora'; }
}
function nocaute(o, s, ponto) {
    const forca = s.st.knock; o.st = 'ko'; o.src = s; for (let i = 0; i < 8; i++) G.fx.push({ k: 'tr', x: o.x + (Math.random() - .5) * 14, y: o.y + (Math.random() - .5) * 10, t: .9 + Math.random() * .5, r: 3.5, vy: 35 + Math.random() * 25, c: o.d.cor ? o.d.cor[0] : (o.tipo === 'morcego' ? '#4a3560' : '#c5cbd3') }); o.vx = s.vx * .22 * forca / (1 + o.d.r / 20); o.vy = Math.min(-90, s.vy * .12 * forca - 90); o.wv = (Math.random() < .5 ? -1 : 1) * (6 + Math.random() * 6); o.tko = 0;
    for (let i = 0; i < 7; i++) G.fx.push({ k: 'p', x: ponto.x, y: ponto.y, vx: (Math.random() - .5) * 220 + s.vx * .1, vy: -Math.random() * 160, t: .5 + Math.random() * .3, c: o.z === 'c' ? '#fff' : '#d7b98a' });
}
function acerto(o, s, sec) { // sec: 1 = área/raio, 2 = dominó, 3 = veneno
    const dir = o.dir, frente = (s.x - o.x) * dir, cab = !sec && frente > o.d.len * .18, bonus = cab ? 1.5 : 1, S = G.st;
    let dm = S.dmg * (sec === 3 ? .35 : sec === 2 ? .8 : sec ? .7 : cab ? 1.25 : 1), crit = false;
    if (sec !== 3 && Math.random() < S.crit) { dm *= 2; crit = true; }
    o.hp -= dm; o.flash = .22; s.sh.hit = true; if (sec !== 3) G.streak++;
    if (o.hp > .001) { // bicho resistiu: perde vida, paga um trocado e foge assustado
        const chip = Math.max(5, Math.round(o.d.val * o.vm * .12 * s.st.mul / 5) * 5); G.ganho += chip; SV.money += chip; salvar(); o.scare = Math.max(o.scare || 0, .4);
        G.fx.push({ k: 't', x: o.x, y: o.y - 24, t: 1, txt: (crit ? '💢 CRÍTICO! ' : '') + (cab ? '🎯 ' : '') + '-' + (Math.round(dm * 10) / 10) + ' (+' + R$(chip) + ')', c: crit ? '#ffab40' : '#fff59d' });
        if (!sec) { G.fx.push({ k: 'ex', x: s.x, y: s.y, t: .5, R: 20, c: '#ffffff' }); G.hs = .06; tom(420, .08, .05, 'square'); efeitos(s, o); }
        const e = $('esDin'); if (e) e.textContent = R$(G.ganho); return;
    }
    const comb = 1 + .1 * Math.max(0, Math.min(G.streak - 1, 10)), val = Math.round(o.d.val * o.vm * (o.gold ? 5 : 1) * s.st.mul * s.pr.mulx * (G.aur > 0 ? 2 : 1) * bonus * comb / 5) * 5;
    G.ganho += val; SV.money += val; SV.hits++; G.acertos++; if (!o.rv && ++G.seq % META === 0) G.rvP = 1; recorde();
    for (const k of [o.tipo, o.elite && '_elite', o.boss && !o.d.rar && '_gigante', o.gold && '_dourado']) if (k) SV.trof[k] = (SV.trof[k] || 0) + 1; salvar();
    G.fx.push({ k: 't', x: o.x, y: o.y - 24, t: 1.3, txt: (o.boss ? '👑 CHEFE! ' : o.elite ? '💪 ELITE! ' : '') + (o.gold ? '⭐ DOURADO! ' : '') + (sec === 2 ? '💥 DOMINÓ! ' : '') + (sec === 3 ? '☠ ' : '') + (crit ? '💢 ' : '') + (cab ? '🎯 CABEÇA! ' : '') + '+' + R$(val) + (G.streak > 1 ? ` x${G.streak}` : ''), c: cab ? '#ffd54f' : '#9be37f' });
    nocaute(o, s, sec ? { x: o.x, y: o.y } : { x: s.x, y: s.y }); if (!sec) { tom(cab ? 880 : 640, .12, .06, 'square'); setTimeout(() => tom(1040, .14, .05, 'triangle'), 70); }
    const e = $('esDin'); if (e) e.textContent = R$(G.ganho);
    if (!sec) { G.fx.push({ k: 'ex', x: s.x, y: s.y, t: .5, R: 26, c: '#ffffff' }); G.hs = .09; G.shake = Math.max(G.shake || 0, cab ? .5 : .3); efeitos(s, o); }
}
function efeitos(s, o) {
    const pr = s.pr, perto = r => G.cr.filter(q => q !== o && q.st === 'v' && Math.hypot(q.x - o.x, q.y - o.y) <= r);
    if (o.st === 'v') { if (pr.psn) { o.psn = { t: pr.psn, tk: .5, s }; G.fx.push({ k: 't', x: o.x, y: o.y - 46, t: 1, txt: '☠ Envenenado!', c: '#b2ff59' }); } if (pr.slw) [o, ...perto(90)].forEach(q => q.slw = pr.slw); }
    if (pr.burn) { G.fx.push({ k: 'ex', x: o.x, y: o.y, t: .45, R: pr.burn, c: '#ff7a18' }); perto(pr.burn).forEach(q => acerto(q, s, 1)); }
    if (pr.boom) { G.shake = .9; G.fx.push({ k: 'ex', x: o.x, y: o.y, t: .5, R: pr.boom, c: '#ffd54f' }); perto(pr.boom).forEach(q => acerto(q, s, 1)); tom(90, .3, .08, 'sawtooth', 40); }
    if (pr.frz) { (pr.frzAll ? ['g', 'm', 'c'] : [o.z]).forEach(l => G.frz[l] = Math.max(G.frz[l], pr.frz)); G.fx.push({ k: 't', x: o.x, y: o.y - 46, t: 1, txt: '❄ Congelado!', c: '#b3e5fc' }); }
    if (pr.sp && pr.sp.length) pr.sp.forEach(id => especial(id, s, o));
    if (pr.chain) { let cur = o; for (let i = 0; i < pr.chain; i++) { let b = null, bd = 160; for (const q of G.cr) { if (q.st !== 'v') continue; const d = Math.hypot(q.x - cur.x, q.y - cur.y); if (d < bd) { bd = d; b = q; } } if (!b) break; G.fx.push({ k: 'zap', x: cur.x, y: cur.y, x2: b.x, y2: b.y, t: .3 }); acerto(b, s, 1); cur = b; } }
}

function especial(id, s, o) {
    if ((G.sc[id] || 0) > G.t || Math.random() > .8) return; G.sc[id] = G.t + SPCD[id];
    const V = () => G.cr.filter(q => q.st === 'v'), ev = (t, f) => G.ev.push({ t, f }), hit = q => { if (q.st === 'v') acerto(q, s, 1); }, X = o.x, Y = o.y;
    aviso(SPECIALS[id][1] + ' ' + SPECIALS[id][0] + '!', '#ea80fc', 1);
    if (id === 'bn') { G.cmp.push({ k: 'bn', x: X, y: Y, t: 3, R: 120 }); ev(3, () => { G.fx.push({ k: 'ex', x: X, y: Y, t: .5, R: 80, c: '#7c4dff' }); G.shake = .9; V().filter(q => Math.hypot(q.x - X, q.y - Y) < 70).forEach(hit); }); }
    else if (id === 'raio') for (let i = 0; i < 3; i++) ev(i * .18, () => { const v = V(); if (!v.length) return; const q = pega(v); G.fx.push({ k: 'zap', x: q.x + (Math.random() - .5) * 30, y: 0, x2: q.x, y2: q.y, t: .3 }, { k: 'ex', x: q.x, y: q.y, t: .4, R: 30, c: '#fff59d' }); G.shake = .4; hit(q); });
    else if (id === 'esp') G.cmp.push({ k: 'esp', x: X, y: Y, t: 2, R: 90, tk: 0, s });
    else if (id === 'est') { const f = () => G.cmp.push({ k: 'est', x: X, y: Y, t: .9, T: .9, m: 150, R: 0, h: new Set(), s }); f(); ev(.45, f); }
    else if (id === 'vento') G.vento = 4;
    else if (id === 'chuva') G.chuva = 6;
    else if (id === 'mete') for (let i = 0; i < 3; i++) ev(.2 + i * .3, () => { const v = V(), q = v.length ? pega(v) : { x: 40 + Math.random() * 280, y: 120 + Math.random() * 200 }, x = q.x, y = q.y; G.fx.push({ k: 'met', x, y, t: .3, T: .3 }); ev(.3, () => { G.fx.push({ k: 'ex', x, y, t: .5, R: 55, c: '#ff9800' }); G.shake = .7; V().filter(r => Math.hypot(r.x - x, r.y - y) < 55).forEach(hit); }); });
    else if (id === 'laser') { G.fx.push({ k: 'las', x: X, y: Y, t: .45 }); G.shake = .5; V().filter(q => Math.abs(q.y - Y) < 17 || Math.abs(q.x - X) < 17).forEach(hit); }
    else if (id === 'aur') G.aur = 6;
    else if (id === 'eco') { const v = V().filter(q => q !== o && Math.hypot(q.x - X, q.y - Y) < 120); if (v.length) { const q = pega(v); [.3, .6].forEach(t => ev(t, () => { G.fx.push({ k: 'ex', x: q.x, y: q.y, t: .4, R: 24, c: '#b2ebf2' }); hit(q); })); } }
    else if (id === 'enx') for (let i = 0; i < 4; i++) ev(.1 + i * .15, () => { const v = V(); if (!v.length) return; const q = pega(v); G.fx.push({ k: 'bee', x: X, y: Y, x2: q.x, y2: q.y, t: .35, T: .35 }); ev(.35, () => hit(q)); });
}
function camposEv(dt) {
    G.chuva = Math.max(0, G.chuva - dt); G.vento = Math.max(0, G.vento - dt); G.aur = Math.max(0, G.aur - dt);
    const due = []; G.ev = G.ev.filter(e => (e.t -= dt) > 0 || (due.push(e), false)); due.forEach(e => e.f());
    for (const f of G.cmp) { f.t -= dt; const V = G.cr.filter(q => q.st === 'v');
        if (f.k === 'bn') V.forEach(q => { const d = Math.hypot(q.x - f.x, q.y - f.y); if (d < f.R) { const k = Math.min(1, dt * (2.4 - d / f.R)); q.x += (f.x - q.x) * k; q.by += (f.y - q.by) * k; } });
        else if (f.k === 'esp') { f.tk -= dt; if (f.tk <= 0) { f.tk = .14; const c = V.filter(q => Math.abs(q.x - f.x) < f.R), q = c.length ? pega(c) : null; G.fx.push({ k: 'sp', x: q ? q.x : f.x + (Math.random() - .5) * f.R * 2, y2: q ? q.y : 80 + Math.random() * 300, t: .3, T: .3 }); if (q) G.ev.push({ t: .3, f: () => { if (q.st === 'v') acerto(q, f.s, 1); } }); } }
        else if (f.k === 'est') { f.R = f.m * (1 - f.t / f.T); V.forEach(q => { if (!f.h.has(q) && Math.hypot(q.x - f.x, q.y - f.y) <= f.R) { f.h.add(q); acerto(q, f.s, 1); } }); } }
    G.cmp = G.cmp.filter(f => f.t > 0);
}
function clima(c) {
    if (G.chuva > 0) { c.fillStyle = 'rgba(20,40,80,.28)'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(180,210,255,.6)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 70; i++) { const x = (i * 53 + G.t * 60) % W, y = (i * 97 + G.t * 540) % H; c.moveTo(x, y); c.lineTo(x - 4, y + 14); } c.stroke(); }
    if (G.vento > 0) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 14; i++) { const y = (i * 61) % 440 + 20, x = ((i * 83 + G.t * 380 * (i % 2 ? 1 : -1)) % (W + 120) + W + 120) % (W + 120) - 60; c.moveTo(x, y); c.bezierCurveTo(x + 20, y - 8, x + 40, y + 8, x + 60, y); } c.stroke(); }
    if (G.aur > 0) { const g = c.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, 'rgba(0,255,170,' + (.3 + .1 * Math.sin(G.t * 3)) + ')'); g.addColorStop(.5, 'rgba(170,80,255,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 200); }
    for (const f of G.cmp) {
        if (f.k === 'bn') { const a = Math.min(1, f.t * 2); c.globalAlpha = a; E(c, f.x, f.y, 34, 34, 'rgba(124,77,255,.35)'); E(c, f.x, f.y, 22, 22, '#000'); c.strokeStyle = '#b388ff'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(f.x, f.y, 26 + i * 12 + Math.sin(G.t * 6 + i) * 3, G.t * 5 + i * 2.1, G.t * 5 + i * 2.1 + 2); c.stroke(); } c.globalAlpha = 1; }
        else if (f.k === 'esp') { c.globalAlpha = .12; c.fillStyle = '#c5e1a5'; c.fillRect(f.x - f.R, 0, f.R * 2, 440); c.globalAlpha = 1; }
        else if (f.k === 'est') { c.globalAlpha = Math.max(0, f.t / f.T); c.strokeStyle = '#ffd54f'; c.lineWidth = 3; c.beginPath(); c.arc(f.x, f.y, f.R, 0, 6.3); c.stroke(); c.font = '18px Arial'; c.textAlign = 'center'; for (let i = 0; i < 8; i++) { const a = i * .785 + f.R * .02; c.fillText('★', f.x + Math.cos(a) * f.R, f.y + Math.sin(a) * f.R + 6); } c.globalAlpha = 1; }
    }
}
// ------------------------------------------------ simulação
function loop(t) {
    if (!G || !G.on) return; raf = requestAnimationFrame(loop);
    const dt = Math.min(.04, (t - G.ult) / 1000); G.ult = t;
    if (!G.pausa && !G.fim) passo(dt); desenhar();
}
function passo(dtReal) {
    G.hs = Math.max(0, (G.hs || 0) - dtReal); G.shake = Math.max(0, (G.shake || 0) - dtReal * 2); const dt = dtReal * (G.pull ? G.st.slow : 1) * (G.hs > 0 ? .2 : 1); G.t += dt;
    if (!G.chefe) G.tempo -= dtReal; const et = $('esTempo'); if (et) et.textContent = G.chefe ? '👑 CHEFE' : '⏱ ' + fmt(Math.max(0, G.tempo));
    G.rec = Math.max(0, G.rec - dtReal); for (const k in G.frz) G.frz[k] = Math.max(0, G.frz[k] - dt);
    fases(dtReal);
    if (G.acabou && (G.acabou -= dtReal) <= 0) return fimFase();
    if (!G.acabou) { G.spawn.c -= dt; const n = G.cr.filter(o => o.st === 'v' && !o.rv).length; if (G.spawn.c <= 0) { G.spawn.c = .7 + Math.random() * .9; if (n < (G.chefe ? 6 : 9)) spawn('c'); } }
    camposEv(dt);
    for (const o of G.cr) {
        if (o.st === 'v') { mover(o, dt); if (o.flash > 0) o.flash -= dtReal; if (o.psn) { o.psn.t -= dt; o.psn.tk -= dt; if (o.psn.tk <= 0) { o.psn.tk = .5; acerto(o, o.psn.s, 3); } if (o.psn && o.psn.t <= 0) o.psn = null; } }
        else if (o.st === 'ko') {
            o.vx *= 1 - .35 * dt; o.vy += 900 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.ang += o.wv * dt;
            if (o.x < 12) { o.x = 12; o.vx = Math.abs(o.vx) * .6; } else if (o.x > W - 12) { o.x = W - 12; o.vx = -Math.abs(o.vx) * .6; }
            if (o.y >= o.landY) { o.y = o.landY; if (Math.abs(o.vy) > 70) { o.vy *= -.35; o.vx *= .6; o.wv *= .5; tom(120, .06, .04, 'sine'); } else { o.vy = 0; o.vx *= .8; o.wv *= .7; if (Math.abs(o.vx) < 14) { o.st = 'des'; o.ts = 0; o.ang = Math.round(o.ang / Math.PI) * Math.PI; } } }
        } else if (o.st === 'des') { o.ts += dt; if (o.ts > 2.2) { o.st = 'pisca'; o.ts = 0; } } else if (o.st === 'pisca') { o.ts += dt; if (o.ts > .3 * 6) o.st = 'fora'; }
    }
    G.cr = G.cr.filter(o => o.st !== 'fora');
    for (const s of G.pd) {
        if (s.pr.hom && !G.chefe) { let bb = null, bd = 260; for (const o of G.cr) { if (o.st !== 'v' || (s.ign && s.ign.includes(o))) continue; const dd = Math.hypot(o.x - s.x, o.y - s.y); if (dd < bd) { bd = dd; bb = o; } } if (bb) { const a = s.pr.hom * 520 * dt; s.vx += (bb.x - s.x) / (bd || 1) * a; s.vy += (bb.y - s.y) / (bd || 1) * a - G_ * Math.min(.9, s.pr.hom * .25) * dt; } }
        if (G.chefe) pontoVital(s, dt); s.vida += dt; s.ang += s.vx * dt * .05; const h = dt / Math.max(1, Math.ceil(Math.hypot(s.vx, s.vy) * dt / 4));
        const n = Math.max(1, Math.ceil(Math.hypot(s.vx, s.vy) * dt / 4)); 
        for (let i = 0; i < n && !s.morta; i++) {
            s.vx -= s.vx * s.drag * h; s.vy += (G_ - s.vy * s.drag) * h; s.x += s.vx * h; s.y += s.vy * h;
            for (const o of G.cr) { if (o.st !== 'v' || (s.ign && s.ign.includes(o))) continue; const hx = o.d.len / 2 * o.sc, cx = Math.max(o.x - hx, Math.min(o.x + hx, s.x)), dx = s.x - cx, dy = s.y - o.y; if (dx * dx + dy * dy <= (s.r + o.d.r * o.sc + 5) * (s.r + o.d.r * o.sc + 5)) { s.hits++; acerto(o, s); (s.ign = s.ign || []).push(o); if (s.pier > 0) { s.pier--; s.vx *= .8; } else { s.vx *= -.15; s.vy = Math.abs(s.vy) * .1 + 60; s.drag = .5; } break; } }
            if (s.y > H - 14) { s.y = H - 14; if (Math.abs(s.vy) > 120) { s.vy *= -.3; s.vx *= .6; } else { s.vy = 0; s.vx *= .9; s.solo += h; } }
        }
        if (s.x < -60 || s.x > W + 60 || s.vida > 3 || s.solo > .35) s.morta = true;
        if (s.x < 8) { s.x = 8; s.vx = Math.abs(s.vx) * .6; } else if (s.x > W - 8) { s.x = W - 8; s.vx = -Math.abs(s.vx) * .6; }
        for (const q of G.cr) if (q.st === 'v' && !q.scare && Math.hypot(q.x - s.x, q.y - s.y) < 55 + q.d.len * .3) { q.scare = .8; q.ty = q.y + (Math.random() < .5 ? -1 : 1) * 120; q.par = .8; }
        s.tp.push([s.x, s.y]); if (s.tp.length > 16) s.tp.shift();
        if (s.st.tr && !s.morta) { const tc = s.st.tr; for (let q = 0; q < 2; q++) G.fx.push({ k: 'tr', x: s.x + (Math.random() - .5) * 4, y: s.y + (Math.random() - .5) * 4, t: .35 + Math.random() * .2, vy: s.st.burn ? -45 : 0, r: 2 + Math.random() * 3.5, c: tc[Math.floor(Math.random() * tc.length)] }); }
        if (s.morta && !s.cnt) { s.cnt = 1; if (--s.sh.n <= 0 && !s.sh.hit && !(G.rv > 0) && !G.chefe && !G.acabou) falha(); }
    }
    G.pd = G.pd.filter(s => !s.morta);
    for (const f of G.fx) { f.t -= dtReal; if (f.k === 'p') { f.x += f.vx * dtReal; f.y += f.vy * dtReal; f.vy += 600 * dtReal; } else if (f.k === 't') f.y -= 30 * dtReal; else if (f.k === 'tr') f.y += (f.vy || 0) * dtReal; } G.fx = G.fx.filter(f => f.t > 0);
    const b = G.band; if (!G.pull) { const ax = AX - b.x, ay = AY - b.y; b.vx += ax * 260 * dtReal; b.vy += ay * 260 * dtReal; b.vx *= .88; b.vy *= .88; b.x += b.vx * dtReal; b.y += b.vy * dtReal; }
    for (const n of G.nuvens) { n.x += 6 * n.s * dtReal; if (n.x > W + 60) n.x = -80; }
}
function recorde() { if (G.ganho > SV.best) SV.best = G.ganho; }
function fimFase() {
    G.fim = true; parar(); salvar(); tom(520, .3, .06); setTimeout(() => tom(780, .4, .06), 200); tela = 'fim';
    box.innerHTML = `<h1>✅ Fase ${G.fase} completa!</h1><div class="es-res">Você ganhou<br><b>${R$(G.ganho)}</b><br>👑 Bônus do chefe: ${R$(G.bonus)}<br>🎯 ${G.acertos} bichos abatidos<br>💰 Carteira: ${R$(SV.money)}</div>
    <button type="button" class="es-b big" data-a="jogar">▶ Próxima fase (${SV.fase})</button><button type="button" class="es-b" data-a="loja">🛒 Loja</button><button type="button" class="es-b" data-a="trofeus">🏆 Conquistas</button><button type="button" class="es-b sec" data-a="menu">Menu</button>`;
}
function fases(dt) {
    if (G.acabou) return;
    if (!G.chefe && G.tempo <= 0) {
        const i = (G.fase - 1) % CHEFES.length, hp = 10 + 3 * (G.fase - 1);
        G.chefe = { i, hp, max: hp, pt: 0, inv: 1.5, t: 0, y: -160 };
        aviso('👑 CHEFE: ' + CHEFES[i].n + '!', '#ff5252', 3); aviso('Acerte o ponto vermelho', '#fff', 3); tom(70, .9, .1, 'sawtooth', 45);
    }
    const b = G.chefe; if (b) { b.t += dt; b.y += (CY - b.y) * Math.min(1, dt * 2.5); b.inv = Math.max(0, b.inv - dt); }
    if (G.rvP && G.rv <= 0) { G.rvP = 0; G.rv = RV_T; G.rvCd = 0; G.rvDir = Math.random() < .5 ? 1 : -1; aviso('🐦 ' + G.seq + ' SEGUIDOS! REVOADA!', '#fff176', 2.5); }
    if (G.rv > 0) { G.rv -= dt; G.rvCd -= dt; while (G.rvCd <= 0) { G.rvCd += .045; spawn('c', false, pega(Math.random() < .75 ? TIERS[0] : TIERS[1]), Math.random() < .8 ? G.rvDir : -G.rvDir); } }
}
const CY = 205;
function posPonto() { const b = G.chefe, p = CHEFES[b.i].p[b.pt]; return { x: W / 2 + p[0], y: b.y + Math.sin(b.t * 1.8) * 5 + p[1] }; }
function pontoVital(s, dt) { // testa o trajeto da pedra neste quadro; o corpo do chefe não segura a pedra
    const b = G.chefe; if (b.inv > 0 || s.morta) return;
    const q = posPonto(), vx = s.vx * dt, vy = s.vy * dt, l = vx * vx + vy * vy || 1, k = Math.max(0, Math.min(1, ((q.x - s.x) * vx + (q.y - s.y) * vy) / l));
    if (Math.hypot(s.x + vx * k - q.x, s.y + vy * k - q.y) > 13 + s.r) return;
    b.hp--; b.inv = .4; s.sh.hit = true; s.morta = !(s.pier-- > 0); if (s.morta) s.cnt = 1;
    G.fx.push({ k: 'ex', x: q.x, y: q.y, t: .5, R: 30, c: '#ff1744' }); G.shake = .5; G.hs = .08; tom(300, .2, .08, 'square', 900);
    if (b.hp > 0) { let n; do { n = Math.floor(Math.random() * CHEFES[b.i].p.length); } while (n === b.pt); b.pt = n; return; }
    const bonus = 1000 + 300 * G.fase; G.ganho += bonus; SV.money += bonus; SV.trof['b' + b.i] = (SV.trof['b' + b.i] || 0) + 1;
    for (let i = 0; i < 9; i++) G.fx.push({ k: 'ex', x: W / 2 + (Math.random() - .5) * 200, y: CY + (Math.random() - .5) * 160, t: .5, R: 30 + Math.random() * 30, c: ['#ff1744', '#ffd54f', '#ff9100'][i % 3] });
    G.shake = 1.2; G.chefe = null; G.acabou = 2; G.bonus = bonus; G.rec = 99; G.rv = G.rvP = 0; G.cr = []; SV.fase = G.fase + 1; recorde(); salvar();
    const e = $('esDin'); if (e) e.textContent = R$(G.ganho);
    aviso('🏆 Chefe abatido! +' + R$(bonus), '#9be37f', 2.5); aviso('✅ FASE ' + G.fase + ' COMPLETA', '#ffd54f', 2.5);
}

// ------------------------------------------------ 15 chefes (desenho centrado em 0,0; p = pontos vitais)
const poli = (c, pts, f, st = 'rgba(255,255,255,.5)') => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = st; c.lineWidth = 1.5; c.stroke(); };
const curva = (c, x, y, cx, cy, x2, y2, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(cx, cy, x2, y2); c.stroke(); };
const lados = fn => { for (const s of [-1, 1]) fn(s); };
const olhos = (c, x, y, r, cor = '#ffea00') => lados(s => { E(c, s * x, y, r + 2, r + 2, '#000'); E(c, s * x, y, r, r, cor); E(c, s * x, y, r * .3, r * .8, '#000'); E(c, s * x - r * .3, y - r * .35, r * .22, r * .22, '#fff'); });
const CHEFES = [
    { n: 'Urubu-Rei', g: '#b0bec5', p: [[0, -62], [-95, -20], [95, -20], [0, 20], [-50, 5], [50, 5]], d(c, t) { const f = Math.sin(t * 4) * 18; lados(s => { poli(c, [s * 20, -10, s * 85, -55 + f, s * 150, -35 + f, s * 135, -5 + f, s * 145, 12 + f, s * 105, 10, s * 110, 35, s * 30, 28], '#37474f'); poli(c, [s * 40, -5, s * 115, -30 + f * .7, s * 90, 5], '#eceff1'); }); EB(c, 0, 12, 40, 55, '#263238'); poli(c, [-22, 60, 0, 100, 22, 60], '#111111'); EB(c, 0, -30, 30, 13, '#eceff1'); EB(c, 0, -62, 25, 27, '#e53935'); olhos(c, 11, -68, 6); poli(c, [-11, -58, 11, -58, 0, -28], '#ff9800'); EB(c, 0, -90, 10, 8, '#ffb300'); } },
    { n: 'Morcego Colossal', g: '#7e57c2', p: [[0, -15], [-90, -25], [90, -25], [0, 35], [-55, 20], [55, 20]], d(c, t) { const f = Math.sin(t * 5) * 22; lados(s => { poli(c, [s * 25, -10, s * 70, -80 + f, s * 155, -55 + f, s * 130, -15 + f, s * 140, 40 + f, s * 100, 15, s * 85, 55, s * 55, 25, s * 25, 45], '#4a148c'); curva(c, s * 25, -10, s * 70, -80 + f, s * 155, -55 + f, 5, '#9575cd'); poli(c, [s * 12, -55, s * 45, -112, s * 40, -40], '#311b92'); }); EB(c, 0, 12, 38, 48, '#311b92'); EB(c, 0, -35, 36, 30, '#4527a0'); olhos(c, 15, -40, 9, '#ff1744'); EB(c, 0, -22, 7, 5, '#1a0033'); lados(s => poli(c, [s * 6, -14, s * 16, -14, s * 11, 6], '#ffffff', '#999')); } },
    { n: 'Coruja Ancestral', g: '#ffb74d', p: [[-30, -40], [30, -40], [0, 25], [-85, 15], [85, 15], [0, -85]], d(c, t) { const f = Math.sin(t * 2) * 8; lados(s => { EB(c, s * 85, 15 + f, 36, 75, '#5d4037', -s * .35); for (let i = 0; i < 3; i++) curva(c, s * 70, 20 + i * 22 + f, s * 100, 35 + i * 22, s * 108, 10 + i * 22, 4, '#a1887f'); poli(c, [s * 20, -90, s * 72, -125, s * 62, -55], '#4e342e'); }); EB(c, 0, 0, 72, 100, '#795548'); EB(c, 0, 35, 46, 58, '#d7ccc8'); for (let i = 0; i < 12; i++) curva(c, -30 + (i % 4) * 20, 15 + (i / 4 | 0) * 22, -22 + (i % 4) * 20, 26 + (i / 4 | 0) * 22, -14 + (i % 4) * 20, 15 + (i / 4 | 0) * 22, 3, '#8d6e63'); lados(s => EB(c, s * 30, -40, 32, 32, '#efebe9')); olhos(c, 30, -40, 18, '#ffab00'); poli(c, [-10, -20, 10, -20, 0, 8], '#ff8f00'); lados(s => { for (const x of [18, 30, 42]) curva(c, s * 30, 92, s * x, 100, s * x, 112, 5, '#ffb300'); }); } },
    { n: 'Dragão Carmesim', g: '#ff5252', p: [[0, -60], [0, 10], [0, 55], [-90, -40], [90, -40], [52, 78]], d(c, t) { const f = Math.sin(t * 3.5) * 20; lados(s => { poli(c, [s * 20, -5, s * 55, -105 + f, s * 150, -90 + f, s * 115, -55 + f * .6, s * 135, -15 + f * .5, s * 90, -20, s * 80, 30, s * 30, 30], '#b71c1c'); curva(c, s * 20, -5, s * 55, -105 + f, s * 150, -90 + f, 7, '#ff8a80'); }); curva(c, 0, 50, 0, 120, 70, 85, 22, '#c62828'); poli(c, [62, 72, 100, 75, 72, 102], '#ffab00'); EB(c, 0, 20, 40, 58, '#d32f2f'); EB(c, 0, 30, 22, 45, '#ffcc80'); for (let i = 0; i < 4; i++) curva(c, -18, 10 + i * 16, 0, 18 + i * 16, 18, 10 + i * 16, 2, '#e65100'); poli(c, [-35, -55, -20, -90, 0, -98, 20, -90, 35, -55, 15, -20, -15, -20], '#e53935'); lados(s => { curva(c, s * 18, -85, s * 55, -100, s * 45, -128, 9, '#fff8e1'); E(c, s * 7, -32, 3, 4, '#000'); }); olhos(c, 17, -63, 9); } },
    { n: 'Aranha Rainha', g: '#e040fb', p: [[0, 45], [0, -35], [-22, 10], [22, 10], [-115, 20], [115, 20]], d(c, t) { curva(c, 0, -200, 0, -120, 0, -70, 3, '#eceff1'); lados(s => { for (let i = 0; i < 4; i++) { const m = Math.sin(t * 5 + i) * 7, jx = s * (85 + (i % 2) * 35), jy = -75 + i * 40 + m; curva(c, s * 20, -20 + i * 8, s * 55, jy - 20, jx, jy, 12, '#6a1b9a'); curva(c, jx, jy, s * 140, jy + 15, s * (115 + i * 5), jy + 55, 7, '#8e24aa'); E(c, jx, jy, 8, 8, '#ab47bc'); } }); EB(c, 0, 38, 55, 62, '#38124a'); poli(c, [-16, 25, 16, 25, 3, 45, 16, 68, -16, 68, -3, 45], '#ff1744', '#000'); EB(c, 0, -38, 36, 33, '#4a148c'); olhos(c, 13, -46, 9, '#76ff03'); olhos(c, 27, -32, 4, '#76ff03'); lados(s => poli(c, [s * 5, -14, s * 20, -16, s * 7, 12], '#eeeeee', '#666')); } },
    { n: 'Vespa Imperatriz', g: '#ffee58', p: [[0, -70], [0, -12], [0, 50], [-85, -55], [85, -55], [0, 90]], d(c, t) { const f = Math.sin(t * 30) * 8; lados(s => { c.globalAlpha = .65; EB(c, s * 80, -55 + f, 75, 26, '#b3e5fc', s * -.35); EB(c, s * 70, -5 - f, 55, 18, '#e1f5fe', s * .3); c.globalAlpha = 1; for (let i = 0; i < 3; i++) { curva(c, s * 15, -5 + i * 18, s * 65, i * 25, s * 60, 45 + i * 28, 6, '#5d4037'); } curva(c, s * 10, -92, s * 20, -130, s * 55, -125, 4, '#ffd54f'); }); EB(c, 0, -12, 32, 36, '#f9a825'); EB(c, 0, 52, 44, 55, '#fdd835'); for (const y of [30, 55, 80]) curva(c, -40 + (y - 30) * .3, y, 0, y + 14, 40 - (y - 30) * .3, y, 11, '#212121'); poli(c, [-10, 102, 10, 102, 0, 140], '#455a64'); EB(c, 0, -70, 34, 28, '#212121'); olhos(c, 18, -72, 13, '#ff6d00'); poli(c, [-22, -95, -14, -122, -5, -100, 0, -128, 5, -100, 14, -122, 22, -95], '#ffc400', '#7a5a00'); } },
    { n: 'Mariposa da Meia-Noite', g: '#4dd0e1', p: [[-80, -48], [80, -48], [-62, 48], [62, 48], [0, -55], [0, 40]], d(c, t) { const k = .9 + Math.sin(t * 3) * .1; c.save(); c.scale(k, 1); lados(s => { poli(c, [0, -20, s * 60, -100, s * 150, -95, s * 140, -30, s * 90, 0], '#00695c'); poli(c, [0, 0, s * 100, 5, s * 120, 60, s * 70, 110, s * 45, 75, s * 15, 60], '#283593'); for (const [x, y, r] of [[80, -48, 27], [62, 48, 22]]) { E(c, s * x, y, r, r, '#ffd54f'); E(c, s * x, y, r * .65, r * .65, '#d50000'); E(c, s * x, y, r * .35, r * .35, '#000'); } curva(c, s * 6, -78, s * 20, -125, s * 50, -125, 5, '#b2ebf2'); }); c.restore(); EB(c, 0, 18, 18, 65, '#8d6e63'); for (let y = -5; y < 75; y += 16) curva(c, -16, y, 0, y + 8, 16, y, 3, '#4e342e'); EB(c, 0, -55, 24, 24, '#bcaaa4'); olhos(c, 12, -58, 8, '#18ffff'); } },
    { n: 'Polvo das Nuvens', g: '#ff80ab', p: [[0, -75], [-35, -15], [35, -15], [-105, 55], [105, 55], [0, 80]], d(c, t) { for (let i = 0; i < 8; i++) { const s = i < 4 ? -1 : 1, k = i % 4, m = Math.sin(t * 3 + i) * 16, x = s * (30 + k * 32), y = 115 - k * 18; curva(c, s * (8 + k * 9), 5, x - s * 25 + m, 75, x + m, y, 17 - k, '#d81b60'); curva(c, x + m, y, x + s * 20 + m, y + 5, x + s * 18, y - 20, 8, '#ec407a'); for (let j = 1; j < 4; j++) E(c, s * (8 + k * 9) + (x - s * (8 + k * 9)) * j / 4, 15 + y * j / 5, 3.5, 3.5, '#f8bbd0'); } EB(c, 0, -48, 68, 66, '#e91e63'); for (const [x, y] of [[-40, -80], [30, -95], [45, -60]]) E(c, x, y, 8, 8, '#ad1457'); olhos(c, 26, -30, 17, '#fff176'); curva(c, -18, 0, 0, 14, 18, 0, 5, '#560027'); } },
    { n: 'Besouro Titã', g: '#69f0ae', p: [[0, -100], [0, -45], [-42, 30], [42, 30], [-100, -30], [100, -30]], d(c, t) { const f = Math.sin(t * 25) * 7; lados(s => { c.globalAlpha = .55; EB(c, s * 110, -30 + f, 50, 24, '#e0f2f1', s * -.3); c.globalAlpha = 1; for (let i = 0; i < 3; i++) { const y = -10 + i * 35; curva(c, s * 45, y, s * 110, y - 15, s * 118, y + 30, 11, '#004d40'); curva(c, s * 118, y + 30, s * 125, y + 40, s * 140, y + 42, 5, '#00796b'); } }); EB(c, 0, 30, 74, 82, '#00695c'); curva(c, 0, -30, 0, 40, 0, 110, 4, '#002b22'); lados(s => curva(c, s * 55, 0, s * 62, 40, s * 35, 85, 7, '#64ffda')); EB(c, 0, -45, 52, 30, '#00897b'); EB(c, 0, -70, 27, 20, '#263238'); poli(c, [-10, -80, -5, -115, -32, -140, 0, -125, 32, -140, 5, -115, 10, -80], '#ffd180', '#5d4037'); olhos(c, 18, -70, 7, '#ff3d00'); } },
    { n: 'Fênix Sombria', g: '#ff9100', p: [[0, -55], [0, 10], [-80, -50], [80, -50], [0, 80], [-55, -5]], d(c, t) { lados(s => { for (let i = 0; i < 6; i++) { const m = Math.sin(t * 8 + i) * 8, x = s * (45 + i * 20); poli(c, [s * 20, 0, x, -55 - i * 12 + m, x + s * 14, -30 - i * 8 + m, s * (35 + i * 14), 15 + i * 3], ['#ff3d00', '#ff9100', '#ffd600'][i % 3], '#bf360c'); } }); for (let i = -2; i <= 2; i++) { const m = Math.sin(t * 7 + i) * 14; curva(c, i * 7, 40, i * 30 + m, 90, i * 34 - m, 135 - Math.abs(i) * 12, 10, i % 2 ? '#ffab00' : '#dd2c00'); } EB(c, 0, 10, 28, 48, '#4a0d00'); EB(c, 0, 18, 15, 30, '#ff6d00'); EB(c, 0, -52, 22, 24, '#6d1b00'); for (let i = -1; i <= 1; i++) curva(c, i * 9, -72, i * 22, -100, i * 34 + Math.sin(t * 9) * 6, -118, 7, '#ffd600'); olhos(c, 10, -56, 7, '#fff'); poli(c, [-9, -44, 9, -44, 0, -20], '#ffc400'); } },
    { n: 'Serpente Alada', g: '#76ff03', p: [[0, -70], [-48, -20], [30, 5], [55, 48], [-10, 65], [-75, 80]], d(c, t) { const w = Math.sin(t * 2.5) * 6; lados(s => poli(c, [s * 20, -30, s * 90, -115 + w * 3, s * 150, -75 + w * 3, s * 105, -55, s * 120, -15, s * 60, -30], '#00838f')); const pts = [[0, -60], [-55, -25], [-20, 5], [45, 10], [70, 50], [20, 70], [-45, 55], [-90, 90], [-120, 70]]; for (let i = 0; i < pts.length - 1; i++) curva(c, pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2 + w, (pts[i][1] + pts[i + 1][1]) / 2, pts[i + 1][0], pts[i + 1][1], 36 - i * 3.6, i % 2 ? '#558b2f' : '#7cb342'); EB(c, 0, -74, 34, 30, '#689f38'); olhos(c, 15, -80, 10, '#ffea00'); curva(c, 0, -48, 4, -30, -10, -22, 4, '#ff1744'); curva(c, 0, -48, 4, -30, 12, -22, 4, '#ff1744'); lados(s => poli(c, [s * 8, -56, s * 18, -58, s * 12, -40], '#fff')); } },
    { n: 'Ave Mecânica', g: '#18ffff', p: [[0, -68], [0, 8], [-65, -10], [65, -10], [-125, -10], [125, -10]], d(c, t) { const f = Math.sin(t * 3) * 10; lados(s => { for (let i = 0; i < 4; i++) { const x = s * (45 + i * 30), y = -25 + f * i / 3; poli(c, [x - 14, y, x + 14, y - 6, x + 14, y + 50 - i * 6, x - 14, y + 62 - i * 6], i % 2 ? '#78909c' : '#90a4ae'); E(c, x, y + 8, 4, 4, '#263238'); } curva(c, s * 25, -15, s * 80, -35, s * 145, -25 + f, 9, '#cfd8dc'); }); poli(c, [-40, -30, 40, -30, 48, 30, 0, 70, -48, 30], '#546e7a'); E(c, 0, 8, 22, 22, '#263238'); for (let i = 0; i < 8; i++) { const a = t * 2 + i * .785; Ln(c, 0, 8, Math.cos(a) * 20, 8 + Math.sin(a) * 20, 4, '#18ffff'); } poli(c, [-30, -92, 30, -92, 38, -52, 0, -35, -38, -52], '#b0bec5'); poli(c, [-28, -78, 28, -78, 24, -62, -24, -62], '#000'); E(c, Math.sin(t * 4) * 18, -70, 6, 6, '#ff1744'); Ln(c, 0, -92, 0, -118, 4, '#cfd8dc'); E(c, 0, -120, 7, 7, '#18ffff'); lados(s => curva(c, s * 18, 58, s * 25, 90, s * 45, 105, 8, '#78909c')); } },
    { n: 'Água-viva Fantasma', g: '#80d8ff', p: [[0, -70], [-55, -35], [55, -35], [0, -15], [-40, 60], [40, 60]], d(c, t) { const k = Math.sin(t * 3) * 8; c.globalAlpha = .9; for (let i = -4; i <= 4; i++) { const m = Math.sin(t * 4 + i) * 18; curva(c, i * 20, -5, i * 24 + m, 55, i * 22 - m, 130 - Math.abs(i) * 9, i % 2 ? 4 : 9, i % 2 ? '#ea80fc' : '#40c4ff'); } c.beginPath(); c.moveTo(-100 - k, 0); c.bezierCurveTo(-105, -140 + k, 105, -140 + k, 100 + k, 0); for (let x = 100; x > -100; x -= 40) c.quadraticCurveTo(x - 20, 28, x - 40, 0); c.fillStyle = '#4fc3f7'; c.fill(); c.strokeStyle = '#e1f5fe'; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1; for (const [x, y] of [[-30, -70], [30, -70], [0, -48]]) EB(c, x, y, 17, 13, '#b388ff'); olhos(c, 42, -25, 9, '#fff'); } },
    { n: 'Escorpião Voador', g: '#ffab40', p: [[0, -110], [0, 0], [0, 45], [-105, -45], [105, -45], [48, -82]], d(c, t) { const m = Math.sin(t * 3) * 8; lados(s => { c.globalAlpha = .5; EB(c, s * 75, 5 + m, 60, 20, '#ffe0b2', s * .25); c.globalAlpha = 1; for (let i = 0; i < 4; i++) curva(c, s * 25, 5 + i * 18, s * 65, 5 + i * 22, s * 72, 45 + i * 22, 6, '#bf360c'); curva(c, s * 28, -10, s * 100, 0, s * 105, -40, 15, '#e65100'); poli(c, [s * 90, -35, s * 80, -80 - m, s * 105, -62, s * 112, -92 - m, s * 138, -55, s * 122, -30], '#ff6d00', '#fff3e0'); }); EB(c, 0, 5, 36, 35, '#d84315'); EB(c, 0, 45, 28, 28, '#bf360c'); curva(c, 0, 65, 130, 70, 60, -60, 17, '#e64a19'); curva(c, 60, -60, 35, -115, 0, -105, 13, '#ff7043'); E(c, 0, -108, 15, 15, '#8d6e63'); poli(c, [-7, -98, 7, -98, -4, -68], '#76ff03', '#1b5e20'); olhos(c, 13, -10, 7, '#000000'); olhos(c, 13, -10, 4, '#ffea00'); } },
    { n: 'Baiacu Celeste', g: '#fff176', p: [[0, -65], [-55, 0], [55, 0], [0, 55], [-32, -35], [32, 30]], d(c, t) { const r = 82 + Math.sin(t * 2.5) * 6; for (let i = 0; i < 20; i++) { const a = i * .314, co = Math.cos(a), se = Math.sin(a); poli(c, [co * r - se * 10, se * r + co * 10, co * (r + 30), se * (r + 30), co * r + se * 10, se * r - co * 10], '#8d6e63'); } lados(s => poli(c, [s * 75, 0, s * 140, -30 + Math.sin(t * 8) * 14, s * 132, 30], '#ff8f00')); EB(c, 0, 0, r, r, '#fbc02d'); EB(c, 0, 32, r * .68, r * .45, '#fff9c4'); for (const [x, y] of [[-45, -45], [10, -55], [50, -30], [-60, 20], [62, 25]]) E(c, x, y, 7, 6, '#a1887f'); olhos(c, 34, -18, 17, '#64ffda'); EB(c, 0, 22, 20, 13, '#e64a19'); EB(c, 0, 22, 11, 7, '#3e0000'); } }
];
// Nome|corpo|asas|adorno|olhos|boca|cor1|cor2|cor3
`Gárgula de Pedra|0|0|0|2|1|#78909c|#455a64|#ffea00,Bruxa Gigante|7|1|2|2|2|#6a1b9a|#212121|#76ff03,Nave-Mãe|3|6|3|1|3|#90a4ae|#37474f|#00e5ff,Balão Assombrado|1|7|1|2|2|#e64a19|#4e342e|#fff176,Rei Caveira|4|0|2|2|2|#eceff1|#4a148c|#ff1744,Grifo Imperial|0|1|3|2|0|#c8a165|#8d6e63|#ffea00,Golem Voador|3|3|0|1|2|#8d6e63|#5d4037|#ff9100,Nuvem Trovejante|5|5|4|2|2|#546e7a|#fff176|#fff176,Estrela Faminta|2|5|1|2|1|#ffc400|#ff6f00|#ffffff,Cristal Vivo|6|3|4|3|3|#4dd0e1|#e1f5fe|#d500f9,Coração Sombrio|8|0|0|1|1|#880e4f|#311b92|#ff4081,Abóbora Voadora|9|1|5|2|2|#ef6c00|#33691e|#ffee58,Mosca Rainha|0|2|1|6|3|#33691e|#b2ff59|#ff1744,Ciclope Alado|1|0|0|1|2|#7cb342|#33691e|#ff6d00,Pégaso Negro|7|1|5|2|3|#263238|#5c6bc0|#80d8ff,Máquina de Guerra|3|4|3|3|2|#607d8b|#ffb300|#ff1744,Tengu Vermelho|4|1|2|2|0|#c62828|#1a1a1a|#ffd600,Lula Cósmica|6|7|4|3|0|#4527a0|#7c4dff|#18ffff,Sapo Celestial|1|2|2|2|2|#2e7d32|#aed581|#ffd600,Medusa do Céu|5|7|5|2|1|#26a69a|#66bb6a|#ffea00,Dragão de Gelo|2|0|5|2|1|#81d4fa|#0277bd|#e1f5fe,Lanterna Fantasma|9|5|4|1|2|#b388ff|#ea80fc|#ffffff,Louva-a-deus Titã|6|2|1|2|3|#558b2f|#c5e1a5|#ff6f00,Foguete Maligno|7|4|3|1|2|#b71c1c|#eceff1|#ffea00,Totem Voador|3|1|0|6|2|#795548|#d32f2f|#76ff03,Sol Furioso|1|5|2|2|1|#ff9100|#ffea00|#d50000,Lua Devoradora|4|6|4|2|2|#cfd8dc|#5c6bc0|#40c4ff,Quimera|0|3|5|6|1|#ad1457|#ff8a65|#ffea00,Cérbero Alado|5|0|3|6|1|#3e2723|#6d4c41|#ff3d00,Anjo de Ferro|8|1|4|1|3|#b0bec5|#fafafa|#40c4ff,Vulcão Vivo|2|4|0|2|2|#4e342e|#ff3d00|#ffd600,Olho Ancestral|1|7|0|1|3|#eceff1|#8e24aa|#00e676,Carrossel Maldito|9|3|2|3|2|#ec407a|#26c6da|#fff176,Leviatã Celeste|6|1|3|6|1|#00695c|#1de9b6|#ffab00,Imperador do Vazio|8|5|2|3|2|#1a0033|#d500f9|#ffffff`.split(',').forEach(txt => {
    const [n, corpo, asa, adorno, no, boca, a, b, o] = txt.split('|');
    CHEFES.push({ n, g: b, p: [[0, -52], [0, 8], [0, 55], [-105, -20], [105, -20], [-40, 30], [40, 30]], d: (c, t) => monstro(c, t, +corpo, +asa, +adorno, +no, +boca, a, b, o) });
});
function monstro(c, t, corpo, asa, adorno, no, boca, a, b, o) {
    const f = Math.sin(t * 4) * 16;
    lados(s => { // asas
        if (asa === 0) poli(c, [s * 30, -10, s * 75, -90 + f, s * 150, -65 + f, s * 122, -30 + f, s * 140, 25 + f, s * 98, 5, s * 80, 50, s * 35, 30], b);
        else if (asa === 1) for (let i = 4; i >= 0; i--) EB(c, s * (60 + i * 17), -38 + i * 13 + f * i / 4, 42 - i * 3, 14, i % 2 ? a : b, s * (-.55 + i * .13));
        else if (asa === 2) { c.globalAlpha = .7; EB(c, s * 95, -45 + f, 60, 24, b, -s * .35); EB(c, s * 88, 22 - f, 50, 19, b, s * .35); c.globalAlpha = 1; }
        else if (asa === 3) for (let i = 0; i < 4; i++) poli(c, [s * 35, -30 + i * 18, s * (150 - i * 9), -90 + i * 45 + f * .6, s * (100 - i * 6), -45 + i * 36], i % 2 ? a : b);
        else if (asa === 4) { poli(c, [s * 35, -25, s * 135, 0, s * 135, 25, s * 35, 25], b); EB(c, s * 112, 28, 17, 30, a); poli(c, [s * 100, 55, s * 124, 55, s * 112, 92 + f], '#ff9100', '#ffea00'); }
        else if (asa === 5) for (let i = 0; i < 7; i++) { const an = -1.3 + i * .43, r = 135 + Math.sin(t * 5 + i) * 12; poli(c, [s * Math.cos(an - .14) * 60, Math.sin(an - .14) * 60, s * Math.cos(an) * r, Math.sin(an) * r * .8, s * Math.cos(an + .14) * 60, Math.sin(an + .14) * 60], i % 2 ? b : a); }
        else if (asa === 6) { curva(c, s * 40, 0, s * 90, -30, s * 120, -15 + f * .5, 9, a); EB(c, s * 120, -15 + f * .5, 36, 11, b); EB(c, s * 120, -26 + f * .5, 15, 9, o); for (let i = 0; i < 3; i++) E(c, s * (100 + i * 20), -12 + f * .5, 3.5, 3.5, Math.sin(t * 9 + i) > 0 ? o : '#fff'); }
        else for (let i = 0; i < 4; i++) { const m = Math.sin(t * 4 + i) * 16; curva(c, s * 25, -10 + i * 14, s * (100 + i * 8), -60 + i * 40 + m, s * (138 - i * 20), -20 + i * 38 - m, 13 - i * 2, b); E(c, s * (138 - i * 20), -20 + i * 38 - m, 6, 6, o); }
    });
    if (corpo === 0) { EB(c, 0, 22, 45, 62, a); EB(c, 0, -45, 34, 30, a); }
    else if (corpo === 1) EB(c, 0, 0, 72, 72, a);
    else if (corpo === 2) poli(c, [0, -95, 28, -32, 85, -25, 45, 22, 58, 85, 0, 55, -58, 85, -45, 22, -85, -25, -28, -32], a);
    else if (corpo === 3) poli(c, [-42, -75, 42, -75, 72, 0, 42, 78, -42, 78, -72, 0], a);
    else if (corpo === 4) { EB(c, 0, -15, 66, 62, a); poli(c, [-38, 30, 38, 30, 28, 82, -28, 82], a); for (let x = -18; x <= 18; x += 12) Ln(c, x, 55, x, 80, 3, '#222'); }
    else if (corpo === 5) for (const [x, y, r] of [[-48, 15, 38], [48, 15, 38], [-28, -28, 42], [28, -34, 46], [0, 22, 52]]) E(c, x, y, r, r, a);
    else if (corpo === 6) { poli(c, [0, -100, 52, -20, 0, 100, -52, -20], a); poli(c, [0, -100, 18, -20, 0, 100, -18, -20], b); }
    else if (corpo === 7) { poli(c, [-30, -15, 30, -15, 55, 90, -55, 90], a); EB(c, 0, -40, 40, 38, a); }
    else if (corpo === 8) { c.beginPath(); c.moveTo(0, 88); c.bezierCurveTo(-130, 5, -65, -105, 0, -48); c.bezierCurveTo(65, -105, 130, 5, 0, 88); c.fillStyle = a; c.fill(); c.strokeStyle = o; c.lineWidth = 3; c.stroke(); }
    else { EB(c, 0, 5, 75, 66, a); for (const x of [-48, -24, 24, 48]) curva(c, x, -46, x * 1.5, 5, x, 56, 3, b); }
    const topo = -76;
    if (adorno === 0) lados(s => curva(c, s * 24, topo + 8, s * 75, topo - 5, s * 58, topo - 45, 11, '#fff8e1'));
    else if (adorno === 1) lados(s => { curva(c, s * 12, topo, s * 22, topo - 42, s * 55, topo - 36, 4, a); E(c, s * 55, topo - 36, 8, 8, o); });
    else if (adorno === 2) poli(c, [-34, topo + 8, -38, topo - 30, -17, topo - 12, 0, topo - 42, 17, topo - 12, 38, topo - 30, 34, topo + 8], '#ffc400', '#7a5a00');
    else if (adorno === 3) { Ln(c, 0, topo, 0, topo - 32, 5, b); E(c, 0, topo - 36, 9, 9, Math.sin(t * 7) > 0 ? o : '#fff'); }
    else if (adorno === 4) { c.strokeStyle = o; c.lineWidth = 6; c.beginPath(); c.ellipse(0, topo - 25 + Math.sin(t * 3) * 3, 40, 10, 0, 0, 6.2832); c.stroke(); }
    else lados(s => poli(c, [s * 15, topo + 5, s * 65, topo - 38, s * 52, topo + 26], b));
    if (no === 1) olhos(c, 0, -26, 25, o); else if (no === 2) olhos(c, 24, -30, 14, o); else if (no === 3) { olhos(c, 29, -22, 11, o); olhos(c, 0, -48, 10, o); } else for (const [x, y, r] of [[18, -28, 11], [42, -18, 7], [14, -52, 7]]) olhos(c, x, y, r, o);
    if (boca === 0) poli(c, [-18, 6, 18, 6, 0, 42], '#ff9800', '#5d4037');
    else if (boca === 1) { EB(c, 0, 20, 30, 16, '#1a0000'); for (let x = -22; x <= 16; x += 12) poli(c, [x, 9, x + 9, 9, x + 4, 22], '#fff', '#999'); }
    else if (boca === 2) { curva(c, -32, 10, 0, 48, 32, 10, 8, '#1a0000'); for (const x of [-16, 0, 16]) Ln(c, x, 22, x, 32, 4, '#fff'); }
    else { curva(c, 0, 5, -5, 40, 18, 45, 9, b); E(c, 18, 45, 7, 7, o); }
}
function desenharChefe(c) {
    const b = G.chefe, ch = CHEFES[b.i], y = b.y + Math.sin(b.t * 1.8) * 5;
    const g = c.createRadialGradient(W / 2, y, 20, W / 2, y, 175); g.addColorStop(0, ch.g); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = .35; c.fillStyle = g; c.fillRect(0, y - 175, W, 350); c.globalAlpha = 1;
    c.save(); c.translate(W / 2, y); ch.d(c, b.t); c.restore();
    if (b.inv <= 0) { const q = posPonto(), p = Math.sin(b.t * 9); c.globalAlpha = .35; E(c, q.x, q.y, 19 + p * 4, 19 + p * 4, '#ff1744'); c.globalAlpha = 1; E(c, q.x, q.y, 11, 11, '#fff'); E(c, q.x, q.y, 9, 9, '#ff1744'); E(c, q.x, q.y, 3, 3, '#fff'); }
    c.fillStyle = '#000'; c.fillRect(38, 40, 284, 14); c.fillStyle = '#ff1744'; c.fillRect(40, 42, 280 * b.hp / b.max, 10); c.strokeStyle = '#fff'; c.lineWidth = 1; c.strokeRect(38, 40, 284, 14);
    c.fillStyle = '#fff'; c.font = 'bold 12px Verdana,Arial'; c.textAlign = 'center'; c.fillText('👑 ' + ch.n + ' · ' + b.hp + '/' + b.max, W / 2, 68);
}
// ------------------------------------------------ desenho
const E = (c, x, y, rx, ry, f, rot = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 6.2832); c.fill(); };
const Ln = (c, x1, y1, x2, y2, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
const shade = (h, a) => { if (h[0] !== '#') return h; if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; const n = parseInt(h.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(a > 0 ? v + (255 - v) * a : v * (1 + a)))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
const SH = {}; const shc = (h, a) => { const k = h + a; return SH[k] || (SH[k] = shade(h, a)); };
const EB = (c, x, y, rx, ry, f, rot = 0) => { if (f[0] !== '#' || rx < 2.5) { E(c, x, y, rx, ry, f, rot); return; } c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = f; c.strokeStyle = 'rgba(20,10,0,.6)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 6.2832); c.fill(); c.stroke(); c.fillStyle = shc(f, -.3); c.beginPath(); c.ellipse(0, ry * .35, rx * .8, ry * .55, 0, 0, 3.1416); c.fill(); c.fillStyle = shc(f, .5); c.beginPath(); c.ellipse(-rx * .25, -ry * .4, rx * .5, ry * .28, 0, 0, 6.2832); c.fill(); c.restore(); };
const LB = (c, x1, y1, x2, y2, w, col) => { Ln(c, x1, y1, x2, y2, w + 1.8, 'rgba(20,10,0,.6)'); Ln(c, x1, y1, x2, y2, w, col); };
const olho = (c, x, y, r, ko) => { if (ko) { c.strokeStyle = '#222'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke(); } else { E(c, x, y, r + .9, r + .9, '#1a0e00'); E(c, x, y, r, r, '#fff'); E(c, x + r * .3, y, r * .6, r * .6, '#111'); E(c, x + r * .1, y - r * .3, r * .22, r * .22, '#fff'); } };
const DRAW = {
    calango(c, t, ko) { const w = ko ? 0 : Math.sin(t * 10) * 2.5; c.strokeStyle = '#4e8a27'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-30, w * 2 + 5, -46, -w * 2); c.stroke(); c.lineWidth = 2.5; c.beginPath(); c.moveTo(-40, -w); c.lineTo(-52, -w * 2.5); c.stroke(); for (const [x, s] of [[-8, 1], [10, 1]]) { LB(c, x, 3, x - 5 + w, 11, 3, '#4e8a27'); LB(c, x, -3, x + 4 - w, -11, 3, '#4e8a27'); } EB(c, 0, 0, 18, 6.5, '#6aa835'); EB(c, -2, -2, 12, 2, '#a5d65e'); EB(c, 20, -1, 8.5, 5.5, '#76b83d'); olho(c, 23, -3.5, 2.3, ko); if (!ko && Math.sin(t * 3) > .85) LB(c, 28, 0, 34, 0, 1.2, '#d32f2f'); },
    aranha(c, t, ko) { const w = ko ? 0 : t * 12; for (let i = 0; i < 4; i++) { const a = -.9 + i * .6, m = Math.sin(w + i) * 2; for (const s of [-1, 1]) { LB(c, s * 3, 0, s * 12 + m, -10 + i * 6 - 3, 1.8, '#222'); LB(c, s * 12 + m, -10 + i * 6 - 3, s * 17, 6 + i * 3, 1.8, '#222'); } } EB(c, -4, 0, 9, 8, '#3a2a2a'); EB(c, -5, -2, 4, 3, '#7a1f1f'); EB(c, 7, 0, 5.5, 5, '#2a1f1f'); olho(c, 9, -2, 1.8, ko); olho(c, 9, 2, 1.8, ko); },
    besouro(c, t, ko) { const w = ko ? 0 : Math.sin(t * 9) * 1.5; for (const y of [-5, 0, 5]) { LB(c, -2 + y, 6, -4 + y + w, 12, 2, '#222'); LB(c, -2 + y, -6, -4 + y - w, -12, 2, '#222'); } EB(c, -2, 0, 13, 8.5, '#1d4d3a'); EB(c, -2, -2, 11, 4, '#2e8b6a'); LB(c, -14, 0, 10, 0, 1.2, '#0b2a20'); EB(c, 12, 0, 5.5, 5, '#111'); LB(c, 14, -3, 20, -8 + w, 1.4, '#111'); LB(c, 14, 3, 20, 8 - w, 1.4, '#111'); olho(c, 14, -2, 1.5, ko); },
    barata(c, t, ko) { const w = ko ? 0 : Math.sin(t * 16) * 2; for (const x of [-6, 0, 6]) { LB(c, x, 4, x - 3 + w, 10, 1.8, '#3b2412'); LB(c, x, -4, x - 3 - w, -10, 1.8, '#3b2412'); } EB(c, -1, 0, 12, 7, '#6b3f1b'); EB(c, -1, -1, 9, 3, '#8d5a2b'); EB(c, 11, 0, 5, 4.5, '#4e2c12'); LB(c, 14, -2, 22, -8 + w, 1.2, '#3b2412'); LB(c, 14, 2, 22, 8 - w, 1.2, '#3b2412'); olho(c, 13, -2, 1.5, ko); },
    passaro(c, t, ko, cor, esc) { const f = ko ? 0 : Math.sin(t * 14); EB(c, -11, 2, 9, 3, cor[0], .35); EB(c, 0, 0, 12 * esc, 8 * esc, cor[0]); EB(c, 1, 3, 8 * esc, 4.5 * esc, cor[1]); EB(c, 10 * esc, -4, 6 * esc, 5.5 * esc, cor[0]); c.fillStyle = '#ff9800'; c.beginPath(); c.moveTo(15 * esc, -5); c.lineTo(22 * esc, -3); c.lineTo(15 * esc, -2); c.fill(); olho(c, 12 * esc, -6, 1.9, ko); c.save(); c.translate(-2, -3); c.rotate(-.5 + f * .9); EB(c, -2, -8, 5, 10, cor[0] === '#f2c500' ? '#d1a800' : '#3c2a14', .2); c.restore(); },
    beijaflor(c, t, ko) { const f = ko ? 0 : Math.sin(t * 40); EB(c, -8, 2, 8, 2.4, '#0e6b3c', .3); EB(c, 0, 0, 8, 5, '#1b9e5a'); EB(c, 2, 2, 5, 3, '#c2185b'); EB(c, 8, -3, 4.5, 4.2, '#2bbd73'); LB(c, 11, -3, 22, -2, 1.2, '#222'); olho(c, 9, -4, 1.4, ko); c.save(); c.translate(-1, -3); c.globalAlpha = .55; EB(c, -2, -8 * Math.abs(f) - 2, 3.5, 8, '#e0f7fa', -.3); c.restore(); },
    libelula(c, t, ko) { const f = ko ? 0 : Math.sin(t * 36); EB(c, -4, 0, 15, 2.2, '#00897b'); EB(c, 14, 0, 4, 3.6, '#00695c'); olho(c, 16, -1, 1.7, ko); c.globalAlpha = .6; for (const [x, s] of [[2, 1], [8, 1]]) { EB(c, x - 4, -8 * Math.abs(f) - 2, 12, 3, '#b3e5fc', -.2 * s); EB(c, x - 4, 8 * Math.abs(f) + 2, 12, 3, '#b3e5fc', .2 * s); } c.globalAlpha = 1; },
    baratavoa(c, t, ko) { const f = ko ? 0 : Math.abs(Math.sin(t * 22)); for (const x of [-5, 1, 7]) { LB(c, x, 4, x - 2, 10, 1.6, '#3b2412'); LB(c, x, -4, x - 2, -10, 1.6, '#3b2412'); } c.globalAlpha = .75; EB(c, -5, -7 - 6 * f, 12, 5, '#c9a36a', -.3 * f - .1); EB(c, -5, 7 + 6 * f, 12, 5, '#c9a36a', .3 * f + .1); c.globalAlpha = 1; EB(c, 0, 0, 12, 6.5, '#6b3f1b'); EB(c, 11, 0, 5, 4.5, '#4e2c12'); LB(c, 14, -2, 21, -7, 1.1, '#3b2412'); olho(c, 13, -2, 1.5, ko); },
    marimbondo(c, t, ko) { const f = ko ? 0 : Math.abs(Math.sin(t * 40)); c.globalAlpha = .6; EB(c, -1, -7 - 5 * f, 8, 4, '#e3f2fd', -.4); EB(c, -1, 7 + 5 * f, 8, 4, '#e3f2fd', .4); c.globalAlpha = 1; EB(c, -6, 0, 8, 5.6, '#fbc02d'); for (const x of [-9, -5, -1]) LB(c, x, -5, x, 5, 2, '#111'); EB(c, 4, 0, 4.5, 4.5, '#f9a825'); EB(c, 9, 0, 4.2, 4.2, '#111'); LB(c, -14, 0, -19, 2, 1.6, '#444'); olho(c, 10, -1.5, 1.4, ko); },
    rato(c, t, ko) { const w = ko ? 0 : Math.sin(t * 14) * 2; c.strokeStyle = '#d99a9a'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, 2); c.quadraticCurveTo(-26, 8 + w * 2, -38, -2 - w); c.stroke(); for (const x of [-7, 7]) { LB(c, x, 6, x - 3 + w, 11, 2.6, '#7a7a80'); } EB(c, -2, 0, 15, 8, '#8d8d94'); EB(c, -2, 3, 10, 4, '#b5b5bb'); EB(c, 14, 1, 7.5, 5.2, '#9a9aa1'); EB(c, 21, 2, 2.4, 2.2, '#f48fb1'); EB(c, 10, -6, 4, 4.4, '#e8a3b5'); olho(c, 16, -1.5, 1.8, ko); },
    pombo(c, t, ko) { DRAW.passaro(c, t, ko, ['#8a919b', '#c5cbd3'], 1.1); if (!ko) { EB(c, 7, -1.5, 4, 3, '#7e57c2'); EB(c, 8, -2.5, 2.6, 1.6, '#26a69a'); } },
    morcego(c, t, ko) { const f = ko ? 0 : Math.sin(t * 18); c.save(); c.translate(-2, -3); c.rotate(-.5 + f * .9); c.fillStyle = '#2a1b36'; c.strokeStyle = 'rgba(10,0,20,.8)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(-4, -20); c.lineTo(-10, -13); c.lineTo(-15, -22); c.lineTo(-20, -8); c.lineTo(-11, -2); c.closePath(); c.fill(); c.stroke(); c.restore(); EB(c, 0, 0, 9, 6.5, '#4a3560'); EB(c, 8, -2, 5.5, 4.8, '#5a4272'); c.fillStyle = '#3b2a4a'; c.beginPath(); c.moveTo(6, -5); c.lineTo(7, -12); c.lineTo(10, -6); c.fill(); c.beginPath(); c.moveTo(10, -6); c.lineTo(13, -12); c.lineTo(13, -4); c.fill(); if (ko) olho(c, 10, -3, 1.8, true); else { E(c, 10.5, -3, 1.8, 1.8, '#ff5252'); E(c, 10.9, -3, .7, .7, '#000'); } E(c, 12.5, 1, 1.6, 1, '#fff'); },
    sapo(c, t, ko, o) { const pulo = o.hop ? 1 : 0; LB(c, -8, 4, -14, pulo ? 12 : 8, 4.5, '#5d7a2b'); EB(c, -14, pulo ? 12 : 9, 6, 2.6, '#5d7a2b'); EB(c, 0, 0, 14, 10, '#6b8e23'); EB(c, 0, 4, 9, 5, '#b7c97a'); EB(c, 10, -2, 8, 7, '#789f2a'); EB(c, 9, -8, 4, 4, '#fff'); EB(c, 14, -7, 3.6, 3.6, '#fff'); olho(c, 9, -8, 2, ko); olho(c, 14, -7, 2, ko); c.strokeStyle = '#3d4f17'; c.lineWidth = 1.4; c.beginPath(); c.arc(14, 0, 4, .2, 1.6); c.stroke(); EB(c, -2, -4, 2, 1.6, '#4a5f1a'); EB(c, 3, -5, 1.6, 1.4, '#4a5f1a'); },
    lacraia(c, t, ko) { const n = 11; for (let i = 0; i < n; i++) { const x = 28 - i * 5.4, y = ko ? 0 : Math.sin(t * 8 - i * .7) * 3, w = ko ? 0 : Math.sin(t * 16 - i) * 2; LB(c, x, y - 4, x - 2 + w, y - 11, 1.5, '#7a2410'); LB(c, x, y + 4, x - 2 - w, y + 11, 1.5, '#7a2410'); EB(c, x, y, 3.6, 5.5, i % 2 ? '#c8461c' : '#e0592a'); } EB(c, 31, 0, 5, 5, '#8c2c0f'); LB(c, 34, -3, 40, -7, 1.3, '#4a1708'); LB(c, 34, 3, 40, 7, 1.3, '#4a1708'); olho(c, 32, -2, 1.5, ko); },
    ave(c, t, ko, d) { const f = ko ? 0 : Math.sin(t * 13), [c1, c2] = d.cor, e = d.enf;
        if (e === 'leque') for (let i = -3; i <= 3; i++) { const x = -18 + Math.abs(i) * 1.5, y = i * 5.5; LB(c, -8, 0, x, y, 2, '#2e7d32'); EB(c, x, y, 4, 4, '#43a047'); E(c, x, y, 2, 2, '#1e40ff'); }
        if (e === 'cauda' || e === 'fogo') { const w = f * 3; LB(c, -10, 1, -28, 6 + w, 4, c1); LB(c, -10, 3, -24, 12 - w, 3, c2); if (e === 'fogo' && !ko) for (let i = 0; i < 4; i++) E(c, -22 - i * 5, 6 + Math.sin(t * 20 + i) * 4, 4 - i * .7, 3 - i * .5, i % 2 ? '#ffd54f' : '#ff3d00'); }
        if (e === 'pernas') { LB(c, -3, 6, -12, 16, 1.6, '#e91e63'); LB(c, 2, 6, -6, 17, 1.6, '#e91e63'); LB(c, 8, -2, 14, -10, 4, c1); }
        EB(c, -11, 2, 9, 3, d.asa, .35); EB(c, 0, 0, 13, 9, c1); EB(c, 1, 3, 9, 5, c2);
        const hx = e === 'pernas' ? 16 : 11, hy = e === 'pernas' ? -11 : -5, hr = e === 'coruja' ? 8.5 : 6.5; EB(c, hx, hy, hr, hr, c1);
        c.fillStyle = d.bico; c.beginPath(); c.moveTo(hx + 4, hy - 3); if (e === 'bicao') c.quadraticCurveTo(hx + 22, hy - 5, hx + 19, hy + 5); else c.lineTo(hx + 12, hy + 1); c.lineTo(hx + 4, hy + 3); c.fill();
        if (e === 'coruja') { olho(c, hx - 1, hy - 1, 3, ko); olho(c, hx + 5, hy - 1, 3, ko); LB(c, hx - 4, hy - 6, hx - 6, hy - 12, 2.5, c1); LB(c, hx + 4, hy - 6, hx + 6, hy - 12, 2.5, c1); } else olho(c, hx + 2, hy - 1, 2, ko);
        if (e === 'crista' || e === 'fogo') for (let i = 0; i < 3; i++) LB(c, hx - 1, hy - 5, hx - 6 - i * 3, hy - 12 + i * 3, 2, d.bico);
        if (e === 'chifres') { LB(c, hx - 2, hy - 5, hx - 6, hy - 14, 2.4, '#fff8e1'); LB(c, hx + 2, hy - 5, hx + 1, hy - 14, 2.4, '#fff8e1'); LB(c, -12, 2, -30, 8 + f * 3, 4, c1); }
        c.save(); c.translate(-2, -3); c.rotate(-.5 + f * .9); EB(c, -2, -10, 6, 13, d.asa, .2); c.restore(); },
    pomo(c, t, ko) { const f = ko ? 0 : Math.abs(Math.sin(t * 34)); c.globalAlpha = .8; for (const s of [-1, 1]) { EB(c, s * 12, -4 - 5 * f, 9, 3.4, '#fffde7', -s * (.2 + .5 * f)); } c.globalAlpha = 1; EB(c, -3, 1, 6.5, 8, '#ffc107'); EB(c, 3, 1, 6.5, 8, '#ffb300'); E(c, -3, -3, 2.4, 1.8, '#fffde7'); LB(c, 0, -6, 1, -11, 1.6, '#795548'); EB(c, 4.5, -10, 4, 2, '#7cb342', -.4); }
};
const tri = (c, f, ...p) => { c.fillStyle = f; c.strokeStyle = 'rgba(20,10,0,.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); c.stroke(); };
const asas = (c, t, v, x, y, rx, ry) => { const f = Math.abs(Math.sin(t * v)); c.globalAlpha = .65; EB(c, x, -y - 3 * f, rx, ry, '#e3f2fd', -.4); EB(c, x, y + 3 * f, rx, ry, '#e3f2fd', .4); c.globalAlpha = 1; };
const ART = {
    mosca(c, t, a, b) { asas(c, t, 40, -3, 6, 9, 4); EB(c, -3, 0, 7, 4.5, a); EB(c, 6, 0, 4.5, 4, a); E(c, 8, -2, 2.6, 2.6, b); LB(c, 10, 1, 17, 3, 1, '#222'); },
    abelha(c, t, a, b) { asas(c, t, 36, -1, 8, 8, 5); EB(c, -3, 0, 10, 7, a); for (const x of [-8, -3, 2]) LB(c, x, -5, x, 5, 2.4, b); EB(c, 9, -1, 5, 5, '#3e2723'); olho(c, 11, -2, 1.8); LB(c, -13, 0, -17, 1, 1.5, b); },
    borb(c, t, a, b) { const k = .35 + .65 * Math.abs(Math.sin(t * 12)); for (const s of [-1, 1]) { EB(c, 3, s * 9 * k, 9, 9 * k, a, s * .5); EB(c, -8, s * 7 * k, 7, 6.5 * k, b, -s * .4); E(c, 4, s * 10 * k, 2.6, 2.6 * k, '#fff'); } EB(c, -1, 0, 11, 2.6, '#3e2723'); olho(c, 10, -1, 1.7); LB(c, 11, -2, 17, -8, 1, '#3e2723'); },
    joana(c, t, a, b) { asas(c, t, 30, -4, 11, 10, 4); EB(c, -1, 0, 11, 9, a); LB(c, -12, 0, 9, 0, 1.3, b); for (const [x, y] of [[-5, -4], [1, 4], [-6, 4], [3, -4]]) E(c, x, y, 2, 2, b); EB(c, 11, 0, 4.5, 5, '#111'); olho(c, 13, -2, 1.6); },
    vaga(c, t, a, b) { c.globalAlpha = .3 + .25 * Math.sin(t * 9); E(c, -9, 1, 14, 12, b); c.globalAlpha = 1; asas(c, t, 34, 0, 7, 8, 4); EB(c, -7, 1, 7, 5.5, b); EB(c, 2, 0, 8, 5, a); olho(c, 8, -1, 2.2); },
    morc(c, t, a, b) { const f = Math.sin(t * 16) * 7; tri(c, a, 0, -2, -5, -20 + f, -11, -12 + f, -17, -19 + f, -21, -3 + f, -8, 3); EB(c, 0, 0, 9, 7, b); EB(c, 8, -2, 6, 5, b); tri(c, a, 5, -5, 6, -13, 10, -6); tri(c, a, 10, -6, 14, -12, 13, -3); E(c, 10, -3, 1.8, 1.8, '#ff5252'); E(c, 12, 1, 1.5, 1, '#fff'); },
    papel(c, t, a, b) { const w = Math.sin(t * 5) * 2; tri(c, a, 19, 0, -17, -12 + w, -8, 0); tri(c, b, 19, 0, -8, 0, -12, 9 - w); tri(c, '#cfd8dc', 19, 0, -8, 0, -17, -4); },
    bexiga(c, t, a, b) { const w = Math.sin(t * 4) * 3; c.strokeStyle = '#444'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 12); c.quadraticCurveTo(w * 2, 18, -w, 27); c.stroke(); EB(c, 0, -1, 10, 13, a); tri(c, a, -3, 15, 3, 15, 0, 10); E(c, -4, -6, 2.5, 4, b); },
    pipa(c, t, a, b) { const w = Math.sin(t * 6) * 4; c.strokeStyle = '#444'; c.lineWidth = 1; c.beginPath(); c.moveTo(-10, 6); c.quadraticCurveTo(-22, 14 + w, -34, 8 - w); c.stroke(); for (const x of [-18, -26, -33]) tri(c, b, x - 3, 8, x + 3, 14, x + 3, 8); tri(c, a, 0, -17, 13, -2, 0, 15, -13, -2); tri(c, b, 0, -17, 13, -2, 0, -2); tri(c, b, 0, -2, 0, 15, -13, -2); },
    guarda(c, t, a, b) { c.save(); c.rotate(Math.sin(t * 3) * .25); LB(c, 0, -8, 0, 12, 2, '#5d4037'); LB(c, 0, 12, 5, 13, 2, '#5d4037'); c.beginPath(); c.arc(0, -1, 16, 3.1416, 6.2832); c.fillStyle = a; c.fill(); tri(c, b, 0, -17, -6, -1, 6, -1); c.restore(); },
    aviao(c, t, a, b) { tri(c, b, -17, -2, -25, -14, -10, -3); EB(c, 0, 0, 23, 7, a); tri(c, b, -4, 2, 6, 2, -6, 16, -13, 16); tri(c, b, -2, -4, 8, -4, 2, -14, -4, -14); for (const x of [-2, 5]) E(c, x, -2, 2.4, 2.4, '#4fc3f7'); EB(c, 16, -3, 5, 3, '#b3e5fc'); LB(c, 25, -10 * Math.sin(t * 40), 25, 10 * Math.sin(t * 40), 2.5, '#444'); },
    jato(c, t, a, b) { for (let i = 0; i < 4; i++) E(c, -30 - i * 8, Math.sin(t * 20 + i), 5 - i, 3.5 - i * .6, i ? '#eceff1' : '#ff9100'); tri(c, b, -16, -2, -26, -15, -18, -15, -7, -3); tri(c, a, 30, 1, 14, -5, -24, -5, -24, 5, 16, 5); tri(c, b, 6, 2, -12, 2, -20, 15, -12, 15); E(c, 15, -2, 5, 2.4, '#4fc3f7'); },
    heli(c, t, a, b) { LB(c, -10, -2, -28, -5, 4, a); LB(c, -28, -12 * Math.sin(t * 30), -28, 2 + 8 * Math.sin(t * 30), 2, '#333'); EB(c, 3, 1, 15, 10, a); EB(c, 11, -1, 7, 6, b); LB(c, 0, -9, 0, -14, 2, '#333'); LB(c, -24 * Math.cos(t * 30), -14, 24 * Math.cos(t * 30), -14, 2.5, '#222'); LB(c, -8, 15, 14, 15, 2, '#333'); LB(c, -4, 10, -5, 15, 1.5, '#333'); LB(c, 8, 10, 9, 15, 1.5, '#333'); },
    drone(c, t, a, b) { LB(c, -15, -3, 15, -3, 3, a); for (const x of [-16, 16]) { LB(c, x, -3, x, -9, 2, a); LB(c, x - 9 * Math.cos(t * 40), -9, x + 9 * Math.cos(t * 40), -9, 2, '#607d8b'); } EB(c, 0, 0, 9, 6, a); E(c, 4, 2, 2.8, 2.8, b); LB(c, -5, 5, -8, 10, 1.5, a); LB(c, 5, 5, 8, 10, 1.5, a); },
    balao(c, t, a, b) { LB(c, -8, 8, -5, 19, 1, '#5d4037'); LB(c, 8, 8, 5, 19, 1, '#5d4037'); EB(c, 0, -6, 15, 18, a); EB(c, 0, -6, 6, 18, b); tri(c, '#8d6e63', -6, 18, 6, 18, 5, 26, -5, 26); E(c, 0, 14, 2.5, 3.5 + Math.sin(t * 15), '#ffab00'); },
    dirig(c, t, a, b) { tri(c, b, -20, -2, -31, -14, -30, 2); tri(c, b, -20, 4, -31, 16, -28, 2); EB(c, 0, 0, 28, 13, a); LB(c, -20, 0, 26, 0, 3, b); tri(c, '#5d4037', -8, 12, 10, 12, 7, 19, -5, 19); for (const x of [-3, 3]) E(c, x, 15, 1.6, 1.6, '#ffee58'); },
    foguete(c, t, a, b) { const f = Math.sin(t * 30) * 3; tri(c, '#ff9100', -19, -6, -34 - f, 0, -19, 6); tri(c, '#ffee58', -19, -3, -27 - f, 0, -19, 3); tri(c, b, -10, -7, -20, -15, -20, -5); tri(c, b, -10, 7, -20, 15, -20, 5); EB(c, -2, 0, 18, 8, a); tri(c, b, 12, -6, 26, 0, 12, 6); E(c, 3, 0, 4, 4, '#4fc3f7'); },
    tapete(c, t, a, b) { c.beginPath(); for (let x = -24; x <= 24; x += 8) c.lineTo(x, Math.sin(t * 7 + x * .15) * 4 - 3); for (let x = 24; x >= -24; x -= 8) c.lineTo(x, Math.sin(t * 7 + x * .15) * 4 + 6); c.closePath(); c.fillStyle = a; c.fill(); c.strokeStyle = b; c.lineWidth = 2.5; c.stroke(); for (const x of [-12, 0, 12]) E(c, x, Math.sin(t * 7 + x * .15) * 4 + 1.5, 3, 2.5, b); for (const x of [-27, 27]) LB(c, x, -1, x + (x < 0 ? -4 : 4), 6, 1.5, b); },
    asad(c, t, a, b) { LB(c, 0, -6, -5, 9, 1, '#333'); LB(c, 8, -5, 0, 9, 1, '#333'); tri(c, a, 24, -4, -23, -17, -10, -3); tri(c, b, 24, -4, -10, -3, -25, 2); LB(c, -9, 11, 7, 9, 4, '#37474f'); E(c, 10, 8, 3.5, 3.5, '#ffcc80'); },
    paraq(c, t, a, b) { for (const x of [-15, 0, 15]) LB(c, x, -7, 0, 12, .8, '#333'); c.beginPath(); c.arc(0, -7, 17, 3.1416, 6.2832); c.fillStyle = a; c.fill(); c.stroke(); tri(c, b, 0, -24, -6, -7, 6, -7); E(c, 0, 12, 4, 4, '#ffcc80'); LB(c, 0, 16, 0, 23, 4, '#1565c0'); },
    bruxa(c, t, a, b) { LB(c, -10, 7, 24, 3, 3, '#8d5a2b'); tri(c, '#d9a441', -10, 7, -29, -1, -27, 9, -30, 16); tri(c, a, -8, 6, 2, -10, 8, 6); tri(c, '#311b92', -3, -4, -20 - Math.sin(t * 9) * 4, 0, -4, 5); E(c, 4, -11, 5, 5, b); tri(c, '#111', -4, -14, 13, -14, 0, -28); LB(c, 4, 1, 14, 3, 2.5, '#111'); olho(c, 6, -11, 1.5); },
    ovni(c, t, a, b) { c.globalAlpha = .25; tri(c, b, -8, 6, 8, 6, 17, 24, -17, 24); c.globalAlpha = 1; EB(c, 0, -5, 10, 9, '#b3e5fc'); EB(c, 0, -5, 4, 4.5, b); EB(c, 0, 2, 23, 7, a); for (let i = -2; i <= 2; i++) E(c, i * 9, 3, 2, 2, Math.sin(t * 10 + i) > 0 ? b : '#ff1744'); },
    satel(c, t, a, b) { LB(c, -24, 0, 24, 0, 2, '#90a4ae'); for (const x of [-18, 18]) { tri(c, b, x - 9, -7, x + 9, -7, x + 9, 7, x - 9, 7); LB(c, x, -7, x, 7, 1, '#90caf9'); } EB(c, 0, 0, 8, 9, a); LB(c, 0, -9, 4, -16, 1.5, '#cfd8dc'); E(c, 4, -16, 2.5, 2.5, Math.sin(t * 8) > 0 ? '#ff1744' : '#fff'); },
    treno(c, t, a, b) { LB(c, -20, 13, 14, 13, 2.5, b); LB(c, 14, 13, 20, 7, 2.5, b); tri(c, a, -22, -9, -12, 9, 10, 9, 14, -1, -10, -1); EB(c, -10, -9, 8, 7, '#8d6e63'); LB(c, 10, 2, 17, -2, 1, '#333'); EB(c, 21, -3, 7, 5, '#a1887f'); LB(c, 23, -7, 27, -15, 1.5, '#5d4037'); E(c, 28, -2, 2, 2, '#ff1744'); },
    cometa(c, t, a, b) { for (let i = 6; i > 0; i--) { c.globalAlpha = .75 - i * .1; E(c, 8 - i * 7, Math.sin(t * 12 + i) * 1.5, 10 - i, 10 - i, a); } c.globalAlpha = 1; tri(c, a, 11, -13, 14, -4, 23, -3, 16, 3, 19, 12, 11, 7, 3, 12, 6, 3, -1, -3, 8, -4); E(c, 11, 0, 4, 4, b); }
};
function desenharBicho(c, o, ko, al) {
    const t = ko ? 0 : o.age * (o.z === 'c' ? 1 : 1.2), d = o.d;
    c.save(); c.globalAlpha = al == null ? 1 : al;
    if (d.rar >= 2 && !ko) { c.globalAlpha = .2 + .12 * Math.sin(o.age * 7); E(c, o.x, o.y, (d.len * .6 + 8) * o.sc, (d.r + 9) * o.sc, RAR[d.rar][1]); c.globalAlpha = al == null ? 1 : al; }
    if (o.gold && !ko) { c.globalAlpha = .35 + .2 * Math.sin(o.age * 8); E(c, o.x, o.y, d.len * .6 + 8, d.r + 10, '#ffd54f'); c.globalAlpha = al == null ? 1 : al; }
    if (!ko && o.z === 'g') E(c, o.x, o.y + (d.r + 3) * o.sc, d.len * .5 * o.sc, 3.5 * o.sc, 'rgba(0,0,0,.28)');
    c.translate(o.x, o.y); c.scale(1.22 * o.sc, 1.22 * o.sc); if (o.dir < 0 && !ko) c.scale(-1, 1); c.rotate(o.ang);
    if (d.art === 'p') DRAW.passaro(c, t, ko, d.cor, 1); else if (d.art) ART[d.art](c, t, d.cor[0], d.cor[1]); else if (o.tipo === 'pomo') DRAW.pomo(c, t, ko); else if (o.tipo === 'morcegao') DRAW.morcego(c, t, ko); else if (d.asa) DRAW.ave(c, t, ko, d); else if (o.tipo === 'sabia' || o.tipo === 'bemtevi' || o.tipo === 'canario') DRAW.passaro(c, t, ko, d.cor, o.tipo === 'canario' ? .85 : 1); else if (o.tipo === 'sapo') DRAW.sapo(c, t, ko, o); else DRAW[o.tipo](c, t, ko, o);
    if (!ko && G && G.frz[o.z] > 0) { c.globalAlpha = .5; E(c, 0, 0, d.len * .5 + 4, d.r + 5, '#8fd8ff'); c.globalAlpha = 1; c.strokeStyle = '#e1f5fe'; c.lineWidth = 1.5; c.stroke(); }
    c.restore();
}
function cenario(c) {
    if (G.chefe) { c.fillStyle = '#000'; c.fillRect(-10, -10, W + 20, MURO1 + 30); for (let i = 0; i < 60; i++) { c.globalAlpha = .25 + .5 * Math.abs(Math.sin(G.t * 2 + i)); c.fillStyle = '#fff'; c.fillRect((i * 97) % W, (i * 61) % MURO1, 1.6, 1.6); } c.globalAlpha = 1; c.fillStyle = '#10180f'; c.fillRect(-10, MURO1 + 6, W + 20, H - MURO1); return; }
    const g = c.createLinearGradient(0, 0, 0, MURO0); g.addColorStop(0, '#4aa8e8'); g.addColorStop(1, '#bfe6fb'); c.fillStyle = g; c.fillRect(0, 0, W, MURO0);
    E(c, 300, 60, 26, 26, '#fff3b0'); c.globalAlpha = .25; E(c, 300, 60, 44, 44, '#fff3b0'); c.globalAlpha = 1;
    for (const n of G.nuvens) { c.fillStyle = 'rgba(255,255,255,.9)'; for (const [dx, dy, r] of [[0, 0, 18], [20, -6, 22], [42, 2, 16], [18, 8, 16]]) { c.beginPath(); c.arc(n.x + dx * n.s, n.y + dy * n.s, r * n.s, 0, 6.2832); c.fill(); } }
    c.fillStyle = '#7bb661'; c.beginPath(); c.moveTo(0, MURO0); c.quadraticCurveTo(80, 205, 170, MURO0 - 18); c.quadraticCurveTo(260, 190, W, MURO0 - 8); c.lineTo(W, MURO0); c.fill();
    // muro de tijolos
    c.fillStyle = '#b5543a'; c.fillRect(0, MURO0, W, MURO1 - MURO0); c.strokeStyle = 'rgba(70,25,15,.55)'; c.lineWidth = 1.4;
    for (let y = MURO0 + 20, r = 0; y < MURO1; y += 20, r++) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (r % 2) * 20; x < W; x += 40) { c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x, y); c.stroke(); } }
    c.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 26; i++) { c.fillRect((i * 97) % W, MURO0 + ((i * 53) % 140), 18, 8); }
    c.fillStyle = '#d8d2c6'; c.fillRect(0, MURO0 - 8, W, 12); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(0, MURO0 - 8, W, 3); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, MURO0 + 4, W, 8);
    c.fillStyle = '#4b7d2c'; c.beginPath(); c.moveTo(0, MURO1 - 6); for (let x = 0; x <= W; x += 12) c.lineTo(x, MURO1 - 6 - (x % 24 ? 6 : 2)); c.lineTo(W, MURO1 + 8); c.lineTo(0, MURO1 + 8); c.fill();
    const gc = c.createLinearGradient(0, MURO1, 0, H); gc.addColorStop(0, '#6aa84a'); gc.addColorStop(.2, '#8b6a3e'); gc.addColorStop(1, '#5a4125'); c.fillStyle = gc; c.fillRect(0, MURO1 + 6, W, H - MURO1);
    c.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 40; i++) E(c, (i * 71) % W, 430 + (i * 37) % 200, 5 + i % 5, 2, 'rgba(60,40,20,.35)');
}
// cada estilingue: forma das hastes (12), cabo (8), cor e acabamento próprios
const BASE = [['#6b4423', '#a9774a', 0, 0], ['#c98a4b', '#f0c088', 1, 1], ['#9fb4c0', '#ffffff', 2, 2], ['#22282c', '#78909c', 3, 3], ['#1565c0', '#64b5f6', 4, 4], ['#d84315', '#ffcc80', 5, 5]];
function visual(i) { if (BASE[i]) return BASE[i]; const h = Math.round(i * 137.5) % 360, ac = i % 3; return [`hsl(${h},${[75, 45, 95][ac]}%,${[42, 30, 55][ac]}%)`, `hsl(${(h + [20, 180, 45][ac]) % 360},90%,75%)`, (i * 5 + 1) % 12, (i * 3 + (i >> 3)) % 8]; }
function forquilha(c, i) { // desenha cabo e hastes; devolve as pontas onde o elástico prende
    const sl = SLINGS[i], [cor, luz, forma, cabo] = visual(i), m = sl.multi || 1, ab = 22 + (i * 7 % 11), alt = 30 + (i * 11 % 19);
    const tl = [AX - ab, AY - alt], tr = [AX + ab, AY - alt], base = AY + 6;
    const traco = (w, cmds) => { for (const [col, esp] of [['rgba(10,5,0,.75)', w + 3], [cor, w], [luz, w * .22]]) { c.strokeStyle = col; c.lineWidth = esp; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); cmds(); c.stroke(); } };
    const reta = (w, ...p) => traco(w, () => { c.moveTo(p[0], p[1]); for (let k = 2; k < p.length; k += 2) c.lineTo(p[k], p[k + 1]); });
    const arco = (w, x, y, cx, cy, x2, y2) => traco(w, () => { c.moveTo(x, y); c.quadraticCurveTo(cx, cy, x2, y2); });
    if (i >= 30) { c.globalAlpha = .18 + .12 * Math.sin((G ? G.t : 0) * 5 + i); E(c, AX, AY - alt / 2, ab + 20, alt + 14, luz); c.globalAlpha = 1; }
    for (const [s, p] of [[-1, tl], [1, tr]]) {
        const [x, y] = p;
        if (forma === 0) { reta(s < 0 ? 12 : 9, AX, base, AX + s * 8, AY - alt * .45, x, y); reta(4, AX + s * 8, AY - alt * .45, x + s * 12, AY - alt * .5); }
        else if (forma === 1) { arco(10, AX, base, x, AY, x, y); EB(c, x + s * 9, y + 12, 9, 4, '#66bb6a', s * .6); }
        else if (forma === 2) reta(8, AX, base, x, base - 4, x, y);
        else if (forma === 3) { reta(12, AX, base, x + s * 5, AY - 8, x, y); reta(4, AX, AY - 8, x + s * 5, AY - 8); }
        else if (forma === 4) arco(9, AX, base, AX + s * (ab + 24), AY - 4, x, y);
        else if (forma === 5) { reta(9, AX, base, x, y); reta(5, AX + s * ab * .5, AY - alt * .45, x + s * 10, y + 6); }
        else if (forma === 6) { arco(9, AX, base, x + s * 22, AY - alt * .2, x, y); arco(5, x, y, x - s * 4, y - 16, x + s * 12, y - 12); }
        else if (forma === 7) reta(8, AX, base, x + s * 12, AY - alt * .25, x - s * 6, AY - alt * .55, x, y);
        else if (forma === 8) { for (let k = 0; k < 4; k++) poli(c, [AX + s * 6, AY - k * 7, x + s * (26 - k * 3), y + 4 + k * 10, x + s * 4, y + 12 + k * 9], k % 2 ? cor : luz, '#000'); reta(9, AX, base, x, y); }
        else if (forma === 9) { for (let k = 1; k <= 6; k++) { const u = k / 6; EB(c, AX + (x - AX) * u, base + (y - base) * u - Math.sin(u * 3.14) * 4, 7 - u * 2, 7 - u * 2, k % 2 ? '#efebe9' : '#bcaaa4'); } E(c, x, y, 7, 7, cor); }
        else if (forma === 10) { reta(6, AX - s * 3, base, x - s * 7, y); reta(6, AX + s * 5, base, x + s * 5, y); for (let k = 1; k < 4; k++) reta(3, AX + (x - AX) * k / 4 - 5, base + (y - base) * k / 4, AX + (x - AX) * k / 4 + 5, base + (y - base) * k / 4); }
        else { poli(c, [AX, base + 6, x + s * 10, AY - alt * .3, x + s * 3, y - 8, x - s * 6, y + 2, AX, AY - 12], cor, luz); }
    }
    if (m > 1) for (let k = 0, n = Math.min(4, m - 1); k < n; k++) { const x = AX + (n === 1 ? 0 : -ab * .6 + ab * 1.2 * k / (n - 1)); reta(5, AX, AY + 2, x, AY - alt - 18); EB(c, x, AY - alt - 19, 4, 4, luz); }
    if (cabo === 0) { reta(17, AX, H + 8, AX, base); for (let y = AY + 26; y < H; y += 20) reta(2, AX - 5, y, AX + 4, y + 7); }
    else if (cabo === 1) { reta(14, AX, H + 8, AX, base); for (let y = AY + 20; y < H; y += 9) Ln(c, AX - 9, y, AX + 9, y + 5, 4, luz); }
    else if (cabo === 2) { reta(10, AX, H + 8, AX, base); for (let y = AY + 22; y < H; y += 13) EB(c, AX, y, 12, 5, y % 2 ? cor : '#37474f'); }
    else if (cabo === 3) { reta(12, AX, AY + 30, AX, base); poli(c, [AX - 15, AY + 28, AX + 15, AY + 28, AX + 11, H + 4, AX - 11, H + 4], '#212121', luz); for (let y = AY + 40; y < H - 8; y += 16) EB(c, AX + 12, y, 6, 7, '#424242'); }
    else if (cabo === 4) { reta(13, AX, AY + 34, AX, base); traco(8, () => c.ellipse(AX, AY + 58, 17, 24, 0, 0, 6.2832)); }
    else if (cabo === 5) { reta(12, AX, H + 8, AX, base); reta(9, AX - 30, AY + 24, AX + 30, AY + 24); lados(s => EB(c, AX + s * 32, AY + 24, 6, 6, luz)); reta(19, AX, H + 8, AX, AY + 48); }
    else if (cabo === 6) { poli(c, [AX - 7, base, AX + 7, base, AX + 18, H + 6, AX - 18, H + 6], cor, luz); for (const y of [AY + 30, AY + 52, AY + 74]) { poli(c, [AX, y - 8, AX + 6, y, AX, y + 8, AX - 6, y], luz, '#000'); } }
    else { traco(14, () => { c.moveTo(AX, base); c.bezierCurveTo(AX - 22, AY + 35, AX + 22, AY + 55, AX, H + 8); }); for (let y = AY + 24; y < H; y += 14) E(c, AX + Math.sin((y - AY) / 16) * -7, y, 3, 3, luz); }
    const no = i % 6; // enfeite no encontro das hastes
    if (no === 1) { E(c, AX, AY + 10, 10, 10, '#000'); E(c, AX, AY + 10, 8, 8, luz); E(c, AX - 2, AY + 8, 2.5, 2.5, '#fff'); }
    else if (no === 2) poli(c, [AX, AY, AX + 10, AY + 12, AX, AY + 26, AX - 10, AY + 12], luz, '#000');
    else if (no === 3) { EB(c, AX, AY + 11, 11, 10, '#efebe9'); lados(s => E(c, AX + s * 4, AY + 9, 2.5, 3, '#111')); }
    else if (no === 4) { c.fillStyle = luz; c.font = 'bold 20px Arial'; c.textAlign = 'center'; c.fillText('★', AX, AY + 19); }
    else if (no === 5) lados(s => curva(c, AX, AY + 10, AX + s * 14, AY + 14, AX + s * 16, AY + 36, 4, i % 2 ? '#e53935' : luz));
    return [tl, tr];
}
function elastico(c, p, x, y, bc) { // espessura e textura mudam conforme o elástico equipado
    const i = SV.eq.band, w = i < 5 ? [3, 6, 4.5, 4, 4.5][i] : 3.5 + (i % 7) * .6, tipo = i < 5 ? ['liso', 'liso', 'brilho', 'duplo', 'raio'][i] : ['liso', 'duplo', 'trancado', 'gomos', 'brilho', 'raio'][i % 6];
    const L = (ox, oy, esp, col) => Ln(c, p[0] + ox, p[1] + oy, x + ox, y + oy, esp, col);
    if (tipo === 'duplo') { L(0, -3.5, w * .7, bc); L(0, 3.5, w * .7, bc); return; }
    if (tipo === 'brilho') { c.globalAlpha = .35; L(0, 0, w * 2.6, bc); c.globalAlpha = 1; L(0, 0, w, bc); L(0, 0, 1.4, '#fff'); return; }
    if (tipo === 'raio') { c.strokeStyle = bc; c.lineWidth = w * .8; c.beginPath(); c.moveTo(p[0], p[1]); for (let k = 1; k < 8; k++) c.lineTo(p[0] + (x - p[0]) * k / 8, p[1] + (y - p[1]) * k / 8 + (k % 2 ? 4 : -4)); c.lineTo(x, y); c.stroke(); return; }
    L(0, 0, w + 1.5, 'rgba(0,0,0,.5)'); L(0, 0, w, bc);
    if (tipo === 'trancado') { c.setLineDash([4, 4]); L(0, 0, w * .5, 'rgba(255,255,255,.7)'); c.setLineDash([]); }
    if (tipo === 'gomos') for (let k = 1; k < 5; k++) E(c, p[0] + (x - p[0]) * k / 5, p[1] + (y - p[1]) * k / 5, w * .85, w * .85, bc);
}
function estilingue(c) {
    const b = G.band, st = G.st, bc = st.band.col, [tl, tr] = forquilha(c, SV.eq.sling), couro = SV.eq.band ? `hsl(${(20 + SV.eq.band * 29) % 360},45%,30%)` : '#7a4a22';
    elastico(c, tl, b.x - 6, b.y, bc); EB(c, b.x, b.y, 9 + Math.min(3, SV.eq.band / 12), 6, couro[0] === '#' ? couro : '#5d4037'); E(c, b.x, b.y, 7, 4, couro);
    elastico(c, tr, b.x + 6, b.y, bc);
    if (G.rec <= 0) { if (st.st.tr) { c.globalAlpha = .5; E(c, b.x, b.y - 1, st.st.r + 4, st.st.r + 4, st.st.tr[0]); c.globalAlpha = 1; } E(c, b.x, b.y - 1, st.st.r, st.st.r * .85, st.st.col); }
    for (const p of [tl, tr]) EB(c, p[0], p[1], 4.5, 3.5, '#3e2a14');
    if (st.slow < 1 && G.pull) { c.strokeStyle = bc; c.globalAlpha = .5; c.lineWidth = 2; c.beginPath(); c.arc(b.x, b.y, 14, 0, 6.2832); c.stroke(); c.globalAlpha = 1; }
}
function marcas(c, o) { // aura de elite/chefe, veneno, flash de dano e barra de vida
    const w = o.d.len * o.sc * 1.1 + 6;
    if (o.elite || o.boss) { c.globalAlpha = .22 + .1 * Math.sin(o.age * 6); E(c, o.x, o.y, o.d.len * .55 * o.sc + 6, o.d.r * o.sc + 9, o.boss ? '#b388ff' : '#ff5252'); c.globalAlpha = 1; }
    if (o.psn) { c.globalAlpha = .3; E(c, o.x, o.y, o.d.len * .5 * o.sc, o.d.r * o.sc + 3, '#76ff03'); c.globalAlpha = 1; }
    if (o.flash > 0) { c.globalAlpha = Math.min(.8, o.flash * 4); E(c, o.x, o.y, o.d.len * .5 * o.sc + 2, o.d.r * o.sc + 4, '#fff'); c.globalAlpha = 1; }
    if (o.hp0 > 1) { const y = o.y - (o.d.r + 14) * o.sc, f = Math.max(0, o.hp / o.hp0); c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(o.x - w / 2 - 1, y - 1, w + 2, 6); c.fillStyle = f > .5 ? '#66bb6a' : f > .25 ? '#ffca28' : '#ef5350'; c.fillRect(o.x - w / 2, y, w * f, 4); }
}
function mira(c) { // mira de rastro: simula a trajetória com a mesma física do tiro; estilingues/elásticos melhores mostram um rastro maior
    if (!G.pull || G.rec > 0) return; const p = G.pull, dx = AX - p.x, dy = AY - p.y; if (Math.hypot(dx, dy) < 14) return;
    const st = G.st, n = st.aim, drag = st.st.drag * .4;
    for (const q of disparos(p, dx, dy)) {
        let x = q.x, y = q.y, vx = q.vx, vy = q.vy;
        for (let i = 1; i <= n; i++) {
            for (let k = 0; k < 5; k++) { vx -= vx * drag * .01; vy += (G_ - vy * drag) * .01; x += vx * .01; y += vy * .01; }
            if (y > H - 14 || x < 8 || x > W - 8) break;
            const a = 1 - i / (n + 4); c.globalAlpha = .3 + .6 * a; E(c, x, y, 3.4 * a + 1.4, 3.4 * a + 1.4, 'rgba(0,0,0,.55)'); E(c, x, y, 2.4 * a + .8, 2.4 * a + .8, i === n ? st.st.col : '#fff');
        }
    }
    c.globalAlpha = 1;
}
function desenhar() {
    const cv = $('esTab'); if (!cv || !G) return; const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, W, H); if (G.shake > 0) c.translate((Math.random() - .5) * G.shake * 14, (Math.random() - .5) * G.shake * 14);
    cenario(c);
    if (G.chefe) desenharChefe(c);
    const vivos = G.cr.filter(o => o.st === 'v').sort((a, b) => a.y - b.y), kos = G.cr.filter(o => o.st !== 'v');
    for (const o of vivos) { desenharBicho(c, o, false, 1); marcas(c, o); }
    for (const o of kos) {
        if (o.st === 'pisca' && Math.floor(o.ts / .15) % 2) continue; // 3 piscadas
        desenharBicho(c, o, true);
        if (o.st === 'des') for (let i = 0; i < 3; i++) { const a = G.t * 5 + i * 2.1; c.fillStyle = '#ffd54f'; c.font = '12px Arial'; c.textAlign = 'center'; c.fillText('★', o.x + Math.cos(a) * 14, o.y - o.d.r - 10 + Math.sin(a) * 4); }
    }
    clima(c);
    for (const f of G.fx) {
        if (f.k === 'sp') { const p = 1 - f.t / f.T, y = f.y2 * p; c.globalAlpha = .9; c.fillStyle = '#c5e1a5'; c.beginPath(); c.moveTo(f.x, y + 10); c.lineTo(f.x - 3, y - 12); c.lineTo(f.x + 3, y - 12); c.fill(); c.globalAlpha = 1; }
        else if (f.k === 'met') { const p = 1 - f.t / f.T, x = f.x + 110 * (1 - p), y = f.y - 320 * (1 - p); c.strokeStyle = 'rgba(255,152,0,.7)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 40, y - 110); c.lineTo(x, y); c.stroke(); E(c, x, y, 9, 9, '#ff5722'); E(c, x, y, 4, 4, '#fff59d'); }
        else if (f.k === 'bee') { const p = 1 - f.t / f.T; E(c, f.x + (f.x2 - f.x) * p + Math.sin(p * 30) * 6, f.y + (f.y2 - f.y) * p, 4, 3, '#fbc02d'); }
        else if (f.k === 'las') { c.globalAlpha = Math.min(1, f.t * 3); c.lineCap = 'butt'; for (const [w, col] of [[10, '#ff1744'], [3, '#fff']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(0, f.y); c.lineTo(W, f.y); c.moveTo(f.x, 0); c.lineTo(f.x, 460); c.stroke(); } c.globalAlpha = 1; }
        else if (f.k === 'p') { c.globalAlpha = Math.max(0, f.t * 2); E(c, f.x, f.y, 2.6, 2.6, f.c); c.globalAlpha = 1; }
        else if (f.k === 'tr') { c.globalAlpha = Math.max(0, f.t * 2); E(c, f.x, f.y, f.r * Math.min(1, f.t * 3), f.r * Math.min(1, f.t * 3), f.c); c.globalAlpha = 1; }
        else if (f.k === 'ex') { const p = 1 - f.t / .5; c.globalAlpha = Math.max(0, .75 - p); E(c, f.x, f.y, f.R * (.3 + .7 * Math.min(1, p * 2)), f.R * (.3 + .7 * Math.min(1, p * 2)), f.c); E(c, f.x, f.y, f.R * .4 * (1 - p), f.R * .4 * (1 - p), '#fff'); c.globalAlpha = 1; }
        else if (f.k === 'zap') { c.globalAlpha = Math.min(1, f.t * 4); c.strokeStyle = '#fff59d'; c.lineWidth = 3; c.beginPath(); c.moveTo(f.x, f.y); for (let q = 1; q < 6; q++) c.lineTo(f.x + (f.x2 - f.x) * q / 6 + (Math.random() - .5) * 16, f.y + (f.y2 - f.y) * q / 6 + (Math.random() - .5) * 16); c.lineTo(f.x2, f.y2); c.stroke(); c.globalAlpha = 1; }
    }
    for (const s of G.pd) { const tp = s.tp, n = tp.length; if (n < 2) continue; const col = s.st.tr ? s.st.tr[0] : '#ffffff'; c.lineCap = 'round'; for (let i = 1; i < n; i++) { const a = i / n; c.globalAlpha = a * .55; c.strokeStyle = col; c.lineWidth = s.r * 1.6 * a * esc(s); c.beginPath(); c.moveTo(tp[i - 1][0], tp[i - 1][1]); c.lineTo(tp[i][0], tp[i][1]); c.stroke(); } c.globalAlpha = 1; }
    for (const s of G.pd) { c.save(); c.translate(s.x, s.y); const k2 = esc(s); c.scale(k2, k2); if (s.st.tr) { c.globalAlpha = .45; E(c, 0, 0, s.r + 5, s.r + 5, s.st.tr[0]); c.globalAlpha = 1; } c.rotate(s.ang); E(c, 0, 0, s.r, s.r * .88, s.st.col); E(c, -s.r * .3, -s.r * .3, s.r * .35, s.r * .25, 'rgba(255,255,255,.55)'); c.restore(); }
        mira(c); estilingue(c);
    c.textAlign = 'center'; c.font = 'bold 15px Verdana,Arial'; for (const f of G.fx) if (f.k === 't') { c.globalAlpha = Math.min(1, f.t * 2); c.strokeStyle = '#000'; c.lineWidth = 3; c.strokeText(f.txt, Math.max(70, Math.min(W - 70, f.x)), f.y); c.fillStyle = f.c; c.fillText(f.txt, Math.max(70, Math.min(W - 70, f.x)), f.y); c.globalAlpha = 1; }
    if (G.st.combo) { const h2 = '✨ ' + G.st.combos.length + ' combo' + (G.st.combos.length > 1 ? 's' : '') + ' ' + G.st.pr.sp.map(x => SPECIALS[x][1]).join(''); c.font = 'bold 12px Verdana,Arial'; c.fillStyle = '#80d8ff'; c.strokeStyle = '#000'; c.lineWidth = 3; c.textAlign = 'left'; c.strokeText(h2, 8, 38); c.fillText(h2, 8, 38); }
    c.font = 'bold 13px Verdana,Arial'; c.textAlign = 'right'; c.strokeStyle = '#000'; c.lineWidth = 3; c.fillStyle = '#fff'; const hud = G.rv > 0 ? '🐦 REVOADA ' + Math.ceil(G.rv) + 's' : `Fase ${G.fase} · seguidos ${G.seq % META}/${META}`; c.strokeText(hud, W - 8, 20); c.fillText(hud, W - 8, 20);
    if (G.streak > 1) { c.font = 'bold 14px Verdana,Arial'; c.fillStyle = '#ffd54f'; c.strokeStyle = '#000'; c.lineWidth = 3; c.textAlign = 'left'; c.strokeText('Sequência x' + G.streak, 8, 20); c.fillText('Sequência x' + G.streak, 8, 20); }
}
box.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, v = b.dataset.v, i = +b.dataset.i;
    if (a === 'jogar') jogar();
    else if (a === 'trofeus') sala();
    else if (a === 'zerar') { SV.fase = 1; salvar(); jogar(); }
    else if (a === 'menu') menu();
    else if (a === 'hub') { parar(); mostrarTela('telaMaluco'); }
    else if (a === 'loja') { voltarJogo = false; loja(); }
    else if (a === 'lojaJ') { if (G && !G.fim) { G.pausa = true; voltarJogo = true; loja(); } }
    else if (a === 'trofJ') { if (G) { G.pausa = true; voltarJogo = true; sala(); } }
    else if (a === 'retomar') retomar();
    else if (a === 'aba') { if (v === 'trofeus') sala(); else { aba = v; loja(); } }
    else if (a === 'comp') { const it = CAT[aba][i]; if (SV.money >= it.p && !SV.own[aba].includes(i)) { SV.money -= it.p; SV.own[aba].push(i); SV.eq[aba] = i; salvar(); tom(900, .15, .06); loja(); } }
    else if (a === 'eq') { SV.eq[aba] = i; salvar(); loja(); }
    else if (a === 'sair') { if (G && !G.fim) G.pausa = true; if (confirm('Sair da rodada? O dinheiro já ganho fica com você.')) { menu(); } else if (G && !G.fim) { G.pausa = false; G.ult = performance.now(); } }
});
const bt = $('btnHubEstilingue'); if (bt) bt.onclick = () => { JOGO = null; mostrarTela('telaEstilingue'); menu(); };
})();
