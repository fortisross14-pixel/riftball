// Stories with memory (v0.7 §5): the Hall of Fame vote, lineages of retired greats, close enemies
// and anniversaries, plus the life events an athlete keeps. Every choice here is a hash of the
// world seed and ids, never the world's dice, so the simulation itself is unchanged.
import type { LifeEvent, Match, Player, Story, StoryBadge, Storyline, World } from './types';
import { SEASON, addStory, getPlayer, getTeam } from './engine';
import { RECORD_STAT_ES, rol } from './i18n/es-mundo';
import { ANNIV_FINAL, ANNIV_LEGEND, ANNIV_RECORD, LINEAGE_STORY, LINEAGE_SUCCESS, NEMESIS_AGAIN, NEMESIS_STORY, VOTER_IN, VOTER_OUT, YEARS_WORD } from './i18n/es-legado';

/** FNV-1a: a stable 32-bit hash. */
export function hashOf(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12;
  return h >>> 0;
}
const pickBy = <T,>(options: readonly T[], key: string): T => options[hashOf(key) % options.length];

function badge(story: Story, b: StoryBadge, line?: Storyline) { story.badge = b; if (line) story.storylineId = line.id; return story; }
function storyline(w: World, id: string, kind: Storyline['kind'], subjects: string[], memory: string, data: Storyline['data'] = {}): Storyline {
  let line = w.storylines.find((s) => s.id === id);
  if (!line) { line = { id, kind, subjects, startSeason: w.season, lastSeason: w.season, status: 'active', memory, data: { ...data } }; w.storylines.push(line); }
  else { line.lastSeason = w.season; Object.assign(line.data, data); }
  return line;
}

/* ------------------------------------------------------------ life events */

const MAX_LIFE = 40;
/** Records a moment in an athlete's life (kept with the athlete, unlike news, which fades). */
export function addLife(w: World, p: Player, kind: LifeEvent['kind'], extra: Omit<LifeEvent, 'season' | 'week' | 'kind'> = {}) {
  const life = (p.life ??= []);
  life.push({ season: w.season, week: w.week, kind, ...extra });
  if (life.length > MAX_LIFE) life.splice(0, life.length - MAX_LIFE);
}

/** The surname: everything after the given name ("Lázaro el Tardío" → "el Tardío"). */
export const surnameOf = (name: string) => name.slice(name.indexOf(' ') + 1);
export const givenNameOf = (name: string) => name.split(' ')[0];

/* ------------------------------------------------------------ Hall of Fame */

export const HALL_BAR = 75;

/** How productive a career was against what a great at each position piles up (1 = a great). */
function careerOutput(p: Player): number {
  const c = p.career;
  return Math.max(c.breaches / 60, c.tackles / 420, c.interceptions / 40, c.knockouts / 45, c.passingYards / 9000, c.rushingYards / 9000, c.blocks / 260);
}

/**
 * The electors' vote for a retiring athlete, in %, or undefined when they are not on the ballot.
 * Fame, world titles, career output and awards decide it, with a little electoral whim.
 */
export function hallVote(w: World, p: Player): number | undefined {
  const awards = w.awards.filter((a) => a.playerId === p.id).length;
  const output = careerOutput(p);
  if (p.fame < 35 && p.championships < 1 && awards < 1 && output < 0.6) return undefined;
  const score = 0.32 * Math.min(1, p.fame / 100) + 0.22 * Math.min(1, p.championships / 2) + 0.26 * Math.min(1, output) + 0.2 * Math.min(1, awards / 3);
  const whim = (hashOf(`${w.seed}:hall:${p.id}`) % 13) - 6;
  return Math.max(1, Math.min(99, Math.round(score * 100 + 8 + whim)));
}

