/* ============================================================================
   commun.js — code partagé par index.html, equipe.html et match.html
   Football universitaire RSEQ
   ----------------------------------------------------------------------------
   Ce fichier regroupe tout ce qui était auparavant copié à l'identique dans les
   trois pages : la saison, l'accès à Supabase, l'abréviation des noms, les
   couleurs d'équipe et quelques fonctions utilitaires. Une modification ici
   s'applique aux trois pages d'un coup.

   Chaque page le charge par <script src="commun.js"></script>, placé juste
   avant son propre <script>. Il doit donc être déposé à la racine du dépôt
   GitHub, à côté des pages HTML.

   admin-local.html (hors ligne) reste autonome et garde sa propre copie de
   abregeName : si cette fonction change ici, la reporter là-bas.
   ========================================================================== */

// --- Saison affichée ---------------------------------------------------------
// Une seule saison est affichée. Pour passer à 2027, changer cette ligne :
// les trois pages liront alors matchs-2027.json et les XML qu'il liste.
const saison='2026';

// --- Configuration Supabase Storage -----------------------------------------
// Bucket privé « donnees-matchs » : lecture seule via policy RLS pour le rôle
// anon. La clé ci-dessous est la clé publique « anon » — elle est protégée par
// les policies RLS côté Supabase, pas par le secret de cette clé.
const SB_URL = 'https://oafyuxzybmoorrmxlaxt.supabase.co';
const SB_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9hZnl1eHp5Ym1vb3JybXhsYXh0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODgxNDE5NjksImV4cCI6MjEwMzcxNzk2OX0.AfAOWQjDEY07udotMa0QaDqr3GWuufWn73ThN3RmbYg';
const SB_BUCKET = 'donnees-matchs';

// --- Échappement HTML --------------------------------------------------------
// Tout texte qui vient du XML (noms de joueurs, d'équipes, lieu, date, texte du
// marqueur), du JSON de saison (villes, endroits, numéros de match) ou de la
// configuration mémorisée dans localStorage passe par ici avant d'être inséré
// dans un gabarit HTML (innerHTML). Un fichier piégé au bucket ne doit rien
// pouvoir exécuter chez les visiteurs. Une seule définition pour les trois pages :
// match.html et equipe.html avaient chacune leur copie, index.html n'en avait pas.
function esc(v){ return String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }

// Récupère le contenu texte d'un fichier stocké dans le bucket Supabase.
//
// Politique de cache : cache:'no-cache' (et non 'no-store'). Le navigateur
// conserve une copie de chaque fichier mais REVALIDE auprès de Supabase à
// chaque chargement de page : si le fichier n'a pas changé, Supabase répond
// « inchangé » (304) sans le renvoyer, et la copie locale est utilisée. On a
// donc toujours la version à jour (piège 5.9 couvert), sans retélécharger
// ~120 Ko par match à chaque page. L'ancien ?cb=Date.now() rendait chaque
// requête unique et interdisait toute réutilisation : il a été retiré.
async function sbFetch(file){
  try{
    const url=`${SB_URL}/storage/v1/object/${SB_BUCKET}/${encodeURIComponent(file)}`;
    const r=await fetch(url,{
      cache:'no-cache',
      headers:{apikey:SB_ANON_KEY,Authorization:`Bearer ${SB_ANON_KEY}`}
    });
    if(r.ok)return await r.text();
  }catch(e){}
  return null;
}
async function fetchXML(file){return await sbFetch(file);}

// --- Lecture d'attributs XML -------------------------------------------------
function a(el,k){return el?.getAttribute(k)||''}
function n(el,k){return parseFloat(a(el,k))||0}

// --- Identifiants d'équipe ---------------------------------------------------
// Les id varient d'un XML à l'autre (LAV/LAVAL, CON/CONC, MTL/Mtl) : toute
// comparaison passe par les 3 premières lettres en majuscules (règle 5.1).
function id3(s){return (s||'').substring(0,3).toUpperCase();}

// --- Couleurs d'équipe -------------------------------------------------------
// Teintes dominantes relevées sur les logos officiels. Elles ne servent qu'à
// colorer les bandeaux et repères du site : aucun logo n'est reproduit.
// Clé = id3 ; une équipe absente de la table s'affiche en gris.
const COULEURS={MTL:'#006CB7',LAV:'#CBA664',MCG:'#DC002A',BIS:'#30006D',SHE:'#02774F',CON:'#77283F'};
function couleurEquipe(id){return COULEURS[id3(id)]||'#6b7280';}

