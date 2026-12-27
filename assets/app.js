if(!document.getElementById("nav"))document.body.insertAdjacentHTML("afterbegin","\n<header><div class=\"top\">\n <div class=\"brand\"><div class=\"mark\"><svg class=\"logo\" viewBox=\"0 0 64 64\" width=\"44\" height=\"44\" aria-label=\"Touchdown Canada\"><defs><linearGradient id=\"lg1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#1c3f6e\"/><stop offset=\"1\" stop-color=\"#0b1b33\"/></linearGradient></defs><path d=\"M32 2 58 10v22c0 15-11 25-26 30C17 57 6 47 6 32V10z\" fill=\"url(#lg1)\" stroke=\"#fff\" stroke-width=\"2.5\"/><path d=\"M32 2 58 10v10H6V10z\" fill=\"#d7263d\"/><path d=\"M32 6l2.2 4.2 3.4-1-1 3.6 3.4 1.2-3.2 2 1.2 3.4-3.6-.8L32 22l-1.4-4.4-3.6.8 1.2-3.4-3.2-2 3.4-1.2-1-3.6 3.4 1z\" fill=\"#fff\" opacity=\".0\"/><g transform=\"rotate(-28 32 40)\"><ellipse cx=\"32\" cy=\"40\" rx=\"20\" ry=\"11\" fill=\"#a8541f\" stroke=\"#fff\" stroke-width=\"2\"/><path d=\"M14 40h36M26 40v-4M32 40v-5M38 40v-4M26 40v4M32 40v5M38 40v4\" stroke=\"#fff\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path d=\"M19 34.5c1.5 1.5 1.5 9.5 0 11M45 34.5c-1.5 1.5-1.5 9.5 0 11\" stroke=\"#fff\" stroke-width=\"1.8\" fill=\"none\"/></g><text x=\"32\" y=\"17\" text-anchor=\"middle\" font-family=\"Arial Black,Arial,sans-serif\" font-weight=\"900\" font-size=\"9\" fill=\"#fff\" letter-spacing=\"1\">TC</text></svg></div><div>TOUCHDOWN CANADA<small>CANADIAN FOOTBALL • STATS & ANALYTICS</small></div></div>\n \n <div class=\"search\"><input id=\"q\" type=\"search\" placeholder=\"Rechercher un joueur ou une équipe…\" autocomplete=\"off\" aria-label=\"Rechercher\"><div class=\"results\" id=\"qres\"></div></div>\n <nav id=\"nav\">\n  <a href=\"/#accueil\" data-r=\"accueil\">Accueil</a><a href=\"/#resultats\" data-r=\"resultats\">Résultats</a><a href=\"/#classements\" data-r=\"classements\">Classements</a><a href=\"/#stats\" data-r=\"stats\">Statistiques</a><a href=\"/#honneurs\" data-r=\"honneurs\">Honneurs</a><a href=\"/#equipes\" data-r=\"equipes\">Équipes</a><a href=\"/#comparer\" data-r=\"comparer\">Comparateur</a>\n </nav>\n <button id=\"qbtn\" class=\"qbtn\" type=\"button\" aria-label=\"Rechercher\" aria-expanded=\"false\"><svg width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" aria-hidden=\"true\"><circle cx=\"10.5\" cy=\"10.5\" r=\"6.5\"/><path d=\"M15.5 15.5 21 21\"/></svg></button>\n <button id=\"langbtn\" class=\"langbtn\" type=\"button\" title=\"English\" lang=\"en\">EN</button>\n</div></header>\n");

"use strict";
/* résumé rédigé (pré-rendu par deploy.py) de la fiche d'arrivée : on le garde pour l'afficher dans la fiche */
const PSUM=(()=>{const el=document.querySelector('#app .psum');return el?{id:el.dataset.id,html:el.outerHTML}:null})();
/* ---------- langue : ?lang=fr|en, chemin /en/, choix mémorisé, sinon langue du navigateur (français → FR, autre → EN) */
const LANG=(()=>{let u=null;try{u=new URLSearchParams(location.search).get('lang')}catch(e){}
 const keep=l=>{try{localStorage.setItem('tdc-lang',l)}catch(e){}return l};
 if(u==='en'||u==='fr')return keep(u);
 if(/^\/en(\/|$)/.test(location.pathname))return keep('en');
 let l=null;try{l=localStorage.getItem('tdc-lang')}catch(e){}
 if(l==='en'||l==='fr')return l;
 if(/bot|crawl|spider|slurp|lighthouse|headless|google|bing|yandex|baidu|duckduck|facebookexternalhit|embedly|preview/i.test(navigator.userAgent||''))return 'fr';
 const nl=(navigator.languages&&navigator.languages[0])||navigator.language||'fr';
 return /^fr/i.test(nl)?'fr':'en'})();