export type HallResult = { pct: number; inducted: boolean; quote: string };
/** Holds the vote for a retiring athlete and records it. The story is written by the caller. */
export function holdHallVote(w: World, p: Player): HallResult | undefined {
  const pct = hallVote(w, p);
  if (pct === undefined) { p.hallOfLegends = false; return undefined; }
  const inducted = pct >= HALL_BAR;
  p.hallVote = { season: w.season, pct };
  p.hallOfLegends = inducted;
  const ctx = { name: p.name, pct, seasons: p.seasons, titles: p.championships };
  const quote = pickBy(inducted ? VOTER_IN : VOTER_OUT, `${w.seed}:voter:${p.id}`)(ctx);
  if (inducted || pct >= 60) addLife(w, p, 'hall', { n: pct });
  return { pct, inducted, quote };
}

/** The voters' quote for an athlete's vote, for the Salón de la Fama page. */
export function voterQuote(w: World, p: Player): string {
  const v = p.hallVote;
  if (!v) return '';
  return pickBy(v.pct >= HALL_BAR ? VOTER_IN : VOTER_OUT, `${w.seed}:voter:${p.id}`)({ name: p.name, pct: v.pct, seasons: p.seasons, titles: p.championships });
}

/** A near miss gets its own small story; an induction is told by the retirement story. */
export function nearMissStory(w: World, p: Player, r: HallResult) {
  if (r.inducted || r.pct < 60) return;
  badge(addStory(w, 'milestone', `${p.name.toUpperCase()} SE QUEDA A LAS PUERTAS DEL SALÓN DE LA FAMA (${r.pct} %)`, `Hacía falta un ${HALL_BAR} % de los votos y ${p.name} se queda en el ${r.pct} %. ${r.quote}`, p.teamId, p.id, undefined, 3), 'HALL OF FAME');
}

/* ------------------------------------------------------------ lineages */

const LINEAGE_CHANCE = 9; // % of rookies

/**
 * Some rookies are children or grandchildren of retired greats of their race. The rookie takes the
 * family surname and the Crónica tells the story. Returns the ancestor when it happens.
 */
export function maybeLineage(w: World, p: Player): Player | undefined {
  if (hashOf(`${w.seed}:lineage:${p.id}`) % 100 >= LINEAGE_CHANCE) return undefined;
  const heirs = new Map<string, number>();
  for (const q of w.players) if (q.lineage) heirs.set(q.lineage.ancestorId, (heirs.get(q.lineage.ancestorId) ?? 0) + 1);
  const pool = w.retired.filter((a) => a.race === p.race && (a.hallOfLegends || a.fame >= 55) && (heirs.get(a.id) ?? 0) < 2 && (a.retiredSeason ?? w.season) < w.season)
    .sort((a, b) => a.id.localeCompare(b.id));
  if (!pool.length) return undefined;
  const ancestor = pool[hashOf(`${w.seed}:ancestor:${p.id}`) % pool.length];
  const relation = ancestor.lineage || w.season - (ancestor.retiredSeason ?? w.season) >= 12 ? 'grandchild' : 'child';
  // Named after the family; a rookie who shares the great's given name is "II".
  const given = givenNameOf(p.name);
  p.name = given === givenNameOf(ancestor.name) ? `${ancestor.name} II` : `${given} ${surnameOf(ancestor.name)}`;
  p.lineage = { ancestorId: ancestor.id, relation };
  const team = getTeam(w, p.teamId);
  const rel = relation === 'child' ? 'hijo' : 'nieto';
  const line = storyline(w, `lineage:${p.id}`, 'lineage', [p.id, ancestor.id, p.teamId], `la llegada de ${p.name}, ${rel} de ${ancestor.name}`, { ancestor: ancestor.id });
  const story = addStory(w, 'prospect', `LA SANGRE DE ${ancestor.name.toUpperCase()} VUELVE AL CAMPO`, pickBy(LINEAGE_STORY, `${w.seed}:lin:${p.id}`)({ name: p.name, ancestor: ancestor.name, club: team.name, relation: rel, age: p.age, role: rol(p.role) }), team.id, p.id, undefined, 4);
  badge(story, 'LINEAGE', line);
  addLife(w, p, 'lineage', { ref: ancestor.id, text: relation });
  return ancestor;
}

