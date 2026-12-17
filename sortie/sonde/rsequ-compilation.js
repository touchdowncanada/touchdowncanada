/* ============================================================================
   compilation.js — onglet « Compilation » de l'accueil (rapport de ligue)
   Football universitaire RSEQ
   ----------------------------------------------------------------------------
   Reproduit le rapport « Conference statistics » de PrestoSports : un
   mini-classement figé par catégorie, avec toutes les colonnes de la catégorie.

   PIÈGE DE DÉPLOIEMENT : ce fichier et index.html forment un tout (même règle
   que match.html + vue-entraineur.js). index.html lit les champs XML et bâtit
   les agrégats (parseGame, buildLeague) ; ce fichier ne fait que classer et
   afficher. Déployer l'un sans l'autre donne des colonnes vides.

   Ce fichier ne lit aucun XML et ne fait aucune requête : renderCompilation()
   reçoit les agrégats déjà calculés et retourne du HTML. Toutes les fonctions
   et constantes sont préfixées « cp » / « CP_ » pour éviter toute collision
   avec commun.js et index.html. De commun.js, il utilise id3(), villeEquipe()
   et locNum().

   AJOUTER UNE CATÉGORIE = ajouter un objet dans CP_CATS (plus bas), avec sa
   clé « famille » (sinon elle n'apparaît dans aucune famille de la barre). Un objet :
     id     ancre unique du tableau
     bloc   'eq' (équipe), 'ext' (équipe — étendues) ou 'ind' (individuel)
     famille famille de la barre de navigation (CP_FAMILLES) ;
            identifiants d'équipe pour bloc eq/ext, individuels pour bloc ind
     fr/en  titres du tableau ; nav = libellé court (sans usage depuis le retrait
            des pastilles de catégories, gardé pour un futur champ de recherche)
     fam    famille de colonnes (CP_FAM) ; les classements « étendus » reprennent
            la famille d'un tableau de base avec une autre clé de tri
     cote   équipe seulement : 'pour' (ses statistiques) ou 'contre' (adversaires)
     tri    clé de la colonne de tri ; sens -1 = décroissant (défaut), 1 = croissant
     bris   colonne qui départage les égalités (sinon la moyenne par match de la
            famille, sinon le nom)
     filtre individuel : qui entre dans la catégorie (ex. au moins une portée)
     seuil  individuel : minimum par match d'équipe (CP_SEUILS)
     note   pied de tableau
   ========================================================================== */

// --- Seuils de qualification -------------------------------------------------
// LE SEUL ENDROIT où changer les minimums. Chaque valeur est un minimum PAR
// MATCH JOUÉ PAR L'ÉQUIPE du joueur (pas par le joueur) : après 4 matchs
// d'équipe, il faut 40 portées pour figurer aux verges par portée.
// champ = statistique comptée ; fr/en = mots du pied de tableau.
const CP_SEUILS={
  portees:   {champ:'rushAtt',parMatch:10, fr:'portées',        en:'rushes'},
  passes:    {champ:'passAtt',parMatch:15, fr:'passes tentées', en:'attempts'},
  receptions:{champ:'rcvNo',  parMatch:2,  fr:'réceptions',     en:'receptions'},
  degagements:{champ:'puntNo',parMatch:3,  fr:'dégagements',    en:'punts'},
  retoursDeg:{champ:'prNo',   parMatch:1.2,fr:'retours',        en:'returns'},
  retoursBot:{champ:'krNo',   parMatch:1.2,fr:'retours',        en:'returns'},
  placements:{champ:'fgAtt',  parMatch:1,  fr:'tentatives',     en:'attempts'},
};
// Nombre de joueurs affichés par catégorie individuelle (comme le rapport).
const CP_TOP=15;

// --- Petits outils -----------------------------------------------------------
// Échappement HTML : la définition unique est esc() dans commun.js, chargé avant
// ce fichier par index.html ; cpEsc n'est plus qu'un alias conservé pour les appels.
function cpEsc(s){return esc(s);}
// Division protégée : null (affiché « — ») plutôt que NaN ou Infinity.
function cpDiv(x,y){return y?x/y:null;}
// Efficacité des passes (formule du rapport), null sans passe tentée.
function cpEff(o){return cpDiv(8.4*o.passYds+330*o.passTd+100*o.passComp-200*o.passInt,o.passAtt);}
// Points d'un joueur : 6 × TC + 3 × PL + CONV + 2 × (2 pts) + 2 × TS + RG.
function cpPts(p){return 6*p.td+3*p.fgMade+p.patMade+2*p.deuxPts+2*p.saf+p.rouge;}
function cpPtsBottes(o){return 3*o.fgMade+o.patMade+o.rouge;}

