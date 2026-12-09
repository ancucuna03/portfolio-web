import { initPaper } from './paper.js?v=5';
import { initLiquid } from './liquid.js';
import { initVoda } from './voda.js?v=2';
import { initAlpine } from './alpine.js?v=2';
import { initRoam } from './roam.js';
import { initFx } from './fx.js';

/* ---------- texty CZ / EN ---------- */
// česká sazba: jednopísmenné předložky a spojky (a, i, k, o, s, u, v, z) i dvoupísmenné nenechat na konci řádku
const nbAll = x => x.replace(/(^|[\s(„])([^\W\d_]{1,2}) /gu, '$1$2\u00a0').replace(/(\d[.,]?) (?=[\w\d–])/gu, '$1\u00a0').replace(/ – /g, '\u00a0– ');
const T = {
  cs: {photos2:'fotky',photos5:'fotek',photo:'Foto',type:'Typ',morePhotos:'Další fotky projektu',location:'Lokace',focus:'Zaměření',all:'Všechny projekty',fewer:'Méně sloupců',more:'Více sloupců',works:'Projekty',tools:'Nástroje',about:'O mně',contact:'Kontakt',
    lead:'Grafická designérka. Dělám vizuální identity, plakáty, knihy a weby a k tomu si píšu vlastní nástroje.',
    hint:'Listy se dají chytit a rozhrnout. Když list podržíš, zmačkáš ho.',vodaHint:'Táhni myší po hladině',vodaHintT:'Táhni prstem po hladině',poCam:'živě z kamery',poVid:'zpět na video',poFail:'Kameru se nepodařilo zapnout.',daD:'Hustota',daT:'Tloušťka',daS:'Zdvih terénu',daHint:'Zkus si to: jedna hora, pár táhel',
    toolsH:'Nástroje\nna hraní',toolsP:'Nástroje, které jsem navrhla pro své projekty.\nVyzkoušej si\u00a0je.',play:'Vyzkoušet',openTool:'Otevřít',
    open:'Otevřít na celou obrazovku',locationV:'Česká republika',
    write:'Napište mi',up:'Nahoru ↑',back:'Zpět',client:'Klient',role:'Role',roleV:'Art direction, grafika',close:'Zavřít',
    next:'Další projekt',view:'otevřít',
    Web:'Web',Identity:'Vizuální identita',Pmu:'Přehlídka mladého umění',App:'Aplikace',Book:'Kniha, ilustrace',Tool:'Nástroj',Code:'Kreativní kód',
    aboutLead:'Jsem grafická designérka a studuji poslední ročník bakaláře v ateliéru Grafický design 1 na FUD UJEP. Věnuji se vizuální komunikaci pro tisk i digitál.',
    aboutBody:'K projektům si ráda píšu vlastní nástroje v kódu a jejich prostřednictvím se snažím posouvat své limity o kus dál. Předtím jsem rok a půl pracovala jako seniorní grafička v marketingové agentuře Image Nation a dva roky v tiskárně, kde jsem připravovala data a tiskla.',
    study:'Studium',studyV:'FUD UJEP, ateliér Grafický design 1. Dříve SUPŠ Žižkov, grafický design',focusV:'Vizuální identita, tisk a předtisková příprava, kniha a sazba, web, kreativní kód',toolsRow:'Software',pdf:'Portfolio ke stažení',pdfRow:'Stáhnout PDF',worksH:'Projekty',foot:'Anna Miřátská, grafická designérka',dlFail:'Stažení se nepodařilo, PDF se otevře v nové záložce.',allBack:'← Všechny projekty',allBack2:'Všechny projekty',
    contactP:'Věnuji se vizuální identitě, plakátům, knihám a webu, často ve spojení s vlastním nástrojem napsaným v kódu. Pro spolupráci, zakázku nebo stáž mě můžete kontaktovat.',
    t1:'Křehkost vzpomínky',t2:'Krystal',t3:'Body',t4:'X10',t5:'Datová koroze'},
  en: {photos2:'photos',photos5:'photos',photo:'Photo',type:'Type',morePhotos:'More project photos',location:'Location',focus:'Focus',all:'All projects',fewer:'Fewer columns',more:'More columns',works:'Projects',tools:'Tools',about:'About',contact:'Contact',
    lead:'Graphic designer. I make visual identities, posters, books and websites, and write my own tools to make them with.',
    hint:'Grab the sheets and spread them out. Hold one to crumple it.',vodaHint:'Drag the mouse across the water',vodaHintT:'Drag your finger across the water',poCam:'live from camera',poVid:'back to the video',poFail:'The camera could not be turned on.',daD:'Density',daT:'Weight',daS:'Relief',daHint:'Try it: one mountain, a few sliders',
    toolsH:'Tools\nto play with',toolsP:'Tools I wrote for my own projects. Try them\u00a0out.',play:'Try it',openTool:'Open',
    open:'Open full screen',locationV:'Czech Republic',
    write:'Write to me',up:'Back to top ↑',back:'Back',client:'Client',role:'Role',roleV:'Art direction, graphic design',close:'Close',
    next:'Next project',view:'open',
    Web:'Web',Identity:'Visual identity',Pmu:'Exhibition of Young Art',App:'App',Book:'Book, illustration',Tool:'Tool',Code:'Creative code',
    aboutLead:'I am a graphic designer in the final year of my bachelor studies in the Graphic Design 1 studio at FUD UJEP. I work on visual communication for print and digital.',
    aboutBody:'I like to write my own tools in code for my projects and use them to push my limits a little further. Before that I spent a year and a half as a senior designer at the marketing agency Image Nation and two years in a print shop, preparing files and printing.',
    study:'Studies',studyV:'FUD UJEP, Graphic Design 1 studio. Previously SUPŠ Žižkov, graphic design',focusV:'Visual identity, print and prepress, books and typesetting, web, creative code',toolsRow:'Software',pdf:'Download portfolio',pdfRow:'Download PDF',worksH:'Projects',foot:'Anna Miřátská, graphic designer',dlFail:'Download failed, the PDF opens in a new tab.',allBack:'← All projects',allBack2:'All projects',
    contactP:'I work on visual identity, posters, books and the web, often combined with a custom tool written in code. For collaboration, commissions or an internship, please get in touch.',
    t1:'Fragility of Memory',t2:'Crystal',t3:'Points',t4:'X10',t5:'Data corrosion'}
};
let L = 'cs';
try { if (localStorage.getItem('lang') === 'en') L = 'en'; } catch (e) {}
const t = k => T[L][k] ?? T.cs[k] ?? k;

/* ---------- projekty ---------- */
const P = [
  {id:'gd1-web', t:'Web ateliéru GD1', type:'Web', pal:['#e05a2a', '#111111', '#eaeaea'], strip:['#000000','#ffffff','#ff4a3c'], cov:{bg:'#000000',fg:'#ffffff',acc:'#ff4a3c'}, size:'big', thumb:'gd1-web_landing_macbook-celni.jpg',
   meta:[['Typ','Web a archiv ateliéru'],['Kontext','FUD UJEP, ateliér Grafický design 1'],['Role','Landing page, archiv a digitalizace']],
   tx:['Nový web ateliéru Grafický design 1 na FUD UJEP, který vznikal jako skupinový projekt. Najdete ho na adrese gd1fud.cz.','Má role v projektu byla vývoj landing page a spolupráce na archivu a digitalizaci prací ateliéru.'],
   rows:[['m-gd1-landing.jpg'],['m-gd1-landing.mp4','m-gd1-archiv.mp4'],['m-gd1-archiv.jpg'],['m-gd1-detail.jpg'],['m-gd1-mobil.jpg','m-gd1-mobil-archiv.jpg','m-gd1-mobil-o.jpg']]},
  {id:'late', t:'LATE', type:'App', pal:['#111111', '#3a3a3a', '#eaeaea'], strip:['#0b0b0c','#eaeaea','#ff453a','#30d158','#0a84ff'], thumb:'late_obloha_iphone.jpg',
   meta:[['Typ','Webová aplikace do telefonu'],['Kontext','Autorský projekt'],['Role','Koncept, design a kód']],
   tx:['LATE je aplikace do telefonu, která ukazuje nebe nad Českem tak, jak právě teď vypadá. U každé hvězdy prozradí, jak dlouho k nám její světlo letělo, z jaké doby pochází a co se tehdy dělo na Zemi.','Deneb v souhvězdí Labutě tak svítí světlem starým zhruba 2 600 let. Kromě oblohy nabízí aplikace dvanáct pohledů jako dalekohledem, od Měsíce až po reliktní záření, nejstarší světlo ve vesmíru.','Polohy hvězd vycházejí z katalogu Hipparcos, data o sondě Voyager 1 z NASA.'],
   rows:[]},
  {id:'helen-keller', t:'Helen Keller', type:'Web', pal:['#111111', '#2424cc', '#f2f2f4'], size:'big', thumb:'hk-1.jpg',
   meta:[['Typ','Interaktivní web a haptický objekt'],['Kontext','FUD UJEP, ateliér Grafický design 1'],['Role','Koncept, design a kód']],
   tx:['Interaktivní web o Helen Keller, spisovatelce, aktivistce a první hluchoslepé absolventce vysoké školy. Návštěvník si v něm může aspoň na chvíli vyzkoušet, jak vnímala svět: dotekem, vibracemi a rytmem.','Obraz se skládá teprve pod pohybem ruky, zvuk z mikrofonu se mění ve chvění bodů a text zůstává sám v prázdném prostoru. Tmavá zážitková část pak přechází do světlé, kde je časová osa a kapitoly jejího života.','Součástí projektu je i haptický objekt s vibračním reproduktorem, na který si člověk položí dlaň a cítí chvění.'],
   rows:[['hk-1.jpg'],['hk-2.jpg','hk-3.jpg'],['hk-4.jpg','hk-5.jpg'],['hk-dotek.png']]},
  {id:'pokoje', t:"Pokoje '25", type:'Pmu', pal:['#9461fe', '#ff5a42', '#f2f0ea'], strip:['#9461fe','#ff5a42','#e6c04c','#000000'], cov:{bg:'#9461fe',fg:'#111111'}, thumb:'pokoje-plakat-ctverec.jpg', wet:true,
   meta:[['Typ','Vizuální identita a komunikace'],['Kontext','Přehlídka mladého umění Pokoje, 14.–23. 11. 2025'],['Spolupráce','Ludmila Půrová']],
   tx:['Vizuální identita Přehlídky mladého umění Pokoje 2025, kterou jsem připravila s Ludmilou Půrovou. Tématem ročníku byla Moc / Power.','Základem vizuálu jsou silné ilustrace, které pracují se symboly různých podob moci: od přírodní síly vybuchující sopky přes surovou moc hmoty a sílu davu, který se postaví na protest, až po sílu individuální vůle.'],
   rows:[['pokoje-plakat.jpg','po-fasada.jpg'],['po-program.jpg'],['po-foto-6.jpg','po-mapa.jpg','po-mapa-2.jpg'],['po-3.jpg'],['po-deti.jpg','m-po-ig.jpg'],['po-diplom.jpg']]},
  {id:'x10', t:'Divadlo X10', type:'Identity', pal:['#e8000f', '#111111', '#f2f2f2'], cov:{bg:'#e8000f',fg:'#111111'}, size:'big', thumb:'x10-oblicej-cervena.jpg',
   meta:[['Typ','Soutěžní návrh vizuální identity'],['Kontext','Divadlo X10, 3. místo'],['Role','Jedna z hlavních designérek týmu']],
   tx:['Soutěžní návrh vizuální identity pro Divadlo X10, na kterém jsme pracovali v týmu. Získal 3. místo a vyšel o něm článek.','Identita stojí na výrazné červené a na znaku X. Na plakátech se objevuje jako světelný kříž přes tváře, v generativní části se z drobných písmen X skládají celé portréty. Plakáty jsou navržené jako diptychy.','Návrh zahrnuje plakáty, program, vstupenky, výlohu, web i Facebook.'],
   rows:[{d:1,f:['x10-plakat-1.jpg','x10-plakat-2.jpg']},{d:1,f:['x10-plakat-3.jpg','x10-plakat-4.jpg']},['x10-foto-1.jpg'],['x10-program.jpg','x10-vyloha.jpg'],['x10-letacky-hod.mp4','x10-letacek-otevreni.mp4'],['x10-vstupenka.jpg'],['x10-web.mp4'],['x10-ig.mp4'],['x10-fb.mp4'],['x10-tricka.mp4','x10-kseltovka.mp4']]},
  {id:'beyond-borders', t:'Beyond Borders', type:'Identity', pal:['#f0b7e6', '#a9d7f5', '#c9c9c9'], strip:['#f0b7e6','#a9d7f5','#f3f1ea','#c9c9c9','#111214'], thumb:'beyond-borders_ig-feed_iphone-angled.jpg',
   meta:[['Typ','Identita konference a sociální sítě'],['Kontext','Dům kultury Ostrov, 5.–6. 11. 2026'],['Role','Vizuál, plakát a sociální sítě']],
   tx:['Vizuální identita pro Beyond Borders, česko-saské setkání kulturních a kreativních center v Domě kultury Ostrov.','Konference je dvojjazyčná, a tak s tím pracuje i systém: čeština a němčina stojí vedle sebe v jasně oddělených blocích a barvách. Kromě plakátu vznikla sada příspěvků na sociální sítě s jednoduchým pravidlem: jeden blok, jedna barva, velký text nahoře a malý dole.','Každý příspěvek má svou funkci. Odpočítává dny, připomíná datum a místo, zve na program a po akci děkuje.'],
   rows:[['bb-1.jpg','bb-2.jpg'],['m-bb-profil.jpg','m-bb-feed.jpg','m-bb-post.jpg']]},
  {id:'strach', t:'Strach', type:'Book', pal:['#ff5c00', '#111214', '#f3efe6'], cov:{bg:'#f3efe6',fg:'#111214',acc:'#ff5c00'}, thumb:'strach-1.jpg',
   meta:[['Typ','Autorská kniha'],['Kontext','Maturitní práce, SUPŠ Žižkov, 2023'],['Kresby','Antonín Miřátský'],['Role','Koncept, design, sazba, fotografie a texty'],['Tisk','Kudla Press']],
   tx:['Kniha Strach vznikla na základě kreseb mého desetiletého bratrance Tondy. Představuje jeho svět plný fantazie, bubáků a strašidel.','Kresby doplňují mé fotografie a texty, které zaznamenávají rozhovory s Tondou právě o strachu a jeho představách.'],
   rows:[['strach-1.jpg'],['strach-2.jpg','strach-3.jpg'],['strach-4.jpg','strach-5.jpg'],['strach-6.jpg','strach-7.jpg']]},
  {id:'krehkost', t:'Křehkost', type:'Identity', pal:['#36a2f6', '#2a2a2a', '#f2f2f2'], strip:['#36a2f6','#ff6b3b','#111111','#f4f4f4'], size:'big', thumb:'krystal-hd-poster.jpg',
   meta:[['Typ','Návrh vizuální identity festivalu'],['Kontext','Umění ve městě 2026, FUD UJEP'],['Výsledek','Návrh se dostal do výběru']],
   tx:['Návrh vizuální identity pro sochařský festival Umění ve městě 2026 na téma Křehkost. Vznikl ve spolupráci se spolužačkou a dostal se do výběru, realizován ale nebyl.','Hlavním motivem je krystal jako symbol pevnosti i zranitelnosti. Pro festival jsme napsaly vlastní kreativní kód, který krystal generuje a odráží v jeho plochách fotografie.','Další inspirací byl obalový design křehkého zboží, jeho piktogramy, samolepky a výrazná typografie.'],
   rows:[['kr-billboard.jpg'],['kr-3.jpg','kr-2.jpg'],['kr-tool-2.mp4'],['kr-web.mp4'],['kr-ig.mp4'],['kr-5.jpg','kr-6b.jpg']]},
  {id:'direct-alpine', t:'Direct Alpine', type:'Tool', pal:['#111111', '#ffffff', '#efefef'], strip:['#111111','#ffffff'], size:'big', tall:true, thumb:'direct-alpine-ilustrace.jpg',
   meta:[['Typ','Nástroj na tvorbu ilustrací'],['Klient','Direct Alpine'],['Grafika','Adam Uchytil'],['Role','Návrh a vývoj nástroje']],
   tx:['Spolupráce s Adamem Uchytilem na merchi pro outdoorovou značku Direct Alpine. Grafiku navrhl Adam, já jsem vytvořila nástroj na tvorbu ilustrací.','Nástroj převádí fotografie hor na liniové ilustrace. Horské hřebeny se v něm rozloží do stovek tenkých vrstevnic, se kterými se dá dál pracovat a exportovat je pro tisk na trička.'],
   rows:[['direct-alpine-ilustrace-siroka.jpg'],['m-da-tool.jpg']]},
];
const SZ = {"late-voyager-kruh.jpg":[1160,1160],"m-gd1-landing.mp4":[1440,810],"m-gd1-archiv.mp4":[1440,810],"hk-dotek.png":[1920,1080],"krystal-hd.mp4":[924,924],"krystal-zaznam.mp4":[720,720],"bb-1.jpg":[990,1400],"beyond-borders_ig-feed_iphone-angled.jpg":[1600,1200],"direct-alpine-ilustrace-siroka.jpg":[1942,1086],"direct-alpine-ilustrace.jpg":[1600,1600],"gd1-web_landing_macbook-celni.jpg":[1600,1200],"hk-1.jpg":[1400,788],"hk-2.jpg":[1400,788],"hk-3.jpg":[1400,788],"hk-4.jpg":[1400,788],"hk-5.jpg":[1400,788],"hk-7.jpg":[1393,1080],"kr-2.jpg":[1318,879],"kr-3.jpg":[915,1371],"kr-5.jpg":[1151,832],"kr-6.jpg":[1253,835],"kr-6b.jpg":[1253,835],"kr-billboard.jpg":[1600,848],"krystal-hd-poster.jpg":[1400,1400],"late_obloha_iphone.jpg":[1600,1200],"m-bb-feed.jpg":[577,1027],"m-bb-post.jpg":[901,1614],"m-bb-profil.jpg":[577,1027],"m-da-tool.jpg":[1600,1067],"m-gd1-archiv.jpg":[1517,1087],"m-gd1-detail.jpg":[1213,869],"m-gd1-landing.jpg":[1600,1067],"m-gd1-mobil-archiv.jpg":[717,1282],"m-gd1-mobil-o.jpg":[717,1282],"m-gd1-mobil.jpg":[577,1027],"m-kr-tool.jpg":[1600,1067],"kr-tool.mp4":[1600,1066],"kr-tool.jpg":[1600,1066],"kr-tool-2.mp4":[1600,1066],"kr-tool-2.jpg":[1600,1066],"kr-web.mp4":[1440,960],"kr-web.jpg":[1440,960],"kr-ig.mp4":[1440,900],"kr-ig.jpg":[1440,900],"m-late-o-aplikaci.jpg":[621,1019],"m-late-obloha.jpg":[621,1019],"m-late-voyager.jpg":[621,1019],"m-po-ig.jpg":[569,1062],"x10-generator.mp4":[1728,1080],"x10-generator.jpg":[1728,1080],"x10-web.mp4":[1390,870],"x10-web.jpg":[1390,870],"x10-ig.mp4":[1440,810],"x10-ig.jpg":[1440,810],"x10-fb.mp4":[1440,810],"x10-fb.jpg":[1440,810],"x10-tricka.mp4":[1440,960],"x10-tricka.jpg":[1440,960],"x10-kseltovka.mp4":[1440,960],"x10-kseltovka.jpg":[1440,960],"po-3.jpg":[1400,836],"po-deti.jpg":[1800,1577],"po-diplom.jpg":[1800,1200],"po-fasada.jpg":[1440,1800],"po-foto-6.jpg":[1440,1800],"po-mapa-2.jpg":[1200,1800],"po-mapa.jpg":[1200,1800],"po-program.jpg":[1800,1200],"pokoje-plakat-ctverec.jpg":[1600,1600],"pokoje-plakat.jpg":[1280,1600],"strach-1.jpg":[1800,1800],"strach-2.jpg":[1800,1800],"strach-3.jpg":[1800,1800],"strach-4.jpg":[1800,1800],"strach-5.jpg":[1800,1800],"strach-6.jpg":[1800,1800],"strach-7.jpg":[1800,1800],"x10-foto-1.jpg":[1346,733],"x10-foto-2.jpg":[1346,733],"x10-oblicej-cervena.jpg":[1400,1544],"x10-plakat-1.jpg":[513,733],"x10-plakat-2.jpg":[512,733],"x10-plakat-3.jpg":[1127,1600],"x10-plakat-4.jpg":[1127,1600],"x10-program.jpg":[519,733],"x10-vstupenka.jpg":[1400,788],"x10-vyloha.jpg":[518,733],"late-nebe.jpg":[2200,1238],"late-nebe-rgb.jpg":[2200,1238],"bb-2.jpg":[1050,1400],"x10-letacky-hod.mp4":[1440,810],"x10-letacek-otevreni.mp4":[1440,810],"x10-letacky-hod.jpg":[1440,810],"x10-letacek-otevreni.jpg":[1440,810]};
const TOOLS = [
  {f:'01-fleky.html', n:'t1', k:'WebGL'},
  {f:'02-krystal.html', n:'t2', k:'Three.js'},
  {f:'03-body.html', n:'t3', k:'Canvas'},
  {f:'04-x10.html', n:'t4', k:'Canvas'},
  {f:'05-koroze.html', n:'t5', k:'Canvas'},
];
// listy v úvodu: vybrané projekty jako vytištěné archy
const SHEETS = [
  {id:'krehkost', src:'intro/krehkost.jpg?v=2', w:990, h:1400},
  {id:'x10', src:'intro/x10.jpg?v=2', w:986, h:1400},
  {id:'beyond-borders', src:'intro/beyond-borders.jpg', w:990, h:1400},
  {id:'pokoje', src:'intro/pokoje.jpg', w:1120, h:1400},
];
// x, y: střed (-1 až 1 v rámci okna), s: výška listu jako díl výšky okna, r: otočení, t: náklon
const LAYOUT = {
  desk: [{x:-.5,y:.13,s:.52,r:-9,t:14},{x:-.17,y:-.04,s:.55,r:6,t:-11},{x:.16,y:.09,s:.53,r:-5,t:9},{x:.49,y:-.11,s:.55,r:4,t:-7}],
  mob:  [{x:-.41,y:.50,s:.34,r:-4,t:8},{x:.40,y:.44,s:.34,r:4,t:-6},{x:-.37,y:-.33,s:.33,r:4,t:6},{x:.38,y:-.38,s:.315,r:-4,t:-4}],
};

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const img = f => 'img/' + f;
// lehčí varianta pro telefon: dlouhá strana 1200 px, prohlížeč si ji vybere sám podle šířky a hustoty displeje
const mvar = f => 'img/m/' + f.replace(/\.(jpg|jpeg|png)$/i, '.jpg');
function sset(f, sizes) {
  const s = SZ[f];
  if (!s || /\.mp4$/i.test(f) || Math.max(s[0], s[1]) < 1300) return '';
  const mw = Math.round(s[0] * 1200 / Math.max(s[0], s[1]));
  return ` srcset="${mvar(f)} ${mw}w, ${img(f)} ${s[0]}w" sizes="${sizes}"`;
}
const byId = id => P.find(p => p.id === id);

/* ---------- jazyk ---------- */
function applyLang() {
  document.documentElement.lang = L;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = L === 'cs' ? nbAll(t(el.dataset.i18n)) : t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
  document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === L));
  if (!$('#grid').children.length) renderGrid();
  else document.querySelectorAll('.card .ct').forEach((el, i) => { el.textContent = t(P[i].type); });
  renderTools();
  if (cur) renderDetail(cur);
  liquids.forEach(l => l && l.refresh());
}
document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
  L = b.dataset.lang; try { localStorage.setItem('lang', L); } catch (e) {} applyLang();
}));

