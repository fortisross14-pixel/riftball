// Midseason events (v0.7 §7), inside the same 30 weeks: the Day of Stars at mid-league (week 11),
// the market deadline (week 15) and one cursed week (between 17 and 20). Choices are hashes of the
// world seed, never the world's dice; the exhibition matches themselves are simulated like any other.
import type { AllStarEvent, CursedWeek, Match, Player, Team, World } from './types';
import { EMPTY_RECORD, ROLES } from './types';
import { SEASON, addStory, getPlayer, sortedStandings, teamRoster } from './engine';
import { hashOf } from './legacy';
import { PAISES, rol } from './i18n/es-mundo';
import { pickLine } from './i18n/es-cronica';
import {
  ALLSTAR_RESULT, ALLSTAR_VOTE_STORY, CONTEST_STORY, CURSED_STORY, CURSED_TITLE, DEADLINE_REACTION, DEADLINE_STORY,
  SELECTION_COLOURS, selectionName, selectionNick,
} from './i18n/es-midseason';

const h = (w: World, tag: string) => hashOf(`${w.seed}:${w.season}:${tag}`);
const pickBy = <T,>(options: readonly T[], key: number): T => options[key % options.length];

/* ------------------------------------------------------------ cursed week */

export const CURSED_WEEKS = [17, 18, 19, 20] as const;
const CURSED_KINDS: CursedWeek['kind'][] = ['bloodmoon', 'strike', 'surge'];

/** Picks this season's cursed week and its kind. Called when the fixtures are drawn. */
export function planCursedWeek(w: World) {
  const list = (w.cursed ??= []);
  if (list.some((c) => c.season === w.season)) return;
  list.push({ season: w.season, week: CURSED_WEEKS[h(w, 'cursed-week') % CURSED_WEEKS.length], kind: CURSED_KINDS[h(w, 'cursed-kind') % CURSED_KINDS.length] });
  if (list.length > 30) list.splice(0, list.length - 30);
}

/** The cursed week of a season, if any. */
export const cursedOf = (w: World, season = w.season) => w.cursed?.find((c) => c.season === season);
/** The curse on the week a match is played, if any. */
export const curseOn = (w: World, m: Pick<Match, 'season' | 'week'>) => { const c = cursedOf(w, m.season); return c && c.week === m.week ? c.kind : undefined; };

function announceCurse(w: World) {
  const c = cursedOf(w);
  if (!c || c.week !== w.week) return;
  addStory(w, 'scandal', CURSED_TITLE[c.kind], CURSED_STORY[c.kind](c.week), undefined, undefined, undefined, 4);
}

/* ------------------------------------------------------------ the Day of Stars */

/** Athletes per selection: two of each position. */
const PER_ROLE = 2;
export const allStarsOf = (w: World, season = w.season) => w.allStars?.find((a) => a.season === season);
/** A selection by id, from any Day of Stars still kept. */
export const allStarTeam = (w: World, id: string): Team | undefined => {
  if (!w.allStars || !id.startsWith('as')) return undefined;
  for (const a of w.allStars) { const t = a.teams.find((x) => x.id === id); if (t) return t; }
  return undefined;
};

/** What the fans see in an athlete: fame, quality and this season's numbers. */
function appeal(p: Player): number {
  const s = p.stats;
  return p.fame * 0.8 + p.rating * 1.5 + s.mvp * 4 + s.breaches + s.interceptions * 2 + s.knockouts + s.tackles * 0.1 + s.ultimates * 2;
}