// Formats d'affichage. Les décimales passent par locNum() (virgule en français)
// au moment de l'affichage seulement : le tri travaille sur la valeur brute.
//   nombre  -> décimales fixes        's'  -> avec signe (+3 / −5)
//   't'     -> temps mmm:ss           'p3' -> proportion à 3 décimales (,684)
//   'x'     -> texte déjà composé (« 13-19 »)
function cpFmt(v,f){
  if(f==='x')return v==null?'—':locNum(v);
  if(v===undefined)v=0;
  if(v===null||!isFinite(v))return '—';
  if(f==='t'){const s=Math.round(v);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
  if(f==='p3'){
    // « ,684 » : locNum() ne convertit qu'un point entouré de chiffres, d'où le
    // remplacement direct quand le zéro de tête est retiré.
    const t=v.toFixed(3).replace(/^0\./,'.');
    return t[0]==='.'&&typeof lang!=='undefined'&&lang==='fr'?','+t.slice(1):locNum(t);
  }
  if(f==='s'||f==='s2'){
    const d=f==='s2'?2:0,t=Math.abs(v).toFixed(d);
    return locNum((v>0&&+t!==0?'+':v<0&&+t!==0?'−':'')+t);
  }
  return locNum(v.toFixed(f||0));
}

// --- Familles de colonnes ----------------------------------------------------
// Une colonne : k = clé (sert au tri et au libellé T[lang].compil.cols[k], ou
// lib si le libellé diffère de la clé), v = extracteur, f = format (cpFmt).
// Équipe : v(s,o,t) où s = le côté classé (l'équipe, ou ses adversaires si
// cote:'contre'), o = l'autre côté, t = l'équipe (matchs joués, assistance).
// Individuel : v(p), p = cumul de saison du joueur (buildLeague, index.html).
const CP_M={k:'m',v:(s,o,t)=>t.gp};
const CP_MJ={k:'m',v:p=>p.gp};
function cpRT(x,y){return (x||0)+'-'+(y||0);}
// Famille dérivée : la même, avec une colonne de plus après la colonne « apres ».
function cpAvec(fam,apres,col){const i=fam.findIndex(c=>c.k===apres);return [...fam.slice(0,i+1),col,...fam.slice(i+1)];}

const CP_FAM={
  // ---- Équipe ----
  pointage:[CP_M,
    {k:'tc',v:s=>s.td},{k:'pl',v:s=>s.fg},{k:'conv',v:s=>s.patkick},{k:'deux',v:s=>s.deux},
    {k:'ts',v:s=>s.saf},{k:'rg',v:s=>s.rouge},{k:'pts',v:s=>s.pts},
    {k:'moyM',v:(s,o,t)=>cpDiv(s.pts,t.gp),f:1}],
  pointageBottes:[CP_M,
    {k:'pl',v:s=>s.fg},{k:'conv',v:s=>s.patkick},{k:'rg',v:s=>s.rouge},
    {k:'pts',v:s=>3*s.fg+s.patkick+s.rouge},
    {k:'moyM',v:(s,o,t)=>cpDiv(3*s.fg+s.patkick+s.rouge,t.gp),f:1}],
  total:[CP_M,
    {k:'course',v:s=>s.rushYds},{k:'passe',v:s=>s.passYds},{k:'jeux',v:s=>s.jeux},{k:'vgs',v:s=>s.verges},
    {k:'moyJ',v:s=>cpDiv(s.verges,s.jeux),f:1},{k:'tc',v:s=>s.rushTd+s.passTd},
    {k:'moyM',v:(s,o,t)=>cpDiv(s.verges,t.gp),f:1}],
  sol:[CP_M,
    {k:'por',v:s=>s.rushAtt},{k:'vgs',v:s=>s.rushYds},{k:'moy',v:s=>cpDiv(s.rushYds,s.rushAtt),f:1},
    {k:'tc',v:s=>s.rushTd},{k:'vgsM',v:(s,o,t)=>cpDiv(s.rushYds,t.gp),f:1}],
  aerien:[CP_M,
    {k:'pc',v:s=>s.passComp},{k:'pt',v:s=>s.passAtt},{k:'int',v:s=>s.passInt},
    {k:'pct',v:s=>cpDiv(100*s.passComp,s.passAtt),f:1},{k:'vgs',v:s=>s.passYds},
    {k:'moy',v:s=>cpDiv(s.passYds,s.passAtt),f:1},{k:'tc',v:s=>s.passTd},
    {k:'moyM',v:(s,o,t)=>cpDiv(s.passYds,t.gp),f:1}],
  efficacite:[CP_M,
    {k:'pc',v:s=>s.passComp},{k:'pt',v:s=>s.passAtt},{k:'int',v:s=>s.passInt},
    {k:'pct',v:s=>cpDiv(100*s.passComp,s.passAtt),f:1},{k:'vgs',v:s=>s.passYds},{k:'tc',v:s=>s.passTd},
    {k:'eff',v:s=>cpEff(s),f:1}],
  premiers:[CP_M,
    {k:'course',v:s=>s.fdRush},{k:'passe',v:s=>s.fdPass},{k:'pen',v:s=>s.fdPen},{k:'total',v:s=>s.fdNo},
    {k:'moyM',v:(s,o,t)=>cpDiv(s.fdNo,t.gp),f:1}],
  penalites:[CP_M,
    {k:'no',v:s=>s.penNo},{k:'vgs',v:s=>s.penYds},{k:'moyM',v:(s,o,t)=>cpDiv(s.penYds,t.gp),f:1}],
  troisieme:[CP_M,
    {k:'c3',v:s=>s.c3},{k:'tent',v:s=>s.a3},{k:'pct',v:s=>cpDiv(100*s.c3,s.a3),f:1}],
  possession:[CP_M,
    {k:'temps',v:s=>s.top,f:'t'},{k:'moyM',v:(s,o,t)=>cpDiv(s.top,t.gp),f:'t'}],
  // Pris = échappés perdus + interceptions lancées de l'adversaire ; perdus = les siens.
  revirements:[CP_M,
    {k:'echP',v:(s,o)=>o.fumLost},{k:'intP',v:(s,o)=>o.passInt},{k:'totP',v:(s,o)=>o.fumLost+o.passInt},
    {k:'echM',v:s=>s.fumLost},{k:'intM',v:s=>s.passInt},{k:'totM',v:s=>s.fumLost+s.passInt},
    {k:'marge',v:(s,o)=>o.fumLost+o.passInt-s.fumLost-s.passInt,f:'s'},
    {k:'parM',v:(s,o,t)=>cpDiv(o.fumLost+o.passInt-s.fumLost-s.passInt,t.gp),f:'s2'}],
  sacs:[CP_M,
    {k:'no',v:s=>s.sacks,f:1},{k:'vgs',v:s=>s.sackYds},{k:'moyM',v:(s,o,t)=>cpDiv(s.sacks,t.gp),f:2}],
  sacsSubis:[CP_M,
    {k:'no',v:s=>s.sacksSubis},{k:'vgs',v:s=>s.sacksSubisYds},{k:'moyM',v:(s,o,t)=>cpDiv(s.sacksSubis,t.gp),f:2}],
  pertes:[CP_M,
    {k:'no',v:s=>s.tfl,f:1},{k:'vgs',v:s=>s.tflYds},{k:'moyM',v:(s,o,t)=>cpDiv(s.tfl,t.gp),f:2}],
  // Net = (verges bottées − verges de retour adverses) ÷ nombre.
  degagements:[CP_M,
    {k:'no',v:s=>s.puntNo},{k:'vgs',v:s=>s.puntYds},{k:'moy',v:s=>cpDiv(s.puntYds,s.puntNo),f:1},
    {k:'ret',v:(s,o)=>o.prYds},{k:'moyRet',v:(s,o)=>cpDiv(o.prYds,s.puntNo),f:1},{k:'tf',v:s=>s.puntTb},
    {k:'net',v:(s,o)=>cpDiv(s.puntYds-o.prYds,s.puntNo),f:1}],
  couverture:[CP_M,
    {k:'no',v:s=>s.koNo},{k:'vgs',v:s=>s.koYds},{k:'moy',v:s=>cpDiv(s.koYds,s.koNo),f:1},
    {k:'ret',v:(s,o)=>o.krYds},{k:'tf',v:s=>s.koTb},
    {k:'net',v:(s,o)=>cpDiv(s.koYds-o.krYds,s.koNo),f:1}],
  retoursDeg:[CP_M,{k:'no',v:s=>s.prNo},{k:'vgs',v:s=>s.prYds},{k:'tc',v:s=>s.prTd},{k:'long',v:s=>s.prLong},{k:'moy',v:s=>cpDiv(s.prYds,s.prNo),f:1}],
  retoursBot:[CP_M,{k:'no',v:s=>s.krNo},{k:'vgs',v:s=>s.krYds},{k:'tc',v:s=>s.krTd},{k:'long',v:s=>s.krLong},{k:'moy',v:s=>cpDiv(s.krYds,s.krNo),f:1}],
  interceptions:[CP_M,{k:'no',v:s=>s.irNo},{k:'vgs',v:s=>s.irYds},{k:'tc',v:s=>s.irTd},{k:'long',v:s=>s.irLong},{k:'moy',v:s=>cpDiv(s.irYds,s.irNo),f:1}],
  retoursEch:[CP_M,{k:'no',v:s=>s.frNo},{k:'vgs',v:s=>s.frYds},{k:'moy',v:s=>cpDiv(s.frYds,s.frNo),f:1}],
  placements:[CP_M,
    {k:'rt',v:s=>cpRT(s.fgMade,s.fgAtt),f:'x'},{k:'reussis',v:s=>s.fgMade},{k:'tentes',v:s=>s.fgAtt},
    {k:'pct',v:s=>cpDiv(s.fgMade,s.fgAtt),f:'p3'}],
  convertis:[CP_M,
    {k:'rt',v:s=>cpRT(s.patMade,s.patAtt),f:'x'},{k:'pct',v:s=>cpDiv(s.patMade,s.patAtt),f:'p3'}],
  // Dérivée du jeu par jeu par index.html (zonePayante) : voir docs/CONTEXTE.md.
  zonePayante:[CP_M,
    {k:'scCh',v:s=>cpRT(s.zpSc,s.zpCh),f:'x'},{k:'pct',v:s=>cpDiv(100*s.zpSc,s.zpCh),f:1},
    {k:'tc',v:s=>s.zpTdr+s.zpTdp},{k:'tcCP',v:s=>cpRT(s.zpTdr,s.zpTdp),f:'x'},
    {k:'plRT',v:s=>cpRT(s.zpFgm,s.zpFga),f:'x'}],
  // Domicile seulement (attribut vh « H ») : l'assistance à l'étranger n'est pas
  // considérée et un match en terrain neutre ne compte pas. M = matchs à domicile.
  assistance:[{k:'m',v:(s,o,t)=>t.mDom},
    {k:'total',v:(s,o,t)=>t.assistDom},
    {k:'moyDom',lib:'moyM',v:(s,o,t)=>cpDiv(t.assistDom,t.mDom),f:0}],

  // ---- Individuel ----
  iCourse:[CP_MJ,
    {k:'por',v:p=>p.rushAtt},{k:'vgs',v:p=>p.rushYds},{k:'moy',v:p=>cpDiv(p.rushYds,p.rushAtt),f:1},
    {k:'tc',v:p=>p.rushTd},{k:'long',v:p=>p.rushLong},{k:'moyM',v:p=>cpDiv(p.rushYds,p.gp),f:1}],
  iPasses:[CP_MJ,
    {k:'pcPtInt',v:p=>p.passComp+'-'+p.passAtt+'-'+p.passInt,f:'x'},
    {k:'pct',v:p=>cpDiv(100*p.passComp,p.passAtt),f:1},{k:'vgs',v:p=>p.passYds},
    {k:'tc',v:p=>p.passTd},{k:'long',v:p=>p.passLong},{k:'moyM',v:p=>cpDiv(p.passYds,p.gp),f:1}],
  iEfficacite:[CP_MJ,
    {k:'pc',v:p=>p.passComp},{k:'pt',v:p=>p.passAtt},{k:'int',v:p=>p.passInt},
    {k:'pct',v:p=>cpDiv(100*p.passComp,p.passAtt),f:1},{k:'vgs',v:p=>p.passYds},{k:'tc',v:p=>p.passTd},
    {k:'eff',v:p=>cpEff(p),f:1}],
  iReceptions:[CP_MJ,
    {k:'rec',v:p=>p.rcvNo},{k:'vgs',v:p=>p.rcvYds},{k:'tc',v:p=>p.rcvTd},{k:'long',v:p=>p.rcvLong},
    {k:'moy',v:p=>cpDiv(p.rcvYds,p.rcvNo),f:1},{k:'vgsM',v:p=>cpDiv(p.rcvYds,p.gp),f:1},
    {k:'recM',v:p=>cpDiv(p.rcvNo,p.gp),f:1}],
  // Polyvalence = course + réceptions + retours de dégagement, de botté et d'interception.
  iPolyvalence:[CP_MJ,
    {k:'course',v:p=>p.rushYds},{k:'rec',v:p=>p.rcvYds},{k:'rd',v:p=>p.prYds},{k:'rb',v:p=>p.krYds},{k:'ri',v:p=>p.defIntYds},
    {k:'vgs',v:p=>cpPoly(p)},{k:'moyM',v:p=>cpDiv(cpPoly(p),p.gp),f:1}],
  iTotal:[CP_MJ,
    {k:'course',v:p=>p.rushYds},{k:'passe',v:p=>p.passYds},{k:'jeux',v:p=>p.rushAtt+p.passAtt},
    {k:'vgs',v:p=>p.rushYds+p.passYds},{k:'moyJ',v:p=>cpDiv(p.rushYds+p.passYds,p.rushAtt+p.passAtt),f:1},
    {k:'tc',v:p=>p.rushTd+p.passTd},{k:'moyM',v:p=>cpDiv(p.rushYds+p.passYds,p.gp),f:1}],
  iPointage:[CP_MJ,
    {k:'tc',v:p=>p.td},{k:'pl',v:p=>p.fgMade},{k:'conv',v:p=>p.patMade},{k:'deux',v:p=>p.deuxPts},
    {k:'ts',v:p=>p.saf},{k:'rg',v:p=>p.rouge},{k:'pts',v:p=>cpPts(p)},{k:'ptsM',v:p=>cpDiv(cpPts(p),p.gp),f:1}],
  // Retours = tout touché qui n'est ni au sol ni sur réception (dégagement, botté,
  // interception, échappé). PTS = points des touchés seulement (6 × TC).
  iPointageTc:[CP_MJ,
    {k:'tc',v:p=>p.td},{k:'course',v:p=>p.rushTd},{k:'passe',v:p=>p.rcvTd},
    {k:'ret',v:p=>Math.max(0,p.td-p.rushTd-p.rcvTd)},{k:'pts',v:p=>6*p.td},{k:'ptsM',v:p=>cpDiv(6*p.td,p.gp),f:1}],
  iPointageBottes:[CP_MJ,
    {k:'conv',v:p=>p.patMade},{k:'pl',v:p=>p.fgMade},{k:'rg',v:p=>p.rouge},
    {k:'pts',v:p=>cpPtsBottes(p)},{k:'ptsM',v:p=>cpDiv(cpPtsBottes(p),p.gp),f:1}],
  iPlaques:[CP_MJ,
    {k:'solo',v:p=>p.defTackua},{k:'ass',v:p=>p.defTacka},{k:'totAst',v:p=>p.defTackua+0.5*p.defTacka,f:1},
    {k:'moyM',v:p=>cpDiv(p.defTackua+0.5*p.defTacka,p.gp),f:1}],
  iPertes:[CP_MJ,
    {k:'solo',v:p=>p.defTflua},{k:'ass',v:p=>p.defTfla},{k:'vgs',v:p=>p.defTflYds},
    {k:'tot',v:p=>p.defTflua+0.5*p.defTfla,f:1},{k:'moyM',v:p=>cpDiv(p.defTflua+0.5*p.defTfla,p.gp),f:2}],
  iSacs:[CP_MJ,
    {k:'solo',v:p=>p.defSackua},{k:'ass',v:p=>p.defSacka},{k:'vgs',v:p=>p.defSackYds},
    {k:'tot',v:p=>p.defSackua+0.5*p.defSacka,f:1},{k:'moyM',v:p=>cpDiv(p.defSackua+0.5*p.defSacka,p.gp),f:2}],
  iDefendues:[CP_MJ,
    {k:'int',v:p=>p.defInt},{k:'pr',v:p=>p.defBrup},{k:'tot',v:p=>p.defInt+p.defBrup},
    {k:'moyM',v:p=>cpDiv(p.defInt+p.defBrup,p.gp),f:2}],
  iInterceptions:[CP_MJ,
    {k:'no',v:p=>p.irNo},{k:'vgs',v:p=>p.defIntYds},{k:'tc',v:p=>p.defIntTd},{k:'long',v:p=>p.irLong},
    {k:'moy',v:p=>cpDiv(p.defIntYds,p.irNo),f:1}],
  iProvoques:[CP_MJ,{k:'no',v:p=>p.defFf},{k:'moyM',v:p=>cpDiv(p.defFf,p.gp),f:2}],
  iRecouvres:[CP_MJ,{k:'no',v:p=>p.defFr},{k:'moyM',v:p=>cpDiv(p.defFr,p.gp),f:2}],
  iRetoursEch:[CP_MJ,
    {k:'no',v:p=>p.defFr},{k:'vgs',v:p=>p.defFrYds},{k:'tc',v:p=>p.frTd},{k:'moy',v:p=>cpDiv(p.defFrYds,p.defFr),f:1}],
  iDegagements:[CP_MJ,
    {k:'no',v:p=>p.puntNo},{k:'vgs',v:p=>p.puntYds},{k:'long',v:p=>p.puntLong},{k:'moy',v:p=>cpDiv(p.puntYds,p.puntNo),f:1}],
  iRetoursDeg:[CP_MJ,{k:'no',v:p=>p.prNo},{k:'vgs',v:p=>p.prYds},{k:'tc',v:p=>p.prTd},{k:'long',v:p=>p.prLong},{k:'moy',v:p=>cpDiv(p.prYds,p.prNo),f:1}],
  iRetoursBot:[CP_MJ,{k:'no',v:p=>p.krNo},{k:'vgs',v:p=>p.krYds},{k:'tc',v:p=>p.krTd},{k:'long',v:p=>p.krLong},{k:'moy',v:p=>cpDiv(p.krYds,p.krNo),f:1}],
  iPlacements:[CP_MJ,
    {k:'rt',v:p=>cpRT(p.fgMade,p.fgAtt),f:'x'},{k:'pct',v:p=>cpDiv(100*p.fgMade,p.fgAtt),f:1},
    {k:'long',v:p=>p.fgLong},{k:'rM',v:p=>cpDiv(p.fgMade,p.gp),f:2}],
  iConvertis:[CP_MJ,
    {k:'rt',v:p=>cpRT(p.patMade,p.patAtt),f:'x'},{k:'pct',v:p=>cpDiv(100*p.patMade,p.patAtt),f:1}],
};
function cpPoly(p){return p.rushYds+p.rcvYds+p.prYds+p.krYds+p.defIntYds;}
// Familles dérivées : la colonne de tri doit figurer au tableau.
CP_FAM.aerienVC=cpAvec(CP_FAM.aerien,'moy',{k:'vC',v:s=>cpDiv(s.passYds,s.passComp),f:1});
CP_FAM.iPassesVT=cpAvec(CP_FAM.iPasses,'vgs',{k:'vT',v:p=>cpDiv(p.passYds,p.passAtt),f:1});
CP_FAM.iPassesVC=cpAvec(CP_FAM.iPasses,'vgs',{k:'vC',v:p=>cpDiv(p.passYds,p.passComp),f:1});
// Les placements d'équipe n'affichent R-T et PCT ; réussis et tentés ne servent qu'au tri étendu.
CP_FAM.placements.forEach(c=>{if(c.k==='reussis'||c.k==='tentes')c.cache=true;});

// --- Notes de pied de tableau ------------------------------------------------
const CP_NOTES={
  eff:{fr:'EFF = (8,4 × VGS + 330 × TC + 100 × PC − 200 × INT) ÷ PT',en:'EFF = (8.4 × YDS + 330 × TD + 100 × CMP − 200 × INT) ÷ ATT'},
  pond:{fr:'TOT* = solo + 0,5 × assistés',en:'TOT* = unassisted + 0.5 × assisted'},
  demi:{fr:'TOT = solo + 0,5 × assistés',en:'TOT = unassisted + 0.5 × assisted'},
  poly:{fr:'RD = retours de dégagement · RB = retours de botté · RI = retours d’interception',en:'PR = punt returns · KR = kick returns · IR = interception returns'},
  net:{fr:'NET = (verges bottées − verges de retour adverses) ÷ nombre',en:'NET = (kick yards − opponent return yards) ÷ number'},
  zp:{fr:'Possessions avec au moins un jeu à la ligne de 20 adverse ou plus près (calculé depuis le jeu par jeu)',en:'Possessions with at least one snap at or inside the opponent 20 (derived from play-by-play)'},
  marge:{fr:'Pris = échappés perdus et interceptions de l’adversaire',en:'Gained = opponent fumbles lost and interceptions'},
  ptsTc:{fr:'RET = touchés sur retour · PTS = points des touchés',en:'RET = return touchdowns · PTS = touchdown points'},
  assist:{fr:'Matchs à domicile seulement ; terrain neutre exclu',en:'Home games only; neutral-site games excluded'},
};

// --- Catégories --------------------------------------------------------------
// Sens du tri : du meilleur au pire, comme le rapport. sens:1 (croissant) pour
// tout ce qu'on veut bas : points et verges accordés, pénalités, sacs subis,
// interceptions subies, 3e essai adverse, zone payante défensive.
// Omises volontairement : 4e essai (trois essais au football canadien, même si
// le XML porte fourthconv) et bottés courts (aucun champ dans le XML).
const CP_CATS=[
  // ======================= A. Statistiques d'équipe =========================
  {id:'e-pts',bloc:'eq',famille:'attaque',fam:'pointage',cote:'pour',tri:'moyM',fr:'Points marqués',en:'Scoring offense'},
  {id:'e-ptsc',bloc:'eq',famille:'defense',fam:'pointage',cote:'contre',tri:'moyM',sens:1,fr:'Points accordés',en:'Scoring defense'},
  {id:'e-tot',bloc:'eq',famille:'attaque',fam:'total',cote:'pour',tri:'moyM',fr:'Attaque totale',en:'Total offense'},
  {id:'e-totc',bloc:'eq',famille:'defense',fam:'total',cote:'contre',tri:'moyM',sens:1,fr:'Défense totale',en:'Total defense'},
  {id:'e-sol',bloc:'eq',famille:'attaque',fam:'sol',cote:'pour',tri:'vgsM',fr:'Attaque au sol',en:'Rushing offense'},
  {id:'e-solc',bloc:'eq',famille:'defense',fam:'sol',cote:'contre',tri:'vgsM',sens:1,fr:'Défense contre la course',nav:{fr:'Défense · course'},en:'Rushing defense'},
  {id:'e-air',bloc:'eq',famille:'attaque',fam:'aerien',cote:'pour',tri:'moyM',fr:'Attaque aérienne',en:'Pass offense'},
  {id:'e-airc',bloc:'eq',famille:'defense',fam:'aerien',cote:'contre',tri:'moyM',sens:1,fr:'Défense aérienne',en:'Pass defense'},
  {id:'e-eff',bloc:'eq',famille:'attaque',fam:'efficacite',cote:'pour',tri:'eff',fr:'Efficacité des passes',en:'Pass efficiency',note:'eff'},
  {id:'e-effc',bloc:'eq',famille:'defense',fam:'efficacite',cote:'contre',tri:'eff',sens:1,fr:'Efficacité défensive des passes',nav:{fr:'Efficacité déf. passes',en:'Pass defense effic.'},en:'Pass defense efficiency',note:'eff'},
  {id:'e-pe',bloc:'eq',famille:'essais',fam:'premiers',cote:'pour',tri:'total',fr:'Premiers essais',en:'First downs'},
  {id:'e-pec',bloc:'eq',famille:'essais',fam:'premiers',cote:'contre',tri:'total',sens:1,fr:'Premiers essais adverses',en:'Opponent first downs'},
  {id:'e-3e',bloc:'eq',famille:'essais',fam:'troisieme',cote:'pour',tri:'pct',bris:'c3',fr:'3e essai',en:'3rd-down conversions'},
  {id:'e-3ec',bloc:'eq',famille:'essais',fam:'troisieme',cote:'contre',tri:'pct',sens:1,fr:'3e essai adverse',en:'Opponent 3rd-down conversions',nav:{en:'Opponent 3rd-down'}},
  {id:'e-pen',bloc:'eq',famille:'penalites',fam:'penalites',cote:'pour',tri:'moyM',sens:1,fr:'Pénalités',en:'Penalties'},
  {id:'e-top',bloc:'eq',famille:'essais',fam:'possession',cote:'pour',tri:'moyM',fr:'Temps de possession',en:'Time of possession'},
  {id:'e-rev',bloc:'eq',famille:'penalites',fam:'revirements',cote:'pour',tri:'parM',bris:'marge',fr:'Marge de revirements',en:'Turnover margin',note:'marge'},
  {id:'e-sacs',bloc:'eq',famille:'defense',fam:'sacs',cote:'pour',tri:'moyM',fr:'Sacs réussis',en:'Sacks by'},
  {id:'e-sacsc',bloc:'eq',famille:'penalites',fam:'sacsSubis',cote:'pour',tri:'moyM',sens:1,fr:'Sacs subis',en:'Sacks against'},
  {id:'e-pp',bloc:'eq',famille:'defense',fam:'pertes',cote:'pour',tri:'moyM',fr:'Plaqués pour pertes',en:'Tackles for loss'},
  {id:'e-deg',bloc:'eq',famille:'bottes',fam:'degagements',cote:'pour',tri:'net',bris:'moy',fr:'Dégagements',en:'Punting',note:'net'},
  {id:'e-rd',bloc:'eq',famille:'retours',fam:'retoursDeg',cote:'pour',tri:'moy',bris:'vgs',fr:'Retours de dégagement',en:'Punt returns'},
  {id:'e-rb',bloc:'eq',famille:'retours',fam:'retoursBot',cote:'pour',tri:'moy',bris:'vgs',fr:'Retours de botté',en:'Kick returns'},
  {id:'e-couv',bloc:'eq',famille:'bottes',fam:'couverture',cote:'pour',tri:'net',bris:'moy',fr:'Couverture de bottés',en:'Kickoff coverage',note:'net'},
  {id:'e-int',bloc:'eq',famille:'retours',fam:'interceptions',cote:'pour',tri:'no',bris:'vgs',fr:'Interceptions',en:'Interceptions'},
  {id:'e-re',bloc:'eq',famille:'retours',fam:'retoursEch',cote:'pour',tri:'vgs',bris:'no',fr:'Retours d’échappé',en:'Fumble returns'},
  {id:'e-pl',bloc:'eq',famille:'bottes',fam:'placements',cote:'pour',tri:'pct',bris:'reussis',fr:'Placements',en:'Field goals'},
  {id:'e-conv',bloc:'eq',famille:'bottes',fam:'convertis',cote:'pour',tri:'pct',fr:'Convertis (botté)',nav:{fr:'Convertis'},en:'PAT kicking'},
  {id:'e-zp',bloc:'eq',famille:'attaque',fam:'zonePayante',cote:'pour',tri:'pct',bris:'tc',fr:'Zone payante — attaque',nav:{fr:'Zone payante · attaque'},en:'Red zone offense',note:'zp'},
  {id:'e-zpc',bloc:'eq',famille:'defense',fam:'zonePayante',cote:'contre',tri:'pct',sens:1,fr:'Zone payante — défense',nav:{fr:'Zone payante · défense'},en:'Red zone defense',note:'zp'},
  {id:'e-ass',bloc:'eq',famille:'divers',fam:'assistance',cote:'pour',tri:'moyDom',bris:'total',fr:'Assistance',en:'Attendance',note:'assist'},

  // ================= B. Statistiques d'équipe — étendues ====================
  // Aucun nouveau champ : les tableaux de base, triés sur une autre colonne.
  // (Un classement identique à un tableau de base — moyenne nette de
  // dégagement, % de placements… — n'est pas répété ici.)
  {id:'x-tot-vgs',bloc:'ext',famille:'etendu',fam:'total',cote:'pour',tri:'vgs',fr:'Verges totales',en:'Total offense yards'},
  {id:'x-tot-jeux',bloc:'ext',famille:'etendu',fam:'total',cote:'pour',tri:'jeux',fr:'Jeux offensifs',nav:{fr:'Jeux'},en:'Total offense plays'},
  {id:'x-tot-moyj',bloc:'ext',famille:'etendu',fam:'total',cote:'pour',tri:'moyJ',fr:'Moyenne par jeu',nav:{fr:'Moy. par jeu'},en:'Yards per play'},
  {id:'x-tot-tc',bloc:'ext',famille:'etendu',fam:'total',cote:'pour',tri:'tc',fr:'Touchés offensifs',nav:{fr:'Touchés'},en:'Offensive touchdowns'},
  {id:'x-totc-vgs',bloc:'ext',famille:'etendu',fam:'total',cote:'contre',tri:'vgs',sens:1,fr:'Verges accordées',en:'Yards allowed'},
  {id:'x-totc-jeux',bloc:'ext',famille:'etendu',fam:'total',cote:'contre',tri:'jeux',sens:1,fr:'Jeux adverses',en:'Opponent plays'},
  {id:'x-totc-moyj',bloc:'ext',famille:'etendu',fam:'total',cote:'contre',tri:'moyJ',sens:1,fr:'Moyenne par jeu accordée',nav:{fr:'Moy. par jeu accordée'},en:'Yards per play allowed'},
  {id:'x-totc-tc',bloc:'ext',famille:'etendu',fam:'total',cote:'contre',tri:'tc',sens:1,fr:'Touchés accordés',en:'Touchdowns allowed'},
  {id:'x-sol-por',bloc:'ext',famille:'etendu',fam:'sol',cote:'pour',tri:'por',fr:'Portées',en:'Rush attempts'},
  {id:'x-sol-vgs',bloc:'ext',famille:'etendu',fam:'sol',cote:'pour',tri:'vgs',fr:'Verges au sol',en:'Rushing yards'},
  {id:'x-sol-moy',bloc:'ext',famille:'etendu',fam:'sol',cote:'pour',tri:'moy',fr:'Moyenne par portée',nav:{fr:'Moy. par portée'},en:'Yards per rush'},
  {id:'x-sol-tc',bloc:'ext',famille:'etendu',fam:'sol',cote:'pour',tri:'tc',fr:'Touchés au sol',en:'Rushing touchdowns'},
  {id:'x-solc-por',bloc:'ext',famille:'etendu',fam:'sol',cote:'contre',tri:'por',sens:1,fr:'Portées adverses',en:'Opponent rush attempts'},
  {id:'x-solc-vgs',bloc:'ext',famille:'etendu',fam:'sol',cote:'contre',tri:'vgs',sens:1,fr:'Verges au sol accordées',en:'Rushing yards allowed'},
  {id:'x-solc-moy',bloc:'ext',famille:'etendu',fam:'sol',cote:'contre',tri:'moy',sens:1,fr:'Moyenne par portée accordée',nav:{fr:'Moy. par portée accordée'},en:'Yards per rush allowed'},
  {id:'x-solc-tc',bloc:'ext',famille:'etendu',fam:'sol',cote:'contre',tri:'tc',sens:1,fr:'Touchés au sol accordés',en:'Rushing touchdowns allowed'},
  {id:'x-air-pt',bloc:'ext',famille:'etendu',fam:'aerien',cote:'pour',tri:'pt',fr:'Passes tentées',en:'Pass attempts'},
  {id:'x-air-pc',bloc:'ext',famille:'etendu',fam:'aerien',cote:'pour',tri:'pc',fr:'Passes complétées',en:'Pass completions'},
  {id:'x-air-vgs',bloc:'ext',famille:'etendu',fam:'aerien',cote:'pour',tri:'vgs',fr:'Verges par la passe',en:'Passing yards'},
  {id:'x-air-pct',bloc:'ext',famille:'etendu',fam:'aerien',cote:'pour',tri:'pct',fr:'% de passes complétées',nav:{fr:'% complétées'},en:'Pass completion pct'},
  {id:'x-air-vt',bloc:'ext',famille:'etendu',fam:'aerien',cote:'pour',tri:'moy',fr:'Verges par tentative',nav:{fr:'Verges/tentative'},en:'Pass yards per attempt'},
  {id:'x-air-vc',bloc:'ext',famille:'etendu',fam:'aerienVC',cote:'pour',tri:'vC',fr:'Verges par passe complétée',nav:{fr:'Verges/complétée'},en:'Pass yards per completion'},
  {id:'x-air-int',bloc:'ext',famille:'etendu',fam:'aerien',cote:'pour',tri:'int',sens:1,bris:'pt',brisSens:-1,fr:'Interceptions subies',en:'Interceptions thrown'},
  {id:'x-air-tc',bloc:'ext',famille:'etendu',fam:'aerien',cote:'pour',tri:'tc',fr:'Touchés par la passe',en:'Passing touchdowns'},
  {id:'x-airc-pt',bloc:'ext',famille:'etendu',fam:'aerien',cote:'contre',tri:'pt',sens:1,fr:'Passes tentées adverses',en:'Opponent pass attempts'},
  {id:'x-airc-pc',bloc:'ext',famille:'etendu',fam:'aerien',cote:'contre',tri:'pc',sens:1,fr:'Passes complétées accordées',en:'Completions allowed'},
  {id:'x-airc-vgs',bloc:'ext',famille:'etendu',fam:'aerien',cote:'contre',tri:'vgs',sens:1,fr:'Verges par la passe accordées',en:'Passing yards allowed'},
  {id:'x-airc-pct',bloc:'ext',famille:'etendu',fam:'aerien',cote:'contre',tri:'pct',sens:1,fr:'% de passes complétées accordé',nav:{fr:'% complétées accordé'},en:'Completion pct allowed'},
  {id:'x-airc-vt',bloc:'ext',famille:'etendu',fam:'aerien',cote:'contre',tri:'moy',sens:1,fr:'Verges par tentative accordées',nav:{fr:'Verges/tentative accordées'},en:'Yards per attempt allowed'},
  {id:'x-airc-vc',bloc:'ext',famille:'etendu',fam:'aerienVC',cote:'contre',tri:'vC',sens:1,fr:'Verges par passe complétée accordées',nav:{fr:'Verges/complétée accordées'},en:'Yards per completion allowed'},
  {id:'x-airc-int',bloc:'ext',famille:'etendu',fam:'aerien',cote:'contre',tri:'int',fr:'Interceptions réussies',en:'Interceptions made'},
  {id:'x-airc-tc',bloc:'ext',famille:'etendu',fam:'aerien',cote:'contre',tri:'tc',sens:1,fr:'Touchés par la passe accordés',en:'Passing touchdowns allowed'},
  {id:'x-pe-course',bloc:'ext',famille:'etendu',fam:'premiers',cote:'pour',tri:'course',fr:'Premiers essais par la course',nav:{fr:'1ers essais · course'},en:'Rushing first downs'},
  {id:'x-pe-passe',bloc:'ext',famille:'etendu',fam:'premiers',cote:'pour',tri:'passe',fr:'Premiers essais par la passe',nav:{fr:'1ers essais · passe'},en:'Passing first downs'},
  {id:'x-pe-pen',bloc:'ext',famille:'etendu',fam:'premiers',cote:'pour',tri:'pen',fr:'Premiers essais par pénalité',nav:{fr:'1ers essais · pénalité'},en:'Penalty first downs'},
  {id:'x-deg-no',bloc:'ext',famille:'etendu',fam:'degagements',cote:'pour',tri:'no',fr:'Nombre de dégagements',nav:{fr:'Nb dégagements'},en:'Punts'},
  {id:'x-deg-vgs',bloc:'ext',famille:'etendu',fam:'degagements',cote:'pour',tri:'vgs',fr:'Verges de dégagement',en:'Punt yards'},
  {id:'x-deg-moy',bloc:'ext',famille:'etendu',fam:'degagements',cote:'pour',tri:'moy',fr:'Moyenne par dégagement',nav:{fr:'Moy. par dégagement'},en:'Punt average'},
  {id:'x-rd-vgs',bloc:'ext',famille:'etendu',fam:'retoursDeg',cote:'pour',tri:'vgs',fr:'Verges de retour de dégagement',nav:{fr:'Retours dég. · verges'},en:'Punt return yards'},
  {id:'x-rb-vgs',bloc:'ext',famille:'etendu',fam:'retoursBot',cote:'pour',tri:'vgs',fr:'Verges de retour de botté',nav:{fr:'Retours botté · verges'},en:'Kick return yards'},
  {id:'x-int-vgs',bloc:'ext',famille:'etendu',fam:'interceptions',cote:'pour',tri:'vgs',fr:'Verges de retour d’interception',nav:{fr:'Retours int. · verges'},en:'Interception return yards'},
  {id:'x-int-moy',bloc:'ext',famille:'etendu',fam:'interceptions',cote:'pour',tri:'moy',fr:'Moyenne de retour d’interception',nav:{fr:'Retours int. · moy.'},en:'Interception return average'},
  {id:'x-re-moy',bloc:'ext',famille:'etendu',fam:'retoursEch',cote:'pour',tri:'moy',fr:'Moyenne de retour d’échappé',nav:{fr:'Retours éch. · moy.'},en:'Fumble return average'},
  {id:'x-pl-r',bloc:'ext',famille:'etendu',fam:'placements',cote:'pour',tri:'reussis',montre:'rt',bris:'pct',fr:'Placements réussis',en:'Field goals made'},
  {id:'x-pl-t',bloc:'ext',famille:'etendu',fam:'placements',cote:'pour',tri:'tentes',montre:'rt',bris:'pct',fr:'Placements tentés',en:'Field goal attempts'},
  {id:'x-pts-tc',bloc:'ext',famille:'etendu',fam:'pointage',cote:'pour',tri:'tc',fr:'Touchés marqués',en:'Touchdowns scored'},
  {id:'x-pts-bottes',bloc:'ext',famille:'etendu',fam:'pointageBottes',cote:'pour',tri:'pts',fr:'Points par bottés',en:'Kick scoring'},

  // ==================== C. Statistiques individuelles =======================
  {id:'i-c-moym',bloc:'ind',famille:'course',fam:'iCourse',tri:'moyM',filtre:p=>p.rushAtt>0,fr:'Course — moy. par match',nav:{fr:'Moy. par match',en:'Avg/game'},en:'Rushing'},
  {id:'i-c-vgs',bloc:'ind',famille:'course',fam:'iCourse',tri:'vgs',filtre:p=>p.rushAtt>0,fr:'Verges au sol',nav:{fr:'Verges',en:'Yards'},en:'Rush yards'},
  {id:'i-c-tc',bloc:'ind',famille:'course',fam:'iCourse',tri:'tc',bris:'moyM',filtre:p=>p.rushTd>0,fr:'Touchés au sol',nav:{fr:'Touchés',en:'TDs'},en:'Rushing TDs'},
  {id:'i-c-por',bloc:'ind',famille:'course',fam:'iCourse',tri:'por',filtre:p=>p.rushAtt>0,fr:'Portées',nav:{en:'Attempts'},en:'Rush attempts'},
  {id:'i-c-moy',bloc:'ind',famille:'course',fam:'iCourse',tri:'moy',filtre:p=>p.rushAtt>0,seuil:'portees',fr:'Verges par portée',nav:{fr:'Verges/portée',en:'Yards/rush'},en:'Yards per rush'},

  {id:'i-p-moym',bloc:'ind',famille:'passes',fam:'iPasses',tri:'moyM',filtre:p=>p.passAtt>0,fr:'Passes — moy. par match',nav:{fr:'Moy. par match',en:'Avg/game'},en:'Passing avg/game'},
  {id:'i-p-eff',bloc:'ind',famille:'passes',fam:'iEfficacite',tri:'eff',filtre:p=>p.passAtt>0,seuil:'passes',fr:'Efficacité des passes',nav:{fr:'Efficacité',en:'Efficiency'},en:'Pass efficiency',note:'eff'},
  {id:'i-p-vgs',bloc:'ind',famille:'passes',fam:'iPasses',tri:'vgs',filtre:p=>p.passAtt>0,fr:'Verges par la passe',nav:{fr:'Verges',en:'Yards'},en:'Passing yards'},
  {id:'i-p-tc',bloc:'ind',famille:'passes',fam:'iPasses',tri:'tc',filtre:p=>p.passTd>0,fr:'Touchés par la passe',nav:{fr:'Touchés',en:'TDs'},en:'Passing TDs'},
  {id:'i-p-pct',bloc:'ind',famille:'passes',fam:'iPasses',tri:'pct',filtre:p=>p.passAtt>0,seuil:'passes',fr:'% de passes complétées',nav:{fr:'% complétées',en:'Comp. pct'},en:'Pass comp. pct'},
  {id:'i-p-vt',bloc:'ind',famille:'passes',fam:'iPassesVT',tri:'vT',filtre:p=>p.passAtt>0,seuil:'passes',fr:'Verges par tentative',nav:{fr:'Verges/tentative',en:'Yards/att'},en:'Pass yds per att'},
  {id:'i-p-vc',bloc:'ind',famille:'passes',fam:'iPassesVC',tri:'vC',filtre:p=>p.passComp>0,seuil:'passes',fr:'Verges par passe complétée',nav:{fr:'Verges/complétée',en:'Yards/comp'},en:'Pass yds per comp'},
  {id:'i-p-int',bloc:'ind',famille:'passes',fam:'iEfficacite',tri:'int',sens:1,bris:'pt',filtre:p=>p.passAtt>0,seuil:'passes',fr:'Interceptions subies',nav:{fr:'Interceptions',en:'Interceptions'},en:'Pass interceptions'},

  {id:'i-r-recm',bloc:'ind',famille:'receptions',fam:'iReceptions',tri:'recM',bris:'vgsM',filtre:p=>p.rcvNo>0,fr:'Réceptions par match',nav:{fr:'Réc. par match',en:'Rec./game'},en:'Receptions per game'},
  {id:'i-r-vgs',bloc:'ind',famille:'receptions',fam:'iReceptions',tri:'vgs',filtre:p=>p.rcvNo>0,fr:'Verges sur réception',nav:{fr:'Verges',en:'Yards'},en:'Receiving yards'},
  {id:'i-r-tc',bloc:'ind',famille:'receptions',fam:'iReceptions',tri:'tc',bris:'vgsM',filtre:p=>p.rcvTd>0,fr:'Touchés sur réception',nav:{fr:'Touchés',en:'TDs'},en:'Receiving TDs'},
  {id:'i-r-vgsm',bloc:'ind',famille:'receptions',fam:'iReceptions',tri:'vgsM',filtre:p=>p.rcvNo>0,fr:'Verges sur réception par match',nav:{fr:'Verges/match',en:'Yards/game'},en:'Receiving yds/game'},
  {id:'i-r-moy',bloc:'ind',famille:'receptions',fam:'iReceptions',tri:'moy',filtre:p=>p.rcvNo>0,seuil:'receptions',fr:'Moyenne par réception',nav:{fr:'Verges/réception',en:'Yards/rec.'},en:'Yards per reception'},

  {id:'i-a-poly',bloc:'ind',famille:'poly',fam:'iPolyvalence',tri:'moyM',filtre:p=>cpPoly(p)!==0,fr:'Polyvalence',en:'All purpose',note:'poly'},
  {id:'i-a-tot',bloc:'ind',famille:'poly',fam:'iTotal',tri:'moyM',filtre:p=>p.rushAtt+p.passAtt>0,fr:'Attaque totale',en:'Total offense'},
  {id:'i-a-pts',bloc:'ind',famille:'poly',fam:'iPointage',tri:'ptsM',bris:'pts',filtre:p=>cpPts(p)>0,fr:'Pointage',en:'Scoring'},
  {id:'i-a-ptstc',bloc:'ind',famille:'poly',fam:'iPointageTc',tri:'tc',bris:'ptsM',filtre:p=>p.td>0,fr:'Pointage (touchés)',nav:{fr:'Pointage (TC)'},en:'Scoring (TDs)',note:'ptsTc'},
  {id:'i-a-ptsb',bloc:'ind',famille:'poly',fam:'iPointageBottes',tri:'pts',bris:'ptsM',filtre:p=>cpPtsBottes(p)>0,fr:'Pointage (bottés)',en:'Scoring (kick)'},

  {id:'i-d-plq',bloc:'ind',famille:'defense',fam:'iPlaques',tri:'moyM',bris:'totAst',filtre:p=>p.defTackua+p.defTacka>0,fr:'Plaqués',en:'Tackles (all positions)',nav:{en:'Tackles'},note:'pond'},
  {id:'i-d-pp',bloc:'ind',famille:'defense',fam:'iPertes',tri:'tot',bris:'vgs',filtre:p=>p.defTflua+p.defTfla>0,fr:'Plaqués pour pertes',en:'Tackles for loss',note:'demi'},
  {id:'i-d-sacs',bloc:'ind',famille:'defense',fam:'iSacs',tri:'tot',bris:'vgs',filtre:p=>p.defSackua+p.defSacka>0,fr:'Sacs',en:'Sacks',note:'demi'},
  {id:'i-d-pd',bloc:'ind',famille:'defense',fam:'iDefendues',tri:'tot',bris:'int',filtre:p=>p.defInt+p.defBrup>0,fr:'Passes défendues',en:'Passes defended'},
  {id:'i-d-int',bloc:'ind',famille:'defense',fam:'iInterceptions',tri:'no',bris:'vgs',filtre:p=>p.irNo>0,fr:'Interceptions',en:'Interceptions'},
  {id:'i-d-intv',bloc:'ind',famille:'defense',fam:'iInterceptions',tri:'vgs',bris:'no',filtre:p=>p.irNo>0,fr:'Retours d’interception — verges',nav:{fr:'Retours int. · verges',en:'Int. return yards'},en:'Interception return yards'},
  {id:'i-d-intm',bloc:'ind',famille:'defense',fam:'iInterceptions',tri:'moy',bris:'vgs',filtre:p=>p.irNo>0,fr:'Retours d’interception — moyenne',nav:{fr:'Retours int. · moy.',en:'Int. return avg'},en:'Interception return average'},
  {id:'i-d-ff',bloc:'ind',famille:'defense',fam:'iProvoques',tri:'no',filtre:p=>p.defFf>0,fr:'Échappés provoqués',en:'Forced fumbles'},
  {id:'i-d-fr',bloc:'ind',famille:'defense',fam:'iRecouvres',tri:'no',filtre:p=>p.defFr>0,fr:'Échappés recouvrés',en:'Fumbles recovered'},
  {id:'i-d-frv',bloc:'ind',famille:'defense',fam:'iRetoursEch',tri:'vgs',bris:'no',filtre:p=>p.defFr>0,fr:'Retours d’échappé — verges',nav:{fr:'Retours d’échappé',en:'Fumble returns'},en:'Fumble return yards'},

  {id:'i-b-deg',bloc:'ind',famille:'bottes',fam:'iDegagements',tri:'moy',bris:'vgs',filtre:p=>p.puntNo>0,seuil:'degagements',fr:'Dégagements',en:'Punting'},
  {id:'i-b-rdm',bloc:'ind',famille:'bottes',fam:'iRetoursDeg',tri:'moy',bris:'vgs',filtre:p=>p.prNo>0,seuil:'retoursDeg',fr:'Retours de dégagement — moyenne',nav:{fr:'Retours dég. · moy.',en:'Punt ret. avg'},en:'Punt return average'},
  {id:'i-b-rdv',bloc:'ind',famille:'bottes',fam:'iRetoursDeg',tri:'vgs',bris:'no',filtre:p=>p.prNo>0,fr:'Retours de dégagement — verges',nav:{fr:'Retours dég. · verges',en:'Punt ret. yards'},en:'Punt return yards'},
  {id:'i-b-rbm',bloc:'ind',famille:'bottes',fam:'iRetoursBot',tri:'moy',bris:'vgs',filtre:p=>p.krNo>0,seuil:'retoursBot',fr:'Retours de botté — moyenne',nav:{fr:'Retours botté · moy.',en:'Kick ret. avg'},en:'Kick return average'},
  {id:'i-b-rbv',bloc:'ind',famille:'bottes',fam:'iRetoursBot',tri:'vgs',bris:'no',filtre:p=>p.krNo>0,fr:'Retours de botté — verges',nav:{fr:'Retours botté · verges',en:'Kick ret. yards'},en:'Kick return yards'},
  {id:'i-b-pl',bloc:'ind',famille:'bottes',fam:'iPlacements',tri:'rM',bris:'pct',filtre:p=>p.fgAtt>0,fr:'Placements',en:'Field goals'},
  {id:'i-b-plpct',bloc:'ind',famille:'bottes',fam:'iPlacements',tri:'pct',bris:'rM',filtre:p=>p.fgAtt>0,seuil:'placements',fr:'% de placements',en:'Field goal pct'},
  {id:'i-b-conv',bloc:'ind',famille:'bottes',fam:'iConvertis',tri:'pct',bris:'rtN',filtre:p=>p.patAtt>0,fr:'Convertis',en:'PAT kicking'},
];
// Départage des convertis : à pourcentage égal, le plus de réussites d'abord.
CP_FAM.iConvertis.push({k:'rtN',v:p=>p.patMade,cache:true});

// --- Familles de la barre de navigation ----------------------------------------
// Une famille = un bouton de la barre collante ; la page ne rend que la famille
// choisie, les autres ne sont pas dans le DOM. L'ordre d'affichage est celui de
// ces listes et la première famille est celle de l'ouverture de l'onglet.
// Chaque catégorie de CP_CATS porte la clé « famille » (identifiant ci-dessous).
const CP_FAMILLES={
  eq:[
    {id:'attaque',fr:'ATTAQUE',en:'OFFENSE'},
    {id:'defense',fr:'DÉFENSE',en:'DEFENSE'},
    {id:'essais',fr:'ESSAIS & POSSESSION',en:'DOWNS & POSSESSION'},
    {id:'penalites',fr:'PÉNALITÉS & REVIREMENTS',en:'PENALTIES & TURNOVERS'},
    {id:'bottes',fr:'BOTTÉS',en:'KICKING'},
    {id:'retours',fr:'RETOURS',en:'RETURNS'},
    {id:'divers',fr:'DIVERS',en:'MISC'},
    {id:'etendu',fr:'ÉTENDU',en:'EXTENDED'},
  ],
  ind:[
    {id:'course',fr:'COURSE',en:'RUSHING'},
    {id:'passes',fr:'PASSES',en:'PASSING'},
    {id:'receptions',fr:'RÉCEPTIONS',en:'RECEIVING'},
    {id:'poly',fr:'POLYVALENCE & POINTAGE',en:'ALL-PURPOSE & SCORING'},
    {id:'defense',fr:'DÉFENSE',en:'DEFENSE'},
    {id:'bottes',fr:'BOTTÉS',en:'KICKING'},
  ],
};
// Liste plate des catégories d'une vue, dans l'ordre d'affichage. LE SEUL
// endroit qui décide quelles catégories appartiennent à quelle vue : un futur
// champ de recherche toutes familles confondues partira d'ici.
function cpCategories(vue){
  return CP_CATS.filter(c=>vue==='ind'?c.bloc==='ind':c.bloc!=='ind');
}
// Familles d'une vue, chacune avec ses catégories (ordre de CP_CATS).
function cpFamilles(vue){
  const cats=cpCategories(vue);
  return CP_FAMILLES[vue==='ind'?'ind':'eq'].map(f=>({...f,cats:cats.filter(c=>c.famille===f.id)}));
}
// Identifiant de famille valide pour la vue : celui reçu s'il existe, sinon la
// première famille (valeur inconnue en sessionStorage, changement de vue).
function cpFamilleValide(vue,id){
  const fams=CP_FAMILLES[vue==='ind'?'ind':'eq'];
  return fams.some(f=>f.id===id)?id:fams[0].id;
}

// --- Classement ----------------------------------------------------------------
// Colonne de moyenne par match d'une famille, utilisée pour départager par défaut.
const CP_PAR_MATCH=['moyM','vgsM','ptsM','recM','parM','rM'];

// Trie les lignes d'une catégorie et pose les rangs. ligne = {nom, tm, a:[args de v]}.
// Tri sur la valeur brute ; égalité de rang sur la valeur AFFICHÉE (3,875 et
// 3,857 s'affichent tous deux 3,9 et partagent le rang, comme au rapport).
function cpClasse(cat,lignes){
  const fam=CP_FAM[cat.fam];
  const col=k=>fam.find(c=>c.k===k);
  const cTri=col(cat.tri),sens=cat.sens||-1;
  const cBris=col(cat.bris)||fam.find(c=>CP_PAR_MATCH.includes(c.k)&&c.k!==cat.tri);
  const sensBris=cat.brisSens||(cat.bris?-1:sens);
  const num=(c,l)=>{const v=c.v(...l.a);return typeof v==='number'&&isFinite(v)?v:null;};
  const classees=[],sans=[];
  lignes.forEach(l=>{l.cle=num(cTri,l);(l.cle===null?sans:classees).push(l);});
  classees.sort((x,y)=>{
    if(x.cle!==y.cle)return sens*(x.cle-y.cle);
    if(cBris){const bx=num(cBris,x),by=num(cBris,y);if(bx!==by)return sensBris*((bx??-Infinity)-(by??-Infinity));}
    return x.nom.localeCompare(y.nom,'fr');
  });
  sans.sort((x,y)=>x.nom.localeCompare(y.nom,'fr'));
  let rang=0,precedent=null;
  classees.forEach((l,i)=>{
    const aff=cpFmt(l.cle,cTri.f);
    if(aff!==precedent){rang=i+1;precedent=aff;l.rangAff=rang+'.';}else l.rangAff='';
    l.rang=rang;
  });
  // Sans valeur de tri (aucune tentative, aucun match) : en bas, sans rang.
  sans.forEach(l=>{l.rang=0;l.rangAff='';});
  return {fam,cTri,classees,sans};
}

// Lignes d'équipe : TOUTES les équipes de la configuration, même sans match joué.
function cpLignesEquipes(ag,equipes){
  const jouees=(ag&&ag.teams)||[];
  const ref=jouees.find(t=>t.pour);
  const zero=()=>{const z={};if(ref)Object.keys(ref.pour).forEach(k=>{z[k]=0;});return z;};
  const liste=(equipes&&equipes.length)?equipes.map(e=>e.id):jouees.map(t=>t.id);
  return liste.map(id=>{
    const t=jouees.find(x=>id3(x.id)===id3(id))||{gp:0,pour:zero(),contre:zero(),assistDom:0,mDom:0};
    return {nom:villeEquipe(equipes,id,t.name),tm:'',t};
  });
}

function cpSeuilAtteint(cat,p){
  if(!cat.seuil)return true;
  const s=CP_SEUILS[cat.seuil];
  return (p[s.champ]||0)>=s.parMatch*(p.teamGp||0);
}

// --- Rendu ---------------------------------------------------------------------
function cpTableau(cat,lignes,o){
  const L=o.lib,fr=o.lang==='fr';
  const {fam,cTri,classees,sans}=cpClasse(cat,lignes);
  const montre=cat.montre||cat.tri; // colonne mise en évidence (R-T pour un tri caché)
  const cols=fam.filter(c=>!c.cache);
  const toutes=(cat.bloc==='ind'?classees.slice(0,CP_TOP):[...classees,...sans]);
  const entete=`<th></th><th class="l">${cpEsc(cat.bloc==='ind'?L.joueur:L.equipe)}</th>`+
    cols.map(c=>`<th>${cpEsc(L.cols[c.lib||c.k]||c.k)}</th>`).join('');
  const corps=toutes.map(l=>{
    const tds=cols.map(c=>`<td${c.k===montre?' class="key"':''}>${cpEsc(cpFmt(c.v(...l.a),c.f))}</td>`).join('');
    const tm=l.tm?`<span class="tm">${cpEsc(l.tm)}</span>`:'';
    return `<tr${l.rang===1?' class="top1"':''}><td class="rk">${l.rangAff}</td><td class="nm">${cpEsc(l.nom)}${tm}</td>${tds}</tr>`;
  }).join('');
  const pieds=[];
  if(cat.seuil){
    const s=CP_SEUILS[cat.seuil];
    pieds.push(fr?`Min. ${locNum(s.parMatch)} ${s.fr} par match d’équipe`:`Min. ${s.parMatch} ${s.en} per team game`);
  }
  if(cat.note)pieds.push(CP_NOTES[cat.note][o.lang]);
  const titre=fr
    ?`<span class="mini-t">${cpEsc(cat.fr.toUpperCase())}</span><span class="mini-en">${cpEsc(cat.en.toUpperCase())}</span>`
    :`<span class="mini-t">${cpEsc(cat.en.toUpperCase())}</span>`;
  return `<div class="mini" id="cp-${cat.id}"><div class="mini-h">${titre}</div>`+
    (toutes.length
      ?`<div class="wrap"><table><thead><tr>${entete}</tr></thead><tbody>${corps}</tbody></table></div>`
      :`<div class="mini-vide">${cpEsc(L.aucune)}</div>`)+
    pieds.map(t=>`<div class="foot">${cpEsc(t)}</div>`).join('')+`</div>`;
}

// Mémoire du dernier rendu : ÉQUIPE ↔ INDIVIDUEL, changement de famille et
// FR ↔ EN ne reclassent rien tant que les agrégats (l'objet allData
// d'index.html) n'ont pas changé.
let cpMemo={src:null,html:{}};

// Point d'entrée. agregats = résultat de buildLeague (index.html) ;
// o = {equipes, lang, vue:'eq'|'ind', famille, lib:T[lang].compil}. Retourne le
// HTML de l'onglet : sélecteur de vue, barre de familles, titre de section et
// tableaux de la SEULE famille choisie. Une famille inconnue est remplacée par la première de la vue.
function renderCompilation(agregats,o){
  const vue=o.vue==='ind'?'ind':'eq';
  const famille=cpFamilleValide(vue,o.famille);
  if(cpMemo.src!==agregats)cpMemo={src:agregats,html:{}};
  const cleMemo=vue+'|'+o.lang+'|'+famille;
  if(cpMemo.html[cleMemo])return cpMemo.html[cleMemo];
  const L=o.lib,fr=o.lang==='fr';
  const seg=`<div class="seg-row"><div class="seg" role="group">`+
    `<button type="button" class="${vue==='eq'?'on':''}" onclick="choisirVueCompil('eq')">${cpEsc(L.segEq)}</button>`+
    `<button type="button" class="${vue==='ind'?'on':''}" onclick="choisirVueCompil('ind')">${cpEsc(L.segInd)}</button></div></div>`;
  const fams=cpFamilles(vue);
  const fam=fams.find(f=>f.id===famille);
  // La barre : les familles. De vrais boutons (aria-pressed) dans un groupe étiqueté.
  const ligne1=`<div class="cp-fam" role="group" aria-label="${cpEsc(L.famAria)}">`+
    fams.map(f=>`<button type="button" data-famille="${cpEsc(f.id)}" class="${f.id===famille?'on':''}" aria-pressed="${f.id===famille?'true':'false'}" onclick="choisirFamilleCompil('${cpEsc(f.id)}')">${cpEsc(f[o.lang])}</button>`).join('')+
    `</div>`;
  // Pas de second étage : les pastilles de catégories ont été retirées (une
  // famille tient en dix tableaux au plus, ÉTENDU mis à part).
  const barre=`<div class="cp-bar">${ligne1}</div>`;
  // Titre de section : la famille, avec son nom anglais en français (comme les
  // titres de tableaux) ; « 15 premiers » en individuel.
  const sub=[fr?fam.en:'',vue==='ind'?L.top15:''].filter(Boolean).join(' · ');
  const titre=`<div class="section-title sec-h" id="cp-sec">${cpEsc(fam[o.lang])}${sub?` <span class="sub">${cpEsc(sub)}</span>`:''}</div>`;
  let tableaux;
  if(vue==='eq'){
    const base=cpLignesEquipes(agregats,o.equipes);
    tableaux=fam.cats.map(c=>cpTableau(c,base.map(l=>{
      const s=c.cote==='contre'?l.t.contre:l.t.pour,ad=c.cote==='contre'?l.t.pour:l.t.contre;
      return {...l,a:[s,ad,l.t]};
    }),o));
  }else{
    const joueurs=(agregats&&agregats.players)||[];
    tableaux=fam.cats.map(c=>cpTableau(c,
      joueurs.filter(p=>c.filtre(p)&&cpSeuilAtteint(c,p)).map(p=>({nom:p.name,tm:id3(p.teamId),a:[p]})),o));
  }
  const html=`${seg}${barre}${titre}<div class="grid">${tableaux.join('')}</div>`;
  cpMemo.html[cleMemo]=html;
  return html;
}

// --- Défilement ----------------------------------------------------------------
// Défilement doux, sauf si l'utilisateur a demandé moins d'animations.
function cpComportement(){
  try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';}catch(e){return 'auto';}
}
// Mesure la hauteur bandeau + barre de familles et la pose en --cp-decal sur la
// racine de l'onglet : c'est le scroll-margin-top du titre de section, pour
// qu'un clic de famille arrête le titre juste sous la barre collante (dont la
// hauteur varie : une, deux ou trois rangées de boutons selon la largeur).
// À appeler après chaque rendu ; remesurée au redimensionnement.
function cpMesure(racine){
  if(!racine)return;
  if(!cpMesure.lie){
    cpMesure.lie=true;
    window.addEventListener('resize',()=>{
      clearTimeout(cpMesure.t);
      cpMesure.t=setTimeout(()=>cpMesure(cpMesure.racine),150);
    });
  }
  cpMesure.racine=racine;
  const barre=racine.querySelector('.cp-bar');
  if(!barre)return;
  const nav=document.querySelector('.topnav');
  const decal=(nav?nav.offsetHeight:0)+barre.offsetHeight;
  if(decal>0)racine.style.setProperty('--cp-decal',decal+'px');
}