// --- Dates -------------------------------------------------------------------
// Convertit une date de match ("9/19/2025" ou "2025-09-19") en objet Date.
function dateMatch(d){
  if(!d)return new Date(0);
  const p=d.split('/');
  if(p.length===3)return new Date(p[2],p[0]-1,p[1]);
  return new Date(d);
}

// --- Noms de joueurs ---------------------------------------------------------
// corrections_noms du JSON de saison, appliqué à la lecture de chaque XML.
let CORRECTIONS={};
function corrigeName(name){return CORRECTIONS[name]||name;}

// Abrège les prénoms : "Jean-Philippe Tremblay-Paradis" → "J-P Tremblay-Paradis".
// Utilise checkname (format "NOM,PRENOM") pour repérer où commence le nom de
// famille ; si checkname inverse prénom et nom, dernier mot = nom de famille.
function abregeName(fullName, checkname){
  if(!fullName) return fullName;
  let lastNameHint = '';
  if(checkname && checkname.includes(',')){
    lastNameHint = checkname.split(',')[0].trim();
  }
  const norm = s => s.toLowerCase()
    .replace(/[àâä]/g,'a').replace(/[éèêë]/g,'e').replace(/[îï]/g,'i')
    .replace(/[ôö]/g,'o').replace(/[ûüù]/g,'u').replace(/ç/g,'c')
    .replace(/[^a-z-]/g,'');
  const parts = fullName.trim().split(/\s+/);
  if(parts.length < 2) return fullName;

  let splitIdx = parts.length - 1;
  if(lastNameHint){
    const hintNorm = norm(lastNameHint);
    for(let i = 0; i < parts.length; i++){
      const pNorm = norm(parts[i]);
      if(pNorm && (hintNorm.startsWith(pNorm) || pNorm.startsWith(hintNorm))){
        splitIdx = i;
        break;
      }
    }
  }
  if(splitIdx === 0) splitIdx = parts.length - 1;

  const prenoms = parts.slice(0, splitIdx);
  const nom = parts.slice(splitIdx).join(' ');
  const initiales = prenoms.map(p =>
    p.split('-').filter(Boolean).map(sub => sub.charAt(0).toUpperCase()).join('-')
  ).join('-');
  return initiales ? `${initiales} ${nom}` : fullName;
}

// Le marqueur inscrit un faux joueur « Team »/« TEAM » (uni TM) qui porte les
// statistiques collectives : jamais une personne, jamais affiché. Il porte gp="1" :
// sans ce filtre, il apparaîtrait dans la participation. Comparaison insensible à
// la casse et repli sur le numéro TM, par précaution d'un logiciel à l'autre.
function estJoueur(p){
  const nom=(a(p,'name')||'').trim().toUpperCase();
  return nom!=='TEAM' && (a(p,'uni')||'').toUpperCase()!=='TM';
}

// Clé qui identifie un joueur d'un match à l'autre (cumuls de saison, meneurs,
// participation) : nom abrégé affiché + numéro de chandail. Le nom abrégé seul
// ne suffit pas : deux coéquipiers fictifs Jules (9) et Julien (19) Untel
// deviennent tous deux « J. Untel » et fusionnaient. Vérifié sur les XML 2026 : ni
// checkname (tantôt « UNTEL,J », tantôt « UNTEL,JULES » pour la même
// personne) ni playerId (vide chez Bishop's, partagé par deux joueurs à
// Concordia) ne sont fiables ; le numéro, lui, est stable toute la saison.
// Ne sert jamais à l'affichage, qui reste « initiale + nom de famille ».
function cleJoueur(nomAffiche, uni){
  return `${(nomAffiche||'').trim()}__${(uni||'').trim().toUpperCase()}`;
}

// Numéro affiché dans le récapitulatif d'UN match (match.html seulement).
// Quand deux joueurs d'une équipe partagent un numéro, l'alignement du marqueur
// ajoute une lettre au second (Untel « 20 », Exemple « 20A », noms fictifs). Sur le terrain
// tous deux portent le 20, et ils ne jouent pas le même match : le récapitulatif
// affiche donc « 20 ». Filet de sécurité : si deux joueurs de même numéro de base
// ont joué ce match-là, ils gardent leur numéro complet pour rester distincts.
// La page d'équipe et la clé cleJoueur gardent toujours le numéro complet
// (« 20 » et « 20A »), et vue-entraineur.js le texte officiel du marqueur.
function uniSansLettre(uni){
  const m=(uni||'').trim().match(/^(\d+)[A-Za-z]+$/);
  return m?m[1]:uni;
}
function poseUniAffiche(joueurs){
  const compte={};
  joueurs.forEach(p=>{const b=uniSansLettre(p.uni);compte[b]=(compte[b]||0)+1;});
  joueurs.forEach(p=>{const b=uniSansLettre(p.uni);p.uniAff=compte[b]>1?p.uni:b;});
  return joueurs;
}