/* ---------- mřížka prací ---------- */
function media(p) {
  if (p.vid) return `<video src="${img(p.vid)}" poster="${img(p.poster)}" muted loop autoplay playsinline preload="metadata"></video>`;
  return `<img src="${img(p.thumb)}"${sset(p.thumb, '(max-width:760px) 100vw, 46vw')} alt="" loading="lazy" decoding="async" draggable="false">`;
}
const flat = p => p.rows.flatMap(r => Array.isArray(r) ? r : r.f);
const cover = p => p.thumb || p.poster;
// při najetí vyjedou zpoza karty další dva listy projektu
// listy jako na referenci: šest tenkých vrstev s přechody v barvách projektu, při najetí vyjedou zpoza fotky nahoru
function deck(p) { return ''; } // listy zrušené: karta se při najetí jen jemně zvýrazní
// barvy vrstev: z palety projektu (vzorník), ne z jedné fotky. Listy se střídají: jednobarevný, přechod, jednobarevný…
// doplní se bílá a černá, pořadí je takové, aby sousední listy nesplývaly a list u fotky se lišil od jejího horního okraje
function sampleDeck(card) {
  const im = card.querySelector('.ph img, .ph video'), dk = card.querySelector('.deck'); if (!dk || dk.dataset.ok) return;
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const L = c => (.2126 * c[0] + .7152 * c[1] + .0722 * c[2]) / 255;
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  const go = () => {
    // tóny přímo z vizuálu projektu: malý náhled fotky, z něj světlostní škála od nejtmavší po nejsvětlejší
    let shot = [];
    try {
      const w = im && (im.naturalWidth || im.videoWidth);
      if (w) {
        const c = document.createElement('canvas'); c.width = 12; c.height = 8;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(im, 0, 0, 12, 8);
        const d = g.getImageData(0, 0, 12, 8).data;
        for (let i = 0; i < 96; i++) shot.push([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]);
      }
    } catch (e) {}
    shot.sort((a, b) => L(a) - L(b));
    const steps = [.04, .2, .37, .54, .71, .88, .98];
    let tones = shot.length ? steps.map(q => shot[Math.min(shot.length - 1, Math.round(q * (shot.length - 1)))]) : [];
    // barvy projektu, aby zůstala jeho identita, a vždy krajní bílá a černá jako v předloze
    const brand = (dk.dataset.pal || '').split(',').filter(Boolean).map(rgb);
    tones = tones.concat(brand);
    if (!tones.some(c => L(c) > .9)) tones.push([246, 246, 246]);
    if (!tones.some(c => L(c) < .08)) tones.push([14, 14, 16]);
    // vyhodit tóny, které se od sebe skoro neliší
    const keep = [];
    tones.forEach(c => { if (!keep.some(k => d2(k, c) < 260)) keep.push(c); });
    // pořadí: začít nejdál od horního okraje fotky, pak vždy co největší skok, ať sousedé nesplývají
    let pool = keep.slice(), ord = [], ref = shot.length ? shot[Math.round(shot.length * .5)] : [128, 128, 128];
    while (pool.length) { let bi = 0, bd = -1; pool.forEach((q, k) => { const v = d2(q, ref); if (v > bd) { bd = v; bi = k; } }); ord.push(pool.splice(bi, 1)[0]); ref = ord[ord.length - 1]; }
    const n = ord.length, at = k => ord[((k % n) + n) % n];
    // každý list je jemný vodorovný přechod mezi dvěma tóny, jako v předloze; směr se střídá
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const look = [];
    for (let k = 0; k < 10; k++) {
      const a = at(k), b = at(k + 3), m = mix(a, b, .5);
      look.push(k % 3 === 2
        ? `linear-gradient(${k % 2 ? 272 : 88}deg,${hex(a)} 0%,${hex(m)} 46%,${hex(b)} 100%)`
        : `linear-gradient(${k % 2 ? 272 : 88}deg,${hex(a)} 0%,${hex(mix(a, b, .72))} 100%)`);
    }
    const sheets = [...dk.querySelectorAll('i')];
    sheets.forEach((el, i) => el.style.setProperty('background', look[sheets.length - 1 - i] || look[0], 'important'));
    dk.dataset.ok = 1;
  };
  if (!im) go();
  else if (im.tagName === 'VIDEO') { if (im.readyState >= 2) go(); else im.addEventListener('loadeddata', go, { once: true }); }
  else if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go, { once: true });
}
// mozaika jako ve V1: dlaždice s popiskem, hustota plus a mínus
function renderGrid() {
  $('#grid').innerHTML = P.map(p => `<a class="card ${p.size === 'big' ? 'wide' : ''} ${p.tall ? 'tall' : ''}" href="#p-${p.id}" draggable="false">${deck(p)}<div class="ph m">${media(p)}</div><div class="cf"><span class="cn">${esc(p.t)}</span><span class="ct">${esc(t(p.type))}</span><span class="cd">${esc(nbAll(p.meta && p.meta[0] ? p.meta[0][1] : t(p.type)))}</span></div></a>`).join('');
  document.querySelectorAll('#grid .card').forEach(sampleDeck);
  document.querySelectorAll('#grid .card').forEach((c, i) => {
    const pr = P[i];
    const go = () => warm(pr);
    c.addEventListener('pointerenter', go, { once: true });
    c.addEventListener('touchstart', go, { once: true, passive: true });
  });
  revealCards();
}
// fotky projektu se začnou stahovat už při najetí na kartu, ať je detail hned celý
const warmed = new Map();
function warm(p, n = 8) {
  if (!p) return;
  const had = warmed.get(p.id) || 0; if (had >= n) return; warmed.set(p.id, n);
  const small = innerWidth < 900;
  flat(p).filter(f => !/\.mp4$/.test(f)).slice(had, n).forEach(f => { const i = new Image(); i.decoding = 'async'; i.src = (small && SZ[f] && Math.max(SZ[f][0], SZ[f][1]) >= 1300) ? mvar(f) : img(f); });
}
// karty se při scrollu plynule objeví, místo aby naskočily
let cardIO = null;
function revealCards() {
  cardIO && cardIO.disconnect();
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { document.querySelectorAll('#grid .card').forEach(c => c.classList.add('in')); return; }
  cardIO = new IntersectionObserver(en => en.forEach(e => {
    if (!e.isIntersecting) return;
    const row = [...document.querySelectorAll('#grid .card')].indexOf(e.target);
    e.target.style.transitionDelay = (Math.min(3, row % 4) * 60) + 'ms';
    e.target.classList.add('in'); cardIO.unobserve(e.target);
  }), { rootMargin: '0px 0px -5% 0px' });
  document.querySelectorAll('#grid .card').forEach(c => cardIO.observe(c));
}
let dens = 2;
function setDens(v) {
  dens = Math.max(1, Math.min(3, v)); $('#grid').dataset.d = dens;
  $('#densMinus').disabled = dens === 3; $('#densPlus').disabled = dens === 1;
}
$('#densMinus').addEventListener('click', () => setDens(dens + 1));
$('#densPlus').addEventListener('click', () => setDens(dens - 1));
setDens(2);

