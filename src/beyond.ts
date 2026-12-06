// The comic Beyond (v0.7 §6). Very rarely a serious injury turns out to be a departure: the athlete
// "leaves this plane of existence". Seasons later they may come back as a Revenant, with the same
// name and memories, a little less body and a new ability. Every choice is a hash of the world seed
// and ids, never the world's dice, so the random stream of the simulation is unchanged.
import type { Match, Player, World } from './types';
import { EMPTY_STATS } from './types';
import { abilityPool, addStory, getTeam, positionRating } from './engine';
import { addLife, hashOf } from './legacy';
import { habilidad } from './i18n/es-mundo';
import { BEYOND_HEIR, BEYOND_NEMESIS, BEYOND_STORY, FATAL_EVENT, REVENANT_AWAY, REVENANT_HOME, REVENANT_NEMESIS, REVENANT_NICK, REVENANT_STORY } from './i18n/es-legado';

/** Only injuries this long can be a departure. */
export const FATAL_MIN_WEEKS = 5;
/** Chance, in thousandths, that such an injury is a departure (about 44 a season → under one departure). */
export const FATAL_PER_MILLE = 18;
/** At most this many departures a season, worldwide. */
export const MAX_DEPARTURES = 2;
/** Chance (in %) that someone in the Beyond ever comes back, and the shortest and longest stay. */
export const RETURN_CHANCE = 40;
export const BEYOND_MIN_SEASONS = 2;
export const BEYOND_MAX_SEASONS = 5;

/** The season a departed athlete is fated to come back in, or undefined if they stay. Fixed at departure. */
export function fatedReturn(w: World, p: Player): number | undefined {
  const b = p.beyond;
  if (!b) return undefined;
  if (hashOf(`${w.seed}:fate:${p.id}`) % 100 >= RETURN_CHANCE) return undefined;
  return b.season + BEYOND_MIN_SEASONS + (hashOf(`${w.seed}:wait:${p.id}`) % (BEYOND_MAX_SEASONS - BEYOND_MIN_SEASONS + 1));
}
const ROSTER = 15;

const pickBy = <T,>(options: readonly T[], key: string): T => options[hashOf(key) % options.length];

/** Departures that happened this season (pending or already gone). */
export function departuresIn(w: World, season: number): Player[] {
  return w.players.concat(w.retired).filter((p) => p.beyond?.season === season);
}

/**
 * Called by the match engine when a serious injury happens. Returns true when the injury is a
 * departure; the athlete then plays no more and leaves the world when the week closes.
 * A Revenant never leaves twice: they already know the way back.
 */
export function isFatal(w: World, m: Match, p: Player, weeks: number, minute: number): boolean {
  if (weeks < FATAL_MIN_WEEKS || p.beyond) return false;
  if (hashOf(`${w.seed}:fatal:${m.id}:${p.id}:${minute}`) % 1000 >= FATAL_PER_MILLE) return false;
  if (departuresIn(w, w.season).length >= MAX_DEPARTURES) return false;
  const rivalId = m.home === p.teamId ? m.away : m.home;
  p.beyond = { season: w.season, week: w.week, teamId: p.teamId, matchId: m.id, rivalId };
  return true;
}

/** The match event text for a departure. */
export const fatalText = FATAL_EVENT;

const activeNemesis = (w: World, p: Player) => {
  const line = w.storylines.find((l) => l.kind === 'nemesis' && l.subjects.slice(0, 2).includes(p.id));
  const other = line?.subjects.slice(0, 2).find((x) => x !== p.id);
  return other ? w.players.find((q) => q.id === other && !q.beyond?.gone) : undefined;
};

/**
 * Called after the week's matches: everyone who left this plane goes to the Beyond. They are
 * listed with the retired (so their page, records and heirs keep working) but not voted for the Hall.
 */