/** At the gala: an heir who wins something turns the lineage into a saga of their own. */
function lineageSuccess(w: World) {
  for (const line of w.storylines) {
    if (line.kind !== 'lineage' || line.status !== 'active') continue;
    const heir = getPlayer(w, line.subjects[0]);
    const ancestor = getPlayer(w, line.subjects[1]);
    if (!heir || !ancestor) { line.status = 'resolved'; continue; }
    if (heir.retired) { line.status = 'resolved'; continue; }
    const award = w.awards.find((a) => a.playerId === heir.id && a.season === w.season);
    const crown = w.trophies.find((t) => t.season === w.season && t.teamId === heir.teamId && t.competition === 'GRAND RIFT CHAMPIONSHIP');
    const feat = crown ? 'ha ganado la Gran Final' : award ? 'se lleva un premio de la Gala' : heir.rating >= 86 ? `ya tiene una valoración de ${heir.rating}` : '';
    if (!feat) continue;
    line.status = 'resolved';
    line.memory = `la saga de los ${surnameOf(heir.name)}`;
    const story = addStory(w, 'milestone', `LA SAGA DE LOS ${surnameOf(heir.name).toUpperCase()} CONTINÚA`, pickBy(LINEAGE_SUCCESS, `${w.seed}:saga:${heir.id}`)({ name: heir.name, ancestor: ancestor.name, surname: surnameOf(heir.name), feat }), heir.teamId, heir.id, undefined, 4);
    badge(story, 'LINEAGE', line);
  }
}

/* ------------------------------------------------------------ close enemies */

export const NEMESIS_AT = 5;
const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

/** Counts knockouts and steals between the same two athletes; enough of them make close enemies. */
function duels(w: World, fixtures: Match[]) {
  const d = (w.duels ??= {});
  for (const m of fixtures) for (const e of m.events) {
    if (!e.playerId || !e.targetId || (e.kind !== 'knockout' && e.kind !== 'interception')) continue;
    const key = pairKey(e.playerId, e.targetId);
    const n = (d[key] = (d[key] ?? 0) + 1);
    if (n !== NEMESIS_AT && n !== NEMESIS_AT * 2 + 2) continue;
    const a = getPlayer(w, e.playerId), b = getPlayer(w, e.targetId);
    if (!a || !b || a.retired || b.retired || a.teamId === b.teamId) continue;
    const id = `nemesis:${key}`;
    const first = !w.storylines.some((s) => s.id === id);
    const line = storyline(w, id, 'nemesis', [a.id, b.id, a.teamId, b.teamId], `la guerra entre ${a.name} y ${b.name}`, { count: n });
    const ctx = { a: a.name, b: b.name, clubA: getTeam(w, a.teamId).nickname, clubB: getTeam(w, b.teamId).nickname, count: n };
    const story = first
      ? addStory(w, 'milestone', `ENEMIGOS ÍNTIMOS: ${a.name.toUpperCase()} CONTRA ${b.name.toUpperCase()}`, pickBy(NEMESIS_STORY, `${w.seed}:nem:${key}`)(ctx), a.teamId, a.id, m.id, 3)
      : addStory(w, 'milestone', `${a.name.toUpperCase()} Y ${b.name.toUpperCase()}, OTRA VEZ`, pickBy(NEMESIS_AGAIN, `${w.seed}:nem2:${key}`)(ctx), a.teamId, a.id, m.id, 3);
    badge(story, 'NEMESIS', line);
    if (first) { addLife(w, a, 'nemesis', { ref: b.id }); addLife(w, b, 'nemesis', { ref: a.id }); }
  }
}

/* ------------------------------------------------------------ anniversaries */

