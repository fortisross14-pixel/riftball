import type { World } from '../types';
import { stageOf } from '../game/context';
import { progressIndex } from '../game/nextStep';
import { ES } from '../i18n/es';

/** The season at a glance: the eight phases and a Book of Hours calendar of its 30 weeks. Lives in Torneos. */
export function SeasonCalendar({ world }: { world: World }) {
  const at = progressIndex(world);
  return (
    <section className="across season-calendar" aria-label={ES.headband.title}>
      <h2 className="page-head small">{ES.headband.title}</h2>
      <ol className="season-progress">
        {ES.progress.map((label, i) => <li key={label} className={i < at ? 'is-done' : i === at ? 'is-now' : ''} aria-current={i === at ? 'step' : undefined}>{label}</li>)}
      </ol>
      <div className="calendar" aria-label={ES.headband.calendar(world.week, stageOf(world.week))}>
        <ol>
          {Array.from({ length: 30 }, (_, i) => {
            const wk = i + 1;
            const cls = wk < world.week ? 'is-past' : wk === world.week ? 'is-now' : '';
            const kind = wk <= 22 ? 'league' : wk <= 27 ? 'red-letter' : 'winter';
            return <li key={wk} className={`${cls} ${kind}`} title={ES.headband.weekTitle(wk)}><span>{wk === world.week ? wk : ''}</span></li>;
          })}
        </ol>
        <div className="calendar-key"><span>{ES.headband.keyLeague}</span><span className="red">{ES.headband.keyFinals}</span><span>{ES.headband.keyWinter}</span></div>
      </div>
    </section>
  );
}