// Tri par numéro de chandail : partie chiffrée d'abord, suffixe ensuite
// (3 < 3C < 3D < 4). Un numéro sans chiffre passe en fin de liste.
function triUni(a1,b1){
  const d=s=>{const m=/^(\d+)(.*)$/.exec(s||'');return m?[+m[1],m[2].toUpperCase()]:[9999,(s||'').toUpperCase()];};
  const x=d(a1),y=d(b1);
  return x[0]-y[0]||(x[1]<y[1]?-1:x[1]>y[1]?1:0);
}

// --- Bottés de précision, un par un ------------------------------------------
// Source : les <p_fg> du jeu par jeu. La section <fgas> du XML, prévue pour ça,
// est vide dans tous les matchs de 2026 ; les <p_fg>, eux, concordent avec les
// totaux officiels de chaque botteur (30 bottés, aucun écart).
// PIÈGE sur la distance : pour un botté RÉUSSI, l'attribut distance est la vraie
// distance du botté. Pour un botté raté, retourné ou bloqué, le marqueur y inscrit
// la LONGUEUR du botté (jusqu'où le ballon s'est rendu), pas la distance tentée :
// un botté de 36 verges capté 19 verges dans la zone des buts est inscrit 55, et
// un botté bloqué -4. La distance tentée se recalcule alors depuis la ligne de
// mêlée : verges jusqu'à la ligne des buts + 7 (le ballon est placé 7 verges
// derrière la mêlée). Vérifié : le pointage officiel donne 31 verges au simple d'un
// botteur (2026-06) que le jeu par jeu inscrit 51, et mêlée + 7 donne bien 31.
// Terrain canadien : 110 verges. dist vaut 0 si rien n'est calculable (afficher « — »).
function lirePlacements(xml){
  const liste=[];
  xml.querySelectorAll('plays > qtr').forEach(q=>{
    const quart=n(q,'number');
    q.querySelectorAll('play').forEach(pl=>{
      const k=pl.querySelector('p_fg');if(!k)return;
      const res=a(k,'result').toUpperCase();
      let dist=n(k,'distance');
      if(res!=='GOOD'){
        const m=/^([A-Za-z]+)(-?\d+)$/.exec(a(pl,'spot'));
        dist=m?(id3(m[1])!==id3(a(pl,'hasball'))?+m[2]:110-(+m[2]))+7:0;
      }
      liste.push({vh:a(k,'vh'),nomBrut:a(k,'name'),qtr:quart,clock:a(pl,'clock'),
        dist:dist>0?dist:0,res,
        // Un botté raté qui donne un simple : le marqueur écrit « rouge » dans le texte.
        rouge:res!=='GOOD'&&/\b(rouge|single)\b/i.test(a(pl,'text'))});
    });
  });
  return liste;
}

// Plus long botté de précision RÉUSSI, pour un botteur (nomBrut = son attribut
// name du XML) ou pour toute l'équipe (nomBrut omis). À utiliser partout à la place
// de l'attribut long de <fg> : le logiciel du marqueur y compte aussi un botté RATÉ
// qui a donné un simple. Au match 2026-06, un botteur y est inscrit long="31" alors que
// ses deux réussites sont de 29 et 22 verges ; le 31 est son botté raté. Un botté
// qui n'est pas dans la colonne des réussis ne peut pas être le plus long.
// Repli sur la valeur du XML si le jeu par jeu ne contient aucun botté pour ce
// botteur (XML sans jeu par jeu, par exemple).
function plusLongReussi(placements,vh,nomBrut,longXml){
  const siens=placements.filter(f=>f.vh===vh&&(nomBrut==null||f.nomBrut===nomBrut));
  if(!siens.length)return longXml||0;
  return siens.filter(f=>f.res==='GOOD').reduce((m,f)=>Math.max(m,f.dist),0);
}