/* ---------- nástroje ---------- */
const frame = $('#toolFrame'); let tool = 0;
function renderTools() {
  $('#toolList').innerHTML = TOOLS.map((x, i) => `<li><button data-i="${i}" class="${i === tool ? 'on' : ''}">${esc(t(x.n))}</button></li>`).join('');
}
function skin(fr, pv, done) {
  let fin = false; const end = () => { if (!fin) { fin = true; done && done(); } };
  setTimeout(end, 700);
  try {
    const d = fr.contentDocument; if (!d || !d.head || d.getElementById('v2skin')) return end();
    if (pv) d.documentElement.classList.add('pv');
    const l = d.createElement('link'); l.id = 'v2skin'; l.rel = 'stylesheet'; l.href = 'skin.css?v=3';
    l.onload = () => requestAnimationFrame(end); l.onerror = end; d.head.appendChild(l);
  } catch (e) { end(); }
}
frame.setAttribute('scrolling', 'no');
frame.addEventListener('load', () => skin(frame, true, () => frame.classList.remove('ld')));
function setTool(i) {
  if (i === tool && frame.getAttribute('src')) return;
  tool = i;
  document.querySelectorAll('#toolList button').forEach((b, k) => b.classList.toggle('on', k === i));
  $('#twName').textContent = t(TOOLS[i].n);
  frame.classList.add('ld');
  setTimeout(() => { frame.src = 'nastroje/' + TOOLS[i].f; }, frame.getAttribute('src') ? 220 : 0);
}
// klik v seznamu jen přepne náhled v okně (i na telefonu); otevře se až tlačítkem Vyzkoušet
$('#toolList').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  setTool(+b.dataset.i);
  // na telefonu je okno pod seznamem: ať je po přepnutí vidět
  if (matchMedia('(max-width:760px)').matches) $('.tool-win').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
});
$('#twBody').addEventListener('click', () => openOver(tool));
$('#twBody').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openOver(tool); } });
new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { tool = -1; setTool(0); o.disconnect(); } }, { rootMargin: '300px' }).observe(frame);
// náhled nástroje je živé plátno; když je daleko od obrazovky, uspí se, ať nekreslí do prázdna
let sleepT = 0, asleep = false;
function toolSleep() {
  clearTimeout(sleepT);
  if (asleep || !frame.getAttribute('src') || frame.getAttribute('src') === 'about:blank') return;
  asleep = true; frame.classList.add('ld'); frame.src = 'about:blank';
}
function toolWake() {
  clearTimeout(sleepT);
  if (!asleep || cur) return;
  asleep = false; const i = tool; tool = -1; setTool(i < 0 ? 0 : i);
}
new IntersectionObserver(en => {
  if (en[0].isIntersecting) toolWake();
  else { clearTimeout(sleepT); sleepT = setTimeout(toolSleep, 2000); }
}, { rootMargin: '900px' }).observe(frame);
$('#toolOverFrame').addEventListener('load', () => { const f = $('#toolOverFrame'); skin(f, false, () => f.classList.remove('ld')); });
const over = $('#toolOver');
function openOver(i) {
  $('#toolOverName').textContent = t(TOOLS[i].n);
  $('#toolOverFrame').classList.add('ld'); $('#toolOverFrame').src = 'nastroje/' + TOOLS[i].f;
  over.hidden = false; document.body.style.overflow = 'hidden';
}
function closeOver() { over.hidden = true; $('#toolOverFrame').src = 'about:blank'; document.body.style.overflow = ''; }
$('#toolOverClose').addEventListener('click', closeOver);
addEventListener('keydown', e => { if (e.key === 'Escape' && !over.hidden) closeOver(); });

/* ---------- detail projektu ---------- */
let cur = null, homeY = 0, fly = null, detLate = 0, detIo = null, detVio = null;
// další projekt: náhled dole se roztáhne přes celou obrazovku a plynule se z něj stane další projekt
$('#nextP').addEventListener('click', e => {
  // další projekt: jen prolnutí (bez zvětšujícího se obdélníku)
  e.preventDefault(); location.hash = e.currentTarget.getAttribute('href').slice(1);
});
// detail: vlevo text, který zůstává na místě, vpravo fotky projektu pod sebou ve velkém
// typografie: jedno- a dvoupísmenná slova a čísla nenechávat na konci řádku
const nb = x => x.replace(/([.!?]) (\S+) (?=\S)/g, '$1 $2\u00a0').replace(/(^|[\s(„])([^\W\d_]{1,2}) /gu, '$1$2\u00a0').replace(/(\d[.,]?) (?=[\w\d–])/gu, '$1\u00a0').replace(/ – /g, '\u00a0– ');
const lum = c => { const n = parseInt(c.slice(1), 16); return (.2126 * (n >> 16) + .7152 * (n >> 8 & 255) + .0722 * (n & 255)) / 255; };
/* ---------- Voyager 1: stejný výpočet jako v aplikaci LATE ----------
   (kotva NASA: 1 světelný den 18. 11. 2026 10:16:07 UTC, rychlost ~16,9 km/s) */
const voyLt = (() => {
  const D2R = Math.PI / 180, AU = 149597870.7, CK = 299792.458, LDAU = 86400 * CK / AU;
  const jdOf = ms => ms / 86400000 + 2440587.5;
  const sunPos = J => { const d = J - 2451545, g = (357.529 + .98560028 * d) * D2R, q = 280.459 + .98564736 * d;
    return { L: (q + 1.915 * Math.sin(g) + .020 * Math.sin(2 * g)) * D2R, R: 1.00014 - .01671 * Math.cos(g) - .00014 * Math.cos(2 * g) }; };
  const earth = J => { const s = sunPos(J); return [-s.R * Math.cos(s.L), -s.R * Math.sin(s.L), 0]; };
  const ra = 17.248057 * 15 * D2R, dec = 12.109378 * D2R, ob = 23.4393 * D2R;
  const v = [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)];
  const VU = [v[0], Math.cos(ob) * v[1] + Math.sin(ob) * v[2], -Math.sin(ob) * v[1] + Math.cos(ob) * v[2]];
  const T0 = Date.UTC(2026, 10, 18, 10, 16, 7), VAU = 16.9 * 86400 / AU;
  const E0 = earth(jdOf(T0)), dt = VU[0] * E0[0] + VU[1] * E0[1] + VU[2] * E0[2], e2 = E0[0] ** 2 + E0[1] ** 2 + E0[2] ** 2;
  const R0 = dt + Math.sqrt(LDAU * LDAU - e2 + dt * dt);
  return ms => { const R = R0 + VAU * (ms - T0) / 86400000, E = earth(jdOf(ms));
    const d = Math.hypot(R * VU[0] - E[0], R * VU[1] - E[1], R * VU[2] - E[2]);
    return { lt: d * AU / CK, km: d * AU }; };
})();
const voyText = () => { const s = Math.floor(voyLt(Date.now()).lt);
  return Math.floor(s / 86400) + 'd ' + Math.floor(s % 86400 / 3600) + 'h ' + Math.floor(s % 3600 / 60) + 'm ' + (s % 60) + 's'; };