/** The fans vote, four selections are called up, the skills contest is held and two exhibitions are drawn. */
export function setupAllStars(w: World) {
  if (allStarsOf(w)) return;
  const event: AllStarEvent = { season: w.season, teams: [], votes: [], contest: [] };
  for (let r = 0; r < 4; r++) {
    const id = `as${w.season}-${r}`;
    const clubs = w.teams.filter((t) => t.region === r);
    const pool = clubs.flatMap((t) => teamRoster(w, t)).filter((p) => p.injury === 0 && !p.beyond);
    const voted = pool.map((p) => ({ p, votes: Math.round(appeal(p) * (900 + (hashOf(`${w.seed}:${w.season}:vote:${p.id}`) % 400))) })).sort((a, b) => b.votes - a.votes || a.p.id.localeCompare(b.p.id));
    const chosen: typeof voted = [];
    for (const role of ROLES) chosen.push(...voted.filter((v) => v.p.role === role).slice(0, PER_ROLE));
    chosen.sort((a, b) => b.votes - a.votes);
    // Copies, not the athletes themselves: whatever happens in an exhibition stays there.
    const cast = chosen.map(({ p }) => ({ ...structuredClone({ ...p, life: undefined, history: undefined }), teamId: id, injury: 0 } as Player));
    const best = [...clubs].sort((a, b) => b.fanbase - a.fanbase)[0];
    const team: Team = {
      id, artKey: '', name: selectionName(PAISES[r]), city: PAISES[r], nickname: selectionNick(PAISES[r]), initials: PAISES[r].slice(0, 3).toUpperCase(),
      region: r, division: 0, colors: SELECTION_COLOURS[r], philosophy: best?.philosophy ?? 'CLOCKWORK', power: 70, fanbase: 95, academy: 50, budget: 50,
      roster: cast.map((p) => p.id), record: EMPTY_RECORD(), historyTitles: 0, worldTitles: 0, rival: '', rivalHeat: 0, rivalRecord: { w: 0, d: 0, l: 0 }, form: [], cast,
    };
    event.teams.push(team);
    for (const v of chosen) event.votes.push({ playerId: v.p.id, selectionId: id, votes: v.votes });
    // The Gate Contest: each country sends its best kicker.
    const kicker = [...cast].sort((a, b) => kickPower(b) - kickPower(a))[0];
    if (kicker) event.contest.push({ playerId: kicker.id, region: r, score: Math.round((kickPower(kicker) * 0.9 + (hashOf(`${w.seed}:${w.season}:contest:${kicker.id}`) % 250) / 10) * 10) / 10 });
  }
  event.contest.sort((a, b) => b.score - a.score || a.region - b.region);
  // Two exhibitions; who plays whom rotates every season.
  const pairs = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]][w.season % 3];
  for (const [a, b] of pairs) {
    w.matches.push({ id: `m-as${w.season}-${a}${b}`, season: w.season, week: SEASON.ALL_STARS, home: event.teams[a].id, away: event.teams[b].id, homeScore: null, awayScore: null, phase: 'allstar', region: -1, events: [], seed: 1 + (h(w, `allstar-seed-${a}${b}`) % 99999999) });
  }
  (w.allStars ??= []).push(event);
  const top = [...event.votes].sort((a, b) => b.votes - a.votes)[0];
  const star = top && getPlayer(w, top.playerId);
  if (star) {
    const club = w.teams.find((t) => t.id === star.teamId);
    const region = club?.region ?? 0;
    addStory(w, 'roundup', 'LA AFICIÓN ELIGE A SUS ESTRELLAS', pickBy(ALLSTAR_VOTE_STORY, h(w, 'vote-story'))({ name: star.name, country: PAISES[region], votes: top.votes.toLocaleString('es-ES'), club: club?.name ?? '' }), club?.id, star.id, undefined, 4);
  }
}
const kickPower = (p: Player) => p.attrs.composure * 0.5 + p.attrs.passing * 0.3 + p.attrs.strength * 0.2;

/** After the Day of Stars: the results, the best of the day and the contest. Fame for the winners. */
function allStarsDone(w: World) {
  const event = allStarsOf(w);
  if (!event) return;
  for (const m of w.matches.filter((x) => x.season === w.season && x.phase === 'allstar' && x.homeScore !== null)) {
    const winner = event.teams.find((t) => t.id === m.winner), loser = event.teams.find((t) => t.id !== m.winner && (t.id === m.home || t.id === m.away));
    const mvp = m.mvpId ? getPlayer(w, m.mvpId) : undefined;
    if (!winner || !loser) continue;
    const score = m.winner === m.home ? `${m.homeScore}-${m.awayScore}` : `${m.awayScore}-${m.homeScore}`;
    addStory(w, 'roundup', `JORNADA DE ESTRELLAS: ${winner.nickname.toUpperCase()} ${score} ${loser.nickname.toUpperCase()}`, pickBy(ALLSTAR_RESULT, hashOf(m.id))({ winner: winner.name, loser: loser.name, score, mvp: mvp?.name ?? '—' }), undefined, mvp?.id, m.id, 3);
  }
  const [first, second] = event.contest;
  const champ = first && getPlayer(w, first.playerId);
  if (champ) {
    champ.fame += 3;
    const runner = second && getPlayer(w, second.playerId);
    addStory(w, 'milestone', `${champ.name.toUpperCase()} GANA EL CONCURSO DE PORTAZOS`, pickBy(CONTEST_STORY, h(w, 'contest-story'))({ name: champ.name, country: PAISES[first.region], score: first.score, second: runner?.name ?? '—' }), champ.teamId, champ.id, undefined, 3);
  }
}