// --- Texte du marqueur (jeu par jeu) -----------------------------------------
// Retrait de toutes les mentions « clock HH:MM » du texte du marqueur : le temps
// est réaffiché par la page, et seulement quand il change (piège : certaines
// lignes de début de quart en portent deux dans la même phrase). Une mention
// suivie d'une autre phrase garde son point, pour ne pas souder les phrases ;
// un texte qui finissait par un point finit encore par un point.
// Jamais appelé par vue-entraineur.js : ce rapport reproduit le texte officiel.
function retireHorloge(txt){
  const src=String(txt||'');
  const res=src
    .replace(/,?\s*clock\s*\d{1,2}:\d{2}(\.?)/gi,(m,pt,pos,s)=>pt&&/\S/.test(s.slice(pos+m.length))?'.':'')
    .replace(/\s+,/g,',').replace(/,\s*$/,'').trim();
  if(!res)return'';
  return /\.\s*$/.test(src)?res.replace(/\.*$/,'.'):res;
}

// --- Emphase des cellules de tableau -----------------------------------------
// Une seule règle, appliquée partout de la même façon :
//   vol() : statistique de volume, le chiffre qu'on vient chercher (verges,
//           tentatives, réceptions, total pondéré) -> TOUJOURS en gras.
//   evt() : compteur d'événement qui peut légitimement valoir zéro (touchés,
//           sacs, interceptions, blocages) -> en gras SEULEMENT s'il y a eu
//           quelque chose, pour qu'un zéro reste discret.
//   ctx() : colonne de contexte (plus long, moyenne, pourcentage, verges
//           secondaires) -> JAMAIS en gras.
// Les trois échappent leur valeur : elle est presque toujours un nombre, mais
// vol() reçoit aussi des textes composés (« 3-4 ») et ctx() le tiret « — ».
function vol(v,style){return `<td class="hl"${style?' style="'+style+'"':''}>${esc(locNum(v))}</td>`;}
function evt(v){v=v||0;return `<td class="${v?'hl':''}">${esc(locNum(v))}</td>`;}
function ctx(v){return `<td>${esc(locNum(v))}</td>`;}

// --- Décimales selon la langue -----------------------------------------------
// En français, la décimale s'écrit avec une virgule ; en anglais, avec un
// point. Appliqué au moment de l'affichage seulement : les calculs et le tri
// travaillent toujours en points. Lit la variable globale « lang » de la page.
function locNum(v){
  return (typeof lang!=='undefined'&&lang==='fr')?String(v).replace(/(\d)\.(\d)/g,'$1,$2'):String(v);
}

// --- Nom d'équipe officiel ---------------------------------------------------
// Les XML écrivent les noms sans accents (« Montreal ») et leurs identifiants
// varient (règle 5.1) : l'affichage passe par la configuration de saison,
// avec repli sur le nom du XML si l'équipe n'y figure pas.
function villeEquipe(equipes,id,secours){
  const cle=(id||'').substring(0,3).toUpperCase();
  const eq=(equipes||[]).find(e=>(e.id||'').substring(0,3).toUpperCase()===cle);
  return eq?eq.ville:(secours||id||'');
}

// --- Séries éliminatoires ----------------------------------------------------
// Les matchs des séries vivent dans deux listes À PART du JSON de saison :
// `calendrier_series` (entrées du calendrier, avec `ronde` = demi | finale) et
// `series` (fichiers XML). Elles ne sont jamais fusionnées avec `calendrier` et
// `matchs` : aucune statistique de série ne peut ainsi entrer dans un cumul de
// saison régulière (accueil, meneurs, compilation, page d'équipe, bilans).
function estSerie(cfg,fichier){return ((cfg&&cfg.series)||[]).includes(fichier);}

// Clé de comparaison d'une date : "2026-11-07" et "11/7/2026" donnent toutes
// deux "2026-11-7". Comparaison de chaînes, sans passer par Date (dont le fuseau
// horaire décale la forme ISO d'un jour par rapport à la forme du XML).
function cleDate(d){
  if(!d)return'';
  if(d.includes('-')){const p=d.split('-');return p[0]+'-'+(+p[1])+'-'+(+p[2]);}
  const p=d.split('/');return p.length===3?p[2]+'-'+(+p[0])+'-'+(+p[1]):d;
}

