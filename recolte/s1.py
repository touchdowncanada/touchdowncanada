"""Source S1 du RSEQ (football collégial) : API publique JSON de diffusion.

- Ligue : https://s1.rseq.ca/api/LeagueApi/GetLeagueDiffusion/?leagueId=…
  -> matchs (pré-saison, saison, séries), classement, totaux officiels par joueur.
- Match : https://s1.rseq.ca/api/GameApi/GetGameDiffusion/?gameId=…
  -> stats de chaque joueur (TeamFootballStats) et présences.
"""
from .commun import telecharger_json, slug, nom_propre

API = 'https://s1.rseq.ca/api'
DOC = 'https://diffusion.rseq.ca/Default.aspx?Type=Game&GameId='

# champ S1 -> clé du site
CHAMPS = {
    'QbPassCompleted': 'pa_c', 'QbPassAttemps': 'pa_a', 'QbPassYards': 'pa_y', 'QbPassTouchDowns': 'pa_td',
    'QbInterceptions': 'pa_int',
    'RbRuns': 'ru_a', 'RbYards': 'ru_y', 'RbTouchDowns': 'ru_td',
    'WrPassCompleted': 're_n', 'WrYards': 're_y', 'WrTouchDowns': 're_td',
    'DefSoloTackles': 'd_solo', 'DefAssistedTackles': 'd_ast', 'DefTotalTackles': 'd_tot', 'DefTacklesForLoss': 'd_tfl',
    'DefSacks': 'd_sk', 'DefInterceptions': 'd_int', 'DefBlockedPasses': 'd_pd', 'DefTouchDowns': 'd_td',
    'PuntAttemps': 'p_n', 'PuntYards': 'p_y', 'KickOffAttemps': 'ko_n', 'KickOffYards': 'ko_y',
    'PKicks3PtsMade': 'k_fgm', 'PKicks3PtsAttemps': 'k_fga', 'PKicksPATMade': 'k_patm', 'PKicksSimples': 'k_s',
    'PuntReturnAttemps': 'pr_n', 'PuntReturnYards': 'pr_y', 'PuntReturnTouchDowns': 'pr_td',
    'KoffReturnAttemps': 'kr_n', 'KoffReturnYards': 'kr_y', 'KoffReturnTouchDowns': 'kr_td',
}
PHASES = (('PreSeasonGames', 'pre'), ('RegularSeasonGames', 'reg'), ('PostSeasonGames', 'po'),
          ('ConferenceChampionshipGames', 'po'), ('ChampionshipGames', 'po'))


def ligne_stats(row):
    """Ligne S1 -> {clé: valeur} sans les zéros ; 7.0 devient 7."""
    s = {}
    for champ, cle in CHAMPS.items():
        v = row.get(champ) or 0
        if isinstance(v, float) and v == int(v):
            v = int(v)
        if v:
            s[cle] = v
    return s


def ligue(league_id):
    return telecharger_json(f'{API}/LeagueApi/GetLeagueDiffusion/?leagueId={league_id}')


def feuille(game_id):
    return telecharger_json(f'{API}/GameApi/GetGameDiffusion/?gameId={game_id}')


def matchs_de_ligue(L):
    """Liste des matchs d'une ligue : dict simple par match (joué ou non)."""
    out = []
    for cle, ph in PHASES:
        for g in L.get(cle) or []:
            out.append({
                'gid': g['GameId'], 'ph': ph, 'd': (g.get('GameDate') or '')[:10],
                'v': g['VisitingTeamId'], 'h': g['HomeTeamId'],
                'vn': g.get('VisitingTeamName'), 'hn': g.get('HomeTeamName'),
                'vs': g.get('VisitingTeamScore'), 'hs': g.get('HomeTeamScore'),
                'po': (g.get('DescriptionFr') or '').strip() if ph == 'po' else '',
                'site': g.get('SportFacilityDescription') or '',
                'stats': bool(g.get('IsUsedForStatistics')),
                'publie': bool(g.get('IsReleased')),
                'semaine': g.get('WeekNumber') or 0,
            })
    return out


def joue(m):
    """Un match est joué quand il a un pointage (0-0 n'existe pas au football)."""
    return (m['vs'] or 0) + (m['hs'] or 0) > 0


def totaux_officiels(L):
    """{AthleteId: {'team': TeamId, 'nom':…, 'no':…, 'gp':…, 's': {stats}}} tels que publiés par la ligue."""
    out = {}
    for r in L.get('LeagueFootballStats') or []:
        out[r['AthleteId']] = {'team': r['TeamId'], 'nom': nom_propre(r.get('AthleteFirstName'), r.get('AthleteLastName')),
                               'no': r.get('Number'), 'gp': r.get('GamesPlayed') or 0, 's': ligne_stats(r)}
    return out


class Joueurs:
    """Attribue un identifiant stable de site à chaque athlète S1 (équipe + nom, comme en 2026).
    `connus` : {AthleteId: id} mémorisé d'une récolte à l'autre."""

    def __init__(self, connus=None):
        self.par_athlete = dict(connus or {})
        self.pris = set(self.par_athlete.values())

    def id(self, athlete_id, equipe, nom):
        if athlete_id in self.par_athlete:
            return self.par_athlete[athlete_id]
        base = f'{equipe}-{slug(nom)}'
        pid, n = base, 2
        while pid in self.pris:            # homonyme dans la même équipe : suffixe -2, -3…
            pid, n = f'{base}-{n}', n + 1
        self.par_athlete[athlete_id] = pid
        self.pris.add(pid)
        return pid


def convertir_feuille(F, equipes, joueurs, m):
    """Feuille S1 -> (boîte au format du site, présences {pid: (no, nom, equipe)})."""
    L, pres = {}, {}
    for cote, tid in (('VisitingTeam', m['v']), ('HomeTeam', m['h'])):
        eq = equipes[tid]
        rows = []
        for r in F.get(cote + 'FootballStats') or []:
            s = ligne_stats(r)
            if not s:
                continue
            nom = nom_propre(r.get('AthleteFirstName'), r.get('AthleteLastName'))
            pid = joueurs.id(r['AthleteId'], eq, nom)
            rows.append([pid, nom, s])
        L[eq] = rows
        for p in F.get(cote + 'Presence') or []:
            if p.get('IsPresent'):
                nom = nom_propre(p.get('FirstName'), p.get('LastName'))
                pid = joueurs.id(p['AthleteId'], eq, nom)
                pres[pid] = (p.get('Number'), nom, eq)
        for pid, nom, s in rows:
            pres.setdefault(pid, (None, nom, eq))
    boite = {'src': 'rseq-c', 'q': [], 'sc': [], 'ts': [], 'L': L, 'doc': DOC + m['gid']}
    return boite, pres


def id_match(gid):
    return 'rseqc-' + gid[:8]