const ROUND_YEARS = [25, 20, 15, 10, 5];

function anniversaryOfFinal(w: World) {
  for (const years of ROUND_YEARS) {
    const season = w.season - years;
    if (season < 1) continue;
    const t = w.trophies.find((x) => x.season === season && x.competition === 'GRAND RIFT CHAMPIONSHIP');
    if (!t) continue;
    const club = w.teams.find((x) => x.id === t.teamId), runner = t.runnerUpId ? w.teams.find((x) => x.id === t.runnerUpId) : undefined;
    if (!club || !runner) continue;
    const m = w.matches.find((x) => x.season === season && x.phase === 'grand-final');
    const hero = m?.mvpId ? getPlayer(w, m.mvpId) : undefined;
    const score = m && m.homeScore !== null ? `${Math.max(m.homeScore, m.awayScore ?? 0)}–${Math.min(m.homeScore, m.awayScore ?? 0)}` : '—';
    const story = addStory(w, 'roundup', `HACE ${YEARS_WORD[years]} AÑOS: ${club.nickname.toUpperCase()}, CAMPEONES DEL MUNDO`, pickBy(ANNIV_FINAL, `${w.seed}:annf:${season}`)({ years, club: club.name, runner: runner.name, score, hero: hero?.name }), club.id, hero?.id, m?.id, 3);
    badge(story, 'ANNIVERSARY');
    return;
  }
}

function anniversaryOfGreats(w: World) {
  for (const years of ROUND_YEARS) {
    const season = w.season - years;
    if (season < 1) continue;
    const rec = w.records.find((r) => r.scope === 'season' && r.season === season);
    if (rec) {
      const story = addStory(w, 'milestone', `HACE ${YEARS_WORD[years]} AÑOS: EL RÉCORD DE ${rec.playerName.toUpperCase()}`, pickBy(ANNIV_RECORD, `${w.seed}:annr:${season}`)({ years, name: rec.playerName, label: RECORD_STAT_ES[rec.stat], value: rec.value }), rec.teamId, rec.playerId, undefined, 3);
      badge(story, 'ANNIVERSARY');
      return;
    }
    const legend = w.retired.filter((p) => p.hallOfLegends && p.retiredSeason === season).sort((a, b) => b.fame - a.fame)[0];
    if (legend) {
      const story = addStory(w, 'milestone', `HACE ${YEARS_WORD[years]} AÑOS SE RETIRABA ${legend.name.toUpperCase()}`, pickBy(ANNIV_LEGEND, `${w.seed}:annl:${season}`)({ years, name: legend.name, seasons: legend.seasons }), legend.teamId, legend.id, undefined, 3);
      badge(story, 'ANNIVERSARY');
      return;
    }
  }
}

/* ------------------------------------------------------------ hooks */

/** Called by the Chronicle after each week. */
export function legacyWeek(w: World, week: number, fixtures: Match[]) {
  duels(w, fixtures);
  if (week === 8) anniversaryOfFinal(w);
  if (week === 16) anniversaryOfGreats(w);
  if (week === SEASON.AWARDS) lineageSuccess(w);
}

/** Called in the offseason, after retirements: old grudges between retired athletes are forgotten. */
export function legacyOffseason(w: World) {
  const active = new Set(w.players.map((p) => p.id));
  // A feud or a lineage ends when its athlete retires.
  for (const line of w.storylines) {
    if (line.status !== 'active') continue;
    if (line.kind === 'nemesis' && (!active.has(line.subjects[0]) || !active.has(line.subjects[1]))) line.status = 'resolved';
    if (line.kind === 'lineage' && !active.has(line.subjects[0])) line.status = 'resolved';
  }
  const d = w.duels;
  if (!d) return;
  for (const key of Object.keys(d)) {
    const [a, b] = key.split('|');
    if (!active.has(a) || !active.has(b) || d[key] < 2) delete d[key];
  }
}