// Entrée de `calendrier_series` correspondant à un match de série déjà analysé
// (parseGame). Même double contrôle que le calendrier de l'accueil : les deux
// équipes ET la date. Repli sur le rang du fichier dans `series` tant que les
// villes du calendrier sont encore des positions provisoires (« 4e position »).
function entreeSerie(cfg,game){
  if(!cfg||!game)return null;
  const cal=cfg.calendrier_series||[],eqs=cfg.equipes||[];
  const ids=(game.teams||[]).map(t=>id3(t.id));
  const cands=cal.filter(e=>{
    const v=eqs.find(q=>q.ville===e.visiteur),r=eqs.find(q=>q.ville===e.receveur);
    return v&&r&&ids.includes(id3(v.id))&&ids.includes(id3(r.id))&&cleDate(e.date)===cleDate(game.date);
  });
  if(cands.length===1)return cands[0];
  const i=(cfg.series||[]).indexOf(game.filename);
  return i>=0&&cal[i]?cal[i]:null;
}

// Libellé bilingue d'une ronde (`ronde` de calendrier_series) ; pluriel pour
// l'étiquette d'un groupe de deux demi-finales. Ronde inconnue : « Séries ».
const RONDES={
  demi:{fr:'Demi-finale',frp:'Demi-finales',en:'Semifinal',enp:'Semifinals'},
  finale:{fr:'Finale',frp:'Finale',en:'Final',enp:'Final'}
};
function libelleRonde(entree,l,pluriel){
  const r=RONDES[(entree&&entree.ronde)||''];
  if(!r)return l==='en'?'Playoffs':'Séries';
  return r[(l==='en'?'en':'fr')+(pluriel?'p':'')];
}

// Positions provisoires du calendrier des séries, écrites en français dans le
// JSON (« 4e position », « Gagnant D-F », « À déterminer ») : traduites à
// l'affichage en anglais. Une vraie ville passe telle quelle.
const PROVISOIRES={'1re position':'1st place','2e position':'2nd place','3e position':'3rd place',
  '4e position':'4th place','Gagnant D-F':'SF winner','À déterminer':'TBD','à déterminer':'TBD'};
function texteProvisoire(txt,l){return l==='en'&&PROVISOIRES[txt]?PROVISOIRES[txt]:(txt||'');}

// --- Ligne Totaux d'un tableau de joueurs ------------------------------------
// Somme des champs des joueurs affichés, sauf « long » : la plus longue action
// ne s'additionne pas (piège 5.10), on prend le maximum. Les moyennes et les
// pourcentages sont recalculés par l'appelant, jamais additionnés.
// Retourne null s'il y a moins de deux joueurs : seul, le joueur est son
// propre total et la ligne serait redondante.
function totalJoueurs(joueurs,extrait){
  if(joueurs.length<2)return null;
  const tot={};
  joueurs.forEach(p=>{
    const src=extrait(p)||{};
    Object.keys(src).forEach(f=>{
      const v=+src[f]||0;
      tot[f]=(f==='long')?Math.max(tot[f]||0,v):((tot[f]||0)+v);
    });
  });
  return tot;
}

// --- Tri des tableaux au clic sur un en-tête ---------------------------------
// Tri numérique sur le texte de la colonne ; la ligne Totaux, si présente,
// reste en bas. Chaque clic inverse le sens ; une colonne marquée
// data-asc="false" au rendu (classement par défaut) passe en croissant au
// premier clic, comme si elle venait d'être triée en décroissant.
function sortTbl(th,col){
  const table=th.closest('table'),tbody=table.querySelector('tbody');
  const rows=[...tbody.querySelectorAll('tr:not(.total-r):not(.det-r)')];
  // Une ligne de détail (.det-r, ex. la liste des bottés d'un botteur) n'est pas
  // triée : elle suit toujours la ligne du joueur qui la précède.
  const detail=new Map(rows.map(r=>[r,r.nextElementSibling?.classList.contains('det-r')?r.nextElementSibling:null]));
  const asc=th.dataset.asc!=='true';th.dataset.asc=asc;
  table.querySelectorAll('th').forEach(h=>h.classList.remove('sorted','asc'));
  th.classList.add('sorted');if(asc)th.classList.add('asc');
  rows.sort((a,b)=>{
    // La décimale française (virgule) doit redevenir un point avant le parse,
    // sinon « 5,3 » serait lu « 53 » et le tri deviendrait faux en français.
    const av=a.cells[col]?.textContent.replace(',','.').replace(/[^0-9.\-]/g,'')||'0';
    const bv=b.cells[col]?.textContent.replace(',','.').replace(/[^0-9.\-]/g,'')||'0';
    return asc?parseFloat(av)-parseFloat(bv):parseFloat(bv)-parseFloat(av);
  });
  rows.forEach(r=>{tbody.appendChild(r);if(detail.get(r))tbody.appendChild(detail.get(r));});
  tbody.querySelectorAll('.total-r').forEach(r=>tbody.appendChild(r));
}