const voyKm = () => Math.round(voyLt(Date.now()).km).toLocaleString('cs-CZ').replace(/\u00a0/g, ' ') + ' KM · VZDALUJE SE 16,6 KM/S';

function renderDetail(p, delay = 60) {
  warm(p, 3);
  const c0 = (p.pal || ['#111214'])[0];
  $('#dPill').textContent = p.t;
  $('#dTitle').textContent = p.t;
  $('#dType').textContent = t(p.type);
  // úvodní blok na míru projektu: barva pozadí a písma, případně ilustrace (Pokoje) nebo akcent pro druh projektu
  const co = p.cov || {}, bg = co.bg || c0;
  const cv = $('#dCover'); cv.style.background = bg; cv.style.color = co.fg || ''; cv.classList.toggle('dark', co.fg ? lum(co.fg) > .5 : lum(bg) < .5); cv.classList.toggle('has-ill', !!co.ill);
  $('#dType').style.color = co.acc || co.fg || '';
  cv.querySelectorAll('.late-dots,.cov-ill').forEach(e => e.remove());
  if (co.ill) cv.insertAdjacentHTML('beforeend', `<img class="cov-ill" src="${img(co.ill)}" alt="" decoding="async">`); if (p.id === 'late') cv.insertAdjacentHTML('beforeend', '<i class="late-dots" aria-hidden="true"><b style="background:#ff453a"></b><b style="background:#30d158"></b><b style="background:#0a84ff"></b></i>');
  $('#dText').innerHTML = p.tx.map(x => `<p>${esc(nb(nb(x)))}</p>`).join('');
  $('#dFacts').innerHTML = p.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(nb(v))}</dd></div>`).join('');
  let n = 0;
  $('#dImgs').innerHTML = p.rows.map(r => {
    const fs = Array.isArray(r) ? r : r.f, dip = !Array.isArray(r) && r.d;
    const ar = f => SZ[f] ? SZ[f][0] / SZ[f][1] : 1.5;
    // každý blok je stejně široký; fotky v řadě drží společnou výšku a dělí se o šířku podle svého poměru stran
    const sum = fs.reduce((s, f) => s + ar(f), 0);
    const fl = f => fs.length === 1 ? 'flex:1 1 100%' : `flex:${(ar(f) / sum).toFixed(4)} 1 0`;
    const post = f => { const j = f.replace(/\.mp4$/, '.jpg'); return SZ[j] ? ` poster="${img(j)}"` : ''; };
    return `<div class="dv-blk dv-row${dip ? ' dip' : ''}"><div class="dv-rowin">${fs.map(f => `<figure style="${fl(f)}">${/\.mp4$/.test(f) ? `<video data-src="${img(f)}"${post(f)} muted loop playsinline preload="none" style="aspect-ratio:${SZ[f][0]}/${SZ[f][1]}"></video>` : `<img src="${img(f)}"${sset(f, '(max-width:760px) 100vw, 64vw')} alt="" decoding="async" ${n++ > 1 ? 'loading="lazy" fetchpriority="low"' : 'fetchpriority="high"'} style="aspect-ratio:${SZ[f] ? SZ[f][0] + '/' + SZ[f][1] : 'auto'}">`}</figure>`).join('')}</div></div>`;
  }).join('');
  // Pokoje: živý obraz převedený do vizuality přehlídky, před posledním blokem
  let poBlk = null;
  if (p.id === 'pokoje') {
    poBlk = document.createElement('div'); poBlk.className = 'dv-blk dv-row po-live';
    poBlk.innerHTML = `<div class="po-stage"><canvas></canvas>`
      + `<video class="po-src" src="${img('po-zdroj.mp4')}" muted loop playsinline preload="none"></video>`
      + `<button class="po-cam" type="button"><i aria-hidden="true"></i><span>${t('poCam')}</span></button>`
      + `<p class="po-note" hidden></p></div>`;
    const kids = $('#dImgs').children;
    kids.length ? kids[kids.length - 1].before(poBlk) : $('#dImgs').append(poBlk);
  }
  // Direct Alpine: kousek nástroje přímo v projektu — jedna hora a jen to podstatné
  let daBlk = null;
  if (p.id === 'direct-alpine') {
    const pal = [['#0e0e12', '#f2efe6'], ['#f2efe6', '#111111'], ['#0e0e12', '#ff3d17'], ['#f2efe6', '#ff3d17']];
    daBlk = document.createElement('div'); daBlk.className = 'dv-blk dv-row da-live';
    daBlk.innerHTML = `<div class="da-stage"><canvas></canvas><span class="da-hint">${t('daHint')}</span></div>`
      + `<div class="da-bar">`
      + [['daD', 'density', 66], ['daT', 'thick', 32], ['daS', 'relief', 38]]
        .map(([k, id, v]) => `<label class="da-sl"><span>${t(k)}</span><input type="range" min="0" max="100" value="${v}" data-k="${id}" aria-label="${t(k)}"></label>`).join('')
      + `<div class="da-pal">${pal.map(([bg, ln], i) => `<button type="button" class="${i ? '' : 'on'}" data-bg="${bg}" data-line="${ln}" aria-label="${bg} / ${ln}"><i style="background:${bg}"></i><i style="background:${ln}"></i></button>`).join('')}</div>`
      + `</div>`;
    $('#dImgs').append(daBlk);
  }
  // blok s animací k tématu a barevnost projektu, hned za první fotkou
  const first = $('#dImgs').querySelector('.dv-row');
  const strip = document.createElement('div'); strip.className = 'dv-blk dv-row dv-band';
  // animace jen tam, kde k vizuálu sedí; jinde jen barevnost projektu
  const anim = ['x10', 'helen-keller'].includes(p.id);
  const water = p.id === 'helen-keller', late = p.id === 'late', kr = p.id === 'krehkost', bb = p.id === 'beyond-borders';
  const sw = `<div class="dv-strip">${(p.strip || p.pal || []).map(c => `<span style="background:${c};color:${lum(c) < .5 ? 'rgba(255,255,255,.82)' : 'rgba(0,0,0,.68)'}"><small>${c}</small></span>`).join('')}</div>`;
  if (late) {
    // LATE: všechno jsou skutečné obrazovky a obrázky z aplikace, nic dokresleného
    const screens = f => `<figure class="late-ph"><img src="${img(f)}" alt="" decoding="async"></figure>`;
    // nejdřív nebe nad Českem z aplikace a barevnost, hned za popisem projektu
    strip.innerHTML = `<div class="dv-anim late-sky"><img src="${img('late-nebe.jpg')}"${sset('late-nebe.jpg', '100vw')} alt="" decoding="async"><img class="rgb" src="${img('late-nebe-rgb.jpg')}"${sset('late-nebe-rgb.jpg', '100vw')} alt="" loading="lazy" decoding="async"></div>${sw}`;
    $('#dImgs').append(strip);
    // obrazovky z aplikace: dvě řady po třech telefonech těsně za sebou
    const ph = document.createElement('div'); ph.className = 'dv-blk dv-row late-phones';
    ph.innerHTML = `<div class="late-phin">${['late-app-00.jpg', 'late-app-02.jpg', 'late-app-05.jpg'].map(screens).join('')}</div>`;
    strip.after(ph);
    const ph2 = document.createElement('div'); ph2.className = 'dv-blk dv-row late-phones';
    ph2.innerHTML = `<div class="late-phin">${['late-app-07.jpg', 'late-app-09.jpg', 'late-app-11.jpg'].map(screens).join('')}</div>`;
    ph.after(ph2);
    // Voyager 1: obrazovka přímo z aplikace a vedle ní běžící čas, text nezasahuje do ilustrace
    const vg = document.createElement('div'); vg.className = 'dv-blk dv-row late-vg';
    vg.innerHTML = `<div class="dv-rowin"><div class="late-sq2">`
      + `<figure class="vg-kruh"><img src="${img('late-voyager-kruh.jpg')}"${sset('late-voyager-kruh.jpg', '(max-width:760px) 100vw, 60vw')} alt="" decoding="async"></figure>`
      + `<div class="late-vgtext"><small>Voyager 1</small>`
      + `<i>Souhvězdí Hadonoše · počítá se živě</i>`
      + `<b id="vgNum">${voyText()}</b>`
      + `<em id="vgKm">${voyKm()}</em>`
      + `<p>Nejvzdálenější lidský výrobek, na cestě od roku 1977. Od 18. listopadu 2026 k nám jeho signál letí déle než celý den.</p>`
      + `</div></div></div>`;
    ph2.after(vg);
  } else {
    strip.innerHTML = `${water ? `<div class="dv-anim hk-voda"><canvas></canvas><span class="hk-hint">${t(matchMedia('(pointer:coarse)').matches ? 'vodaHintT' : 'vodaHint')}</span></div>` : kr ? `<div class="dv-anim kr-vid"><video data-src="${img('krystal-hd.mp4')}" poster="${img('krystal-hd-poster.jpg')}" muted loop playsinline preload="none"></video></div>` : bb ? '<div class="dv-anim bb-grid"><canvas></canvas></div>' : anim ? '<div class="dv-anim"><canvas></canvas></div>' : ''}${sw}`;
    first ? first.after(strip) : $('#dImgs').append(strip);
  }
  if (animStop) { animStop(); animStop = null; }
  const nx = P[(P.indexOf(p) + 1) % P.length];
  $('#nextP').href = '#p-' + nx.id; $('#nextName').textContent = nx.t; $('#nextType').textContent = t(nx.type); $('#nextP').dataset.c = (nx.pal || ['#111214'])[0];
  const det = $('#detail');
  if (detIo) detIo.disconnect();
  detIo = new IntersectionObserver(en => en.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); detIo.unobserve(e.target); } }), { root: det, rootMargin: '0px 0px 22% 0px' });
  det.querySelectorAll('.dv-blk').forEach(f => detIo.observe(f));
  // všechno těžké (nástroj, voda, videa) nastartuje až po přechodu, jinak se otevření projektu seká
  clearTimeout(detLate);
  detLate = setTimeout(() => {
    if (cur !== p) return;
    if (late) { const tick = () => { const e = $('#vgNum'), k = $('#vgKm'); if (e) e.textContent = voyText(); if (k) k.textContent = voyKm(); };
      tick(); const iv = setInterval(tick, 1000); animStop = () => clearInterval(iv); }
    if (water) { // hladina z bodů: přesně ten kód, co běží na webu Helen Keller
      const cv = strip.querySelector('.hk-voda canvas');
      try { animStop = initVoda(cv); } catch (e) { console.warn(e); }
    }
    else if (bb) animStop = bbBlocks(strip.querySelector('canvas'));
    else if (anim) startAnim(strip.querySelector('canvas'), p);
    else if (poBlk) { try { animStop = poLive(poBlk); } catch (e) { console.warn(e); } }
    else if (daBlk) { try { animStop = initAlpine(daBlk, { src: img('da-hora.jpg') }); } catch (e) { console.warn(e); } }
    // videa se stahují a přehrávají, až když jsou na dosah; jinak by si prohlížeč rovnou tahal všechna
    if (detVio) detVio.disconnect();
    detVio = new IntersectionObserver(en => en.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) { if (v.dataset.src) { v.src = v.dataset.src; delete v.dataset.src; } v.play().catch(() => {}); }
      else v.pause();
    }), { root: det, rootMargin: '400px 0px' });
    det.querySelectorAll('#dImgs video[data-src]').forEach(v => detVio.observe(v));
    warm(p, 99);
  }, delay);
}
/* ---------- Pokoje: kód z přehlídky, který převádí obraz do vizuality ----------
   Stejný práh i barvy jako v původním skeči, jen se nekreslí tisíce čtverečků,
   ale rovnou se skládá obrázek v paměti a ten se zvětší — proto to neseká.      */
function poLive(box) {
  const cv = box.querySelector('canvas'), vid = box.querySelector('.po-src');
  const btn = box.querySelector('.po-cam'), note = box.querySelector('.po-note'), lbl = btn.querySelector('span');
  const ctx = cv.getContext('2d', { alpha: false });
  const mid = document.createElement('canvas'), mctx = mid.getContext('2d');
  const off = document.createElement('canvas'), octx = off.getContext('2d', { willReadFrequently: true });
  const BG = '#9361ff', FG = '#ff5642', ED = '#ffff00', TH = 175;
  // z videa drží původní práh přehlídky; z kamery se práh dopočítá podle jasu obrazu, jinak by webkamera byla skoro prázdná
  let thr = TH;
  // mřížka, ze které se počítá obrys; pole má kolem dokola jeden pás navíc, aby byly křivky uzavřené
  let GW = 0, GH = 0, fw = 0, fh = 0, fld = null, tmp = null;
  let ex = null, ey = null, n0 = null, n1 = null, vis = null, lw = 2.6;
  let raf = 0, live = false, last = 0;
  let cam = null, stream = null, src = vid, mirror = false, noteT = 0;
  const phone = () => matchMedia('(max-width:760px)').matches;

  function size() {
    const r = cv.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(r.width * dpr));
    cv.height = Math.max(1, Math.round(r.height * dpr));
    lw = Math.max(1.4, 2.6 * dpr);
    const gw = phone() ? 130 : 220;
    const gh = Math.max(8, Math.round(gw * r.height / r.width));
    if (gw !== GW || gh !== GH) {
      GW = gw; GH = gh; fw = GW + 2; fh = GH + 2;
      off.width = GW; off.height = GH;
      mid.width = GW * 3; mid.height = GH * 3;
      fld = new Float32Array(fw * fh); tmp = new Float32Array(fw * fh);
      const E = fw * fh * 2;
      ex = new Float32Array(E); ey = new Float32Array(E);
      n0 = new Int32Array(E); n1 = new Int32Array(E); vis = new Uint8Array(E);
    }
    ctx.fillStyle = BG; ctx.fillRect(0, 0, cv.width, cv.height);
  }

  // jas zdroje do mřížky; okolní pás se zrcadlí, takže obrys u kraje plochy drží
  function field(s) {
    const sw = s.videoWidth, sh = s.videoHeight;
    const k = Math.max(mid.width / sw, mid.height / sh), dw = sw * k, dh = sh * k;
    mctx.save();
    if (mirror) { mctx.translate(mid.width, 0); mctx.scale(-1, 1); }
    mctx.drawImage(s, (mid.width - dw) / 2, (mid.height - dh) / 2, dw, dh);
    mctx.restore();
    octx.drawImage(mid, 0, 0, GW, GH);
    const d = octx.getImageData(0, 0, GW, GH).data, f = fld;
    let sum = 0;
    for (let y = 0; y < GH; y++) {
      const o = (y + 1) * fw + 1, j0 = y * GW * 4;
      for (let x = 0; x < GW; x++) { const j = j0 + x * 4; const v = d[j] * 0.4 + d[j + 1] * 0.4 + d[j + 2] * 0.2; f[o + x] = v; sum += v; }
      f[o - 1] = f[o]; f[o + GW] = f[o + GW - 1];
    }
    const want = src === vid ? TH : Math.min(230, Math.max(40, sum / (GW * GH) + 6));
    thr += (want - thr) * (thr === TH && src !== vid ? 1 : 0.12);
    for (let x = 0; x < fw; x++) { f[x] = f[fw + x]; f[(fh - 1) * fw + x] = f[(fh - 2) * fw + x]; }
    blur(); blur();
    // pás kolem dokola těsně pod prahem: každá křivka se uzavře kousek za okrajem plochy
    const E0 = thr - 0.01, b0 = (fh - 1) * fw;
    for (let x = 0; x < fw; x++) { f[x] = E0; f[b0 + x] = E0; }
    for (let y = 0; y < fh; y++) { f[y * fw] = E0; f[y * fw + fw - 1] = E0; }
  }

  function blur() { // box 3×3, dvakrát — z toho vzniknou plynulé křivky místo schodů
    const f = fld, g = tmp;
    for (let y = 0; y < fh; y++) { const o = y * fw;
      for (let x = 0; x < fw; x++) { const a = f[o + (x ? x - 1 : 0)], b = f[o + x], c = f[o + (x < fw - 1 ? x + 1 : fw - 1)]; g[o + x] = (a + b + c) / 3; } }
    for (let y = 0; y < fh; y++) { const o = y * fw, u = (y ? y - 1 : 0) * fw, dn = (y < fh - 1 ? y + 1 : fh - 1) * fw;
      for (let x = 0; x < fw; x++) f[o + x] = (g[u + x] + g[o + x] + g[dn + x]) / 3; }
  }

  // marching squares s interpolací: z mřížky vzniknou uzavřené cesty, ne čtverečky
  function build(P) {
    const f = fld, W = cv.width, H = cv.height;
    const sx = W / GW, sy = H / GH, ox = -sx / 2, oy = -sy / 2;
    const E = fw * fh * 2;
    n0.fill(-1); n1.fill(-1); vis.fill(0);
    const link = (a, b) => { if (n0[a] < 0) n0[a] = b; else if (n1[a] < 0) n1[a] = b;
      if (n0[b] < 0) n0[b] = a; else if (n1[b] < 0) n1[b] = a; };
    const itp = (a, b) => { const d = b - a; return Math.abs(d) < 1e-6 ? 0.5 : Math.min(1, Math.max(0, (thr - a) / d)); };
    let any = false;
    for (let y = 0; y < fh - 1; y++) {
      const r0 = y * fw, r1 = r0 + fw;
      for (let x = 0; x < fw - 1; x++) {
        const tl = f[r0 + x], tr = f[r0 + x + 1], br = f[r1 + x + 1], bl = f[r1 + x];
        let id = 0; if (tl > thr) id |= 8; if (tr > thr) id |= 4; if (br > thr) id |= 2; if (bl > thr) id |= 1;
        if (id === 0 || id === 15) continue;
        any = true;
        const T = (r0 + x) * 2, R = (r0 + x + 1) * 2 + 1, B = (r1 + x) * 2, L = (r0 + x) * 2 + 1;
        ex[T] = ox + (x + itp(tl, tr)) * sx; ey[T] = oy + y * sy;
        ex[R] = ox + (x + 1) * sx; ey[R] = oy + (y + itp(tr, br)) * sy;
        ex[B] = ox + (x + itp(bl, br)) * sx; ey[B] = oy + (y + 1) * sy;
        ex[L] = ox + x * sx; ey[L] = oy + (y + itp(tl, bl)) * sy;
        switch (id) {
          case 1: case 14: link(L, B); break;
          case 2: case 13: link(B, R); break;
          case 3: case 12: link(L, R); break;
          case 4: case 11: link(T, R); break;
          case 6: case 9: link(T, B); break;
          case 7: case 8: link(L, T); break;
          case 5: link(L, T); link(B, R); break;
          case 10: link(L, B); link(T, R); break;
        }
      }
    }
    if (!any) return false;
    const px = [], py = [];
    for (let e = 0; e < E; e++) {
      if (n0[e] < 0 || vis[e]) continue;
      px.length = 0; py.length = 0;
      let cur = e, prev = -1;
      while (cur >= 0 && !vis[cur]) {
        vis[cur] = 1; px.push(ex[cur]); py.push(ey[cur]);
        const a = n0[cur], b = n1[cur];
        let nx = -1;
        if (a >= 0 && a !== prev && !vis[a]) nx = a; else if (b >= 0 && b !== prev && !vis[b]) nx = b;
        prev = cur; cur = nx;
      }
      const n = px.length;
      if (n < 3) continue;
      // body se protáhnou kvadratickou křivkou přes středy úseků — hrana je pak plynulá
      P.moveTo((px[n - 1] + px[0]) / 2, (py[n - 1] + py[0]) / 2);
      for (let i = 0; i < n; i++) { const j = i + 1 === n ? 0 : i + 1;
        P.quadraticCurveTo(px[i], py[i], (px[i] + px[j]) / 2, (py[i] + py[j]) / 2); }
      P.closePath();
    }
    return true;
  }

  function paint() {
    const s = src;
    if (!s || s.readyState < 2 || !GW) return;
    if (!s.videoWidth || !s.videoHeight) return;
    field(s);
    ctx.fillStyle = BG; ctx.fillRect(0, 0, cv.width, cv.height);
    const P = new Path2D();
    if (!build(P)) { // celý obraz je nad prahem nebo pod ním — jedna plná barva
      if (fld[((fh >> 1) * fw) + (fw >> 1)] > thr) { ctx.fillStyle = FG; ctx.fillRect(0, 0, cv.width, cv.height); }
      return;
    }
    ctx.fillStyle = FG; ctx.fill(P, 'evenodd');
    ctx.strokeStyle = ED; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.stroke(P);
  }

  function frame(t) {
    if (!live) return;
    if (t - last >= 32) { last = t; paint(); }
    raf = requestAnimationFrame(frame);
  }

  async function toCam() {
    clearTimeout(noteT); note.hidden = true;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 } }, audio: false });
    } catch (e) {
      note.textContent = t('poFail'); note.hidden = false;
      noteT = setTimeout(() => { note.hidden = true; }, 4000);
      return;
    }
    if (!cam) { cam = document.createElement('video'); cam.muted = true; cam.playsInline = true; cam.setAttribute('playsinline', ''); }
    cam.srcObject = stream;
    try { await cam.play(); } catch (e) {}
    vid.pause();
    src = cam; mirror = true; thr = TH; btn.classList.add('on'); lbl.textContent = t('poVid');
  }
  function toVid() {
    if (stream) { stream.getTracks().forEach(tr => tr.stop()); stream = null; }
    if (cam) cam.srcObject = null;
    src = vid; mirror = false; thr = TH; btn.classList.remove('on'); lbl.textContent = t('poCam');
    if (live) vid.play().catch(() => {});
  }
  btn.addEventListener('click', () => (src === vid ? toCam() : toVid()));

  const ro = new ResizeObserver(() => size()); ro.observe(cv);
  const io = new IntersectionObserver(en => {
    const vz = en[0].isIntersecting;
    if (vz && !live) { live = true; size(); if (src === vid) vid.play().catch(() => {}); raf = requestAnimationFrame(frame); }
    else if (!vz && live) { live = false; cancelAnimationFrame(raf); vid.pause(); }
  }, { rootMargin: '300px' });
  io.observe(cv);
  size();

  return () => {
    live = false; cancelAnimationFrame(raf); clearTimeout(noteT);
    ro.disconnect(); io.disconnect();
    if (stream) { stream.getTracks().forEach(tr => tr.stop()); stream = null; }
    vid.pause();
  };
}
/* ---------- Křehkost: nálepky ze sociálních sítí se lepí na plochu (samy i po kliknutí) ---------- */
function krStickers(box) {
  if (!box) return () => {};
  const T = [['img/kr-nalepka.png', .26], ['img/kr-nalepka.png', .22], ['img/kr-nalepka-logo.png', .3]];
  let n = 0, timer = 0, run = true;
  const add = (x, y) => {
    const [src, k] = T[n++ % T.length], bw = box.clientWidth, w = Math.max(90, bw * k);
    const el = document.createElement('img'); el.src = src; el.alt = ''; el.className = 'kr-st'; el.draggable = false;
    el.style.cssText = `left:${Math.round(x - w / 2)}px;top:${Math.round(y - w * .27)}px;width:${Math.round(w)}px;--r:${(Math.random() * 26 - 13).toFixed(1)}deg`;
    box.append(el);
    const all = box.querySelectorAll('.kr-st:not(.off)'); if (all.length > 11) { const o = all[0]; o.classList.add('off'); setTimeout(() => o.remove(), 700); }
  };
  const auto = () => { if (!run) return; const bw = box.clientWidth, bh = box.clientHeight; add(bw * (.12 + Math.random() * .76), bh * (.15 + Math.random() * .7)); timer = setTimeout(auto, 1200 + Math.random() * 1000); };
  box.addEventListener('pointerdown', e => { const r = box.getBoundingClientRect(); add(e.clientX - r.left, e.clientY - r.top); e.preventDefault(); });
  timer = setTimeout(auto, 250);
  return () => { run = false; clearTimeout(timer); };
}
/* ---------- Beyond Borders: obdélníky identity se ve smyčce přeskládávají (responzivní kompozice bez textu) ---------- */
function bbBlocks(cv) {
  // pevné rozdělení plochy (spáry zůstávají), mění se jen poměry dělení; nic se nepřekrývá ani neprohazuje
  if (!cv) return () => {};
  const g = cv.getContext('2d'); let W, H, raf, run = true;
  const size = () => { const r = cv.getBoundingClientRect(); W = cv.width = Math.round(r.width * devicePixelRatio); H = cv.height = Math.round(r.height * devicePixelRatio); };
  size(); const ro = new ResizeObserver(size); ro.observe(cv);
  const COL = ['#f6b7f0', '#a9d7f5', '#f3f1ea', '#a9d7f5', '#f6b7f0', '#f3f1ea'];
  const rnd = () => .3 + Math.random() * .4, NR = 5;
  let A = Array.from({ length: NR }, rnd), B = Array.from({ length: NR }, rnd), t0 = performance.now();
  const CYC = 3200, MOVE = 1400, ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  // strom: svisle r0 → levá (vodorovně r1; spodek svisle r2) a pravá (vodorovně r3; vršek svisle r4)
  const leaves = r => { const L = [];
    const x1 = r[0]; L.push({ x: 0, y: 0, w: x1, h: r[1] });
    L.push({ x: 0, y: r[1], w: x1 * r[2], h: 1 - r[1] }); L.push({ x: x1 * r[2], y: r[1], w: x1 * (1 - r[2]), h: 1 - r[1] });
    L.push({ x: x1, y: 0, w: (1 - x1) * r[4], h: r[3] }); L.push({ x: x1 + (1 - x1) * r[4], y: 0, w: (1 - x1) * (1 - r[4]), h: r[3] });
    L.push({ x: x1, y: r[3], w: 1 - x1, h: 1 - r[3] }); return L; };
  const draw = now => {
    if (!run) return;
    let ph = now - t0; if (ph >= CYC) { A = B; B = Array.from({ length: NR }, rnd); t0 = now; ph = 0; }
    const u = ph < MOVE ? ease(ph / MOVE) : 1, r = A.map((a, i) => a + (B[i] - a) * u), dpr = devicePixelRatio, k = Math.max(.5, W / (1100 * dpr));
    const F = 16 * dpr * k, gap = 4 * dpr * k, rad = 12 * dpr * k;
    g.fillStyle = '#111214'; g.fillRect(0, 0, W, H);
    const x0 = F, y0 = F, iw = W - 2 * F, ih = H - 2 * F;
    leaves(r).forEach((b, i) => { g.fillStyle = COL[i]; g.beginPath(); g.roundRect(x0 + b.x * iw + gap / 2, y0 + b.y * ih + gap / 2, b.w * iw - gap, b.h * ih - gap, rad); g.fill(); });
    raf = requestAnimationFrame(draw);
  };
  const io = new IntersectionObserver(en => { if (en[0].isIntersecting) { if (!run) { run = true; raf = requestAnimationFrame(draw); } } else { run = false; cancelAnimationFrame(raf); } }); io.observe(cv); raf = requestAnimationFrame(draw);
  return () => { run = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
}
/* ---------- LATE: nebe nad Českem teď a Voyager 1 ---------- */
let STARS = null; // [ra°, dec°, mag] hvězdy do 5. magnitudy (Yale Bright Star Catalog)
const NAMED = { 'Deneb': [310.36, 45.28, 2600], 'Vega': [279.23, 38.78, 25], 'Altair': [297.70, 8.87, 17], 'Polárka': [37.95, 89.26, 433], 'Capella': [79.17, 45.99, 43], 'Arcturus': [213.92, 19.18, 37], 'Sirius': [101.29, -16.72, 8.6], 'Betelgeuse': [88.79, 7.41, 550], 'Rigel': [78.63, -8.20, 860], 'Aldebaran': [68.98, 16.51, 65], 'Procyon': [114.83, 5.22, 11], 'Pollux': [116.33, 28.03, 34], 'Regulus': [152.09, 11.97, 79], 'Spica': [201.30, -11.16, 250], 'Antares': [247.35, -26.43, 550], 'Fomalhaut': [344.41, -29.62, 25], 'Mirfak': [51.08, 49.86, 510], 'Alioth': [193.51, 55.96, 83], 'Dubhe': [165.93, 61.75, 123], 'Schedar': [10.13, 56.54, 228], 'Castor': [113.65, 31.89, 51], 'Algol': [47.04, 40.96, 90], 'Alderamin': [319.64, 62.59, 49], 'Sadr': [305.56, 40.26, 1800], 'Albireo': [292.68, 27.96, 430], 'Alphard': [141.90, -8.66, 180], 'Denebola': [177.26, 14.57, 36], 'Alkaid': [206.89, 49.31, 104] };
const MONO = '"PP Fraktion Mono",ui-monospace,monospace';
const fmtN = n => Math.round(n).toLocaleString('cs-CZ').replace(/ /g, ' ');
function lateSky(cv) {
  if (!cv) return () => {};
  const g = cv.getContext('2d'); let W, H, raf, run = true, mx = -1, my = -1, sel = null;
  const LAT = 50.08 * Math.PI / 180, LON = 14.42;
  const size = () => { const r = cv.getBoundingClientRect(); W = cv.width = Math.round(r.width * devicePixelRatio); H = cv.height = Math.round(r.height * devicePixelRatio); };
  size(); const ro = new ResizeObserver(size); ro.observe(cv);
  if (!STARS) fetch('stars.json').then(r => r.json()).then(d => { STARS = d; }).catch(() => { STARS = []; });
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) * devicePixelRatio; my = (e.clientY - r.top) * devicePixelRatio; });
  cv.addEventListener('pointerleave', () => { mx = my = -1; });
  // poloha hvězdy na obloze teď: hodinový úhel z hvězdného času, pak výška a azimut
  const place = (ra, dec, lst) => {
    const ha = (lst - ra) * Math.PI / 180, d = dec * Math.PI / 180;
    const alt = Math.asin(Math.sin(d) * Math.sin(LAT) + Math.cos(d) * Math.cos(LAT) * Math.cos(ha));
    let az = Math.atan2(-Math.sin(ha), Math.tan(d) * Math.cos(LAT) - Math.sin(LAT) * Math.cos(ha)); // 0 = sever, východ vpravo
    if (az < 0) az += Math.PI * 2;
    return [alt, az];
  };
  // panorama: jih uprostřed, obzor dole, zenit nahoře
  const xy = (alt, az) => { let a = (az - Math.PI); if (a < -Math.PI) a += Math.PI * 2; return [W / 2 + a / Math.PI * W / 2, H * .92 - alt / (Math.PI / 2) * H * .84]; };
  let t = 0;
  const draw = () => {
    if (!run) return; t += 1 / 60;
    const now = new Date(), jd = now / 864e5 + 2440587.5, lst = ((280.46061837 + 360.98564736629 * (jd - 2451545) + LON) % 360 + 360) % 360;
    g.fillStyle = '#0b0b0c'; g.fillRect(0, 0, W, H);
    const dpr = devicePixelRatio;
    // obzor a světové strany
    g.strokeStyle = 'rgba(234,234,234,.22)'; g.lineWidth = dpr; g.beginPath(); g.moveTo(0, H * .92); g.lineTo(W, H * .92); g.stroke();
    g.fillStyle = 'rgba(234,234,234,.5)'; g.font = `${10 * dpr}px ${MONO}`; g.textBaseline = 'bottom'; g.textAlign = 'center';
    [['J', Math.PI], ['Z', Math.PI * 1.5], ['V', Math.PI / 2], ['S', 0]].forEach(([n, az]) => { const [x] = xy(0, az); g.fillText(n, Math.min(W - 10 * dpr, Math.max(10 * dpr, x)), H * .92 - 5 * dpr); });
    if (STARS) {
      g.fillStyle = '#eaeaea';
      for (let i = 0; i < STARS.length; i++) { const [ra, dec, m] = STARS[i]; const [alt, az] = place(ra, dec, lst); if (alt < 0) continue;
        const [x, y] = xy(alt, az); const tw = .8 + .2 * Math.sin(t * (1.5 + i % 7 * .4) + i); const r = Math.max(.5, (5.4 - m) * .42) * dpr * tw;
        g.globalAlpha = Math.min(1, .35 + (5.2 - m) * .2); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    }
    // pojmenované hvězdy: nejbližší kurzoru dostane kroužek a popisek se stářím světla (jako v appce)
    let best = null, bd = 1e9;
    for (const n in NAMED) { const [ra, dec, ly] = NAMED[n]; const [alt, az] = place(ra, dec, lst); if (alt < 0) continue; const [x, y] = xy(alt, az);
      if (mx >= 0) { const d = Math.hypot(x - mx, y - my); if (d < bd) { bd = d; best = { n, x, y, ly }; } } else if (n === 'Deneb' || n === 'Polárka' || n === 'Vega' || n === 'Capella' || n === 'Sirius') {
        g.fillStyle = 'rgba(234,234,234,.55)'; g.font = `${9.5 * dpr}px ${MONO}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(n.toUpperCase(), x + 8 * dpr, y); } }
    if (best && bd < 90 * dpr) sel = best; else if (mx < 0) sel = null;
    if (sel) { g.strokeStyle = 'rgba(234,234,234,.9)'; g.lineWidth = dpr; g.beginPath(); g.arc(sel.x, sel.y, 11 * dpr, 0, 7); g.stroke();
      g.fillStyle = '#eaeaea'; g.font = `${11 * dpr}px ${MONO}`; g.textAlign = 'left'; g.textBaseline = 'middle';
      const yr = now.getFullYear() - Math.round(sel.ly); const age = sel.ly < 1 ? 'světlo staré pár měsíců' : `světlo staré ~${fmtN(sel.ly)} ${sel.ly < 5 ? 'roky' : 'let'}`;
      const when = sel.ly >= 100 ? ` · z roku ${yr < 0 ? fmtN(-yr) + ' př. n. l.' : yr}` : '';
      const tx = `${sel.n.toUpperCase()} · ${age}${when}`; const tw2 = g.measureText(tx).width; const lx = Math.min(W - tw2 - 10 * dpr, Math.max(10 * dpr, sel.x + 16 * dpr));
      g.fillStyle = 'rgba(11,11,12,.85)'; g.fillRect(lx - 4 * dpr, sel.y - 9 * dpr, tw2 + 8 * dpr, 18 * dpr); g.fillStyle = '#eaeaea'; g.fillText(tx, lx, sel.y); }
    const el = document.getElementById('lateNow'); if (el) el.textContent = now.toLocaleDateString('cs-CZ') + ' ' + now.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' });
    raf = requestAnimationFrame(draw);
  };
  const io = new IntersectionObserver(en => { if (en[0].isIntersecting) { if (!run) { run = true; draw(); } } else { run = false; cancelAnimationFrame(raf); } }); io.observe(cv); draw();
  return () => { run = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
}
// Twelve frames: třináct snímků ze série se ve čtverci prolínají ve smyčce
function lateTF(box) {
  if (!box) return () => {};
  const im = [...box.querySelectorAll('img')]; let k = 0; im[0].classList.add('on');
  const t = setInterval(() => { im[k].classList.remove('on'); k = (k + 1) % im.length; im[k].classList.add('on'); }, 2600);
  return () => clearInterval(t);
}
function lateVoyager(cv) {
  if (!cv) return () => {};
  const g = cv.getContext('2d'); let W, H, raf, run = true, t = 0;
  const size = () => { const r = cv.getBoundingClientRect(); W = cv.width = Math.round(r.width * devicePixelRatio); H = cv.height = Math.round(r.height * devicePixelRatio); };
  size(); const ro = new ResizeObserver(size); ro.observe(cv);
  // Voyager 1: vzdálenost od Země k 29. 11. 2026 zhruba 25,93 mld. km (světlo letí 1 d 0 h 1 min), dál letí ~17 km/s
  const T0 = Date.parse('2026-11-29T00:00:00Z'), D0 = 25.93e9, V = 17.0, C = 299792.458;
  const draw = () => {
    if (!run) return; t += 1 / 60; const dpr = devicePixelRatio, now = Date.now(), km = D0 + (now - T0) / 1000 * V, sec = km / C;
    g.fillStyle = '#0b0b0c'; g.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H * .46, R = Math.min(W, H) * .36;
    g.fillStyle = '#eaeaea';
    for (let k = 1; k <= 9; k++) { const r = R * k / 9; const n = 18 + k * 9; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + t * .02 * (k % 2 ? 1 : -1) / k; const w = .55 + .45 * Math.sin(t * .8 + i * .7 + k); g.globalAlpha = .25 + .55 * w; g.beginPath(); g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .96, .9 * dpr, 0, 7); g.fill(); } }
    g.globalAlpha = 1; g.beginPath(); g.arc(cx, cy, 3 * dpr, 0, 7); g.fill();
    // sonda: vně prstenců, pomalu se vzdaluje
    const a = -.6 + t * .004, rr = R * 1.14 + Math.min(R * .1, (now - T0) / 1e12);
    const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr * .96;
    g.strokeStyle = 'rgba(234,234,234,.9)'; g.lineWidth = dpr; g.beginPath(); g.arc(px, py, 5 * dpr, 0, 7); g.stroke();
    g.setLineDash([2 * dpr, 4 * dpr]); g.strokeStyle = 'rgba(234,234,234,.35)'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(px, py); g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(234,234,234,.25)'; g.beginPath(); g.arc(cx, cy, R * 1.26, 0, 7); g.stroke();
    const d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60), s2 = Math.floor(sec % 60);
    const cd = document.getElementById('lateCd'); if (cd) cd.textContent = `${d}d ${h}h ${m}m ${String(s2).padStart(2, '0')}s`;
    const k2 = document.getElementById('lateKm'); if (k2) k2.textContent = `${fmtN(km)} km od Země · ${V.toLocaleString('cs-CZ')} km/s · data NASA`;
    const dt = document.getElementById('lateDate'); if (dt) dt.textContent = new Date().toLocaleDateString('cs-CZ');
    raf = requestAnimationFrame(draw);
  };
  const io = new IntersectionObserver(en => { if (en[0].isIntersecting) { if (!run) { run = true; draw(); } } else { run = false; cancelAnimationFrame(raf); } }); io.observe(cv); draw();
  return () => { run = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
}
/* ---------- malé lineární animace k tématu projektu (canvas, 2D) ---------- */
let animStop = null;
function startAnim(cv, p) {
  if (animStop) animStop(); animStop = null;
  if (!cv || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const g = cv.getContext('2d'); const [c1, c2, c3] = p.pal || ['#999', '#333', '#eee'];
  let W, H, raf, t = 0, mx = -1, my = -1, run = true;
  const size = () => { const r = cv.getBoundingClientRect(); W = cv.width = Math.round(r.width * devicePixelRatio); H = cv.height = Math.round(r.height * devicePixelRatio); };
  size(); const ro = new ResizeObserver(size); ro.observe(cv);
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; my = (e.clientY - r.top) / r.height; });
  cv.addEventListener('pointerleave', () => { mx = my = -1; });
  const X = (x, y, s, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y + s); g.moveTo(x + s, y - s); g.lineTo(x - s, y + s); g.stroke(); };
  const draw = {
    // portrét poskládaný z písmen X (jako v generativní části identity): velikost X podle světlosti fotky,
    // fotky se po chvíli plynule prolínají jedna do druhé
    x10() { g.fillStyle = c2; g.fillRect(0, 0, W, H); g.strokeStyle = c1; g.lineCap = 'square';
      const cols = 72, cw = W / cols, rows = Math.ceil(H / cw), L = xl.data; if (!L.length) return;
      const per = 2.4, k = (t / per) % L.length, i0 = Math.floor(k), i1 = (i0 + 1) % L.length, f = Math.min(1, Math.max(0, ((k - i0) - .45) / .55));
      const first = L.find(x => x); const A = L[i0] || first, B = L[i1] || first; if (!A || !B) return;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const j = r * cols + c; const v = A[j] + (B[j] - A[j]) * f;
        const w = .06 + .04 * Math.sin(t * 1.2 + c * .3 + r * .2); const sz = cw * .5 * Math.pow(v, 1.3) * (1 + w); if (sz < cw * .04) continue;
        X((c + .5) * cw, (r + .5) * cw, sz, Math.max(1, sz * .32)); } },
    late() { g.fillStyle = c1; g.fillRect(0, 0, W, H); for (let i = 0; i < 220; i++) { const sx = (i * 977 % 1000) / 1000, sy = (i * 613 % 1000) / 1000;
        const tw = .5 + .5 * Math.sin(t * (.6 + i % 5 * .2) + i); const x = ((sx + t * .004 * (1 + i % 3)) % 1) * W, y = sy * H; const r = (.6 + i % 4 * .5) * devicePixelRatio * tw;
        g.fillStyle = c3; g.globalAlpha = .35 + .65 * tw; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.globalAlpha = 1; },
    pokoje() { g.fillStyle = c1; g.fillRect(0, 0, W, H); const n = 18; for (let i = 0; i < n; i++) { const w = W / n; const h = H * (.25 + .55 * (.5 + .5 * Math.sin(t * 1.3 + i * .55)));
        g.fillStyle = i % 2 ? c2 : c3; g.fillRect(i * w + w * .12, H - h, w * .76, h); } },
    'beyond-borders'() { g.fillStyle = c3; g.fillRect(0, 0, W, H); const k = .5 + .22 * Math.sin(t * .7); g.fillStyle = c1; g.fillRect(0, 0, W * k, H); g.fillStyle = c2; g.fillRect(W * k, 0, W, H);
        g.fillStyle = '#111'; g.font = `700 ${Math.round(H * .22)}px "PP Fraktion Sans",sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('CZ', W * k / 2, H / 2); g.fillText('DE', W * k + (W - W * k) / 2, H / 2); },
    strach() { g.fillStyle = c3; g.fillRect(0, 0, W, H); g.strokeStyle = c1; g.lineWidth = 1.2 * devicePixelRatio; for (let j = 0; j < 14; j++) { g.beginPath();
        for (let x = 0; x <= W; x += 6) { const y = H * (j + .5) / 14 + Math.sin(x * .012 + t * 1.1 + j) * H * .05 * (1 + Math.sin(t * .3 + j)); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } },
    'gd1-web'() { g.fillStyle = c2; g.fillRect(0, 0, W, H); const cols = 9, rows = 4, w = W / cols, h = H / rows; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c; const on = Math.sin(t * .9 + i * 1.7) > .3; g.fillStyle = on ? c1 : c3; g.globalAlpha = on ? 1 : .18; g.fillRect(c * w + 3, r * h + 3, w - 6, h - 6); } g.globalAlpha = 1; },
    'helen-keller'() { g.fillStyle = c1; g.fillRect(0, 0, W, H); const s = W / 60; for (let y = s; y < H; y += s * 1.4) for (let x = s; x < W; x += s * 1.4) {
        const d = mx < 0 ? Math.hypot(x / W - .5 - .3 * Math.sin(t * .5), y / H - .5) : Math.hypot(x / W - mx, y / H - my); const k = Math.max(0, 1 - d * 2.6);
        g.fillStyle = c3; g.globalAlpha = .08 + .92 * k * k; g.beginPath(); g.arc(x, y, s * (.12 + .32 * k), 0, 7); g.fill(); } g.globalAlpha = 1; },
    krehkost() { g.fillStyle = c2; g.fillRect(0, 0, W, H); g.strokeStyle = c1; g.lineWidth = 1.3 * devicePixelRatio; const cx = W / 2, cy = H / 2, R = H * .38;
        for (let k = 0; k < 7; k++) { g.beginPath(); for (let i = 0; i <= 6; i++) { const an = i / 6 * Math.PI * 2 + t * .25 + k * .4; const r = R * (1 - k * .11) * (1 + .06 * Math.sin(t * 1.4 + i + k)); g.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r * .72); } g.closePath(); g.globalAlpha = 1 - k * .12; g.stroke(); } g.globalAlpha = 1; },
    'direct-alpine'() { g.fillStyle = c3; g.fillRect(0, 0, W, H); g.strokeStyle = c2; g.lineWidth = 1 * devicePixelRatio; for (let j = 0; j < 16; j++) { g.beginPath(); g.strokeStyle = j % 4 === 2 ? c1 : c2;
        for (let x = 0; x <= W; x += 5) { const y = H * .95 - j * H * .055 - Math.abs(Math.sin(x * .004 + j * .2 + t * .15)) * H * .32 * (1 - j / 18); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } }
  };
  const xl = { data: [] };
  if (p.id === 'x10') { // světlost fotek v mřížce 72 sloupců, poměr pásu 16:7
    const cols = 72, rows = Math.ceil(cols * 7 / 16), oc = document.createElement('canvas'), og = oc.getContext('2d', { willReadFrequently: true }); oc.width = cols; oc.height = rows;
    ['x10-lum-1.jpg', 'x10-lum-2.jpg', 'x10-lum-3.jpg'].forEach((f, i) => { const im = new Image(); im.src = img(f); im.onload = () => {
      const iw = im.naturalWidth, ih = im.naturalHeight, kk = Math.max(cols / iw, rows / ih); og.clearRect(0, 0, cols, rows); og.drawImage(im, (cols - iw * kk) / 2, (rows - ih * kk) / 2, iw * kk, ih * kk);
      const d = og.getImageData(0, 0, cols, rows).data, out = new Float32Array(cols * rows); let mx = 0;
      for (let j = 0; j < out.length; j++) { out[j] = (.2126 * d[j * 4] + .7152 * d[j * 4 + 1] + .0722 * d[j * 4 + 2]) / 255; mx = Math.max(mx, out[j]); }
      for (let j = 0; j < out.length; j++) out[j] = Math.min(1, out[j] / (mx || 1)); xl.data[i] = out; }; });
  }
  const fn = draw[p.id] || draw.x10;
  const loop = () => { if (!run) return; t += 1 / 60; fn(); raf = requestAnimationFrame(loop); };
  const io = new IntersectionObserver(en => { if (en[0].isIntersecting) { if (!run) { run = true; loop(); } } else { run = false; cancelAnimationFrame(raf); } });
  io.observe(cv); loop();
  animStop = () => { run = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
}
// otevření z karty: fotka karty se roztáhne do barevného bloku v hlavičce projektu (jako na referenci)
let openFrom = null;
$('#grid').addEventListener('click', e => {
  const a = e.target.closest('a.card'); if (!a) return;
  const m = a.querySelector('.ph'); openFrom = { r: m.getBoundingClientRect(), src: (m.querySelector('img') || {}).currentSrc || '' };
});
const det = $('#detail');
let hideT = null;
function route() {
  const m = location.hash.match(/^#p-(.+)$/);
  const p = m && byId(decodeURIComponent(m[1]));
  if (p) {
    clearTimeout(hideT);
    const show = () => {
      cur = p; renderDetail(p, 300);
      det.hidden = false; det.scrollTop = 0;
      document.body.classList.add('det-open');
      stillHome();
      requestAnimationFrame(() => det.classList.remove('swap'));
      if (fly) { const f = fly; fly = null; setTimeout(() => { f.classList.add('out'); setTimeout(() => f.remove(), 900); }, 120); }
    };
    const rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (!cur) {
      homeY = scrollY; det.classList.add('swap');
      const of = openFrom; openFrom = null;
      if (of && !rm) {
        // FLIP: list z karty letí na místo barevného bloku, během letu se zbarví do barvy projektu
        cur = p; renderDetail(p, 820); det.hidden = false; det.scrollTop = 0;
        document.body.classList.add('det-open');
        stillHome();
        const to = $('#dCover').getBoundingClientRect(), c0 = (p.cov && p.cov.bg) || (p.pal || ['#111214'])[0];
        const f = document.createElement('div'); f.className = 'open-fly';
        f.style.cssText = `left:${of.r.left}px;top:${of.r.top}px;width:${of.r.width}px;height:${of.r.height}px;background-image:url("${of.src}")`;
        f.innerHTML = `<i style="background:${c0}"></i>`;
        document.body.append(f); f.getBoundingClientRect();
        f.style.cssText += `;left:${to.left}px;top:${to.top}px;width:${to.width}px;height:${to.height}px`;
        f.classList.add('go');
        setTimeout(() => det.classList.remove('swap'), 620);
        setTimeout(() => { f.classList.add('out'); setTimeout(() => f.remove(), 500); }, 900);
      } else show();
    }
    else if (fly) show();
    else { det.classList.add('swap'); setTimeout(show, 380); }
  } else if (cur) {
    // nejdřív všechno zastavit, teprve pak animovat — jinak se zavírání trhá
    cur = null; clearTimeout(detLate);
    if (animStop) { animStop(); animStop = null; }
    if (detVio) { detVio.disconnect(); detVio = null; }
    if (detIo) { detIo.disconnect(); detIo = null; }
    det.querySelectorAll('video').forEach(v => v.pause());
    det.classList.add('swap'); document.body.classList.remove('det-open');
    hideT = setTimeout(() => { det.hidden = true; liveHome(); }, 450);
    const sec = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (sec && sec.id !== 'prace') sec.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: homeY, behavior: 'instant' });
  }
}
// úvod s listy je WebGL přes celou šířku; za rozostřeným pozadím by se překresloval pořád dokola
function stillHome() { try { paper && paper.pause(); } catch (e) {} try { toolSleep(); } catch (e) {} }
function liveHome() {
  try { if (!cur && paper) paper.resume(); } catch (e) {}
  try { const r = frame.getBoundingClientRect(); if (r.bottom > -900 && r.top < innerHeight + 900) toolWake(); } catch (e) {}
}
const closeDet = () => { if (cur) location.hash = 'domu'; };
$('#dClose').addEventListener('click', closeDet);
addEventListener('keydown', e => { if (e.key === 'Escape' && cur && over.hidden) closeDet(); });
det.addEventListener('click', e => { if (e.target === det) closeDet(); });
addEventListener('hashchange', route);
document.querySelectorAll('[data-home]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  if (cur) location.hash = 'domu';
  else scrollTo({ top: 0 });
}));
$('#toTop').addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0 }); });
document.querySelectorAll('[data-noop]').forEach(a => a.addEventListener('click', e => e.preventDefault()));
addEventListener('scroll', () => $('#top').classList.toggle('scrolled', scrollY > innerHeight * .8 || !!cur), { passive: true });
/* v28: nad světlými sekcemi tmavé písmo v hlavičce */
{
  const hdr = $('#top');
  const lt = () => {
    if (!$('#detail').hidden) { hdr.classList.remove('lt'); return; }
    const y = 40;
    const on = [...document.querySelectorAll('#prace,#nastroje')].some(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    hdr.classList.toggle('lt', on);
  };
  addEventListener('scroll', lt, { passive: true }); addEventListener('hashchange', () => setTimeout(lt, 50)); addEventListener('resize', lt); setTimeout(lt, 100);
}

/* ---------- O mně: vysouvací panel pod hlavičkou (jako ve V1) ---------- */
const top = $('#top'), aboutP = $('#about'), aboutBtn = $('#aboutBtn');
// jen přepnutí třídy: pohyb řeší CSS přechod (transform + průhlednost), takže jde plynule
// tam i zpět a dá se kdykoli přerušit bez zaseknutí
function setAbout(open) {
  top.classList.toggle('open', open);
  aboutP.setAttribute('aria-hidden', !open);
  aboutBtn.setAttribute('aria-expanded', open);
}
aboutBtn.addEventListener('click', () => setAbout(!top.classList.contains('open')));
addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('open')) setAbout(false); });
document.addEventListener('click', e => {
  if (!top.classList.contains('open') || aboutBtn.contains(e.target)) return;
  // zavře se klikem kamkoli mimo panel i do prázdného místa v panelu; texty, fotka a odkazy ho nechají otevřený
  if (!aboutP.contains(e.target) || !e.target.closest('a,button,p,dt,dd,img,li,h3,h4')) setAbout(false);
});

/* ---------- úvod s listy ---------- */
const label = $('#clabel');
let paper = null;
try {
  paper = initPaper($('#paper'), SHEETS, {
    layout: m => m ? LAYOUT.mob : LAYOUT.desk,
    onHover: d => {
      label.classList.toggle('on', !!d);
      if (d) label.textContent = byId(d.id).t;
    },
    onPointer: (x, y) => { label.style.left = x + 'px'; label.style.top = y + 'px'; },
    onGrab: () => { label.classList.remove('on'); },
  });
} catch (e) { console.warn(e); }
if (!paper) {
  document.body.classList.add('no-gl');
  $('#paper').innerHTML = SHEETS.map(s => `<a href="#p-${s.id}"><img src="${s.src}" alt="${esc(byId(s.id).t)}"></a>`).join('');
}

// kapky jen na dvou místech: nad plakátem v mřížce a v kontaktu
const liquids = [];
applyLang();
route();
const DROPS = false; // kapky jsou zatím vypnuté
if (DROPS) try {
  // kapky volně nad mřížkou: plátno leží přes horní část mřížky, obsah pod sebou si samo překreslí
  const works = $('#prace'), grid = $('#grid'), zone = document.createElement('div');
  zone.className = 'liquid-zone'; works.appendChild(zone);
  const placeZone = () => {
    const wb = works.getBoundingClientRect(), gb = grid.getBoundingClientRect();
    zone.style.top = (gb.top - wb.top) + 'px';
    zone.style.height = Math.min(gb.height, innerHeight * 1.15) + 'px';
  };
  placeZone();
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
  const wet = initLiquid(zone, { events: works, layout: (t, W, H) => {
    const m = Math.min(W, H * 1.4), R = m * .13 * (1 + .03 * Math.sin(t * 1.1));
    const c = [W * (.58 + .05 * Math.sin(t * .17)), H * (.42 + .05 * Math.sin(t * .23)), R];
    const d = R * (1.5 + .6 * Math.sin(t * .31));
    return [c, [c[0] + Math.cos(t * .27 + 1) * d, c[1] + Math.sin(t * .27 + 1) * d * .8, R * .42], [c[0] - R * 2.2, c[1] + R * 1.3 + Math.sin(t * .4) * 8, R * .2]];
  }, paint: (g, W, H) => {
    const zb = zone.getBoundingClientRect(), wb = works.getBoundingClientRect();
    const gr = g.createLinearGradient(0, wb.top - zb.top, 0, wb.top - zb.top + wb.height);
    [[0, '#9fa0a3'], [.18, '#d5d6d8'], [.5, '#e1e2e3'], [1, '#dedfe0']].forEach(([o, c]) => gr.addColorStop(o, c));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    document.querySelectorAll('#grid .card').forEach(card => {
      const cb = card.getBoundingClientRect(); if (cb.bottom < zb.top || cb.top > zb.bottom) return;
      const x = cb.left - zb.left, y = cb.top - zb.top, cs = getComputedStyle(card);
      rr(g, x + .5, y + .5, cb.width - 1, cb.height - 1, parseFloat(cs.borderTopLeftRadius) || 0);
      g.fillStyle = cs.backgroundColor; g.fill();
      if (parseFloat(cs.borderTopWidth)) { g.strokeStyle = cs.borderTopColor; g.lineWidth = 1; g.stroke(); }
      const ph = card.querySelector('.ph'), pb = ph.getBoundingClientRect(), m = ph.querySelector('img,video');
      g.save(); rr(g, pb.left - zb.left, pb.top - zb.top, pb.width, pb.height, parseFloat(getComputedStyle(ph).borderTopLeftRadius) || 0); g.clip();
      g.fillStyle = getComputedStyle(ph).backgroundColor; g.fillRect(pb.left - zb.left, pb.top - zb.top, pb.width, pb.height);
      const iw = m && (m.naturalWidth || m.videoWidth), ih = m && (m.naturalHeight || m.videoHeight);
      if (iw) { const k = Math.max(pb.width / iw, pb.height / ih); try { g.drawImage(m, pb.left - zb.left + (pb.width - iw * k) / 2, pb.top - zb.top + (pb.height - ih * k) / 2, iw * k, ih * k); } catch (e) {} }
      g.restore();
      card.querySelectorAll('.cn,.ct').forEach(el => {
        const s = getComputedStyle(el), b = el.getBoundingClientRect();
        g.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; g.fillStyle = s.color;
        if ('letterSpacing' in g) g.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing;
        g.textBaseline = 'middle'; g.fillText(s.textTransform === 'uppercase' ? el.textContent.toUpperCase() : el.textContent, b.left - zb.left, b.top - zb.top + b.height / 2);
      });
    });
  } });
  liquids.push(wet);
  // překreslit, když se načtou obrázky nebo změní hustota mřížky
  let rp = 0; const repaint = () => { clearTimeout(rp); rp = setTimeout(() => { placeZone(); wet && wet.refresh(); }, 120); };
  grid.querySelectorAll('img').forEach(im => im.complete || im.addEventListener('load', repaint, { once: true }));
  new ResizeObserver(repaint).observe(grid);
  // kapka z kontaktu: dá se rozházet po celé stránce
  const roam = initRoam({ home: $('#home'), intro: $('#intro'), paperCanvas: () => $('#paper canvas'), grads: [
    ['#intro', [[0, '#121315'], [.3, '#2c2d30'], [.75, '#6f7074'], [1, '#9fa0a3']]],
    ['#prace', [[0, '#9fa0a3'], [.18, '#d5d6d8'], [.5, '#e1e2e3'], [1, '#dedfe0']]],
    ['#nastroje', [[0, '#dedfe0'], [.4, '#d0d1d3'], [.85, '#a2a3a6'], [1, '#7e7f83']]],
    ['#kontakt', [[0, '#7e7f83'], [.22, '#3c3d40'], [.6, '#1c1d20'], [1, '#121315']]]] });
  if (roam) { roam.anchorTo($('#kontakt .contact-in')); liquids.push(roam); }
} catch (e) { console.warn(e); }

/* ---------- najetí na projekt: obraz se pohne jako pod kapkou a rozloží na R, G, B ---------- */
try {
  const N = $('#rgbwN'), Dm = $('#rgbwD'), R = $('#rgbwR'), B = $('#rgbwB'), G = $('#rgbwG');
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let el = null, target = 0, a = 0, v = 0, raf = 0, t0 = 0;
  const tick = now => {
    // pružina: při najetí to krátce cukne a pak se drží jemné vlnění
    // plynulý náběh i dojezd bez cuknutí
    a += (target * 0.6 - a) * 0.075;
    const t = now / 1000;
    // bez zkroucení: jen barevné kanály se rozjedou do stran a zase k sobě
    R.setAttribute('dx', (-a * 10).toFixed(2)); B.setAttribute('dx', (a * 10).toFixed(2));
    R.setAttribute('dy', '0'); B.setAttribute('dy', '0'); G.setAttribute('dy', (a * 5).toFixed(2));
    if (target ? Math.abs(a - 0.6) > 0.002 : Math.abs(a) > 0.004) raf = requestAnimationFrame(tick);
    else { raf = 0; if (!target) { if (el) el.style.filter = ''; el = null; } }
  };
  const go = (m, on) => {
    if (on) { if (el && el !== m) el.style.filter = ''; el = m; m.style.filter = 'url(#rgbw)'; target = 1; t0 = performance.now(); }
    else if (el === m) target = 0;
    if (!raf) raf = requestAnimationFrame(tick);
  };
  if (!still) { // fotky řeší vrstvy v CSS, tady jen video (Křehkost)
    $('#grid').addEventListener('pointerover', e => { const c = e.target.closest('.card'); if (c && !c.contains(e.relatedTarget)) { const m = c.querySelector('.ph video'); m && go(m, true); } });
    $('#grid').addEventListener('pointerout', e => { const c = e.target.closest('.card'); if (c && !c.contains(e.relatedTarget)) { const m = c.querySelector('.ph video'); m && go(m, false); } });
  }
} catch (e) { console.warn(e); }

// tečky vypnuté
// try { initFx('.top .links a,.top .links button,.contact a,.about-links a,.backlink,.dv-home,.dv-next,.tool-list button,.tw-open,.tw-body,.foot a,.dens button'); } catch (e) { console.warn(e); }

/* ---- v28: PDF ke stažení (v prohlížeči Claude přes schopnost downloads, jinde obyčejný odkaz s download) ---- */
{
  let dlP = null;
  const getDl = () => {
    if (!dlP) {
      try { dlP = window.claude && window.claude.use ? window.claude.use('downloads').catch(() => null) : null; } catch (e) { dlP = null; }
    }
    return dlP ? Promise.race([dlP, new Promise(r => setTimeout(() => r(null), 1500))]) : Promise.resolve(null);
  };
  setTimeout(getDl, 400);
  document.querySelectorAll('a.dl-pdf').forEach(a => a.addEventListener('click', async e => {
    if (!(window.claude && window.claude.use)) return;          // mimo Claude: odkaz s download
    e.preventDefault();
    const dl = await getDl();
    if (!dl) { window.open(a.href, '_blank', 'noopener'); return; }
    try {
      const blob = await (await fetch(a.getAttribute('href'))).blob();
      await dl.save({ filename: 'Anna-Miratska-portfolio-2026.pdf', data: blob });
    } catch (err) {
      if (err && (err.code === 'declined' || err.code === 'rate_limited')) return;
      window.open(a.href, '_blank', 'noopener');
    }
  }));
}
