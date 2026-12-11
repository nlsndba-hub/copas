// RESPOSTA SEM PERGUNTA — perguntas de capitais (todas com 14 palavras).
(() => {
// 'de|Lugar|Capital'
const ESTADOS = `do|Acre|Rio Branco;de|Alagoas|Maceió;do|Amapá|Macapá;do|Amazonas|Manaus;da|Bahia|Salvador;do|Ceará|Fortaleza;do|Espírito Santo|Vitória;de|Goiás|Goiânia;do|Maranhão|São Luís;de|Mato Grosso|Cuiabá;de|Mato Grosso do Sul|Campo Grande;de|Minas Gerais|Belo Horizonte;do|Pará|Belém;da|Paraíba|João Pessoa;do|Paraná|Curitiba;de|Pernambuco|Recife;do|Piauí|Teresina;do|Rio de Janeiro|Rio de Janeiro;do|Rio Grande do Norte|Natal;do|Rio Grande do Sul|Porto Alegre;de|Rondônia|Porto Velho;de|Roraima|Boa Vista;de|Santa Catarina|Florianópolis;de|São Paulo|São Paulo;de|Sergipe|Aracaju;do|Tocantins|Palmas`;
const PAISES = `da|Argentina|Buenos Aires;do|Chile|Santiago;do|Uruguai|Montevidéu;do|Paraguai|Assunção;do|Peru|Lima;da|Colômbia|Bogotá;da|Venezuela|Caracas;do|Equador|Quito;da|Guiana|Georgetown;do|Suriname|Paramaribo;do|México|Cidade do México;de|Cuba|Havana;do|Panamá|Cidade do Panamá;da|Costa Rica|San José;da|Nicarágua|Manágua;de|Honduras|Tegucigalpa;de|El Salvador|San Salvador;da|Jamaica|Kingston;do|Haiti|Porto Príncipe;do|Canadá|Ottawa;dos|Estados Unidos|Washington;de|Portugal|Lisboa;da|Espanha|Madri;da|França|Paris;da|Itália|Roma;da|Alemanha|Berlim;da|Inglaterra|Londres;da|Irlanda|Dublin;da|Bélgica|Bruxelas;da|Holanda|Amsterdã;da|Suíça|Berna;da|Áustria|Viena;da|Grécia|Atenas;da|Suécia|Estocolmo;da|Noruega|Oslo;da|Dinamarca|Copenhague;da|Finlândia|Helsinque;da|Islândia|Reykjavík;da|Polônia|Varsóvia;da|Hungria|Budapeste;da|Romênia|Bucareste;da|Bulgária|Sófia;da|Sérvia|Belgrado;da|Croácia|Zagreb;da|Ucrânia|Kiev;da|Rússia|Moscou;da|Turquia|Ancara;do|Egito|Cairo;do|Marrocos|Rabat;de|Angola|Luanda;de|Moçambique|Maputo;de|Cabo Verde|Praia;do|Quênia|Nairóbi;da|Etiópia|Adis Abeba;do|Senegal|Dacar;de|Gana|Acra;da|China|Pequim;do|Japão|Tóquio;da|Coreia do Sul|Seul;da|Índia|Nova Délhi;da|Tailândia|Bangcoc;do|Vietnã|Hanói;das|Filipinas|Manila;da|Indonésia|Jacarta;do|Irã|Teerã;do|Iraque|Bagdá;do|Líbano|Beirute;da|Síria|Damasco;da|Jordânia|Amã;da|Arábia Saudita|Riade;do|Afeganistão|Cabul;do|Nepal|Katmandu;da|Austrália|Camberra;da|Nova Zelândia|Wellington`;
const FIM = ['', 'atualmente', 'nos mapas', 'no mapa atual', 'nos dias de hoje', 'de acordo com os mapas', 'de acordo com os mapas atuais'];
const INI = ['Você sabe dizer qual cidade é a capital', 'Qual cidade funciona hoje como sede e capital', 'Pense bem e diga qual é a capital'];
const frase = t => { const n = 14 - t.split(' ').length; return (n > 0 ? t + ' ' + FIM[n] : t) + '?'; };
const lista = [];
const add = (txt, i, estado) => txt.split(';').forEach((x, k) => {
    const [de, lugar, cap] = x.split('|');
    const alvo = `${estado ? 'do estado ' : ''}${de} ${lugar}`;
    let t = `${INI[(k + i) % 3]} ${alvo}`;
    if (t.split(' ').length > 14) t = `Qual cidade é a capital ${alvo}`; // nomes compridos
    lista.push(frase(t) + '|' + cap);
    if (lugar === cap) return;
    lista.push(frase(estado ? `Qual estado brasileiro tem como sua capital a cidade de ${cap}` : `Qual é o país que tem como capital a cidade de ${cap}`) + '|' + lugar);
});
add(ESTADOS, 0, true); add(PAISES, 1, false);
window.RESPOSTAS_CAPITAIS = lista;
})();
