import type { World } from '../types';
import { stageOf } from '../game/context';
import { phaseStates, seasonPhases } from '../game/nextStep';
import { ES } from '../i18n/es';

/** The season at a glance: every phase, midseason events included, and a Book of Hours calendar of its 30 weeks. Lives in Torneos. */
export function SeasonCalendar({ world }: { world: World }) {
  const phases = seasonPhases(world);
  const states = phaseStates(world);
  const special = new Map(phases.filter((p) => p.midseason).map((p) => [p.week, p.label] as const));
  return (
    <section className="across season-calendar" aria-label={ES.headband.title}>
      <h2 className="page-head small">{ES.headband.title}</h2>
      <ol className="season-progress">
        {phases.map((p, i) => <li key={p.label} className={`${states[i] === 'done' ? 'is-done' : states[i] === 'now' ? 'is-now' : ''}${p.midseason ? ' is-midseason' : ''}`} aria-current={states[i] === 'now' ? 'step' : undefined}>{p.label}</li>)}
      </ol>
      <div className="calendar" aria-label={ES.headband.calendar(world.week, stageOf(world.week))}>
        <ol>
          {Array.from({ length: 30 }, (_, i) => {
            const wk = i + 1;
            const cls = wk < world.week ? 'is-past' : wk === world.week ? 'is-now' : '';
            const kind = special.has(wk) ? 'midseason' : wk <= 22 ? 'league' : wk <= 27 ? 'red-letter' : 'winter';
            const title = special.has(wk) ? `${ES.headband.weekTitle(wk)} · ${special.get(wk)}` : ES.headband.weekTitle(wk);
            return <li key={wk} className={`${cls} ${kind}`} title={title}><span>{wk === world.week ? wk : ''}</span></li>;
          })}
        </ol>
        <div className="calendar-key"><span>{ES.headband.keyLeague}</span><span className="gold">{ES.headband.keyMidseason}</span><span className="red">{ES.headband.keyFinals}</span><span>{ES.headband.keyWinter}</span></div>
      </div>
    </section>
  );
}