const EN={
'Rechercher un joueur ou une équipe…':'Search for a player or team…','Rechercher':'Search','Accueil':'Home','Résultats':'Scores','Classements':'Standings','Statistiques':'Stats','Équipes':'Teams','Comparateur':'Compare',
'Chargement des données…':'Loading data…','Chargement du profil…':'Loading profile…','Chargement de la feuille de match…':'Loading box score…',
'Impossible de charger les données. Ouvrez le site depuis son adresse web (pas en double-cliquant sur le fichier), ou utilisez la version « fichier unique ».':'Unable to load the data. Open the site from its web address (not by double-clicking the file), or use the single-file version.',
'Phase de la saison':'Season phase',
'Honneurs':'Awards','Cote':'Rating','Cote passeur':'Passer rating','Passe':'Passing','Course':'Rushing','Réception':'Receiving','Défense':'Defence','Bottés':'Kicking','Retours':'Returns',
'MJ':'GP','C':'C','T':'Att','%':'%','Verges':'Yds','V/T':'Y/A','V/M':'Y/G','TD':'TD','INT':'INT','Long':'Long','Courses':'Carries','Moy.':'Avg','Réc.':'Rec','Solo':'Solo','Aide':'Ast','Plaqués':'Tackles','Pour perte':'TFL','Sacs':'Sacks','Rabattues':'PD','Échap. forcés':'FF','Échap. récup.':'FR','PB réussis':'FGM','PB tentés':'FGA','PB %':'FG%','Conv.':'PAT','Conv. T':'PAT att.','Simples':'Singles','Dégag.':'Punts','Ret. botté':'KR','Ret. dégag.':'PR','Total':'Total','TD sol':'Rush TD','TD réc.':'Rec TD','TD retours/déf.':'Ret/Def TD','PB':'FG','Points':'Pts',
'Toutes les compétitions':'All competitions','Universitaire — Canada':'University — Canada','Collégial — Québec':'Quebec college','Collégial D1':'College D1','Collégial D2':'College D2','Collégial D3 Sud-Ouest':'College D3 South-West','Collégial D3 Nord-Est':'College D3 North-East','Collégial D3 (Nord-Est et Sud-Ouest, avec séries)':'College D3 (North-East and South-West, with playoffs)','Toutes les équipes':'All teams',
'Collégial — Division 1':'Quebec College — Division 1','Collégial — Division 2':'Quebec College — Division 2','Collégial — Division 3 · Sud-Ouest':'Quebec College — Division 3 · South-West','Collégial — Division 3 · Nord-Est':'Quebec College — Division 3 · North-East','Collégial — Division 3 · Séries provinciales':'Quebec College — Division 3 · Provincial playoffs','D3 Sud-Ouest':'D3 South-West','D3 Nord-Est':'D3 North-East',
'Demi-finale':'Semifinal','Finale':'Final','Quart de finale':'Quarterfinal','Demi-finale nationale':'National semifinal','Coupe Vanier':'Vanier Cup','Présaison':'Preseason','Séries':'Playoffs','Hors conférence':'Non-conference','Collégial D3 · Bol d’Or':'College D3 · Bol d’Or',
'Feuille de match →':'Box score →','Voir le match':'View game','Meneurs statistiques':'Stat leaders','Meneurs de la saison régulière':'Regular-season leaders','Universitaire':'University','Collégial':'College',
'Verges par la passe':'Passing yards','Verges au sol':'Rushing yards','Verges sur réception':'Receiving yards','Toutes les statistiques →':'All stats →','Derniers résultats':'Latest scores','Tous les résultats →':'All scores →',
'Résultats et calendrier':'Scores & schedule','Toutes les phases':'All phases','Aucun match.':'No games.','Saison régulière 2026':'2026 regular season','Équipe':'Team','Pos':'Pos','V':'W','D':'L','N':'T','PP':'PF','PC':'PA','Diff.':'Diff.','Pts':'Pts',
'RSEQ (officiel)':'RSEQ (official)','calculé à partir des résultats':'calculated from game results',
'Statistiques individuelles':'Individual stats','Toutes les positions':'All positions','Quart-arrière':'Quarterback','Porteur de ballon':'Running back','Receveur / ailier':'Receiver / tight end','Unités spéciales':'Special teams','Ligne offensive':'Offensive line','Filtrer par nom…':'Filter by name…','Aucun joueur ne correspond aux filtres.':'No players match these filters.',
'Joueur':'Player','Pos.':'Pos.','← Précédent':'← Previous','Suivant →':'Next →',
'stats à venir':'stats coming','TD (passe + sol)':'TD (pass + rush)','Interceptions':'Interceptions','Position':'Position','Taille':'Height','Poids':'Weight','Année':'Year','Ville natale':'Hometown','Provenance':'Previous team','Numéro':'Number','Programme':'Program',
'Comparer cette équipe':'Compare this team','Saison régulière':'Regular season','Points pour (rég.)':'Points for (reg.)','Points contre (rég.)':'Points against (reg.)','Matchs':'Games','statistiques officielles':'official stats','alignement officiel':'official roster',
'Passes C/T':'Comp/Att','Passes de TD':'TD passes','Interceptions lancées':'Interceptions thrown','TD au sol':'Rushing TD','Réceptions':'Receptions','TD sur réception':'Receiving TD','Plaqués pour perte':'Tackles for loss','Placements':'Field goals','Moy. dégagement':'Punt avg.','Verges en retours':'Return yards',
'Comparer ce joueur':'Compare this player','Profil officiel ↗':'Official profile ↗','Profil':'Profile','Phase':'Phase','Statistiques 2026 de cette équipe en attente d’importation.':'2026 stats for this team are pending import.','Aucune statistique enregistrée en 2026.':'No stats recorded in 2026.',
'Match par match':'Game by game','Présaison, saison régulière et séries, dans l’ordre chronologique.':'Preseason, regular season and playoffs, in chronological order.','Date':'Date','Adversaire':'Opponent','Résultat':'Result',
'Pointage par quart':'Scoring by quarter','Prol.':'OT','Final':'Final','Sommaire des points':'Scoring summary','Quart':'Qtr','Temps':'Time','Jeu':'Play',"Statistiques d'équipe":'Team stats','Statistique':'Stat','Aucune statistique individuelle publiée pour cette équipe.':'No individual stats published for this team.','Bottés d’envoi':'Kickoffs','Terrain neutre':'Neutral site',
'sommaire officiel publié par le site de l’université':'official summary published by the university’s athletics site','sommaire officiel U SPORTS':'official U SPORTS summary','feuille de match officielle du RSEQ (collégial)':'official RSEQ box score (college)','feuille de match officielle compilée par le RSEQ (universitaire)':'official box score compiled by the RSEQ (university)','source officielle':'official source','voir l’original ↗':'view original ↗',
'Joueurs':'Players','Aucun joueur choisi':'No player selected','Trouver un joueur':'Find a player','Nom (facultatif)…':'Name (optional)…','Stat. clé':'Key stat','Comparer':'Compare','Comparaison':'Comparison','Nom du joueur…':'Player name…',
'v. passe':'pass yds','v. au sol':'rush yds','v. réception':'rec yds','plaqués':'tackles','v. dégagement':'punt yds',
'Matchs joués':'Games played','Fiche':'Record','Points pour':'Points for','Points pour / match':'Points for / game','Points contre':'Points against','Points contre / match':'Points against / game','Différentiel':'Differential','Attaque':'Offence','Verges totales (passe + sol)':'Total yards (pass + rush)','Verges totales / match':'Total yards / game','Verges par la passe / match':'Passing yards / game','Passes complétées / tentées':'Completions / attempts','% de passes complétées':'Completion %','Verges au sol / match':'Rushing yards / game','Moyenne par course':'Yards per carry','Touchés (tous)':'Touchdowns (all)','Passes rabattues':'Passes defended','Échappés forcés':'Forced fumbles','Échappés récupérés':'Fumble recoveries','Placements réussis / tentés':'Field goals made / attempted','% placements':'Field goal %','Moyenne de dégagement':'Punting average','TD sur retours':'Return TDs',
'Choisir une équipe…':'Choose a team…','Choisissez deux équipes pour afficher la comparaison.':'Choose two teams to see the comparison.',
'RSEQ — diffusion officielle (s1.rseq.ca), collégial D1/D2/D3':'RSEQ — official feed (s1.rseq.ca), college D1/D2/D3','RSEQ — compilation officielle des feuilles de match universitaires 2026 (saison + séries)':'RSEQ — official compilation of 2026 university box scores (season + playoffs)','Site officiel de l’équipe — statistiques cumulatives 2026':'Official team site — cumulative 2026 stats','U SPORTS — statistiques officielles 2026-27 (saison régulière)':'U SPORTS — official 2026-27 stats (regular season)','Alignement officiel (aucune statistique enregistrée)':'Official roster (no stats recorded)','Alignement conservé de la v25 (statistiques 2026 à importer)':'Roster carried over (2026 stats to be imported)'
};
const tr=s=>LANG==='en'&&EN[s]!=null?EN[s]:s;
const L2=(fr,en)=>LANG==='en'?en:fr;
document.documentElement.lang=LANG==='en'?'en-CA':'fr-CA';
if(LANG==='en'){document.title='Touchdown Canada — Canadian university & college football | 2026 stats'}
/* Deux modes : fichier unique (données intégrées) ou site hébergé (data/core.json + data/box/<équipe>.json chargés au besoin) */
(function(){
 const el=document.getElementById('tdc-data');const raw=el?el.textContent.trim():'';
 if(raw&&raw[0]==='{'){boot(JSON.parse(raw));return}
 if(!document.getElementById('app').children.length)document.getElementById('app').innerHTML='<div class="card empty">'+tr('Chargement des données…')+'</div>';
 fetch('/data/core.json?v=67b8634641').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(boot)
  .catch(()=>{document.getElementById('app').innerHTML='<div class="card empty">'+tr('Impossible de charger les données. Ouvrez le site depuis son adresse web (pas en double-cliquant sur le fichier), ou utilisez la version « fichier unique ».')+'</div>'});
})();
function boot(DATA){
const TEAMS=DATA.teams, LEAGUES=DATA.leagues, PLAYERS=DATA.players, GAMES=DATA.games;
const PBYID=Object.fromEntries(PLAYERS.map(p=>[p.id,p]));
const BOX=DATA.box||{};
const HOSTED=!DATA.box;
const GIDS=new Set(DATA.boxIds||Object.keys(BOX));
const BOXTEAM={};
const GBYID=Object.fromEntries(GAMES.map(g=>[g.id,g]));
const LOGS={};
function ingestBox(obj){
for(const [gid,b] of Object.entries(obj)){if(BOX[gid]&&HOSTED&&BOX[gid]._in)continue;BOX[gid]=b;b._in=1;const g=GBYID[gid];if(!g)continue;for(const [team,L] of Object.entries(b.L||{})){const home=team===g.h;const me=home?g.hs:g.vs,op=home?g.vs:g.hs;for(const [pid,nm,s] of L){if(!pid)continue;(LOGS[pid]=LOGS[pid]||[]).push({gid,d:g.d,o:home?g.v:g.h,h:home?1:0,po:g.po,r:`${me>op?'V':me<op?'D':'N'} ${me}-${op}`,s})}}}
Object.values(LOGS).forEach(l=>l.sort((a,b)=>a.d.localeCompare(b.d)));
}
if(!HOSTED){ingestBox(BOX);Object.keys(TEAMS).forEach(t=>BOXTEAM[t]=1)}
/* site hébergé : charge les feuilles de match d'une équipe, puis réaffiche la page */
function needBox(team,rerender){
 if(!HOSTED||BOXTEAM[team]===1)return true;
 if(!BOXTEAM[team])BOXTEAM[team]=fetch('/data/box/'+team+'.json?v=67b8634641').then(r=>r.ok?r.json():{}).catch(()=>({})).then(o=>{ingestBox(o);BOXTEAM[team]=1;rerender()});
 return false;
}
const $=s=>document.querySelector(s);
const app=$('#app');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LOC=LANG==='en'?'en-CA':'fr-CA';const NF=new Intl.NumberFormat(LOC);
const fmt=(v,d=0)=>v==null||Number.isNaN(v)?'—':(d?new Intl.NumberFormat(LOC,{minimumFractionDigits:d,maximumFractionDigits:d}).format(v):NF.format(v));
const norm=s=>(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const MOIS=LANG==='en'?['Jan.','Feb.','Mar.','Apr.','May','June','July','Aug.','Sept.','Oct.','Nov.','Dec.']:['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const JOURS=LANG==='en'?['Sun.','Mon.','Tue.','Wed.','Thu.','Fri.','Sat.']:['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
const dLong=iso=>{const [y,m,d]=iso.split('-').map(Number);const dt=new Date(y,m-1,d);return LANG==='en'?`${JOURS[dt.getDay()]} ${MOIS[m-1]} ${d}, ${y}`:`${JOURS[dt.getDay()]} ${d} ${MOIS[m-1]} ${y}`};
const upd=()=>{const b=String((DATA.meta||{}).built||'').slice(0,10);if(!/^\d{4}-\d\d-\d\d$/.test(b))return '';const [y,m,d]=b.split('-').map(Number);return LANG==='en'?`Updated ${MOIS[m-1]} ${d}, ${y}`:`Mis à jour le ${d}${d===1?'er':''} ${MOIS[m-1]} ${y}`};
const dShort=iso=>{const [y,m,d]=iso.split('-').map(Number);return LANG==='en'?`${MOIS[m-1]} ${d}`:`${d} ${MOIS[m-1]}`};
const POS=LANG==='en'?{QB:'Quarterback',RB:'Running back',REC:'Receiver',TE:'Tight end',OL:'Offensive line',DL:'Defensive line',LB:'Linebacker',DB:'Defensive back',K:'Kicker',P:'Punter',KP:'Kicker / punter',LS:'Long snapper',ATH:'Athlete',DEF:'Defence'}:{QB:'Quart-arrière',RB:'Porteur de ballon',REC:'Receveur',TE:'Ailier rapproché',OL:'Ligne offensive',DL:'Ligne défensive',LB:'Secondeur',DB:'Demi défensif',K:'Botteur',P:'Dégageur',KP:'Botteur / dégageur',LS:'Centre-arrière',ATH:'Athlète',DEF:'Défensive'};
const POS_GROUP={QB:'QB',RB:'RB',REC:'REC',TE:'REC',OL:'OL',DL:'DEF',LB:'DEF',DB:'DEF',DEF:'DEF',K:'ST',P:'ST',KP:'ST',LS:'ST',ATH:''};
const LEVEL_LABEL={U:'Universitaire (U SPORTS)',C:'Collégial (RSEQ)'};
const initials=n=>(n||'?').split(/\s+/).filter(Boolean).map(w=>w[0]).slice(0,2).join('').toUpperCase();
const teamAbbr=t=>{const s=TEAMS[t].short.replace(/^(Cégep|Collège)\s+(de\s+|du\s+)?/i,'');return (s.length<=4?s:s.split(/[\s-]+/).map(w=>w[0]).join('').slice(0,3)).toUpperCase()};
const PHN=LANG==='en'?{reg:'Regular season',po:'Playoffs',pre:'Preseason',tot:'Season + playoffs'}:{reg:'Saison régulière',po:'Séries',pre:'Présaison',tot:'Saison + séries'};
if(LANG==='en'){Object.values(LEAGUES).forEach(L=>{L.label=tr(L.label);L.short=tr(L.short)});Object.values(DATA.standings).forEach(x=>{if(x&&x.src)x.src=tr(x.src)});for(const k in DATA.meta.sources)DATA.meta.sources[k]=tr(DATA.meta.sources[k])}
const ord=n=>LANG==='en'?n+(['th','st','nd','rd'][(n%100>10&&n%100<14)?0:Math.min(n%10,4)%4]||'th'):n+(n===1?'er':'e');
const resTxt=r=>LANG==='en'?r.replace(/^V/,'W').replace(/^D/,'L').replace(/^N/,'T'):r;
const LONGK=new Set(['pa_lg','ru_lg','re_lg','k_lg','p_lg']);
function addS(a,b){for(const [k,v] of Object.entries(b)){if(LONGK.has(k))a[k]=Math.max(a[k]||0,v);else a[k]=(a[k]||0)+v}return a}
PLAYERS.forEach(p=>{const ph=p.ph||{};const tot={};['reg','po'].forEach(k=>ph[k]&&addS(tot,ph[k]));p.S={reg:ph.reg||null,po:ph.po||null,pre:ph.pre||null,tot:Object.keys(tot).length?tot:null}});
const S=(p,k)=>{const o=p.S&&p.S[ST.phase];return (o&&o[k])||0};
const hasS=p=>!!(p.S&&p.S[ST.phase]);
const anyS=p=>!!(p.S&&(p.S.reg||p.S.po||p.S.pre));
const withPhase=(ph,fn)=>{const o=ST.phase;ST.phase=ph;try{return fn()}finally{ST.phase=o}};
function phaseSeg(id,opts=['reg','po','pre','tot']){return `<div class="seg" id="${id}" role="tablist" aria-label="${tr('Phase de la saison')}">${opts.map(k=>`<button data-ph="${k}" class="${k===ST.phase?'active':''}" role="tab" aria-selected="${k===ST.phase}">${PHN[k]}</button>`).join('')}</div>`}
function bindPhase(id,rerender){const el=document.getElementById(id);if(el)el.querySelectorAll('[data-ph]').forEach(b=>b.onclick=()=>{ST.phase=b.dataset.ph;rerender()})}
const isColl=p=>TEAMS[p.t].lg.startsWith('C-');
const lum=h=>{const n=parseInt(h.slice(1),16);const c=[n>>16&255,n>>8&255,n&255].map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const LOGOS=new Set(['acadia','alberta','bishops','c-ahuntsic','c-andre-grasset','c-beauce','c-chicoutimi','c-drummondville','c-edouard-montpetit','c-garneau','c-john-abbott','c-jonquiere','c-la-pocatiere','c-lanaudiere','c-lennoxville','c-levis','c-limoilou','c-lionel-groulx','c-merici','c-montmorency','c-notre-dame','c-outaouais','c-rimouski','c-saint-hyacinthe','c-saint-jean','c-saint-lambert','c-shawinigan','c-sherbrooke','c-thetford','c-trois-rivieres','c-valleyfield','c-vanier','c-victoriaville','c-vieux-montreal','calgary','carleton','concordia','guelph','laurier','laval','manitoba','mcgill','mcmaster','montreal','mta','ottawa','queens','regina','saskatchewan','sherbrooke','smu','stfx','toronto','ubc','waterloo','western','windsor','york']);
const tlogo=(t,px=34)=>LOGOS.has(t)?`<img class="tlg" src="/logos/${t}.png" alt="" width="${px}" height="${px}" style="width:${px}px;height:${px}px" loading="lazy">`:'';
const badge=(t,size='')=>{if(LOGOS.has(t))return tlogo(t,size==='lg'?72:size==='md'?36:28);const T=TEAMS[t];const c=T.c||['#0f2340','#ffffff'];const fg=lum(c[0])>.45?'#111':'#fff';const ab=T.ab||teamAbbr(t);return `<span class="tb ${size}" style="background:${c[0]};color:${fg};box-shadow:inset 0 0 0 2px ${c[1]}" aria-hidden="true">${esc(ab.length>3?ab.slice(0,4):ab)}</span>`};
const tcol=t=>(TEAMS[t].c||['#0f2340'])[0]+(typeof LOGOS!=='undefined'&&LOGOS.has(t)?`;--tl:url(/logos/${t}.png)`:'');
const tLink=t=>`<a class="tlink" href="#equipe/${t}" style="--tc:${tcol(t)}">${esc(TEAMS[t].short)}</a>`;
const pLink=p=>`<a class="plink" href="#joueur/${p.id}">${esc(p.n)}</a>`;
const avatar=p=>`<div class="avatar"><span>${esc(initials(p.n))}</span>${p.img?`<img src="${esc(p.img)}" alt="" loading="lazy" onerror="this.remove()">`:''}</div>`;
const posLabel=p=>p.pos?(POS[p.pos]||p.pos)+(p.posEst?' *':''):'—';
/* ---------- parcours : relie la provenance publiée des joueurs universitaires à l'équipe collégiale correspondante */
const CG_RULES=[['c-andre-grasset',/grasset/],['c-saint-lambert',/\b(saint|st) lambert|champlain cavaliers/],['c-lennoxville',/lennox/],['c-garneau',/garneau/],['c-limoilou',/limoilou/],['c-notre-dame',/notre dame de foy|\bc?ndf\b/],['c-saint-jean',/^geants$|richelieu|(cegep|college) (de )?(saint|st) jean\b/],['c-vanier',/vanier (college|cheetahs)|(college|cegep) vanier/],['c-vieux-montreal',/vieux montreal/],['c-beauce',/beauce/],['c-edouard-montpetit',/montpetit/],['c-john-abbott',/john abbott/],['c-levis',/(cegep|faucons).*levis|levis lauzon/],['c-lionel-groulx',/groulx/],['c-montmorency',/montmorency|momonrency/],['c-saint-hyacinthe',/hyacinthe/],['c-sherbrooke',/cegep de sherbrooke|volontaires/],['c-trois-rivieres',/(cegep|college) de trois rivieres|diablos/],['c-valleyfield',/valleyfield/],['c-ahuntsic',/ahuntsic|ahunstic/],['c-drummondville',/drummond|voltigeurs/],['c-lanaudiere',/lanaudiere|landaudiere|terrebonne/],['c-outaouais',/outaouais|gabrielle roy/],['c-shawinigan',/shawinigan/],['c-victoriaville',/victoriaville|vulkins/],['c-chicoutimi',/chicoutimi/],['c-jonquiere',/jonquiere/],['c-la-pocatiere',/pocatiere/],['c-merici',/merici/],['c-rimouski',/rimouski/],['c-thetford',/thetford/]];
const ALUMNI={};
PLAYERS.forEach(p=>{if(!p.prev||!TEAMS[p.t].lg.startsWith('U-'))return;const n=norm(p.prev).replace(/[-'’.()]/g,' ').replace(/\s+/g,' ').trim();const r=CG_RULES.find(x=>x[1].test(n));if(r&&TEAMS[r[0]]){p.cg=r[0];(ALUMNI[r[0]]=ALUMNI[r[0]]||[]).push(p)}});
const NO_PREV=Object.keys(TEAMS).filter(t=>TEAMS[t].lg.startsWith('U-')&&!PLAYERS.some(p=>p.t===t&&p.prev));
const cgLink=(p,light)=>p.cg?`<a class="tlink" href="#equipe/${p.cg}/anciens" style="--tc:${tcol(p.cg)}${light?';color:#fff':''}">${esc(TEAMS[p.cg].short)}</a>`:esc(p.prev||'—');
function cgNote(){const n=NO_PREV.length,U=Object.keys(TEAMS).filter(t=>TEAMS[t].lg.startsWith('U-')).length;const big=['laval','montreal'].filter(t=>NO_PREV.includes(t)).map(t=>TEAMS[t].short);
 return L2(`Selon la provenance publiée sur les alignements officiels des universités. Liste partielle : ${n} des ${U} équipes universitaires${big.length?', dont '+big.join(' et '):''}, ne publient pas cette information dans nos sources.`,`Based on the previous team listed on official university rosters. Partial list: ${n} of ${U} university teams${big.length?', including '+big.join(' and '):''}, do not publish this information in our sources.`)}
function cgRanking(){const R=Object.entries(ALUMNI).map(([c,L])=>({c,L})).sort((a,b)=>b.L.length-a.L.length||TEAMS[a.c].short.localeCompare(TEAMS[b.c].short,'fr'));R.forEach(r=>r.rank=1+R.filter(x=>x.L.length>r.L.length).length);return R}
function cgRow(r,full){const dest={};r.L.forEach(p=>dest[p.t]=(dest[p.t]||0)+1);const ds=Object.entries(dest).sort((a,b)=>b[1]-a[1]).map(([t,n])=>`${esc(TEAMS[t].short)} ${n}`).join(' · ');
 const top=full?withPhase('reg',()=>[...r.L].sort((a,b)=>pImp(b)-pImp(a)).slice(0,3)):[];
 return `<div class="cg-row"><span class="rank">${r.rank}</span><div><a class="tlink" href="#equipe/${r.c}/anciens" style="font-weight:600;--tc:${tcol(r.c)}">${esc(TEAMS[r.c].short)}</a><div class="cg-dest" title="${ds}">${ds}</div>${top.length?`<div class="cg-dest">${L2('Ex. : ','e.g. ')}${top.map(pLink).join(', ')}</div>`:''}</div><a class="cg-n" href="#equipe/${r.c}/anciens"><b>${r.L.length}</b><span>${r.L.length>1?L2('anciens','alumni'):L2('ancien','alum')}</span></a></div>`}
function viewParcours(){
 const R=cgRanking();const none=Object.values(TEAMS).filter(t=>t.lg.startsWith('C-')&&!ALUMNI[t.id]).sort((a,b)=>a.short.localeCompare(b.short,'fr'));
 app.innerHTML=`<div class="section-head"><div><h2>${L2('Du cégep à l’université','From CEGEP to university')}</h2><p>${L2('Où jouent les anciens des cégeps québécois en U SPORTS · saison 2026','Where Quebec CEGEP alumni play in U SPORTS · 2026 season')} · ${fmt(R.reduce((a,r)=>a+r.L.length,0))} ${L2('joueurs','players')}</p></div></div>
 <div class="card"><div class="cgl two">${R.map(r=>cgRow(r,true)).join('')}</div>
 ${none.length?`<p class="muted small" style="margin:14px 2px 0">${L2('Aucun ancien repéré pour l’instant : ','No alumni found yet: ')}${none.map(t=>tLink(t.id)).join(', ')}.</p>`:''}
 <p class="muted small" style="margin:10px 2px 0">${cgNote()}</p></div>`;
}

/* ------------------------------------------------------------ catégories de statistiques */
const pct=(a,b)=>b?a/b*100:null, avg=(a,b)=>b?a/b:null;
/* cote d'efficacité des passeurs, formule NFL/LCF : 4 composantes plafonnées à 2,375, échelle de 0 à 158,3 */
const qbr=(c,a,y,td,i)=>{if(!a)return null;const cl=x=>Math.max(0,Math.min(2.375,x));return (cl((c/a-.3)*5)+cl((y/a-3)*.25)+cl(td/a*20)+cl(2.375-i/a*25))/6*100};
const RTG=p=>qbr(S(p,'pa_c'),S(p,'pa_a'),S(p,'pa_y'),S(p,'pa_td'),S(p,'pa_int'));
const CATS={
 pass:{label:'Passe',has:p=>S(p,'pa_a')>0,sort:'pa_y',min:p=>S(p,'pa_a')>=(ST.stats.sort==='rtg'&&ST.stats.cat==='pass'?10:20),cols:[
  ['gp','MJ'],['pa_c','C'],['pa_a','T'],['pct','%',p=>pct(S(p,'pa_c'),S(p,'pa_a')),1],['pa_y','Verges'],['ypa','V/T',p=>avg(S(p,'pa_y'),S(p,'pa_a')),1],['pypg','V/M',p=>avg(S(p,'pa_y'),S(p,'gp')),1],['pa_td','TD'],['pa_int','INT'],['pa_lg','Long'],['rtg','Cote',p=>RTG(p),1]]},
 rush:{label:'Course',has:p=>S(p,'ru_a')>0,sort:'ru_y',min:p=>S(p,'ru_a')>=15,cols:[
  ['gp','MJ'],['ru_a','Courses'],['ru_y','Verges'],['ypc','Moy.',p=>avg(S(p,'ru_y'),S(p,'ru_a')),1],['rypg','V/M',p=>avg(S(p,'ru_y'),S(p,'gp')),1],['ru_td','TD'],['ru_lg','Long']]},
 rec:{label:'Réception',has:p=>S(p,'re_n')>0,sort:'re_y',min:p=>S(p,'re_n')>=8,cols:[
  ['gp','MJ'],['re_n','Réc.'],['re_y','Verges'],['ypr','Moy.',p=>avg(S(p,'re_y'),S(p,'re_n')),1],['reypg','V/M',p=>avg(S(p,'re_y'),S(p,'gp')),1],['re_td','TD'],['re_lg','Long']]},
 def:{label:'Défense',has:p=>S(p,'d_tot')+S(p,'d_sk')+S(p,'d_int')+S(p,'d_pd')>0,sort:'d_tot',cols:[
  ['gp','MJ'],['d_solo','Solo'],['d_ast','Aide'],['d_tot','Plaqués',null,1],['d_tfl','Pour perte',null,1],['d_sk','Sacs',null,1],['d_int','INT'],['d_pd','Rabattues'],['d_ff','Échap. forcés'],['d_fr','Échap. récup.'],['d_td','TD']]},
 kick:{label:'Bottés',has:p=>S(p,'k_fga')+S(p,'k_pata')+S(p,'p_n')+S(p,'ko_n')>0,sort:'k_fgm',cols:[
  ['gp','MJ'],['k_fgm','PB réussis'],['k_fga','PB tentés'],['fgp','PB %',p=>pct(S(p,'k_fgm'),S(p,'k_fga')),1],['k_lg','Long'],['k_patm','Conv.'],['k_pata','Conv. T'],['k_s','Simples'],['p_n','Dégag.'],['p_y','Verges'],['pavg','Moy.',p=>avg(S(p,'p_y'),S(p,'p_n')),1],['p_lg','Long']]},
 ret:{label:'Retours',has:p=>S(p,'kr_n')+S(p,'pr_n')>0,sort:'ret_y',cols:[
  ['gp','MJ'],['kr_n','Ret. botté'],['kr_y','Verges'],['kravg','Moy.',p=>avg(S(p,'kr_y'),S(p,'kr_n')),1],['kr_td','TD'],['pr_n','Ret. dégag.'],['pr_y','Verges'],['pravg','Moy.',p=>avg(S(p,'pr_y'),S(p,'pr_n')),1],['pr_td','TD'],['ret_y','Total',p=>S(p,'kr_y')+S(p,'pr_y')]]},
 pts:{label:'Points',has:p=>S(p,'pts')>0||tdTot(p)>0,sort:'pts',cols:[
  ['gp','MJ'],['tds','TD',p=>tdTot(p)],['ru_td','TD sol'],['re_td','TD réc.'],['ret_td','TD retours/déf.',p=>S(p,'kr_td')+S(p,'pr_td')+S(p,'d_td')],['k_fgm','PB'],['k_patm','Conv.'],['k_s','Simples'],['pts','Points']]},
};
if(LANG==='en'){const CL={pass:'Passing',rush:'Rushing',rec:'Receiving',def:'Defence',kick:'Kicking',ret:'Returns',pts:'Scoring'};for(const [k,c] of Object.entries(CATS)){c.label=CL[k];c.cols.forEach(col=>col[1]=tr(col[1]))}}
const tdTot=p=>S(p,'ru_td')+S(p,'re_td')+S(p,'kr_td')+S(p,'pr_td')+S(p,'d_td');
const NO_COLL=new Set(['pa_lg','ru_lg','re_lg','k_lg','p_lg','d_ff']);
function colVal(p,c){if(NO_COLL.has(c[0])&&isColl(p))return null;return c[2]?c[2](p):S(p,c[0])}
function cellFmt(v,c){if(v==null)return '—';const dec=c[3]||0;return fmt(dec&&!Number.isInteger(v)?Math.round(v*10)/10:v,dec&&!Number.isInteger(v)?1:0)}

/* ------------------------------------------------------------ filtres de ligue */
const LG_OPTS=[['all','Toutes les compétitions'],['U','Universitaire — Canada'],['U-RSEQ','U SPORTS — RSEQ'],['U-OUA','U SPORTS — OUA'],['U-CW','U SPORTS — Canada West'],['U-AUS','U SPORTS — AUS'],['C','Collégial — Québec'],['C-D1','Collégial D1'],['C-D2','Collégial D2'],['C-D3-SO','Collégial D3 Sud-Ouest'],['C-D3-NE','Collégial D3 Nord-Est']];
if(LANG==='en')LG_OPTS.forEach(o=>o[1]=tr(o[1]));
const lgMatch=(lg,f)=>f==='all'||lg===f||(f.length===1&&lg.startsWith(f+'-'))||(f==='C-D3'&&lg.startsWith('C-D3'));
const lgSelect=(id,val,d3)=>`<select id="${id}">${(d3?LG_OPTS.concat([['C-D3',tr('Collégial D3 (Nord-Est et Sud-Ouest, avec séries)')]]):LG_OPTS).map(([v,l])=>`<option value="${v}"${v===val?' selected':''}>${l}</option>`).join('')}</select>`;
const teamSelect=(id,lgf,val)=>`<select id="${id}"><option value="">${tr('Toutes les équipes')}</option>${Object.values(TEAMS).filter(x=>lgMatch(x.lg,lgf)).sort((a,b)=>a.short.localeCompare(b.short,'fr')).map(x=>`<option value="${x.id}"${x.id===val?' selected':''}>${esc(x.short)}</option>`).join('')}</select>`;

/* ------------------------------------------------------------ état de navigation */
const ST={phase:'reg',home:{lv:'U'},stats:{cat:'pass',lg:'U',team:'',pos:'',q:'',sort:null,asc:false,page:0,qual:true},res:{lg:'all',team:'',ph:''},stand:{lg:'U-RSEQ'},cmp:{a:'',b:''}};

/* ------------------------------------------------------------ ACCUEIL */
function leaders(list,key,fn,n=5){return list.map(p=>[p,fn?fn(p):S(p,key)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,n)}
function leaderCard(title,list,key,fn,dec,n=5){
 const L=leaders(list,key,fn,n);if(!L.length)return '';
 const [p0,v0]=L[0];
 return `<div class="card leader-card"><h4>${title}</h4><div class="leader-top">${avatar(p0)}<div>${pLink(p0)}<div class="small muted">${esc(TEAMS[p0.t].short)} · ${esc(posLabel(p0))}</div></div><div class="val">${fmt(v0,dec&&!Number.isInteger(v0)?1:0)}</div></div>${L.slice(1).map(([p,v],i)=>`<div class="leader-row"><span>${i+2}. ${pLink(p)} <span class="muted small">${esc(TEAMS[p.t].short)}</span></span><span>${fmt(v,dec&&!Number.isInteger(v)?1:0)}</span></div>`).join('')}</div>`;
}
function gameRow(g,focus,noDate){
 const played=g.vs!=null;
 const vw=played&&g.vs>g.hs, hw=played&&g.hs>g.vs;
 const box=GIDS.has(g.id)?`<a class="link-more" href="#match/${g.id}">${tr('Feuille de match →')}</a>`:'';
 return `<div class="game${noDate?' nodate':''}">${noDate?'':`<div class="when">${dShort(g.d)}</div>`}<div class="matchup">
  <div class="row ${vw?'win':played?'loss':''}"><span><i class="at"></i>${tLink(g.v)}</span><b>${played?g.vs:''}</b></div>
  <div class="row ${hw?'win':played?'loss':''}"><span><i class="at">@</i>${tLink(g.h)}</span><b>${played?g.hs:''}</b></div></div>
  <div class="meta">${focus&&played?(()=>{const me=g.v===focus?g.vs:g.hs,op=g.v===focus?g.hs:g.vs;return `<span class="tag ${me>op?'green':me<op?'red':''}" title="${me>op?L2('Victoire','Win'):me<op?L2('Défaite','Loss'):L2('Match nul','Tie')}">${me>op?L2('V','W'):me<op?L2('D','L'):L2('N','T')} ${me}-${op}</span>`})():''}${g.po?`<span class="tag ${g.ph==='pre'?'':/Vanier|Finale|Coupe|Bol/i.test(g.po)?'gold':'red'}">${esc(tr(g.po))}</span>`:''}<span class="tag">${esc(LEAGUES[g.lg]?LEAGUES[g.lg].short:'U SPORTS')}</span>${box}</div></div>`;
}
function champions(){
 const order=[['U-NAT','Coupe Vanier'],['U-RSEQ','RSEQ'],['U-OUA','OUA'],['U-CW','Canada West'],['U-AUS','AUS'],['C-D1','Collégial D1'],['C-D2','Collégial D2'],['C-D3','Collégial D3 · Bol d’Or']];
 return order.map(([lg,label])=>{
  const po=GAMES.filter(g=>g.lg===lg&&g.vs!=null&&g.po&&g.po!=='Présaison'&&g.po!=='Hors conférence'&&(lg!=='U-NAT'||g.po==='Coupe Vanier')).sort((a,b)=>a.d.localeCompare(b.d));
  const f=po[po.length-1];if(!f)return null;
  const isFinal=lg==='U-NAT'?f.po==='Coupe Vanier':lg.startsWith('C-')?(f.po==='Finale'||f.po==="Bol d'Or"):f.d>='2026-11-14';if(!isFinal)return null;
  const w=f.vs>f.hs?f.v:f.h, l=f.vs>f.hs?f.h:f.v;
  return {label:tr(label),w,l,f};
 }).filter(Boolean);
}
/* ---------- Mon équipe (mémorisée dans ce navigateur) */
const myTeam=()=>{try{const t=localStorage.getItem('tdc-team');return t&&TEAMS[t]?t:null}catch(e){return null}};
const setMyTeam=t=>{try{t?localStorage.setItem('tdc-team',t):localStorage.removeItem('tdc-team')}catch(e){}};
function myTeamCard(){
 const t=myTeam();if(!t)return '';const T=TEAMS[t];
 const done=GAMES.filter(g=>g.vs!=null&&(g.v===t||g.h===t)).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,3);
 const r=phaseRecord(t,'reg');
 const lead=[['pa_y','Verges par la passe'],['ru_y','Verges au sol'],['re_y','Verges sur réception'],['d_tot','Plaqués']].map(([k,l])=>{const L=withPhase('reg',()=>leaders(PLAYERS.filter(p=>p.t===t&&hasS(p)),k,null,1));return L.length?`<div class="leader-row"><span>${pLink(L[0][0])} <span class="muted small">${tr(l)}</span></span><span>${fmt(L[0][1],Number.isInteger(L[0][1])?0:1)}</span></div>`:''}).join('');
 return `<div class="section-head"><div><h2>★ ${L2('Mon équipe','My team')}</h2></div><a class="link-more" href="#equipe/${t}">${L2('Fiche complète →','Full team page →')}</a></div>
 <div class="grid g2"><div class="card" style="border-top:4px solid ${tcol(t)}"><h3 style="display:flex;align-items:center;gap:8px">${badge(t,'md')}<a class="tlink" href="#equipe/${t}" style="--tc:${tcol(t)};font-weight:700">${esc(T.name)}</a></h3><p class="muted small" style="margin:-4px 0 8px">${esc(LEAGUES[T.lg].label)} · ${L2('Saison régulière','Regular season')} ${r.w}-${r.l}${r.n?'-'+r.n:''}</p><div class="games">${done.map(g=>gameRow(g,t)).join('')||`<div class="empty">${tr('Aucun match.')}</div>`}</div></div>
 <div class="card"><h3>${L2('Meneurs de l’équipe','Team leaders')}</h3>${lead||`<div class="empty">${L2('Aucune statistique.','No stats.')}</div>`}</div></div>`;
}
function viewHome(){
 const lv=ST.home.lv;
 const pool=PLAYERS.filter(p=>p.S&&p.S.reg&&TEAMS[p.t].lg.startsWith(lv+'-'));
 const recent=GAMES.filter(g=>g.vs!=null&&g.po!=='Présaison').sort((a,b)=>b.d.localeCompare(a.d)).slice(0,6);
 const ch=champions();
 app.innerHTML=`
 <section class="welcome"><div class="wdeco" aria-hidden="true"><div class="yn"><span>10</span><span>20</span><span>30</span><span>40</span><span>50</span></div><svg viewBox="0 0 64 64" focusable="false"><defs><linearGradient id="lgw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c3f6e"/><stop offset="1" stop-color="#0b1b33"/></linearGradient></defs><path d="M32 2 58 10v22c0 15-11 25-26 30C17 57 6 47 6 32V10z" fill="url(#lgw)" stroke="#fff" stroke-width="2.5"/><path d="M32 2 58 10v10H6V10z" fill="#d7263d"/><g transform="rotate(-28 32 40)"><ellipse cx="32" cy="40" rx="20" ry="11" fill="#a8541f" stroke="#fff" stroke-width="2"/><path d="M14 40h36M26 40v-4M32 40v-5M38 40v-4M26 40v4M32 40v5M38 40v4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M19 34.5c1.5 1.5 1.5 9.5 0 11M45 34.5c-1.5 1.5-1.5 9.5 0 11" stroke="#fff" stroke-width="1.8" fill="none"/></g><text x="32" y="17" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="9" fill="#fff" letter-spacing="1">TC</text></svg></div>
  <h1>${L2('Le football canadien, <span>en un seul endroit</span>','Canadian football, <span>all in one place</span>')}</h1>
  <p>${L2('Universitaire (U SPORTS) et collégial québécois (RSEQ) : joueurs, équipes, résultats et statistiques de la saison 2026.','University (U SPORTS) and Quebec college (RSEQ) football: players, teams, scores and stats for the 2026 season.')}</p>
  <div class="bigsearch"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
   <input id="hq" type="search" placeholder="${L2('Rechercher un joueur ou une équipe','Search for a player or team')}" autocomplete="off" aria-label="${L2('Rechercher un joueur ou une équipe','Search for a player or team')}"><div class="results" id="hqres"></div></div>
  <div class="quick"><a href="#classements">${tr('Classements')}</a><a href="#stats">${tr('Meneurs statistiques')}</a><a href="#resultats">${tr('Résultats')}</a><a href="#equipes">${tr('Toutes les équipes')}</a></div>
  <div class="facts">${fmt(PLAYERS.length)} ${L2('joueurs','players')} · ${Object.keys(TEAMS).length} ${L2('équipes','teams')} · ${fmt(GAMES.filter(g=>g.vs!=null).length)} ${L2('matchs','games')}</div>
 </section>
 ${myTeamCard()}
 <div class="section-head"><div><h2>Champions 2026</h2></div></div>
 <div class="champs">${ch.map(c=>`<a class="champ${c.f.lg==='U-NAT'?' vanier':''}" href="#match/${c.f.id}" title="${esc(c.label)} · ${esc(TEAMS[c.w].short)} ${Math.max(c.f.vs,c.f.hs)}-${Math.min(c.f.vs,c.f.hs)} ${esc(TEAMS[c.l].short)} — ${tr('Voir le match')}"><span>${esc(c.label)}</span><b style="display:flex;align-items:center;gap:8px">${tlogo(c.w,38)||badge(c.w,'md')}<span class="cn">${esc(TEAMS[c.w].short)}</span></b><i>${Math.max(c.f.vs,c.f.hs)}-${Math.min(c.f.vs,c.f.hs)} ${L2('c.','over')} ${esc(TEAMS[c.l].short)}</i></a>`).join('')}</div>
 <a href="#honneurs" class="card" style="margin-top:14px;display:flex;gap:14px;align-items:center;text-decoration:none;color:var(--ink);background:linear-gradient(120deg,#fff8e6,var(--card));border-color:#ecd9a6">${tlogo('laval',44)}<div style="flex:1"><div class="small" style="font-weight:800;color:var(--gold);text-transform:uppercase;letter-spacing:.04em">🏆 ${L2('Honneurs 2026','2026 awards')}</div><div style="font-weight:700;margin-top:2px">${L2('Victor Charland (Laval) remporte le trophée Hec-Crighton','Victor Charland (Laval) wins the Hec Crighton Trophy')}</div><div class="small muted">${L2('Tous les trophées nationaux, du RSEQ et du collégial','All national, RSEQ and college awards')}</div></div><span class="link-more">${L2('Voir →','See →')}</span></a>
 <div class="section-head"><div><h2>${tr('Meneurs de la saison régulière')}</h2></div>
  <div class="seg" role="tablist">${['U','C'].map(l=>`<button class="${l===lv?'active':''}" data-lv="${l}" role="tab" aria-selected="${l===lv}">${l==='U'?tr('Universitaire'):tr('Collégial')}</button>`).join('')}</div></div>
 <div class="grid g4">
  ${withPhase('reg',()=>leaderCard(tr('Verges par la passe'),pool,'pa_y',null,0,3)+leaderCard(tr('Verges au sol'),pool,'ru_y',null,0,3)+leaderCard(tr('Verges sur réception'),pool,'re_y',null,0,3)+leaderCard(tr('Plaqués'),pool,'d_tot',null,1,3))}
 </div>
 ${withPhase('reg',()=>{const Lr=pool.filter(p=>S(p,'pa_a')>=100).map(p=>[p,RTG(p)]).sort((a,b)=>b[1]-a[1]).slice(0,5);return Lr.length?`<div class="card" style="margin-top:14px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:10px"><h4 style="margin:0">${L2('Cote d’efficacité des passeurs','Passer rating')}</h4><span class="muted small">${L2('Formule NFL/LCF · min. 100 tentatives','NFL/CFL formula · min. 100 attempts')}</span></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px">${Lr.map(([p,v],i)=>`<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:var(--soft)"><span class="muted" style="font-weight:800;width:14px">${i+1}</span><div style="flex:1;min-width:0"><div style="line-height:1.25">${pLink(p)}</div><div class="small muted">${esc(TEAMS[p.t].short)}</div></div><b style="font-size:20px">${fmt(v,1)}</b></div>`).join('')}</div></div>`:''})}
 <p style="margin:12px 2px 0"><a class="link-more" href="#stats">${tr('Toutes les statistiques →')}</a></p>
 ${Object.keys(ALUMNI).length?`<div class="section-head"><div><h2>${L2('Du cégep à l’université','From CEGEP to university')}</h2><p>${L2('Les cégeps qui comptent le plus d’anciens en U SPORTS cette saison','CEGEPs with the most alumni in U SPORTS this season')}</p></div><a class="link-more" href="#parcours">${L2('Classement complet →','Full ranking →')}</a></div>
 <div class="card"><div class="cgl two">${cgRanking().slice(0,6).map(r=>cgRow(r)).join('')}</div></div>`:''}
 <div class="section-head"><div><h2>${tr('Derniers résultats')}</h2></div><a class="link-more" href="#resultats">${tr('Tous les résultats →')}</a></div>
 <div class="card"><div class="games">${recent.map(g=>gameRow(g)).join('')}</div></div>`;
 app.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{ST.home.lv=b.dataset.lv;viewHome()});
 attachSearch($('#hq'),$('#hqres'));
}
function coverageCard(){
 const miss=Object.values(TEAMS).filter(t=>DATA.status[t.id]!=='complet');
 if(!miss.length)return '';
 return L2(`<div class="notice info" style="margin-top:20px"><b>Couverture des données.</b> Statistiques individuelles 2026 intégrées pour ${Object.keys(TEAMS).length-miss.length} équipes sur ${Object.keys(TEAMS).length}. En attente : ${miss.map(x=>tLink(x.id)).join(', ')} — leurs alignements sont affichés, les statistiques seront ajoutées à la prochaine importation.</div>`,`<div class="notice info" style="margin-top:20px"><b>Data coverage.</b> 2026 individual stats included for ${Object.keys(TEAMS).length-miss.length} of ${Object.keys(TEAMS).length} teams. Pending: ${miss.map(x=>tLink(x.id)).join(', ')} — their rosters are shown; stats will be added in the next import.</div>`);
}

/* ------------------------------------------------------------ RÉSULTATS */
function viewResults(){
 const f=ST.res;
 let list=GAMES.filter(g=>(f.lg==='all'||lgMatch(g.lg,f.lg)||(f.lg.startsWith('U')&&g.lg==='U-NAT'&&f.lg==='U'))&&(!f.team||g.v===f.team||g.h===f.team)&&(!f.ph||g.ph===f.ph)).sort((a,b)=>b.d.localeCompare(a.d));
 const nShow=f.n||30;const shownG=list.slice(0,nShow);
 const byDay={};shownG.forEach(g=>(byDay[g.d]=byDay[g.d]||[]).push(g));
 app.innerHTML=`<div class="section-head"><div><h2>${tr('Résultats et calendrier')}</h2><p>${fmt(list.length)} ${L2('matchs · saison 2026','games · 2026 season')}${upd()?' · '+upd():''}</p></div></div>
 <div class="card"><div class="controls">${lgSelect('rlg',f.lg,1)}${teamSelect('rteam',f.lg,f.team)}<select id="rph"><option value="">${tr('Toutes les phases')}</option>${['pre','reg','po'].map(k=>`<option value="${k}"${f.ph===k?' selected':''}>${PHN[k]}</option>`).join('')}</select></div>
 ${Object.keys(byDay).map(d=>`<div class="dayhead">${dLong(d)}</div><div class="games">${byDay[d].map(g=>gameRow(g,null,true)).join('')}</div>`).join('')||`<div class="empty">${tr('Aucun match.')}</div>`}
 ${list.length>nShow?`<div class="more-wrap"><button id="rmore" class="morebtn" type="button">${L2('Afficher plus','Show more')} <span class="muted">(${fmt(list.length-nShow)} ${L2('autres matchs','more games')})</span></button></div>`:''}</div>`;
 $('#rlg').onchange=e=>{f.lg=e.target.value;f.team='';f.n=30;viewResults()};
 $('#rteam').onchange=e=>{f.team=e.target.value;f.n=30;viewResults()};
 $('#rph').onchange=e=>{f.ph=e.target.value;f.n=30;viewResults()};
 const rm=$('#rmore');if(rm)rm.onclick=()=>{const y=window.scrollY;f.n=nShow+30;viewResults();window.scrollTo(0,y)};
}

/* ------------------------------------------------------------ CLASSEMENTS */
function viewStandings(){
 if(!DATA.standings[ST.stand.lg])ST.stand.lg=Object.keys(DATA.standings)[0];
 const lg=ST.stand.lg, st=DATA.standings[lg];
 const rows=st?st.rows:[];
 app.innerHTML=`<div class="section-head"><div><h2>${tr('Classements')}</h2><p>${tr('Saison régulière 2026')}${upd()?' · '+upd():''}</p></div></div>
 <div class="card"><div class="controls"><select id="slg">${Object.entries(LEAGUES).filter(([k])=>DATA.standings[k]).map(([k,v])=>`<option value="${k}"${k===lg?' selected':''}>${v.label}</option>`).join('')}</select></div>
 <div class="tablewrap"><table><thead><tr>${['Pos','Équipe','MJ','V','D','N','PP','PC','Diff.','Pts'].map((h,i)=>`<th${i===1?'':` class="num${i===6||i===7||(i===5&&rows.every(r=>!r.tie))?' hm':''}${i===2?' hm-s':''}"`}>${tr(h)}</th>`).join('')}</tr></thead>
 <tbody>${rows.map(r=>`<tr><td class="num rank">${r.pos}</td><td><a class="tlink" href="#equipe/${r.t}" style="font-weight:600;--tc:${tcol(r.t)}"><span class="tn-l">${esc(TEAMS[r.t].name)}</span><span class="tn-s">${esc(TEAMS[r.t].short)}</span></a></td><td class="num hm-s">${r.gp}</td><td class="num">${r.w}</td><td class="num">${r.l}</td><td class="num${rows.every(x=>!x.tie)?' hm':''}">${r.tie||0}</td><td class="num hm">${r.pf}</td><td class="num hm">${r.pa}</td><td class="num">${r.pf-r.pa>0?'+':''}${r.pf-r.pa}</td><td class="num hl">${r.pts}</td></tr>`).join('')}</tbody></table></div>
 <p class="muted small" style="margin:10px 2px 0">${L2('Source : ','Source: ')}${esc(st?st.src:'—')}.${lg==='U-AUS'||lg==='U-OUA'||lg==='U-CW'?L2(' Les points de classement sont calculés à 2 points par victoire.',' Standings points are calculated at 2 points per win.'):''}</p>
 <p class="muted small" style="margin:4px 2px 0">${L2('MJ : matchs joués · V : victoires · D : défaites · N : nuls · PP : points pour · PC : points contre · Diff. : différentiel · Pts : points au classement','GP: games played · W: wins · L: losses · T: ties · PF: points for · PA: points against · Diff.: point differential · Pts: standings points')}</p></div>`;
 $('#slg').onchange=e=>{ST.stand.lg=e.target.value;viewStandings()};
}

/* ------------------------------------------------------------ STATISTIQUES */
function statTable(list,cat,opts={}){
 const C=CATS[cat];const st=opts.state||{sort:C.sort,asc:false};
 const sortKey=st.sort||C.sort;const col=C.cols.find(c=>c[0]===sortKey)||[sortKey,'',null];
 const val=p=>{const v=colVal(p,col);return v==null?-1:v};
 list=[...list].sort((a,b)=>(st.asc?1:-1)*(val(a)-val(b))||a.n.localeCompare(b.n,'fr'));
 const start=opts.page?opts.page*50:0;const shown=opts.paged?list.slice(start,start+50):list;
 return `<div class="tablewrap"><table class="stickp"><thead><tr><th class="num">#</th><th class="pcol">${tr('Joueur')}</th>${opts.noTeam?'':`<th>${tr('Équipe')}</th>`}<th>${tr('Pos.')}</th>${C.cols.map(c=>`<th class="num ${opts.sortable?'sortable':''} ${c[0]===sortKey?'sorted':''}" data-sort="${c[0]}">${c[1]}${c[0]===sortKey?(st.asc?' ▲':' ▼'):''}</th>`).join('')}</tr></thead>
 <tbody>${shown.map((p,i)=>`<tr><td class="num rank">${opts.noTeam?esc(p.no||'—'):start+i+1}</td><td class="pcol">${pLink(p)}</td>${opts.noTeam?'':`<td>${tLink(p.t)}</td>`}<td class="small">${esc(p.pos||'—')}${p.posEst?'*':''}</td>${C.cols.map(c=>`<td class="num ${c[0]===sortKey?'hl':''}">${cellFmt(colVal(p,c),c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
 ${opts.paged&&list.length>50?`<div class="pager"><span class="muted">${start+1}–${Math.min(start+50,list.length)} ${L2('sur','of')} ${fmt(list.length)}</span><button data-pg="-1" ${start===0?'disabled':''}>${tr('← Précédent')}</button><button data-pg="1" ${start+50>=list.length?'disabled':''}>${tr('Suivant →')}</button></div>`:''}`;
}
function viewStats(){
 const f=ST.stats;const C=CATS[f.cat];
 const q=norm(f.q);
 let list=PLAYERS.filter(p=>hasS(p)&&lgMatch(TEAMS[p.t].lg,f.lg)&&(!f.team||p.t===f.team)&&(!f.pos||POS_GROUP[p.pos]===f.pos)&&C.has(p)&&(!q||norm(p.n).includes(q)));
 const before=list.length;
 const seuil=C.min&&(ST.phase==='reg'||ST.phase==='tot');
 if(f.qual&&seuil&&!f.q&&!f.team)list=list.filter(C.min);
 const q100n=f.cat==='pass'&&f.q100?list.filter(p=>S(p,'pa_a')<100).length:0;
 if(f.cat==='pass'&&f.q100)list=list.filter(p=>S(p,'pa_a')>=100);
 app.innerHTML=`<div class="section-head"><div><h2>${tr('Statistiques individuelles')}</h2><p>${L2(PHN[ST.phase]+' 2026','2026 '+PHN[ST.phase].toLowerCase())} · ${fmt(list.length)} ${L2('joueurs','players')}</p></div>${phaseSeg('sph')}</div>
 <div class="card"><div class="tabs">${Object.entries(CATS).map(([k,c])=>`<button class="tab${k===f.cat?' active':''}" data-cat="${k}">${c.label}</button>`).join('')}</div>
 <div class="controls stat-filters">${lgSelect('slg2',f.lg)}${teamSelect('steam',f.lg,f.team)}
 <select id="spos"><option value="">${tr('Toutes les positions')}</option>${[['QB','Quart-arrière'],['RB','Porteur de ballon'],['REC','Receveur / ailier'],['DEF',L2('Défensive','Defence')],['ST','Unités spéciales'],['OL','Ligne offensive']].map(([v,l])=>`<option value="${v}"${v===f.pos?' selected':''}>${tr(l)}</option>`).join('')}</select>
 <input type="search" id="sq" placeholder="${tr('Filtrer par nom…')}" value="${esc(f.q)}">
 ${seuil?`<label class="small"><input type="checkbox" id="squal"${f.qual?' checked':''}> ${L2('Seuil minimal','Minimum threshold')} (${fmt(before-list.length-q100n)} ${L2('masqués','hidden')})</label>`:''}${f.cat==='pass'?`<label class="small"><input type="checkbox" id="sq100"${f.q100?' checked':''}> ${L2('100 passes tentées et plus','100+ pass attempts')}${f.q100?` (${fmt(q100n)} ${L2('masqués','hidden')})`:''}</label>`:''}</div>
 ${list.length?statTable(list,f.cat,{sortable:true,paged:true,page:f.page,state:{sort:f.sort,asc:f.asc}}):`<div class="empty">${tr('Aucun joueur ne correspond aux filtres.')}</div>`}
 <p class="muted small" style="margin:10px 2px 0">${L2('Statistiques calculées à partir des feuilles de match officielles, séparément pour la présaison, la saison régulière et les séries. MJ : matchs avec au moins une statistique. V/T, Moy. : verges par tentative, par course ou par réception; V/M : verges par match joué. Long et échappés forcés : non publiés par le RSEQ pour le collégial. Séries collégiales : le RSEQ ne publie pas de statistiques individuelles. Plaqués : solo + ½ aide (norme RSEQ et U SPORTS). Cote : cote d’efficacité des passeurs, formule de la NFL et de la LCF (de 0 à 158,3; minimum de 10 tentatives quand on classe par la cote; la case « 100 passes tentées et plus » ne garde que les quarts réguliers). Position suivie d’un * : rôle déduit des statistiques, la source ne publiant pas la position.','Stats calculated from official box scores, separately for preseason, regular season and playoffs. GP: games with at least one stat. Y/A, Avg: yards per attempt, carry or catch; Y/G: yards per game played. Long and forced fumbles: not published by the RSEQ for college. College playoffs: the RSEQ does not publish individual stats. Tackles: solo + ½ assisted (RSEQ and U SPORTS standard). Rating: passer rating, NFL/CFL formula (0 to 158.3; minimum 10 attempts when ranking by rating; the “100+ pass attempts” box keeps only regular quarterbacks). Position followed by *: role inferred from stats, as the source does not publish positions.')}</p></div>`;
 bindPhase('sph',()=>{f.page=0;viewStats()});
 app.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{f.cat=b.dataset.cat;f.sort=null;f.asc=false;f.page=0;viewStats()});
 app.querySelectorAll('th[data-sort]').forEach(th=>th.onclick=()=>{const k=th.dataset.sort;if((f.sort||C.sort)===k)f.asc=!f.asc;else{f.sort=k;f.asc=false}f.page=0;viewStats()});
 app.querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{f.page+=Number(b.dataset.pg);viewStats();window.scrollTo(0,0)});
 $('#slg2').onchange=e=>{f.lg=e.target.value;f.team='';f.page=0;viewStats()};
 $('#steam').onchange=e=>{f.team=e.target.value;f.page=0;viewStats()};
 $('#spos').onchange=e=>{f.pos=e.target.value;f.page=0;viewStats()};
 const sq=$('#sq');sq.oninput=()=>{clearTimeout(sq._t);sq._t=setTimeout(()=>{f.q=sq.value;f.page=0;viewStats();const n=$('#sq');n.focus();n.setSelectionRange(n.value.length,n.value.length)},250)};
 const qu=$('#squal');if(qu)qu.onchange=()=>{f.qual=qu.checked;f.page=0;viewStats()};
 const q1=$('#sq100');if(q1)q1.onchange=()=>{f.q100=q1.checked;f.page=0;viewStats()};
}

/* ------------------------------------------------------------ ÉQUIPES */
function viewTeams(){
 const groups=Object.keys(LEAGUES).filter(lg=>Object.values(TEAMS).some(t=>t.lg===lg));
 app.innerHTML=`<div class="section-head"><div><h2>${tr('Équipes')}</h2><p>${Object.keys(TEAMS).length} ${L2('programmes · universitaire canadien et collégial québécois','programs · Canadian university and Quebec college')}</p></div><a class="link-more" href="#parcours">${L2('Du cégep à l’université →','From CEGEP to university →')}</a></div>
 <div class="team-dir">${groups.map(lg=>`<div class="card"><h4>${esc(LEAGUES[lg].label)}</h4><ul>${Object.values(TEAMS).filter(t=>t.lg===lg).sort((a,b)=>a.short.localeCompare(b.short,'fr')).map(t=>`<li><a class="tlink" href="#equipe/${t.id}" style="font-weight:600;--tc:${tcol(t.id)}">${esc(t.name)}</a><span class="small muted">${DATA.status[t.id]==='complet'?fmt(t.nStats)+L2(' avec stats',' with stats'):`<span class="tag red">${tr('stats à venir')}</span>`}</span></li>`).join('')}</ul></div>`).join('')}</div>`;
}
function teamRecord(t){
 const r=(DATA.standings[TEAMS[t].lg]||{rows:[]}).rows.find(x=>x.t===t);
 const all=GAMES.filter(g=>g.vs!=null&&g.po!=='Présaison'&&(g.v===t||g.h===t));
 let w=0,l=0;all.forEach(g=>{const me=g.v===t?g.vs:g.hs,o=g.v===t?g.hs:g.vs;if(me>o)w++;else if(me<o)l++});
 return {r,w,l};
}
function phaseRecord(t,ph){const L=GAMES.filter(g=>g.vs!=null&&g.ph===ph&&(g.v===t||g.h===t));let w=0,l=0,n=0,pf=0,pa=0;L.forEach(g=>{const me=g.v===t?g.vs:g.hs,o=g.v===t?g.hs:g.vs;pf+=me;pa+=o;if(me>o)w++;else if(me<o)l++;else n++});return {gp:L.length,w,l,n,pf,pa}}
function viewTeam(id,tab){
 const t=TEAMS[id];if(!t)return notFound();
 tab=tab||'stats';
 const roster=PLAYERS.filter(p=>p.t===id);
 const withStats=roster.filter(hasS);
 const st=(DATA.standings[t.lg]||{rows:[]}).rows.find(x=>x.t===id);
 const rec={pre:phaseRecord(id,'pre'),reg:phaseRecord(id,'reg'),po:phaseRecord(id,'po')};
 const sch=GAMES.filter(g=>g.v===id||g.h===id).sort((a,b)=>a.d.localeCompare(b.d));
 let body='';
 if(tab==='stats'){
  const team=k=>withStats.reduce((a,p)=>a+S(p,k),0);
  const summary=withStats.length?`<div class="statboxes" style="margin-bottom:14px">${[[fmt(team('pa_y')),'Verges par la passe'],[fmt(team('ru_y')),'Verges au sol'],[fmt(team('pa_td')+team('ru_td')),'TD (passe + sol)'],[fmt(team('d_sk'),Number.isInteger(team('d_sk'))?0:1),'Sacs'],[fmt(team('d_int')),'Interceptions']].map(b=>`<div class="statbox"><b>${b[0]}</b><span>${tr(b[1])}</span></div>`).join('')}</div>`:'';
  body=`<div class="controls" style="justify-content:space-between"><span class="muted small">${tr('Statistiques individuelles')} · ${PHN[ST.phase]}</span>${phaseSeg('tph')}</div>`+(withStats.length?summary+Object.entries(CATS).map(([k,c])=>{const L=withStats.filter(c.has);return L.length?`<div class="card" style="margin-bottom:14px"><h3>${c.label}</h3>${statTable(L,k,{noTeam:true})}</div>`:''}).join(''):`<div class="card empty">${L2('Aucune statistique individuelle pour cette phase','No individual stats for this phase')}${ST.phase==='po'&&t.lg.startsWith('C-')?L2(' (le RSEQ ne publie pas les statistiques des séries collégiales)',' (the RSEQ does not publish college playoff stats)'):''}.</div>`);
 }else if(tab==='roster'){
  const sorted=[...roster].sort((a,b)=>(parseInt(a.no)||999)-(parseInt(b.no)||999));
  /* colonnes de l'alignement : on n'affiche que celles que la source publie pour cette équipe */
  const RC=[['Position',p=>p.pos,p=>esc(posLabel(p))],['Taille',p=>p.ht,p=>esc(p.ht)],['Poids',p=>p.wt,p=>esc(p.wt)],['Année',p=>p.yr,p=>esc(p.yr)],['Ville natale',p=>p.home,p=>esc(p.home)],['Provenance',p=>p.prev,p=>p.cg?cgLink(p):esc(p.prev),'small wrap']];
  const shown=RC.filter(c=>roster.some(c[1])),hidden=RC.filter(c=>!roster.some(c[1]));
  body=`<div class="card"><div class="tablewrap"><table><thead><tr><th class="num">#</th><th>${tr('Joueur')}</th>${shown.map(c=>`<th>${tr(c[0])}</th>`).join('')}</tr></thead><tbody>${sorted.map(p=>`<tr><td class="num">${esc(p.no)}</td><td>${pLink(p)}</td>${shown.map(c=>`<td${c[3]?` class="${c[3]}"`:''}>${c[1](p)?c[2](p):'<span class="muted">—</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${hidden.length?`<p class="muted small" style="margin:12px 0 0">${L2('Non publié par la source pour cette équipe : ','Not published by the source for this team: ')}${hidden.map(c=>tr(c[0]).toLowerCase()).join(', ')}.</p>`:''}</div>`;
 }else if(tab==='anciens'){
  const L=withPhase('reg',()=>[...(ALUMNI[id]||[])].sort((a,b)=>pImp(b)-pImp(a)||a.n.localeCompare(b.n,'fr')).map(p=>[p,keyStat(p)]));
  body=L.length?`<div class="card"><h3>${L2('Anciens joueurs au niveau universitaire','Alumni playing university football')}</h3><p class="muted small" style="margin:-6px 0 12px">${L2(`${L.length} ${L.length>1?'joueurs':'joueur'} en U SPORTS en 2026`,`${L.length} ${L.length>1?'players':'player'} in U SPORTS in 2026`)} · <a class="link-more" href="#parcours">${L2('Classement de tous les cégeps →','All CEGEPs ranked →')}</a></p><div class="tablewrap"><table><thead><tr><th>${tr('Joueur')}</th><th class="hm">${L2('Université','University')}</th><th class="hm">${tr('Position')}</th><th class="hm">${tr('Année')}</th><th class="num">${L2('Stat. clé 2026','2026 key stat')}</th></tr></thead><tbody>${L.map(([p,k])=>`<tr><td>${pLink(p)}<div class="sm-only small muted">${esc(TEAMS[p.t].short)}</div></td><td class="hm">${tLink(p.t)}</td><td class="small hm">${esc(posLabel(p))}</td><td class="small hm">${esc(p.yr||'—')}</td><td class="num">${k&&k[0]?`<b>${fmt(k[0],Number.isInteger(k[0])?0:1)}</b> <span class="muted small">${esc(k[1])}</span>`:'<span class="muted">—</span>'}</td></tr>`).join('')}</tbody></table></div><p class="muted small" style="margin:12px 0 0">${cgNote()}</p></div>`:`<div class="card empty">${L2('Aucun ancien repéré au niveau universitaire pour l’instant.','No alumni found at the university level yet.')}<br><span class="small">${cgNote()}</span></div>`;
 }else{
  body=['pre','reg','po'].map(ph=>{const L=sch.filter(g=>g.ph===ph);if(!L.length)return '';const r=rec[ph];return `<div class="card" style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap"><h3 style="margin:0">${PHN[ph]}</h3><span class="muted small">${r.gp?`${r.w}-${r.l}${r.n?'-'+r.n:''} · ${r.pf} ${L2('pour','for')}, ${r.pa} ${L2('contre','against')}`:''}</span></div><div class="games" style="margin-top:6px">${L.map(g=>gameRow(g,id)).join('')}</div></div>`}).join('')||`<div class="card empty">${tr('Aucun match.')}</div>`;
 }
 const src=t.src||{};
 const box=(v,l)=>`<div><b>${v}</b><span>${l}</span></div>`;
 const tc=t.c||['#0f2340','#fff'];
 app.innerHTML=`<div class="page-hero" style="border-top:6px solid ${tc[0]};box-shadow:inset 0 6px 0 ${tc[1]}">${badge(id,'lg')}<div><h1>${esc(t.name)}</h1><div class="sub">${esc(LEAGUES[t.lg].label)}${st?L2(` · ${st.pos}<sup>${st.pos===1?'er':'e'}</sup> au classement`,` · ${ord(st.pos)} in the standings`):''}</div><div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><a class="btn" href="#comparer/${id}">${tr('Comparer cette équipe')}</a><button class="btn${myTeam()===id?' primary':''}" id="mystar" type="button">${myTeam()===id?'★ '+L2('Mon équipe','My team'):'☆ '+L2('Choisir comme mon équipe','Set as my team')}</button></div></div>
  <div class="big">${box(`${rec.reg.w}-${rec.reg.l}${rec.reg.n?'-'+rec.reg.n:''}`,tr('Saison régulière'))}${rec.po.gp?box(`${rec.po.w}-${rec.po.l}`,tr('Séries')):''}${rec.pre.gp?box(`${rec.pre.w}-${rec.pre.l}`,tr('Présaison')):''}${box(rec.reg.pf,tr('Points pour (rég.)'))}${box(rec.reg.pa,tr('Points contre (rég.)'))}</div></div>
 <div class="tabs" style="margin-top:16px">${[['stats',tr('Statistiques')],['roster',L2('Alignement','Roster')+' ('+roster.length+')'],['schedule',tr('Matchs')],...(ALUMNI[id]?[['anciens',L2('Anciens à l’université','Alumni in university')+' ('+ALUMNI[id].length+')']]:[])].map(([k,l])=>`<a class="tab${k===tab?' active':''}" href="#equipe/${id}/${k}" style="text-decoration:none">${l}</a>`).join('')}</div>
 ${body}
 <p class="muted small">${L2('Sources : ','Sources: ')}${[src.stats&&`<a href="${esc(src.stats)}" target="_blank" rel="noopener">${tr('statistiques officielles')}</a>`,src.roster&&`<a href="${esc(src.roster)}" target="_blank" rel="noopener">${tr('alignement officiel')}</a>`].filter(Boolean).join(' · ')||'—'}. ${L2('Statistiques par phase calculées à partir des feuilles de match.','Stats by phase calculated from box scores.')}</p>`;
 bindPhase('tph',()=>viewTeam(id,tab));
 {const b=$('#mystar');if(b)b.onclick=()=>{setMyTeam(myTeam()===id?null:id);viewTeam(id,tab)}}
}

/* ------------------------------------------------------------ JOUEUR */
function keyBoxes(p){
 const b=[];const s=k=>S(p,k);
 if(s('pa_a'))b.push([fmt(s('pa_y')),tr('Verges par la passe')],[`${s('pa_c')}/${s('pa_a')}`,tr('Passes C/T')],[s('pa_td'),tr('Passes de TD')],[s('pa_int'),tr('Interceptions lancées')]);
 if(s('pa_a')>=20)b.splice(b.length-3,0,[fmt(RTG(p),1),tr('Cote passeur')]);
 if(s('ru_a')>=5||(s('ru_a')&&!s('pa_a')))b.push([fmt(s('ru_y')),tr('Verges au sol')],[s('ru_a'),tr('Courses')],[s('ru_td'),tr('TD au sol')]);
 if(s('re_n'))b.push([fmt(s('re_y')),tr('Verges sur réception')],[s('re_n'),tr('Réceptions')],[s('re_td'),tr('TD sur réception')]);
 if(s('d_tot')||s('d_sk')||s('d_int'))b.push([fmt(s('d_tot'),Number.isInteger(s('d_tot'))?0:1),tr('Plaqués')],[fmt(s('d_sk'),Number.isInteger(s('d_sk'))?0:1),tr('Sacs')],[s('d_int'),tr('Interceptions')],[fmt(s('d_tfl'),Number.isInteger(s('d_tfl'))?0:1),tr('Plaqués pour perte')]);
 if(s('k_fga'))b.push([`${s('k_fgm')}/${s('k_fga')}`,tr('Placements')]);
 if(s('p_n'))b.push([fmt(avg(s('p_y'),s('p_n')),1),tr('Moy. dégagement')]);
 if(s('kr_n')+s('pr_n'))b.push([fmt(s('kr_y')+s('pr_y')),tr('Verges en retours')]);
 if(s('pts'))b.push([s('pts'),L2('Points','Points')]);
 return b.slice(0,8);
}
/* carrière : saisons archivées + saison en cours (saison régulière et séries, sans la présaison) */
function careerCard(p){
 const C=(DATA.carriere||{})[p.id];if(!C||!C.length)return '';
 const rows=C.map(([y,t,s])=>({y,tn:t,t:TEAMS[t]?t:p.t,S:{c:s}}));
 const cur=p.S&&(p.S.tot||p.S.reg);if(cur)rows.push({y:DATA.meta.season,tn:p.t,t:p.t,S:{c:cur}});
 const tot={};rows.forEach(r=>addS(tot,r.S.c));
 const all=[...rows,{y:null,t:p.t,S:{c:tot}}];
 const cats=Object.entries(CATS).filter(([k,c])=>all.some(r=>withPhase('c',()=>c.has(r))));
 if(!cats.length)return '';
 return `<div class="card" style="margin-top:14px"><h3>${L2('Carrière','Career')}</h3><p class="muted small" style="margin:-6px 0 10px">${L2('Saison régulière et séries, sans la présaison. Seules les saisons couvertes par Touchdown Canada sont comptées.','Regular season and playoffs, excluding preseason. Only seasons covered by Touchdown Canada are counted.')}</p>${cats.map(([k,c])=>`<h4 style="margin:12px 0 6px">${c.label}</h4><div class="tablewrap"><table><thead><tr><th>${L2('Saison','Season')}</th>${c.cols.map(col=>`<th class="num">${col[1]}</th>`).join('')}</tr></thead><tbody>${all.map(r=>withPhase('c',()=>`<tr${r.y?'':' style="font-weight:700;background:#fafbfc"'}><td>${r.y?`${r.y} <span class="muted small">${esc((TEAMS[r.tn]||{}).short||r.tn)}</span>`:L2('Carrière','Career')}</td>${c.cols.map(col=>`<td class="num">${c.has(r)?cellFmt(colVal(r,col),col):'—'}</td>`).join('')}</tr>`)).join('')}</tbody></table></div>`).join('')}</div>`;
}
function viewPlayer(id){
 const p=PBYID[id];if(!p)return notFound();
 if(!needBox(p.t,()=>{if(curRoute()==='joueur/'+id)viewPlayer(id)})){app.innerHTML=`<div class="card empty">${tr('Chargement du profil…')}</div>`}
 if(HOSTED&&BOXTEAM[p.t]!==1)return;
 const t=TEAMS[p.t];
 const bio=[[tr('Position'),posLabel(p)],[tr('Numéro'),p.no?'#'+p.no:''],[tr('Taille'),p.ht],[tr('Poids'),p.wt?p.wt+(/lb/i.test(p.wt)?'':' lb'):''],[tr('Année'),p.yr],[tr('Ville natale'),p.home],[tr('Provenance'),p.prev,p.cg?cgLink(p):''],[tr('Programme'),p.prog]].filter(x=>x[1]);
 const PHS=['pre','reg','po'].filter(ph=>p.S&&p.S[ph]);
 const cats=Object.entries(CATS).filter(([k,c])=>PHS.some(ph=>withPhase(ph,()=>c.has(p))));
 const mainPh=p.S&&p.S.reg?'reg':(PHS.includes('po')?'po':PHS[0]);
 const boxes=mainPh?withPhase(mainPh,()=>keyBoxes(p)):[];
 const rowsPh=[...PHS,...(p.S&&p.S.reg&&p.S.po?['tot']:[])];
 const srcTxt=DATA.meta.sources[p.src]||'';
 const log=LOGS[p.id]||[];
 const VY=L2(' v',' yds');const logCols=[['pa',tr('Passe'),g=>g.s.pa_a?`${g.s.pa_c||0}/${g.s.pa_a} · ${g.s.pa_y||0}${VY} · ${g.s.pa_td||0} TD${g.s.pa_int?' · '+g.s.pa_int+' INT':''}`:''],['ru',tr('Course'),g=>g.s.ru_a?`${g.s.ru_a}-${g.s.ru_y||0}${VY}${g.s.ru_td?' · '+g.s.ru_td+' TD':''}`:''],['re',tr('Réception'),g=>g.s.re_n?`${g.s.re_n}-${g.s.re_y||0}${VY}${g.s.re_td?' · '+g.s.re_td+' TD':''}`:''],['d',tr('Défense'),g=>(g.s.d_tot||g.s.d_sk||g.s.d_int)?`${fmt(g.s.d_tot||0,Number.isInteger(g.s.d_tot||0)?0:1)} ${L2('plaq.','tkl')}${g.s.d_sk?' · '+g.s.d_sk+L2(' sac',' sack'):''}${g.s.d_int?' · '+g.s.d_int+' INT':''}`:''],['k',tr('Bottés'),g=>(g.s.k_fga||g.s.p_n)?`${g.s.k_fga?(g.s.k_fgm||0)+'/'+g.s.k_fga+' '+tr('PB'):''}${g.s.p_n?' '+g.s.p_n+L2(' dég.',' punts'):''}`:''],['rt',tr('Retours'),g=>(g.s.kr_n||g.s.pr_n)?`${(g.s.kr_y||0)+(g.s.pr_y||0)}${VY}`:'']].filter(c=>log.some(g=>c[2](g)));
 app.innerHTML=`<div class="page-hero" style="border-top:6px solid ${(t.c||['#0f2340'])[0]}"><div class="photo"><span>${esc(initials(p.n))}</span>${p.img?`<img src="${esc(p.img)}" alt="${esc(p.n)}" onerror="this.remove()">`:''}</div>
  <div><div class="eyebrow">${esc(LEAGUES[t.lg].label)}</div><h1>${esc(p.n)}${p.no?` <span style="opacity:.6">#${esc(p.no)}</span>`:''}</h1><div class="sub" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><a href="#equipe/${p.t}" style="color:#fff;border-left:3px solid ${tcol(p.t)};padding-left:8px">${esc(t.name)}</a> · ${esc(posLabel(p))}${p.cg?` · <span>${L2('Issu de','From')} <a href="#equipe/${p.cg}/anciens" style="color:#fff">${esc(TEAMS[p.cg].short)}</a></span>`:''}</div>
  ${honorChips(p.id)}<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><a class="btn primary" href="#comparer/${p.id}">${tr('Comparer ce joueur')}</a>${p.bio?`<a class="btn" href="${esc(p.bio)}" target="_blank" rel="noopener">${tr('Profil officiel ↗')}</a>`:''}</div></div></div>
 ${boxes.length?`<div class="card" style="margin-top:16px"><h3>${L2(PHN[mainPh]+' 2026 en bref','2026 '+PHN[mainPh].toLowerCase()+' at a glance')}</h3><div class="statboxes">${boxes.map(b=>`<div class="statbox"><b>${b[0]}</b><span>${b[1]}</span></div>`).join('')}</div></div>`:''}
 ${PSUM&&PSUM.id===id?PSUM.html:''}
 ${bio.length?`<div class="card" style="margin-top:14px"><h3>${tr('Profil')}</h3><div class="bio">${bio.map(b=>`<div><span>${b[0]}</span><b>${b[2]||esc(b[1])}</b>${b[2]?`<small class="muted" style="display:block;font-size:11.5px;margin-top:2px">${esc(b[1])}</small>`:''}</div>`).join('')}</div>${p.posEst?`<p class="muted small" style="margin:10px 0 0">${L2('* Rôle déduit des statistiques : le RSEQ ne publie pas la position des joueurs collégiaux.','* Role inferred from stats: the RSEQ does not publish college player positions.')}</p>`:''}</div>`:''}
 ${cats.length?cats.map(([k,c])=>`<div class="card" style="margin-top:14px"><h3>${c.label}</h3><div class="tablewrap"><table><thead><tr><th>${tr('Phase')}</th>${c.cols.map(col=>`<th class="num">${col[1]}</th>`).join('')}</tr></thead><tbody>${rowsPh.map(ph=>withPhase(ph,()=>`<tr${ph==='tot'?' style="font-weight:700;background:#fafbfc"':''}><td>${PHN[ph]}</td>${c.cols.map(col=>`<td class="num">${c.has(p)?cellFmt(colVal(p,col),col):'—'}</td>`).join('')}</tr>`)).join('')}</tbody></table></div></div>`).join(''):`<div class="card empty" style="margin-top:14px">${p.src==='v25'?tr('Statistiques 2026 de cette équipe en attente d’importation.'):tr('Aucune statistique enregistrée en 2026.')}</div>`}
 ${careerCard(p)}
 ${log.length?`<div class="card" style="margin-top:14px"><h3>${tr('Match par match')}</h3><p class="muted small" style="margin:-6px 0 10px">${tr('Présaison, saison régulière et séries, dans l’ordre chronologique.')}</p><div class="tablewrap"><table><thead><tr><th>${tr('Date')}</th><th>${tr('Adversaire')}</th><th>${tr('Résultat')}</th>${logCols.map(c=>`<th>${c[1]}</th>`).join('')}</tr></thead><tbody>${log.map(g=>`<tr><td>${dShort(g.d)} <span class="tag ${GBYID[g.gid]&&GBYID[g.gid].ph==='po'?'red':''}">${esc(PHN[(GBYID[g.gid]||{}).ph]||'')}${g.po&&g.po!=='Présaison'&&g.po!=='Séries'?' · '+esc(tr(g.po)):''}</span></td><td>${g.h?'vs':'@'} ${tLink(g.o)}</td><td><a href="#match/${g.gid}" class="${g.r[0]==='V'?'plink':'tlink'}">${esc(resTxt(g.r))}</a></td>${logCols.map(c=>`<td>${esc(c[2](g))}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`:''}
 <p class="muted small" style="margin-top:12px">${L2('Source : ','Source: ')}${esc(srcTxt)}${p.short?` · ${L2('nom sur la feuille de match : ','name on box score: ')}${esc(p.short)}`:''}</p>`;
}

/* ------------------------------------------------------------ FEUILLE DE MATCH (RSEQ universitaire) */
const TS_FR={'First Downs':'Premiers essais','FIRST DOWNS':'Premiers essais','Total':'Total','Rushing':'Au sol','Passing':'Par la passe','Penalty':'Sur pénalité','Total (Net)':'Total (net)','Attempts':'Tentatives','Avg. Per Rush':'Moy. par course','Rushing TDs':'TD au sol','Yds. Gained':'Verges gagnées','Yds. Lost':'Verges perdues','Comp.-Att.-Int.':'C-T-INT','Avg. / Att.':'Moy. / tentative','Avg. / Comp.':'Moy. / complétée','TDs':'TD','Total Offense':'Attaque totale','Total Plays':'Jeux','Avg. Gain Per Play':'Gain moyen par jeu','Fumbles: Number-Lost':'Échappés : nombre-perdus','Penalties: Number-Yards':'Pénalités : nombre-verges','Punts: Number-Yards':'Dégagements : nombre-verges','Avg. Per Punt':'Moy. par dégagement','Net Yards Per Punt':'Verges nettes par dégagement','Inside 20':'Dans le 20','50+ Yards':'50 verges et +','Touchbacks':'Touchés de sécurité','Fair Catch':'Arrêts de volée','Kickoffs: Number-Yards':'Bottés d’envoi : nombre-verges','Avg. Per Kick':'Moy. par botté','Punt Returns: Number-Yards-TD':'Retours de dégagement : nb-verges-TD','Avg. Per Return':'Moy. par retour','Kickoff Returns: Number-Yards-TD':'Retours de botté : nb-verges-TD','Interceptions: Number-Yards-TD':'Interceptions : nb-verges-TD','Fumble Returns: Number-Yards-TD':'Retours d’échappé : nb-verges-TD','Miscellaneous Yards':'Verges diverses','Possession Time':'Temps de possession','1st Half':'1re demie','2nd Half':'2e demie','Third-Down Conversions':'Conversions au 3e essai','Fourth-Down Conversions':'Conversions au 4e essai','Red-Zone Scores-Chances':'Zone payante : points-chances','Sacks By: Number-Yards':'Sacs : nombre-verges','PAT Kicks':'Convertis','Field Goals':'Placements','TOTAL OFFENSE':'Attaque totale','RUSHES-YARDS (NET)':'Courses-verges (net)','PASSING YDS (NET)':'Verges par la passe (net)','Passes Att-Comp-Int':'Passes T-C-INT','TOTAL OFFENSE PLAYS-YARDS':'Jeux-verges en attaque','Fumble Returns-Yards':'Retours d’échappé-verges','Punt Returns-Yards':'Retours de dégagement-verges','Kickoff Returns-Yards':'Retours de botté-verges','Interception Returns-Yards':'Retours d’interception-verges','Punts (Number-Avg)':'Dégagements (nb-moy.)','Fumbles-Lost':'Échappés-perdus','Penalties-Yards':'Pénalités-verges','Possession Time':'Temps de possession','Third-Down Conversions':'Conversions au 3e essai','Sacks By: Number-Yards':'Sacs : nombre-verges','RED ZONE: SCORES-CHANCES':'Zone payante : points-chances'};
const tsFr=s=>LANG==='en'?s:TS_FR[s]||TS_FR[(s||'').trim()]||s;
function viewMatch(gid){
 const g0=GBYID[gid];
 if(g0&&GIDS.has(gid)&&!BOX[gid]){needBox(g0.h,()=>{if(curRoute()==='match/'+gid)viewMatch(gid)});if(HOSTED&&BOXTEAM[g0.h]!==1){app.innerHTML=`<div class="card empty">${tr('Chargement de la feuille de match…')}</div>`;return}}
 const g=GBYID[gid];const b=BOX[gid];
 if(!g)return notFound();
 if(!b){const tn=t=>esc(TEAMS[t].short);const win=g.vs>g.hs?g.v:g.h;
  app.innerHTML=`<div class="page-hero"><div style="flex:1"><div class="eyebrow">${esc(LEAGUES[g.lg]?LEAGUES[g.lg].label:'U SPORTS')} · ${dLong(g.d)}${g.po?' · '+esc(tr(g.po)):''}</div>
  <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-top:6px"><h1 style="margin:0;display:flex;align-items:center;gap:10px;flex-wrap:wrap"><a href="#equipe/${g.v}" style="color:#fff;text-decoration:none;display:inline-flex;align-items:center;gap:9px">${badge(g.v,'md')}${tn(g.v)}</a> <span style="opacity:${g.vs>g.hs?1:.6}">${g.vs}</span> <span style="opacity:.5">—</span> <span style="opacity:${g.hs>g.vs?1:.6}">${g.hs}</span> <a href="#equipe/${g.h}" style="color:#fff;text-decoration:none;display:inline-flex;align-items:center;gap:9px">${tn(g.h)}${badge(g.h,'md')}</a></h1></div>
  <div class="sub">${esc(g.site||'')}${g.site?' · ':''}${tn(g.v)}${L2(' en visite chez ',' at ')}${tn(g.h)}</div></div></div>
  <div class="card" style="margin-top:16px"><h3>${L2('Résultat final','Final score')}</h3><p style="margin:0 0 10px">${L2('Victoire de ','Win for ')}<b>${tn(win)}</b>, ${Math.max(g.vs,g.hs)}-${Math.min(g.vs,g.hs)}.</p><p class="muted small" style="margin:0 0 14px">${L2('La feuille de match détaillée (pointage par quart, statistiques individuelles) n’est pas publiée par la source officielle pour ce match.','A detailed box score (quarter scores, individual stats) is not published by the official source for this game.')}</p><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="link-more" href="#equipe/${g.v}">${L2('Fiche de ','')}${tn(g.v)}${L2('',' team page')} →</a><a class="link-more" href="#equipe/${g.h}">${L2('Fiche de ','')}${tn(g.h)}${L2('',' team page')} →</a><a class="link-more" href="#resultats">${L2('Tous les résultats','All scores')} →</a></div></div>`;
  return}
 const tName=t=>TEAMS[t].short;
 const quarters=b.q&&b.q.length===2&&b.q[0].length?`<div class="card"><h3>${tr('Pointage par quart')}</h3><div class="tablewrap"><table><thead><tr><th>${tr('Équipe')}</th>${b.q[0].slice(0,-1).map((x,i)=>`<th class="num">${i<4?(LANG==='en'?ord(i+1):(i+1)+'<sup>'+(i?'e':'er')+'</sup>'):tr('Prol.')}</th>`).join('')}<th class="num">${tr('Final')}</th></tr></thead><tbody>${[g.v,g.h].map((t,k)=>`<tr><td>${tLink(t)}</td>${b.q[k].map((x,i)=>`<td class="num ${i===b.q[k].length-1?'hl':''}">${fmt(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`:'';
 const scoring=b.sc&&b.sc.length?`<div class="card"><h3>${tr('Sommaire des points')}</h3><div class="tablewrap"><table><thead><tr><th>${tr('Quart')}</th><th>${tr('Temps')}</th><th>${tr('Jeu')}</th><th class="num">${esc(tName(g.v))}</th><th class="num">${esc(tName(g.h))}</th></tr></thead><tbody>${b.sc.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td style="white-space:normal;min-width:260px">${esc(r[2])}</td><td class="num">${esc(r[3])}</td><td class="num">${esc(r[4])}</td></tr>`).join('')}</tbody></table></div>${LANG==='en'?'':'<p class="muted small" style="margin:8px 0 0">Libellés tels que publiés par la source officielle (en anglais).</p>'}</div>`:'';
 const TSG=[['Total','Premiers essais','First downs'],['Total (Net)','Course','Rushing'],['Total (Net)','Passe','Passing'],['Yards','Attaque totale','Total offence'],['Fumbles - Lost','Échappés et pénalités','Fumbles and penalties'],['Punts - Yds.','Dégagements','Punting'],['Total - Yds.','Bottés d’envoi','Kickoffs'],['Punt: Total - Yds. - TDs','Retours','Returns'],['Poss. Time','Autres','Other']];
 const tsRows=()=>{let gi=0,out='',pend=null;const sid=b.ts[0]&&b.ts[0][0]==='Total';
  b.ts.forEach(r=>{if(sid&&gi<TSG.length&&r[0]===TSG[gi][0]){pend=TSG[gi];gi++}
   if(r[1]===''&&r[2]==='')return;
   if(pend){out+=`<tr class="tsh"><td colspan="3">${esc(L2(pend[1],pend[2]))}</td></tr>`;pend=null}
   out+=`<tr><td>${esc(tsFr(r[0]))}</td><td class="num">${esc(r[1])}</td><td class="num">${esc(r[2])}</td></tr>`});return out};
 const tstats=b.ts&&b.ts.length?`<div class="card"><h3>${tr("Statistiques d'équipe")}</h3><div class="tablewrap"><table class="tstable"><thead><tr><th>${tr('Statistique')}</th><th class="num">${esc(tName(g.v))}</th><th class="num">${esc(tName(g.h))}</th></tr></thead><tbody>${tsRows()}</tbody></table></div></div>`:'';
 const block=t=>{const L=(b.L[t]||[]).map(([pid,nm,s])=>({p:PBYID[pid],nm,s}));
  const who=l=>l.p?pLink(l.p):esc(l.nm);
  const part=(title,has,cols,key)=>{if(b.src==='rseq-c')cols=cols.filter(c=>!/_lg$/.test(c[0]));const R=L.filter(l=>has(l.s)).sort((x,y)=>(y.s[key]||0)-(x.s[key]||0));return R.length?`<h4 style="margin:14px 0 6px;font-size:13px">${tr(title)}</h4><div class="tablewrap"><table><thead><tr><th>${tr('Joueur')}</th>${cols.map(c=>`<th class="num">${tr(c[1])}</th>`).join('')}</tr></thead><tbody>${R.map(l=>`<tr><td>${who(l)}</td>${cols.map(c=>{const v=c[2]?c[2](l.s):(l.s[c[0]]||0);return `<td class="num">${typeof v==='number'?fmt(v,Number.isInteger(v)?0:1):esc(v)}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>`:''};
  return `<div class="card" style="border-top:4px solid ${(TEAMS[t].c||['#0f2340'])[0]}"><h3 style="display:flex;align-items:center;gap:8px">${badge(t,'md')}${esc(TEAMS[t].name)}</h3>${L.length?'':`<div class="empty">${tr('Aucune statistique individuelle publiée pour cette équipe.')}</div>`}
  ${part('Passe',s=>s.pa_a,[['pa_c','C'],['pa_a','T'],['pa_y','Verges'],['pa_td','TD'],['pa_int','INT'],['pa_lg','Long']],'pa_y')}
  ${part('Course',s=>s.ru_a,[['ru_a','Courses'],['ru_y','Verges'],['moy','Moy.',s=>s.ru_a?Math.round(s.ru_y/s.ru_a*10)/10:0],['ru_td','TD'],['ru_lg','Long']],'ru_y')}
  ${part('Réception',s=>s.re_n,[['re_n','Réc.'],['re_y','Verges'],['re_td','TD'],['re_lg','Long']],'re_y')}
  ${part('Défense',s=>s.d_tot||s.d_sk||s.d_int||s.d_pd,[['d_solo','Solo'],['d_ast','Aide'],['d_tot','Plaqués'],['d_tfl','Pour perte'],['d_sk','Sacs'],['d_int','INT'],['d_pd','Rabattues']],'d_tot')}
  ${part('Bottés',s=>s.k_fga||s.k_pata||s.p_n||s.ko_n,[['fg','Placements',s=>s.k_fga?`${s.k_fgm||0}/${s.k_fga}`:'—'],['pat','Conv.',s=>s.k_pata?`${s.k_patm||0}/${s.k_pata}`:'—'],['p_n','Dégag.'],['p_y','Verges'],['ko_n','Bottés d’envoi']],'p_n')}
  ${part('Retours',s=>s.kr_n||s.pr_n,[['kr_n','Ret. botté'],['kr_y','Verges'],['pr_n','Ret. dégag.'],['pr_y','Verges']],'kr_y')}</div>`};
 const SRC={sidearm:'sommaire officiel publié par le site de l’université',usports:'sommaire officiel U SPORTS','rseq-c':'feuille de match officielle du RSEQ (collégial)','rseq-u':'feuille de match officielle compilée par le RSEQ (universitaire)'};
 app.innerHTML=`<div class="page-hero"><div style="flex:1"><div class="eyebrow">${esc(LEAGUES[g.lg]?LEAGUES[g.lg].label:'U SPORTS')} · ${dLong(g.d)}${g.po?' · '+esc(tr(g.po)):''}</div>
 <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-top:6px"><h1 class="mh" style="margin:0;display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span class="side"><a href="#equipe/${g.v}" style="color:#fff;text-decoration:none;display:inline-flex;align-items:center;gap:9px">${badge(g.v,'md')}${esc(tName(g.v))}</a><span style="opacity:${g.vs>g.hs?1:.6}">${g.vs}</span></span><span class="sep" style="opacity:.5">—</span><span class="side home"><span style="opacity:${g.hs>g.vs?1:.6}">${g.hs}</span><a href="#equipe/${g.h}" style="color:#fff;text-decoration:none;display:inline-flex;align-items:center;gap:9px">${esc(tName(g.h))}${badge(g.h,'md')}</a></span></h1></div>
 <div class="sub">${esc(g.site||'')}${g.site?' · ':''}${/Vanier|nationale/.test(g.po||'')&&g.lg==='U-NAT'&&g.po==='Coupe Vanier'?tr('Terrain neutre'):esc(tName(g.v))+L2(' en visite chez ',' at ')+esc(tName(g.h))}</div></div></div>
 ${quarters||tstats||scoring?(tstats?`<div class="grid g2 mgrid" style="margin-top:16px"><div class="mcol">${quarters}${scoring}</div>${tstats}</div>`:`<div class="mcol" style="margin-top:16px">${quarters}${scoring}</div>`):''}
 <div class="grid g2" style="margin-top:14px">${block(g.v)}${block(g.h)}</div>
 <p class="muted small">${L2('Source : ','Source: ')}${esc(tr(SRC[b.src]||'source officielle'))}${b.doc?` · <a href="${esc(b.doc)}" target="_blank" rel="noopener">${tr('voir l’original ↗')}</a>`:''}. ${L2('Les noms en gras sont reliés à la fiche du joueur.','Names in bold link to the player page.')}</p>`;
}

/* ------------------------------------------------------------ COMPARATEUR */
/* recherche : pertinence (nom exact > début du nom > début d'un mot > ailleurs), puis importance du joueur (statistiques) ; tolère les traits d'union, apostrophes et une faute de frappe */
const sNorm=s=>norm(s).replace(/[-'’.]/g,' ').replace(/\s+/g,' ').trim();
const lev1=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++e>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++}}return e+(a.length-i)+(b.length-j)<=1};
const pImp=p=>S(p,'pa_y')+S(p,'ru_y')+S(p,'re_y')+15*S(p,'d_tot')+30*(S(p,'k_fgm')+S(p,'pa_td')+S(p,'ru_td')+S(p,'re_td'))+(p.S?1:0);
function searchPlayers(q,n=12){const qq=sNorm(q);if(qq.length<2)return [];const parts=qq.split(' ');
 const scored=[];
 for(const p of PLAYERS){const nm=sNorm(p.n),words=nm.split(' '),hay=nm+' '+sNorm(TEAMS[p.t].short+' '+TEAMS[p.t].name),cmp=hay.replace(/ /g,'');
  if(!parts.every(x=>hay.includes(x)||cmp.includes(x)))continue;
  const tier=nm===qq?0:nm.startsWith(qq)?1:parts.every(x=>words.some(w=>w.startsWith(x)))?2:3;
  scored.push([tier,-pImp(p),p])}
 if(!scored.length){for(const p of PLAYERS){const words=sNorm(p.n).split(' ');if(parts.every(x=>words.some(w=>w.startsWith(x)||(x.length>=4&&lev1(x,w)))))scored.push([4,-pImp(p),p])}}
 scored.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2].n.localeCompare(b[2].n,'fr'));
 return scored.slice(0,n).map(x=>x[2])}
function pickerHTML(side,p){return `<div class="card"><h3>${tr('Joueur')} ${side.toUpperCase()}</h3><div class="cmp-pick"><input type="search" id="pick${side}" placeholder="${tr('Nom du joueur…')}" value="${p?esc(p.n):''}" autocomplete="off"><div class="results" id="pickres${side}"></div></div>${p?`<div style="display:flex;gap:10px;align-items:center;margin-top:12px">${avatar(p)}<div>${pLink(p)}<div class="small muted">${esc(TEAMS[p.t].name)} · ${esc(posLabel(p))}</div></div></div>`:''}</div>`}
const KEYSTAT={QB:['pa_y','v. passe'],RB:['ru_y','v. au sol'],REC:['re_y','v. réception'],TE:['re_y','v. réception'],LB:['d_tot','plaqués'],DL:['d_tot','plaqués'],DB:['d_tot','plaqués'],DEF:['d_tot','plaqués'],K:['k_fgm','PB'],P:['p_y','v. dégagement'],KP:['k_fgm','PB']};
function keyStat(p){const k=KEYSTAT[p.pos];if(k)return [S(p,k[0]),tr(k[1])];const c=[[S(p,'pa_y'),tr('v. passe')],[S(p,'ru_y'),tr('v. au sol')],[S(p,'re_y'),tr('v. réception')],[S(p,'d_tot'),tr('plaqués')]].sort((a,b)=>b[0]-a[0]);return c[0]}
function cmpRecord(t){if(ST.phase!=='tot')return phaseRecord(t,ST.phase);const a=phaseRecord(t,'reg'),b=phaseRecord(t,'po');const o={};for(const k in a)o[k]=a[k]+b[k];return o}
function teamTotals(id){const R=PLAYERS.filter(p=>p.t===id&&hasS(p));const s=k=>R.reduce((a,p)=>a+S(p,k),0);const r=cmpRecord(id);const gp=r.gp||0;const pg=v=>gp?v/gp:null;
 const py=s('pa_y'),ry=s('ru_y');
 return {gp,rows:[
  ['Résultats',[['Matchs joués',gp],['Fiche',gp?`${r.w}-${r.l}${r.n?'-'+r.n:''}`:'—',null,'txt'],['Points pour',r.pf],['Points pour / match',pg(r.pf),1],['Points contre',r.pa,0,'low'],['Points contre / match',pg(r.pa),1,'low'],['Différentiel',r.pf-r.pa]]],
  ['Attaque',[['Verges totales (passe + sol)',py+ry],['Verges totales / match',pg(py+ry),1],['Verges par la passe',py],['Verges par la passe / match',pg(py),1],['Passes complétées / tentées',s('pa_a')?`${fmt(s('pa_c'))}/${fmt(s('pa_a'))}`:'—',null,'txt'],['% de passes complétées',s('pa_a')?pct(s('pa_c'),s('pa_a')):null,1],['Passes de TD',s('pa_td')],['Interceptions lancées',s('pa_int'),0,'low'],['Verges au sol',ry],['Verges au sol / match',pg(ry),1],['Courses',s('ru_a')],['Moyenne par course',s('ru_a')?avg(ry,s('ru_a')):null,1],['TD au sol',s('ru_td')],['Touchés (tous)',s('ru_td')+s('re_td')+s('kr_td')+s('pr_td')+s('d_td')]]],
  ['Défense',[['Plaqués',s('d_tot'),1],['Plaqués pour perte',s('d_tfl'),1],['Sacs',s('d_sk'),1],['Interceptions',s('d_int')],['Passes rabattues',s('d_pd')],['Échappés forcés',s('d_ff')],['Échappés récupérés',s('d_fr')]]],
  ['Unités spéciales',[['Placements réussis / tentés',s('k_fga')?`${s('k_fgm')}/${s('k_fga')}`:'—',null,'txt'],['% placements',s('k_fga')?pct(s('k_fgm'),s('k_fga')):null,1],['Moyenne de dégagement',s('p_n')?avg(s('p_y'),s('p_n')):null,1],['Verges en retours',s('kr_y')+s('pr_y')],['TD sur retours',s('kr_td')+s('pr_td')]]],
 ]}}
function cmpModeSeg(){return `<div class="seg" id="cmode">${[['p','Joueurs'],['t','Équipes']].map(([k,l])=>`<button data-m="${k}" class="${ST.cmp.mode===k?'active':''}">${tr(l)}</button>`).join('')}</div>`}
function viewCompare(pre){
 ST.cmp.mode=ST.cmp.mode||'p';ST.cmp.f=ST.cmp.f||{lg:'all',team:'',pos:'',q:''};
 if(pre&&PBYID[pre]&&ST.cmp.a!==pre&&ST.cmp.b!==pre){ST.cmp.mode='p';if(!ST.cmp.a)ST.cmp.a=pre;else ST.cmp.b=pre}
 if(pre&&TEAMS[pre]){ST.cmp.mode='t';if(!ST.cmp.ta)ST.cmp.ta=pre;else if(ST.cmp.ta!==pre)ST.cmp.tb=pre}
 const head=`<div class="section-head"><div><h2>${tr('Comparateur')}</h2><p>${ST.cmp.mode==='p'?L2('Trouvez deux joueurs avec les filtres, puis comparez leurs statistiques.','Find two players with the filters, then compare their stats.'):L2('Comparez les statistiques totales de deux équipes.','Compare the season totals of two teams.')}</p></div><div style="display:flex;gap:8px;flex-wrap:wrap">${cmpModeSeg()}${phaseSeg('cph')}</div></div>`;
 if(ST.cmp.mode==='t')return viewCompareTeams(head);
 const A=PBYID[ST.cmp.a],B=PBYID[ST.cmp.b],F=ST.cmp.f;
 let table='';
 if(A&&B){
  const cats=Object.entries(CATS).filter(([k,c])=>c.has(A)||c.has(B));
  table=cats.map(([k,c])=>`<div class="card cmp" style="margin-top:14px"><h3>${c.label}</h3><div class="tablewrap"><table><thead><tr><th>${tr('Statistique')}</th><th class="num">${esc(A.n)}</th><th class="num">${esc(B.n)}</th></tr></thead><tbody>${c.cols.filter(col=>col[0]!=='gp'||(!isColl(A)&&!isColl(B))).map(col=>{const a=colVal(A,col),b=colVal(B,col);const lowBetter=['pa_int'].includes(col[0]);const ba=a!=null&&b!=null&&a!==b&&((a>b)!==lowBetter),bb=a!=null&&b!=null&&a!==b&&!ba;return `<tr><td>${col[1]}</td><td class="num ${ba?'better':''}">${cellFmt(a,col)}</td><td class="num ${bb?'better':''}">${cellFmt(b,col)}</td></tr>`}).join('')}</tbody></table></div></div>`).join('')||`<div class="card empty" style="margin-top:14px">${L2(`Aucune statistique pour la phase « ${PHN[ST.phase]} ».`,`No stats for the “${PHN[ST.phase]}” phase.`)}</div>`;
  table+=`<p class="muted small">${L2('Comparaison brute : le niveau de compétition, le nombre de matchs et le rôle diffèrent d’une ligue à l’autre.','Raw comparison: level of competition, number of games and role differ from one league to another.')}</p>`;
 }
 // liste filtrée
 const q=norm(F.q).trim().split(/\s+/).filter(Boolean);
 const pool=PLAYERS.filter(p=>lgMatch(TEAMS[p.t].lg,F.lg)&&(!F.team||p.t===F.team)&&(!F.pos||p.pos===F.pos)&&(!q.length||q.every(x=>norm(p.n).includes(x))));
 const ranked=pool.map(p=>[p,keyStat(p)]).sort((a,b)=>b[1][0]-a[1][0]||a[0].n.localeCompare(b[0].n,'fr'));
 ST.cmp.n=ST.cmp.n||10;const shown=ranked.slice(0,ST.cmp.n);
 const sel=(p)=>p?`<div class="cmp-sel">${avatar(p)}<div style="min-width:0">${pLink(p)}<div class="small muted">${tLink(p.t)} · ${esc(posLabel(p))}</div></div></div>`:`<div class="cmp-sel muted small">${tr('Aucun joueur choisi')}</div>`;
 const finder=`<div class="card" style="margin-top:14px"><h3>${tr('Trouver un joueur')}</h3>
  <div class="controls cmp-filters">${lgSelect('cflg',F.lg)}${teamSelect('cfteam',F.lg,F.team)}<select id="cfpos"><option value="">${tr('Toutes les positions')}</option>${Object.entries(POS).map(([k,v])=>`<option value="${k}"${k===F.pos?' selected':''}>${v}</option>`).join('')}</select><input type="search" id="cfq" placeholder="${tr('Nom (facultatif)…')}" value="${esc(F.q)}" autocomplete="off"></div>
  <p class="muted small" style="margin:4px 0 8px">${L2(`${pool.length} joueur${pool.length>1?'s':''} · classés selon la statistique principale de leur position (${PHN[ST.phase].toLowerCase()})`,`${fmt(pool.length)} player${pool.length>1?'s':''} · ranked by the key stat for their position (${PHN[ST.phase].toLowerCase()})`)}</p>
  <div class="tablewrap"><table><thead><tr><th>${tr('Joueur')}</th><th>${tr('Équipe')}</th><th>${tr('Position')}</th><th class="num">${tr('Stat. clé')}</th><th class="num">${tr('Comparer')}</th></tr></thead><tbody>${shown.map(([p,k])=>`<tr><td>${pLink(p)}</td><td>${tLink(p.t)}</td><td class="small">${esc(posLabel(p))}</td><td class="num">${k[0]?`<b>${fmt(k[0],Number.isInteger(k[0])?0:1)}</b> <span class="muted small">${k[1]}</span>`:'<span class="muted">—</span>'}</td><td class="num" style="white-space:nowrap"><button class="pickbtn${ST.cmp.a===p.id?' on':''}" data-side="a" data-id="${p.id}">A</button> <button class="pickbtn${ST.cmp.b===p.id?' on':''}" data-side="b" data-id="${p.id}">B</button></td></tr>`).join('')||`<tr><td colspan="5" class="muted">${tr('Aucun joueur ne correspond aux filtres.')}</td></tr>`}</tbody></table></div>${ranked.length>shown.length?`<div style="text-align:center;margin-top:10px"><button class="btn" id="cfmore">${L2(`Afficher plus (${ranked.length-shown.length} autres)`,`Show more (${ranked.length-shown.length} more)`)}</button></div>`:''}</div>`;
 app.innerHTML=head+`<div class="cmp-grid"><div class="card"><h3>${tr('Joueur')} A</h3>${sel(A)}</div><div class="card"><h3>${tr('Joueur')} B</h3>${sel(B)}</div></div>`+finder+(table?`<h3 style="margin:26px 0 0">${tr('Comparaison')}</h3>`+table:'');
 const rer=()=>{const y=window.scrollY;viewCompare();window.scrollTo(0,y)};
 const m=$('#cfmore');if(m)m.onclick=()=>{ST.cmp.n+=20;rer()};
 $('#cflg').onchange=e=>{F.lg=e.target.value;F.team='';ST.cmp.n=10;rer()};
 $('#cfteam').onchange=e=>{F.team=e.target.value;ST.cmp.n=10;rer()};
 $('#cfpos').onchange=e=>{F.pos=e.target.value;ST.cmp.n=10;rer()};
 let tm;$('#cfq').oninput=e=>{F.q=e.target.value;clearTimeout(tm);tm=setTimeout(()=>{rer();const i=$('#cfq');i.focus();i.setSelectionRange(i.value.length,i.value.length)},250)};
 app.querySelectorAll('.pickbtn').forEach(b=>b.onclick=()=>{ST.cmp[b.dataset.side]=b.dataset.id;rer()});
 bindPhase('cph',rer);bindMode();
}
function bindMode(){document.querySelectorAll('#cmode [data-m]').forEach(b=>b.onclick=()=>{ST.cmp.mode=b.dataset.m;viewCompare()})}
function viewCompareTeams(head){
 const opts=v=>`<option value="">${tr('Choisir une équipe…')}</option>`+Object.entries(LEAGUES).filter(([lg])=>Object.values(TEAMS).some(t=>t.lg===lg)).map(([lg,L])=>`<optgroup label="${esc(L.label)}">${Object.values(TEAMS).filter(t=>t.lg===lg).sort((a,b)=>a.short.localeCompare(b.short,'fr')).map(t=>`<option value="${t.id}"${t.id===v?' selected':''}>${esc(t.name)}</option>`).join('')}</optgroup>`).join('');
 const A=ST.cmp.ta,B=ST.cmp.tb;
 const side=(k,v)=>`<div class="card"><h3>${tr('Équipe')} ${k.toUpperCase()}</h3><select id="ct${k}" style="width:100%">${opts(v)}</select>${v?`<div class="cmp-sel" style="margin-top:12px">${badge(v,'md')}<div><a class="plink" href="#equipe/${v}">${esc(TEAMS[v].name)}</a><div class="small muted">${esc(LEAGUES[TEAMS[v].lg].label)}</div></div></div>`:''}</div>`;
 let body='';
 if(A&&B){const ta=teamTotals(A),tb=teamTotals(B);
  if(!ta.gp&&!tb.gp)body=`<div class="card empty" style="margin-top:14px">${L2(`Aucun match pour la phase « ${PHN[ST.phase]} ».`,`No games for the “${PHN[ST.phase]}” phase.`)}</div>`;
  else body=ta.rows.map(([title,R],i)=>`<div class="card cmp" style="margin-top:14px"><h3>${tr(title)}</h3><div class="tablewrap"><table><thead><tr><th>${tr('Statistique')}</th><th class="num"><span style="border-left:3px solid ${tcol(A)};padding-left:7px">${esc(TEAMS[A].short)}</span></th><th class="num"><span style="border-left:3px solid ${tcol(B)};padding-left:7px">${esc(TEAMS[B].short)}</span></th></tr></thead><tbody>${R.map((r,j)=>{const a=r[1],b=tb.rows[i][1][j][1],dec=r[2]||0,txt=r[3]==='txt',low=r[3]==='low';const f=v=>v==null?'—':txt?esc(String(v)):fmt(dec&&!Number.isInteger(v)?Math.round(v*10)/10:v,dec&&!Number.isInteger(v)?1:0);const cmpOk=!txt&&a!=null&&b!=null&&a!==b;const ba=cmpOk&&((a>b)!==low),bb=cmpOk&&!ba;return `<tr><td>${tr(r[0])}</td><td class="num ${ba?'better':''}">${f(a)}</td><td class="num ${bb?'better':''}">${f(b)}</td></tr>`}).join('')}</tbody></table></div></div>`).join('')+`<p class="muted small">${L2('Totaux calculés à partir des statistiques individuelles publiées. Les moyennes par match tiennent compte du nombre de matchs de chaque équipe; le niveau de compétition diffère d’une ligue à l’autre.','Totals calculated from published individual stats. Per-game averages account for each team’s number of games; the level of competition differs from one league to another.')}${[A,B].some(x=>TEAMS[x].lg.startsWith('C-'))&&ST.phase==='po'?L2(' Le RSEQ ne publie pas les statistiques individuelles des séries collégiales.',' The RSEQ does not publish individual stats for college playoffs.'):''}</p>`;
 }
 app.innerHTML=head+`<div class="cmp-grid">${side('a',A)}${side('b',B)}</div>`+(body||`<div class="card empty" style="margin-top:14px">${tr('Choisissez deux équipes pour afficher la comparaison.')}</div>`);
 $('#cta').onchange=e=>{ST.cmp.ta=e.target.value;viewCompare()};$('#ctb').onchange=e=>{ST.cmp.tb=e.target.value;viewCompare()};
 bindPhase('cph',()=>viewCompare());bindMode();
}

/* ------------------------------------------------------------ recherche (en-tête et accueil) */
function attachSearch(q,res){let sel=-1;
 const render=()=>{const v=q.value;const tq=norm(v).trim();const teams=tq.length>1?Object.values(TEAMS).filter(t=>norm(t.name+' '+t.short).includes(tq)).slice(0,4):[];const pl=searchPlayers(v,8);
  res.innerHTML=teams.map(t=>`<a href="#equipe/${t.id}"><span><b>${esc(t.name)}</b></span><small>${tr('Équipe')}</small></a>`).join('')+pl.map(p=>`<a href="#joueur/${p.id}"><span>${esc(p.n)}</span><small>${esc(TEAMS[p.t].short)}${p.pos?' · '+esc(POS[p.pos]||p.pos):''}</small></a>`).join('');
  res.classList.toggle('open',!!(teams.length+pl.length));sel=-1};
 q.oninput=render;q.onfocus=render;q.onblur=()=>setTimeout(()=>res.classList.remove('open'),200);
 q.onkeydown=e=>{const items=[...res.querySelectorAll('a')];if(!items.length)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;items.forEach((a,i)=>a.classList.toggle('sel',i===sel))}else if(e.key==='Enter'){(items[sel]||items[0]).click();res.classList.remove('open');q.blur()}};
 res.onclick=()=>{res.classList.remove('open');q.value=''};
}
attachSearch($('#q'),$('#qres'));

/* ------------------------------------------------------------ routeur */
function viewAbout(){
 const n=Object.keys(TEAMS).length;
 app.innerHTML=L2(`<div class="section-head"><div><h2>À propos de Touchdown Canada</h2></div></div>
 <div class="card" style="max-width:820px;line-height:1.6">
 <p>Touchdown Canada réunit en un seul endroit le football universitaire canadien (U SPORTS : RSEQ, OUA, Canada West, AUS) et le football collégial québécois (RSEQ D1, D2 et D3) : ${n} équipes, leurs joueurs, leurs matchs et leurs statistiques. Le site est gratuit et indépendant; il n'est affilié ni au RSEQ, ni à U SPORTS, ni aux établissements.</p>
 <h3>Sources des données</h3>
 <ul><li>Feuilles de match et statistiques officielles publiées par le RSEQ (collégial et universitaire).</li><li>Statistiques et alignements publiés par les sites athlétiques des universités (U SPORTS).</li><li>Alignements, positions et photos publiés sur les sites des équipes.</li></ul>
 <p>Les statistiques par phase (présaison, saison régulière, séries) sont calculées à partir des feuilles de match. Quand une source ne publie pas la position d'un joueur, son rôle est déduit de ses statistiques et suivi d'un *.</p>
 <h3>Corrections</h3>
 <p>Vous voyez une erreur (statistique, position, photo, nom mal orthographié) ? Écrivez à <a href="mailto:info@touchdowncanada.com">info@touchdowncanada.com</a> en précisant la page concernée. Les corrections sont intégrées rapidement.</p>
 <h3>Photos, noms et marques</h3>
 <p>Les photos des joueurs proviennent des sites officiels des équipes et leur appartiennent. Les noms d'équipes et les marques appartiennent à leurs établissements respectifs; le site n'utilise pas de logos officiels. Une équipe, un établissement ou un joueur qui souhaite faire retirer ou modifier une photo ou une information peut écrire à <a href="mailto:info@touchdowncanada.com">info@touchdowncanada.com</a> : la demande sera traitée sans délai.</p>
 <h3>Mises à jour</h3>
 <p>Le site couvre la saison 2026 au complet. Les données reprendront avec la saison 2027 et seront mises à jour chaque semaine.</p>
 <p class="muted small">Données compilées le ${esc(DATA.meta.built)}.</p></div>`,
 `<div class="section-head"><div><h2>About Touchdown Canada</h2></div></div>
 <div class="card" style="max-width:820px;line-height:1.6">
 <p>Touchdown Canada brings together Canadian university football (U SPORTS: RSEQ, OUA, Canada West, AUS) and Quebec college football (RSEQ D1, D2 and D3) in one place: ${n} teams, their players, games and stats. The site is free and independent; it is not affiliated with the RSEQ, U SPORTS or any institution.</p>
 <h3>Data sources</h3>
 <ul><li>Official box scores and stats published by the RSEQ (college and university).</li><li>Stats and rosters published by university athletics sites (U SPORTS).</li><li>Rosters, positions and photos published on team websites.</li></ul>
 <p>Stats by phase (preseason, regular season, playoffs) are calculated from box scores. When a source does not publish a player's position, the role is inferred from stats and marked with *.</p>
 <h3>Corrections</h3>
 <p>Spotted an error (a stat, position, photo or misspelled name)? Email <a href="mailto:info@touchdowncanada.com">info@touchdowncanada.com</a> and mention the page. Corrections are made quickly.</p>
 <h3>Photos, names and marks</h3>
 <p>Player photos come from official team websites and belong to them. Team names and marks belong to their respective institutions; the site does not use official logos. Any team, institution or player who wants a photo or piece of information removed or changed can email <a href="mailto:info@touchdowncanada.com">info@touchdowncanada.com</a>, and the request will be handled promptly.</p>
 <h3>Updates</h3>
 <p>The site covers the full 2026 season. Coverage resumes with the 2027 season, with weekly updates.</p>
 <p class="muted small">Data compiled ${esc(DATA.meta.built)}.</p></div>`);
}
function notFound(){app.innerHTML=L2('<div class="card empty">Page introuvable. <a href="#accueil">Retour à l’accueil</a></div>','<div class="card empty">Page not found. <a href="#accueil">Back to home</a></div>')}
/* page d'arrivée /joueur/<id>/ ou /equipe/<id>/ (pages indexées par Google) : on passe à l'application */
/* adresses propres : la page d'arrivée garde son chemin (/joueur/<id>/, /en/team/<id>/, /classements/…).
   Avant, l'adresse était réécrite en /#joueur/<id>, que Google voyait comme une redirection vers l'accueil. */
const BASE=/^\/en(\/|$)/.test(location.pathname)?'/en/':'/';
const pathRoute=()=>{const p=location.pathname;let m;
 if(/^\/(?:en\/)?a-propos\/?$/.test(p))return 'apropos';
 if((m=p.match(/^\/(?:en\/)?(joueur|equipe|player|team)\/([a-z0-9-]+)\/?$/)))return ({player:'joueur',team:'equipe'}[m[1]]||m[1])+'/'+m[2];
 if((m=p.match(/^\/(?:en\/)?(classements|standings|meneurs|leaders|resultats|scores)\/?$/)))return {classements:'classements',standings:'classements',meneurs:'stats',leaders:'stats',resultats:'resultats',scores:'resultats'}[m[1]];
 return 'accueil'};
const curRoute=()=>location.hash.slice(1)||pathRoute();
/* sur une page d'arrivée, un lien interne (#…) ramène l'application à la racine sans recharger */
document.addEventListener('click',ev=>{if(ev.defaultPrevented||ev.button||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
 const a=ev.target.closest&&ev.target.closest('a[href^="#"]');if(!a||location.pathname===BASE)return;
 ev.preventDefault();history.pushState(null,'',BASE+a.getAttribute('href'));LASTURL=location.href;route()});
/* retour/avancer : popstate et hashchange peuvent arriver tous les deux, ou un seul — on ne rend qu'une fois par adresse */
let LASTURL=location.href;const onNav=()=>{if(location.href===LASTURL)return;LASTURL=location.href;route()};
window.addEventListener('popstate',onNav);
/* ------------------------------------------------------------ HONNEURS 2026 (trophées et distinctions individuelles)
   Sources : U SPORTS (gala de la Coupe Vanier, 26 nov. 2026), RSEQ (13 et 19 nov. 2026). id = fiche du joueur, sinon nom + équipe (entraîneurs). */
const HON_SRC='U SPORTS · RSEQ';
const HONORS=[
 {k:'us',fr:'U SPORTS — trophées nationaux',en:'U SPORTS — national awards',items:[
  ['Trophée Hec-Crighton','Hec Crighton Trophy','Joueur par excellence au pays','Most outstanding player','laval-victor-charland'],
  ['Trophée des Présidents','Presidents’ Trophy','Joueur défensif par excellence','Top stand-up defensive player','ottawa-jaxxon-brashear'],
  ['Trophée J.P.-Metras','J.P. Metras Trophy','Joueur de ligne par excellence','Top down lineman','mcmaster-christian-chukwuali-ii'],
  ['Trophée Peter-Gorman','Peter Gorman Trophy','Recrue par excellence','Rookie of the year','ubc-marvyn-larozar'],
  ['Prix Russ-Jackson','Russ Jackson Award','Football, études et engagement','Football, academics and citizenship','calgary-saboor-zeeshan'],
  ['Trophée Frank-Tindall','Frank Tindall Trophy','Entraîneur de l’année','Coach of the year',null,'Glen Constantin','laval'],
  ['Prix Gino-Fracas','Gino Fracas Award','Entraîneur adjoint de l’année','Assistant coach of the year',null,'Rob Underhill','mcmaster']]},
 {k:'rseq',fr:'RSEQ universitaire',en:'RSEQ university',items:[
  ['Trophée Jeff-Russel','Jeff Russel Trophy','Joueur par excellence','Most outstanding player','laval-victor-charland'],
  ['Joueur défensif','Defensive player','Joueur défensif par excellence','Defensive player of the year','laval-justin-cloutier'],
  ['Joueur de ligne','Lineman','Joueur de ligne par excellence','Lineman of the year','laval-samuel-cahill'],
  ['Unités spéciales','Special teams','Joueur des unités spéciales par excellence','Special teams player of the year','laval-felipe-forteza'],
  ['Recrue','Rookie','Recrue par excellence et recrue offensive','Rookie and offensive rookie of the year','mcgill-elliott-drapeau'],
  ['Recrue défensive','Defensive rookie','Recrue défensive par excellence','Defensive rookie of the year','mcgill-brian-milien'],
  ['Leadership','Leadership','Leadership et engagement social','Leadership and community engagement','mcgill-charles-barakett'],
  ['Entraîneur-chef','Head coach','Entraîneur-chef de l’année','Head coach of the year',null,'Glen Constantin','laval'],
  ['Entraîneuse adjointe','Assistant coach','Entraîneuse adjointe de l’année','Assistant coach of the year',null,'Émilie Pfeiffer Badoux','concordia']]},
 {k:'d1',fr:'Collégial — Division 1',en:'College — Division 1',items:[
  ['Joueur par excellence','Player of the year','','', 'c-limoilou-leonard-lemay'],
  ['Joueur offensif','Offensive player','','', 'c-notre-dame-ramses-ephram-ndougou-anguissa'],
  ['Joueur défensif','Defensive player','','', 'c-vanier-joel-nyandoro'],
  ['Ligne offensive','Offensive lineman','','', 'c-notre-dame-olivier-leonard'],
  ['Unités spéciales','Special teams','','', 'c-vanier-terrence-brown'],
  ['Recrue','Rookie','','', 'c-notre-dame-antoine-simard'],
  ['Étudiant-athlète','Student-athlete','','', 'c-andre-grasset-benjamin-charretton-delagrave']]},
 {k:'d2',fr:'Collégial — Division 2',en:'College — Division 2',items:[
  ['Joueur par excellence','Player of the year','','', 'c-john-abbott-prince-ikekhide'],
  ['Joueur offensif','Offensive player','','', 'c-lionel-groulx-zachary-deschamps'],
  ['Joueur défensif','Defensive player','','', 'c-saint-hyacinthe-dario-gagnon'],
  ['Ligne offensive','Offensive lineman','','', 'c-saint-hyacinthe-mathis-caya'],
  ['Ligne défensive','Defensive lineman','','', 'c-saint-hyacinthe-cedrik-bolduc-di-zazzo'],
  ['Recrue','Rookie','','', 'c-beauce-elliott-poulin'],
  ['Étudiant-athlète','Student-athlete','','', 'c-lionel-groulx-augustin-ward']]},
 {k:'d3ne',fr:'Collégial — Division 3, Nord-Est',en:'College — Division 3, North-East',items:[
  ['Joueur par excellence','Player of the year','','', 'c-jonquiere-tristan-tremblay'],
  ['Joueur offensif','Offensive player','','', 'c-thetford-dan-favre-victoire'],
  ['Joueur défensif','Defensive player','','', 'c-rimouski-philippe-dufour'],
  ['Unités spéciales','Special teams','','', 'c-la-pocatiere-mathis-bilodeau'],
  ['Recrue','Rookie','','', 'c-rimouski-thomas-dominique'],
  ['Étudiant-athlète','Student-athlete','','', 'c-merici-antoine-cloutier']]},
 {k:'d3so',fr:'Collégial — Division 3, Sud-Ouest',en:'College — Division 3, South-West',items:[
  ['Joueur par excellence','Player of the year','','', 'c-outaouais-james-faragher'],
  ['Joueur offensif','Offensive player','','', 'c-victoriaville-pier-alexandre-trepanier'],
  ['Joueur défensif','Defensive player','','', 'c-victoriaville-hubert-gaumond'],
  ['Recrue','Rookie','','', 'c-outaouais-laurent-benoit'],
  ['Étudiant-athlète','Student-athlete','','', 'c-victoriaville-liam-collard']]}];
/* finalistes nationaux : le meilleur de chaque conférence pour chaque trophée (RSEQ, OUA, AUS, Canada West) */
const HON_CONF=[
 ['Hec-Crighton','Hec Crighton',['laval-victor-charland','windsor-kareame-cotton','smu-malcolm-bussey','saskatchewan-anton-amundrud'],0],
 ['Présidents','Presidents’',['laval-justin-cloutier','ottawa-jaxxon-brashear','acadia-kosta-zannis','manitoba-nic-pereira'],1],
 ['J.P.-Metras','J.P. Metras',['laval-samuel-cahill','mcmaster-christian-chukwuali-ii','smu-jackob-branton','ubc-caleb-cunningham'],1],
 ['Peter-Gorman','Peter Gorman',['mcgill-elliott-drapeau','western-nathan-summers','acadia-denzel-praise-oguejiofor','ubc-marvyn-larozar'],3],
 ['Russ-Jackson','Russ Jackson',['mcgill-charles-barakett','waterloo-nick-orr','stfx-sam-taylor','calgary-saboor-zeeshan'],3],
 ['Frank-Tindall','Frank Tindall',[['Glen Constantin','laval'],['Steve Snyder','queens'],['Steve Sumarah','smu'],['Blake Nill','ubc']],0]];
const HBYP={};
HONORS.forEach(g=>g.items.forEach(it=>{if(it[4])(HBYP[it[4]]=HBYP[it[4]]||[]).push([g,it])}));
HON_CONF.forEach(r=>r[2].forEach((id,i)=>{if(typeof id==='string'&&i!==r[3])(HBYP[id]=HBYP[id]||[]).push([{fr:'U SPORTS',en:'U SPORTS'},[L2('Finaliste '+r[0],r[1]+' finalist'),L2('Finaliste '+r[0],r[1]+' finalist')]])}));
/* palmarès des saisons précédentes (sources : U SPORTS, palmarès officiel et communiqués des galas 2022-2025 ; RSEQ, communiqués des étoiles collégiales et universitaires) ; 2026 vient de HONORS
   entrée = [nom, équipe, id de fiche si le joueur est au site, note FR, note EN] */
const PALM_ANS=[2025,2024,2023,2022];
const PALM=[
 ['Coupe Vanier','Vanier Cup',[null,'montreal',null,'19-16 c. Western','19-16 vs Western'],[
  [null,'montreal',null,'30-16 c. Saskatchewan','30-16 vs Saskatchewan'],[null,'laval',null,'22-17 c. Laurier','22-17 vs Laurier'],
  [null,'montreal',null,'16-9 c. UBC','16-9 vs UBC'],[null,'laval',null,'30-24 c. Saskatchewan','30-24 vs Saskatchewan']]],
 ['Trophée Hec-Crighton','Hec Crighton Trophy','us:0',[['Ethan Jordan','laurier'],['Taylor Elgersma','laurier'],['Jonathan Sénécal','montreal'],['Kevin Mital','laval']]],
 ['Trophée des Présidents','Presidents’ Trophy','us:1',[['Seth Hundeby','saskatchewan'],['Nate Beauchemin','calgary'],['Harold Miessan','montreal'],['Nicky Farinaccio','montreal']]],
 ['Trophée J.P.-Metras','J.P. Metras Trophy','us:2',[['Erik Andersen','western'],['Giordano Vaccaro','manitoba'],['Theo Benedet','ubc'],['Theo Benedet','ubc']]],
 ['Trophée Peter-Gorman','Peter Gorman Trophy','us:3',[['José Alejandro « Pepe » Gonzalez Garza','montreal','montreal-pepe-gonzalez'],['Enrique Jaimes Leclair','montreal','montreal-e-j-leclair'],['Justin Cloutier','laval','laval-justin-cloutier'],['Eloa Latendresse-Regimbald','mcgill','mcgill-eloa-latendresse-regimbald']]],
 ['Prix Russ-Jackson','Russ Jackson Award','us:4',[['Chevy Thomas','alberta'],['Ryker Frank','saskatchewan'],['Mark Rauhaus','manitoba'],['Duncan Patterson','smu']]],
 ['Trophée Frank-Tindall','Frank Tindall Trophy','us:5',[['Michael Faulds','laurier'],['Michael Faulds','laurier'],['Chris Morris','alberta'],['Gary Waterman','stfx']]],
 ['Prix Gino-Fracas','Gino Fracas Award','us:6',[['Dwayne Masson','regina'],['Jerry Friesen','saskatchewan'],['Vaughan Mitchell','manitoba'],['Mike Circelli','laurier']]],
 ['Trophée Jeff-Russel (RSEQ)','Jeff Russel Trophy (RSEQ)','rseq:0',[['Arnaud Desjardins','laval'],['Arnaud Desjardins','laval'],['Jonathan Sénécal','montreal'],['Kevin Mital','laval']]],
 ['Collégial D1 — joueur par excellence','College D1 — player of the year','d1:0',[['Thomas Leroux','c-notre-dame'],['José Alejandro Gonzalez Garza','c-andre-grasset','montreal-pepe-gonzalez'],['Nathan Carignan','c-saint-jean','laval-nathan-carignan'],['Jerry Momo','c-lennoxville','mcgill-jerry-momo']]],
 ['Collégial D2 — joueur par excellence','College D2 — player of the year','d2:0',[['Salomon Lacasse','c-saint-hyacinthe','c-saint-hyacinthe-salomon-lacasse'],['Glenn Valentine','c-john-abbott','concordia-glenn-valentine'],['Antoine Ouimet','c-saint-hyacinthe'],['Victor Charland','c-montmorency','laval-victor-charland']]],
 ['Collégial D3 Nord-Est — joueur par excellence','College D3 North-East — player of the year','d3ne:0',[['Olivier Godbout','c-la-pocatiere'],['Léopold D’Amour Dionne','c-rimouski'],['Olivier Lefebvre','c-jonquiere'],['Thomas Jean','c-beauce']]],
 ['Collégial D3 Sud-Ouest — joueur par excellence','College D3 South-West — player of the year','d3so:0',[['Emerson Peterkin','c-saint-lambert'],['Alexandre Wamba Okolonga','c-drummondville'],['Nicolas Lebel','c-victoriaville'],['Olivier Robichaud','c-victoriaville']]]];
PALM.forEach(r=>r[3].forEach((e,i)=>{if(e[2]&&PBYID[e[2]])(HBYP[e[2]]=HBYP[e[2]]||[]).push([{y:PALM_ANS[i]},[r[0].replace(' (RSEQ)','')+' '+PALM_ANS[i],r[1].replace(' (RSEQ)','')+' '+PALM_ANS[i]]])}));
function palmCell(e){
 if(typeof e==='string'){const [k,i]=e.split(':');const it=(HONORS.find(g=>g.k===k)||{items:[]}).items[+i];if(!it)return '<td></td>';const p=it[4]&&PBYID[it[4]];e=[p?p.n:it[5],p?p.t:it[6],it[4]]}
 const t=e[1],p=e[2]&&PBYID[e[2]],T=TEAMS[t];
 const who=p?pLink(p):e[0]?`<b>${esc(e[0])}</b>`:`<b>${esc(T?T.short:t)}</b>`;
 const sub=e[3]?L2(e[3],e[4]):(T?T.short:'');
 return `<td style="min-width:150px"><span style="display:inline-flex;align-items:center;gap:6px">${T?tlogo(t,20):''}${who}</span>${sub?`<div class="muted small">${esc(sub)}</div>`:''}</td>`;
}
const honTitle=(g,it)=>(g.k==='us'||g.k==='rseq'&&it[0].startsWith('Trophée'))?L2(it[0],it[1])+' 2026':L2(it[0],it[1])+' · '+L2(g.fr,g.en).replace(/^Collégial — /,'').replace(/^College — /,'')+' 2026';
function honorChips(id){
 const L=HBYP[id];if(!L)return '';
 return `<div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap">${L.map(([g,it])=>`<a href="#honneurs" style="display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.28);color:#fff;border-radius:999px;padding:4px 11px;font-size:12.5px;font-weight:700;text-decoration:none">🏆 ${esc(g.y?L2(it[0],it[1]):g.k?honTitle(g,it):L2(it[0],it[1])+' 2026')}</a>`).join('')}</div>`;
}
function honWho(it,big){
 const p=it[4]&&PBYID[it[4]];
 const t=p?p.t:it[6];const sz=big?72:40;
 const logo=t&&TEAMS[t]?(tlogo(t,sz)||badge(t,big?'lg':'md')):'';
 const name=p?pLink(p):`<b>${esc(it[5])}</b>`;
 const sub=t&&TEAMS[t]?esc(TEAMS[t].short)+(p?' · '+esc(posLabel(p)):' · '+L2('entraîneur','coach')):'';
 return [logo,name,sub];
}
function viewHonors(){
 const top=HONORS[0].items[0];const [tl,tn,ts]=honWho(top,true);const tp=PBYID[top[4]];
 const card=(g,it)=>{const [l,n,s]=honWho(it,false);return `<div class="card" style="display:flex;gap:12px;align-items:center;padding:14px 16px">${l}<div style="min-width:0;flex:1"><div class="small" style="font-weight:800;letter-spacing:.02em;color:var(--red);text-transform:uppercase;font-size:11.5px">${esc(L2(it[0],it[1]))}</div><div style="font-size:16px;margin-top:2px">${n}</div><div class="small muted">${s}</div>${it[2]?`<div class="small muted" style="margin-top:2px">${esc(L2(it[2],it[3]))}</div>`:''}</div></div>`};
 const sec=(g,from)=>`<div class="section-head"><div><h2>${esc(L2(g.fr,g.en))}</h2></div></div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px">${g.items.slice(from).map(it=>card(g,it)).join('')}</div>`;
 const confCell=(x,win)=>{if(typeof x==='string'){const p=PBYID[x];return p?`<span style="display:inline-flex;align-items:center;gap:6px">${tlogo(p.t,20)}${pLink(p)}</span>`:''}return `<span style="display:inline-flex;align-items:center;gap:6px">${tlogo(x[1],20)}${esc(x[0])}</span>`};
 const conf=`<div class="section-head"><div><h2>${L2('Finalistes nationaux par conférence','National finalists by conference')}</h2><p>${L2('Le gagnant de chaque trophée est en gras.','Each trophy winner is in bold.')}</p></div></div>
 <div class="card"><div class="tablewrap"><table><thead><tr><th>${L2('Trophée','Trophy')}</th><th>RSEQ</th><th>OUA</th><th>AUS</th><th>Canada West</th></tr></thead><tbody>${HON_CONF.map(r=>`<tr><td><b>${esc(L2(r[0],r[1]))}</b></td>${r[2].map((x,i)=>`<td style="${i===r[3]?'font-weight:800;background:var(--soft)':''}">${i===r[3]?'🏆 ':''}${confCell(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
 app.innerHTML=`<div class="page-hero" style="border-top:6px solid var(--gold)"><div style="flex:1"><div class="eyebrow">${L2('Saison 2026','2026 season')}</div><h1>${L2('Honneurs 2026','2026 awards')}</h1><div class="sub">${L2('Trophées nationaux, honneurs du RSEQ universitaire et du football collégial québécois','National trophies, RSEQ university honours and Quebec college football awards')}</div></div></div>
 <div class="card" style="margin-top:16px;display:flex;gap:18px;align-items:center;flex-wrap:wrap;background:linear-gradient(120deg,#fff8e6,var(--card));border-color:#ecd9a6">${tl}<div style="flex:1;min-width:220px"><div class="small" style="font-weight:800;color:var(--gold);text-transform:uppercase;letter-spacing:.04em">🏆 ${esc(L2(top[0],top[1]))} 2026 · ${esc(L2(top[2],top[3]))}</div><div style="font-size:26px;font-weight:800;margin-top:4px">${tn}</div><div class="muted">${ts}</div>
 ${tp?`<p style="margin:8px 0 0">${L2(`Meilleur au pays pour le pourcentage de passes complétées (${fmt(pct(S(tp,'pa_c'),S(tp,'pa_a')),1)} %) à sa première saison comme partant, il a mené le Rouge et Or à une fiche parfaite de 8-0 en saison régulière.`,`He led the country in completion percentage (${fmt(pct(S(tp,'pa_c'),S(tp,'pa_a')),1)}%) and guided Laval to a perfect 8-0 regular season.`)}</p>`:''}</div></div>
 ${sec(HONORS[0],1)}${conf}
 <div class="section-head"><div><h2>${L2('Palmarès des dernières saisons','Recent winners')}</h2><p>${L2('Coupe Vanier, principaux trophées nationaux de U SPORTS, trophée Jeff-Russel du RSEQ et joueurs par excellence du collégial, depuis 2022.','Vanier Cup, main U SPORTS national trophies, the RSEQ Jeff Russel Trophy and college players of the year, since 2022.')}</p></div></div>
 <div class="card"><div class="tablewrap"><table><thead><tr><th>${L2('Trophée','Trophy')}</th><th>2026</th>${PALM_ANS.map(y=>`<th>${y}</th>`).join('')}</tr></thead><tbody>${PALM.map(r=>`<tr><td style="min-width:150px"><b>${esc(L2(r[0],r[1]))}</b></td>${palmCell(r[2])}${r[3].map(palmCell).join('')}</tr>`).join('')}</tbody></table></div></div>${HONORS.slice(1).map(g=>sec(g,0)).join('')}
 <p class="muted small" style="margin-top:14px">${L2('Sources : ','Sources: ')}${HON_SRC}. ${L2('Les honneurs du RSEQ sont remis par division; les entraîneurs n’ont pas de fiche sur le site.','RSEQ honours are given by division; coaches do not have a profile on the site.')}</p>`;
}
function route(){
 const [r,a,b]=curRoute().split('/').map(decodeURIComponent);
 document.body.classList.toggle('no-home',r!=='accueil');
 document.querySelectorAll('#nav a').forEach(x=>x.classList.toggle('active',x.dataset.r===r||(r==='equipe'&&x.dataset.r==='equipes')||(r==='joueur'&&x.dataset.r==='stats')));
 {const nv=$('#nav'),ac=nv&&nv.querySelector('a.active');if(ac&&nv.scrollWidth>nv.clientWidth)nv.scrollLeft=Math.max(0,ac.offsetLeft-nv.offsetLeft-(nv.clientWidth-ac.offsetWidth)/2);navFade()}
 ({accueil:viewHome,resultats:viewResults,classements:viewStandings,stats:viewStats,equipes:viewTeams,equipe:()=>viewTeam(a,b),joueur:()=>viewPlayer(a),match:()=>viewMatch(a),comparer:()=>viewCompare(a),apropos:viewAbout,parcours:viewParcours,honneurs:viewHonors}[r]||notFound)();
 if(!(r==='stats'&&document.activeElement&&document.activeElement.id==='sq'))window.scrollTo(0,0);
}
function navFade(){const nv=$('#nav');if(nv)nv.classList.toggle('more',nv.scrollLeft+nv.clientWidth<nv.scrollWidth-4)}
$('#nav').addEventListener('scroll',navFade,{passive:true});window.addEventListener('resize',navFade);
window.addEventListener('hashchange',onNav);
document.querySelector('.brand').onclick=()=>{if(location.pathname!==BASE){history.pushState(null,'',BASE+'#accueil');LASTURL=location.href;route()}else location.hash='accueil'};
$('#foot').innerHTML=L2(`© 2026 Touchdown Canada — prototype. Données compilées le ${esc(DATA.meta.built)} à partir des sources officielles : RSEQ (collégial et universitaire), sites athlétiques des universités (U SPORTS). Les marques et noms d’équipes appartiennent à leurs établissements respectifs. · <a href="#apropos">À propos, sources et corrections</a> · <a href="mailto:info@touchdowncanada.com">info@touchdowncanada.com</a>`,`© 2026 Touchdown Canada. Data compiled ${esc(DATA.meta.built)} from official sources: RSEQ (college and university) and university athletics sites (U SPORTS). Team names and marks belong to their respective institutions. · <a href="#apropos">About, sources and corrections</a> · <a href="mailto:info@touchdowncanada.com">info@touchdowncanada.com</a>`);
/* choix de saison : affiché quand des saisons précédentes sont archivées (saisons/<année>.json) */
{const SA=DATA.meta.saisons||[];const lb=$('#langbtn');const cur=DATA.meta.season,now=DATA.meta.courante||cur;
 if(SA.length>1&&lb&&!$('#saisonsel')){const s=document.createElement('select');s.id='saisonsel';s.className='saisonsel';s.title=L2('Changer de saison','Change season');s.setAttribute('aria-label',s.title);
  s.innerHTML=SA.map(y=>`<option value="${y}"${y===cur?' selected':''}>${y}</option>`).join('');
  s.onchange=()=>{const y=+s.value,h=location.hash&&!location.hash.includes('/')?location.hash:'';location.href=(y===now?(LANG==='en'?'/en/':'/'):'/saison/'+y+'/'+(LANG==='en'?'?lang=en':''))+h};($('#nav')||lb).appendChild(s);
  $('#foot').insertAdjacentHTML('beforeend',' · '+L2('Saisons : ','Seasons: ')+SA.map(y=>y===cur?`<b>${y}</b>`:`<a href="${y===now?(LANG==='en'?'/en/':'/'):'/saison/'+y+'/'+(LANG==='en'?'?lang=en':'')}">${y}</a>`).join(' · '))}
 if(now!==cur&&!$('#archbar'))app.insertAdjacentHTML('beforebegin',`<div class="archbar" id="archbar">${L2(`Vous consultez la saison ${cur} (archive).`,`You are viewing the ${cur} season (archive).`)} <a href="${LANG==='en'?'/en/':'/'}"><b>${L2(`Aller à la saison ${now} →`,`Go to the ${now} season →`)}</b></a></div>`)}
/* en-tête : libellés, recherche et bouton FR/EN */
document.querySelectorAll('#nav a').forEach(a=>a.textContent=tr(a.textContent));
{const qb=$('#qbtn');if(qb){qb.setAttribute('aria-label',tr('Rechercher'));qb.title=tr('Rechercher');
 qb.onclick=()=>{const o=document.body.classList.toggle('srch-open');qb.setAttribute('aria-expanded',o);if(o){const q=$('#q');if(q)setTimeout(()=>q.focus(),30)}};
 addEventListener('hashchange',()=>{document.body.classList.remove('srch-open');qb.setAttribute('aria-expanded','false')})}}
{const q=$('#q');q.placeholder=tr('Rechercher un joueur ou une équipe…');q.setAttribute('aria-label',tr('Rechercher'));
 const lb=$('#langbtn');if(lb){const o=LANG==='en'?'fr':'en';lb.textContent=o.toUpperCase();lb.title=o==='en'?'English':'Français';lb.lang=o;
  lb.onclick=()=>{try{localStorage.setItem('tdc-lang',o)}catch(e){}const p=location.pathname.replace(/^\/en(\/|$)/,'/');location.href=p+'?lang='+o+location.hash}}}
route();
}