/* ------------------------------------------------------------ market deadline */

export const deadlineOf = (w: World, season = w.season) => (w.deadline?.season === season ? w.deadline : undefined);

/** Two to four late deals: a contender buys from a club further down its table, straight swap of the same position. */
export function runDeadline(w: World) {
  if (deadlineOf(w)) return;
  const log = { season: w.season, deals: [] as { playerId: string; backId: string; from: string; to: string }[] };
  w.deadline = log;
  const count = 2 + (h(w, 'deadline-count') % 3);
  const moved = new Set<string>();
  for (let i = 0; i < count * 3 && log.deals.length < count; i++) {
    const region = h(w, `deadline-region-${i}`) % 4;
    const table = sortedStandings(w, region, 0);
    const buyer = table[h(w, `deadline-buyer-${i}`) % 3];
    const sellers = table.slice(6).filter((t) => !log.deals.some((d) => d.from === t.id || d.to === t.id));
    const seller = sellers.length ? sellers[h(w, `deadline-seller-${i}`) % sellers.length] : undefined;
    if (!buyer || !seller || log.deals.some((d) => d.to === buyer.id || d.from === buyer.id)) continue;
    // The position where the seller's best most outshines the buyer's weakest.
    let deal: { star: Player; back: Player; gain: number } | undefined;
    for (const role of ROLES) {
      const star = teamRoster(w, seller).filter((p) => p.role === role && !p.beyond && !moved.has(p.id)).sort((a, b) => b.rating - a.rating)[0];
      const back = teamRoster(w, buyer).filter((p) => p.role === role && !p.beyond && !moved.has(p.id)).sort((a, b) => a.rating - b.rating)[0];
      if (star && back && star.rating - back.rating > (deal?.gain ?? 0)) deal = { star, back, gain: star.rating - back.rating };
    }
    if (!deal) continue;
    const { star, back } = deal;
    seller.roster = seller.roster.filter((id) => id !== star.id).concat(back.id);
    buyer.roster = buyer.roster.filter((id) => id !== back.id).concat(star.id);
    star.teamId = buyer.id; back.teamId = seller.id;
    moved.add(star.id); moved.add(back.id);
    log.deals.push({ playerId: star.id, backId: back.id, from: seller.id, to: buyer.id });
    const body = `${pickBy(DEADLINE_STORY, hashOf(`${w.seed}:deadline:${star.id}`))({ name: star.name, from: seller.name, to: buyer.name, back: back.name, role: rol(star.role) })} ${pickBy(DEADLINE_REACTION, hashOf(`${w.seed}:reaction:${star.id}`))(seller.name)}`;
    addStory(w, 'transfer', `CIERRE DE MERCADO: ${star.name.toUpperCase()} SE VA A ${buyer.nickname.toUpperCase()}`, body, buyer.id, star.id, undefined, 4);
  }
}

/* ------------------------------------------------------------ hooks */

/** Called by the engine as the world enters a new week (only once per week). */
export function midseasonEnterWeek(w: World) {
  if (w.week === SEASON.ALL_STARS) setupAllStars(w);
  if (w.week === SEASON.DEADLINE) runDeadline(w);
  announceCurse(w);
}

/** Called by the engine after a week's matches. */
export function midseasonAfterWeek(w: World, week: number) {
  if (week === SEASON.ALL_STARS) allStarsDone(w);
}

/** Called in the offseason: only the selections whose matches are still kept stay. */
export function midseasonOffseason(w: World) {
  if (w.allStars) w.allStars = w.allStars.filter((a) => a.season >= w.season - 2);
}
