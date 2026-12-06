// Timelines built from what the world keeps: an athlete's seasons with the moments of each one
// ("Vida de…"), and a club's league position season by season. Pure functions, tested for gaps.
import type { Player, SeasonLine, World } from '../types';
import { RECORD_STAT_ES } from '../i18n/es-mundo';
import { ES, awardName, countryName } from '../i18n/es';

export type LifeItem = { kind: 'debut' | 'transfer' | 'national' | 'world' | 'award' | 'record' | 'injury' | 'nickname' | 'decisive' | 'lineage' | 'nemesis' | 'retire' | 'hall' | 'beyond' | 'revenant'; text: string; ref?: string };
export type LifeSeason = { season: number; teamId: string; line?: SeasonLine; current: boolean; items: LifeItem[]; beyond?: boolean };

const nameOf = (w: World, id?: string) => (id ? w.players.find((p) => p.id === id)?.name ?? w.retired.find((p) => p.id === id)?.name : undefined);
const clubOf = (w: World, id?: string) => (id ? w.teams.find((t) => t.id === id)?.name : undefined) ?? '—';

/**
 * Every season of a career, from debut to now (or retirement), each with its club, its stat line
 * and its moments. A season with no recorded line (an old save) still gets a row, so there are no gaps.
 */
export function careerTimeline(w: World, p: Player): LifeSeason[] {
  const L = ES.life;
  const lines = new Map((p.history ?? []).map((h) => [h.season, h] as const));
  const first = Math.min(...[...lines.keys(), p.retired ? p.retiredSeason ?? w.season : w.season]);
  const last = p.retired ? p.retiredSeason ?? Math.max(first, ...lines.keys()) : w.season;
  const rows: LifeSeason[] = [];
  let club = lines.get(first)?.teamId ?? p.teamId;
  for (let season = first; season <= last; season++) {
    const current = !p.retired && season === w.season;
    const line = lines.get(season) ?? (current && p.stats.games ? { season, teamId: p.teamId, games: p.stats.games, breaches: p.stats.breaches, tackles: p.stats.tackles, interceptions: p.stats.interceptions, rating: p.rating } : undefined);
    // Seasons spent in the Beyond (v0.7 §6) keep their row, so a Revenant's life has no gaps.
    const b = p.beyond;
    if (b?.returnSeason && season > b.season && season < b.returnSeason && !line) {
      rows.push({ season, teamId: '', current, items: [{ kind: 'beyond', text: L.beyondRest }], beyond: true });
      continue;
    }
    const teamId = line?.teamId ?? (current ? p.teamId : club);
    const items: LifeItem[] = [];
    if (season === first) {
      items.push({ kind: 'debut', text: L.debut(clubOf(w, teamId)) });
    } else if (teamId !== club && !(b?.returnSeason === season)) items.push({ kind: 'transfer', text: L.transfer(clubOf(w, teamId)) });
    club = teamId;
    for (const t of w.trophies) {
      if (t.season !== season || t.teamId !== teamId) continue;
      if (t.competition === 'GRAND RIFT CHAMPIONSHIP') items.push({ kind: 'world', text: L.world });
      else if (t.competition.endsWith(' CHAMPIONS')) {
        const team = w.teams.find((x) => x.id === teamId);
        items.push({ kind: 'national', text: L.national(team ? countryName(team.region) : '') });
      }
    }
    for (const a of w.awards) if (a.season === season && a.playerId === p.id) items.push({ kind: 'award', text: awardName(a.award) });
    // Moments from before the debut (a rookie's lineage is announced in the offseason) open the first season.
    const inSeason = (e: { season: number }) => e.season === season || (season === first && e.season < first);
    for (const e of p.life ?? []) {
      if (!inSeason(e)) continue;
      if (e.kind === 'record') items.push({ kind: 'record', text: L.record(RECORD_STAT_ES[e.text as keyof typeof RECORD_STAT_ES] ?? e.text ?? '', e.n ?? 0, e.ref === 'career') });
      else if (e.kind === 'injury') items.push({ kind: 'injury', text: L.injury(e.n ?? 0) });
      else if (e.kind === 'nickname') items.push({ kind: 'nickname', text: L.nickname(e.text ?? '') });
      else if (e.kind === 'lineage') items.push({ kind: 'lineage', text: L.lineage(e.text === 'grandchild', nameOf(w, e.ref) ?? '?'), ref: e.ref });
      else if (e.kind === 'nemesis') items.push({ kind: 'nemesis', text: L.nemesis(nameOf(w, e.ref) ?? '?'), ref: e.ref });
      else if (e.kind === 'hall') items.push({ kind: 'hall', text: L.hall(e.n ?? 0) });
      else if (e.kind === 'beyond') items.push({ kind: 'beyond', text: L.beyond(clubOf(w, e.ref)) });
      else if (e.kind === 'revenant') items.push({ kind: 'revenant', text: L.revenant(clubOf(w, e.ref)) });
    }
    // Ultimates that decided games: one line per season, however many there were.
    const decisive = (p.life ?? []).filter((e) => inSeason(e) && e.kind === 'decisive');
    if (decisive.length === 1) items.push({ kind: 'decisive', text: L.decisive(clubOf(w, decisive[0].ref), decisive[0].text !== 'league') });
    else if (decisive.length > 1) items.push({ kind: 'decisive', text: L.decisiveMany(decisive.length, decisive.filter((e) => e.text !== 'league').length) });
    if (p.retired && season === last && !(p.beyond?.gone && !p.beyond.returnSeason)) {
      items.push({ kind: 'retire', text: L.retire(p.seasons) });
      // The vote follows the retirement in the story; old saves without a life entry still show it.
      if (p.hallVote && !items.some((i) => i.kind === 'hall') && p.hallVote.pct >= 60) items.push({ kind: 'hall', text: L.hall(p.hallVote.pct) });
    }
    // A return opens its season; the hall line and a departure close theirs.
    const order = (i: LifeItem) => (i.kind === 'revenant' ? -1 : i.kind === 'hall' || i.kind === 'beyond' ? 1 : 0);
    items.sort((x, y) => order(x) - order(y));
    rows.push({ season, teamId, line, current, items });
  }
  return rows;
}

export type ClubSeason = { season: number; pos: number; size: number; national: boolean; world: boolean };

/** A club's league position each archived season, with its titles. Seasons are consecutive. */
export function clubTimeline(w: World, teamId: string): ClubSeason[] {
  const team = w.teams.find((t) => t.id === teamId);
  if (!team) return [];
  const out: ClubSeason[] = [];
  for (const a of w.seasonArchive ?? []) {
    const table = a.standings.filter((x) => x.region === team.region).sort((x, y) => y.pts - x.pts || (y.pf - y.pa) - (x.pf - x.pa) || y.pf - x.pf || x.teamId.localeCompare(y.teamId));
    const pos = table.findIndex((x) => x.teamId === teamId) + 1;
    if (!pos) continue;
    const won = (c: (s: string) => boolean) => w.trophies.some((t) => t.season === a.season && t.teamId === teamId && c(t.competition));
    out.push({ season: a.season, pos, size: table.length, national: won((c) => c.endsWith(' CHAMPIONS')), world: won((c) => c === 'GRAND RIFT CHAMPIONSHIP') });
  }
  return out;
}