export function processDepartures(w: World) {
  const leaving = w.players.filter((p) => p.beyond && !p.beyond.gone);
  for (const p of leaving) {
    const b = p.beyond!;
    b.gone = true;
    p.retired = true;
    p.retiredSeason = w.season;
    p.injury = 0;
    p.seasons++; // the season of the departure counts as played
    (p.history ??= []).push({ season: w.season, teamId: p.teamId, games: p.stats.games, breaches: p.stats.breaches, tackles: p.stats.tackles, interceptions: p.stats.interceptions, rating: p.rating });
    p.stats = EMPTY_STATS();
    addLife(w, p, 'beyond', { ref: b.rivalId });
    const team = getTeam(w, p.teamId);
    team.roster = team.roster.filter((id) => id !== p.id);
    w.players = w.players.filter((x) => x.id !== p.id);
    w.retired.push(p);
    const rival = w.teams.find((t) => t.id === b.rivalId);
    let body = pickBy(BEYOND_STORY, `${w.seed}:beyond:${p.id}`)({ name: p.name, club: team.name, rival: rival?.name ?? '—', seasons: p.seasons });
    const nemesis = activeNemesis(w, p);
    if (nemesis) body += ` ${BEYOND_NEMESIS(nemesis.name)}`;
    const heir = w.players.find((q) => q.lineage?.ancestorId === p.id);
    if (heir) body += ` ${BEYOND_HEIR(heir.name)}`;
    const story = addStory(w, 'milestone', `${p.name.toUpperCase()} ABANDONA ESTE PLANO DE EXISTENCIA`, body, team.id, p.id, b.matchId, 5);
    story.badge = 'BEYOND';
  }
}

/** Physical attributes a return costs, and what the other side teaches. */
const LOST = ['strength', 'speed', 'agility', 'endurance'] as const;

/**
 * Called in the offseason, after retirements and before rookies arrive: someone who has spent at
 * least two seasons in the Beyond may come back (if fate says so, and only one each offseason). Their club of origin has priority; if it has no
 * room, the emptiest club takes them. Returns the athletes who came back.
 */
export function returnFromBeyond(w: World): Player[] {
  const back: Player[] = [];
  for (const p of [...w.retired]) {
    const b = p.beyond;
    if (!b?.gone || b.returnSeason || back.length) continue; // one return per offseason at most
    const fate = fatedReturn(w, p);
    if (fate === undefined || w.season < fate) continue;
    const origin = w.teams.find((t) => t.id === b.teamId);
    const home = origin && origin.roster.length < ROSTER;
    const club = home ? origin : [...w.teams].filter((t) => t.roster.length < ROSTER).sort((x, y) => x.roster.length - y.roster.length || hashOf(`${p.id}:${x.id}`) - hashOf(`${p.id}:${y.id}`))[0];
    if (!club) continue;
    // The body pays for the trip; the mind comes back sharper.
    for (const key of LOST) p.attrs[key] = Math.max(13, p.attrs[key] - (6 + (hashOf(`${p.id}:lost:${key}`) % 7)));
    p.attrs.arcana = Math.min(99, p.attrs.arcana + 10);
    p.attrs.composure = Math.min(99, p.attrs.composure + 5);
    p.rating = positionRating(p.attrs, p.role);
    const pool = abilityPool(p.rarity).filter((a) => a !== p.ability);
    if (pool.length) p.ability = pool[hashOf(`${w.seed}:revenant:${p.id}`) % pool.length];
    p.nickname = p.nickname ? `${p.nickname}, ${REVENANT_NICK}` : REVENANT_NICK;
    p.retired = false;
    p.retiredSeason = undefined;
    p.injury = 0;
    p.stats = EMPTY_STATS();
    p.teamId = club.id;
    b.returnSeason = w.season + 1;
    w.retired = w.retired.filter((x) => x.id !== p.id);
    w.players.push(p);
    club.roster.push(p.id);
    // The return opens the next season of their life.
    (p.life ??= []).push({ season: w.season + 1, week: 0, kind: 'revenant', ref: club.id });
    // An old feud wakes up with them.
    const feud = w.storylines.find((l) => l.kind === 'nemesis' && l.subjects.slice(0, 2).includes(p.id));
    const rivalId = feud?.subjects.slice(0, 2).find((x) => x !== p.id);
    const rival = rivalId ? w.players.find((q) => q.id === rivalId) : undefined;
    if (feud && rival) { feud.status = 'active'; feud.lastSeason = w.season; }
    let body = pickBy(REVENANT_STORY, `${w.seed}:revenant-story:${p.id}`)({ name: p.name, club: club.name, seasons: w.season - b.season, ability: habilidad(p.ability) });
    body += ` ${home ? REVENANT_HOME(club.name) : REVENANT_AWAY(origin?.name ?? '—')}`;
    if (rival) body += ` ${REVENANT_NEMESIS(rival.name)}`;
    const story = addStory(w, 'milestone', `${p.name.toUpperCase()} VUELVE DEL MÁS ALLÁ`, body, club.id, p.id, undefined, 5);
    story.badge = 'REVENANT';
    back.push(p);
  }
  return back;
}

/** Whether an athlete is in the Beyond right now. */
export const inBeyond = (p: Player) => !!p.beyond?.gone && !p.beyond.returnSeason;
