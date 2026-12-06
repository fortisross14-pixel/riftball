import { useRef } from 'react';
import { nfmt, useGame } from '../game/context';
import { exportSave } from '../storage';
import { ES } from '../i18n/es';
import { pageTurnAllowed, useMotionPrefs, usePageTurn } from '../ui/prefs';
import { playCue, useSoundSettings, type SoundSettings } from '../audio';

const T = ES.settings;

export function Colophon() {
  const { world: w, go, locked, importFile, newUniverse } = useGame();
  const input = useRef<HTMLInputElement>(null);
  const [pageTurn, setPageTurn] = usePageTurn();
  const [motion, setMotion] = useMotionPrefs();
  const games = w.totalGames ?? w.matches.filter((m) => m.homeScore !== null).length;
  return (
    <div className="spread colophon">
      <section className="page verso">
        <h1 className="folio-title">{T.title}</h1>
        <p className="folio-sub">{T.sub}</p>
        <dl className="colophon-facts">
          <div><dt>{T.seed}</dt><dd>{w.seed}</dd></div>
          <div><dt>{T.season}</dt><dd>{w.season}</dd></div>
          <div><dt>{T.week}</dt><dd>{T.weekOf(w.week)}</dd></div>
          <div><dt>{T.games}</dt><dd>{nfmt(games)}</dd></div>
          <div><dt>{T.active}</dt><dd>{nfmt(w.players.length)}</dd></div>
          <div><dt>{T.retired}</dt><dd>{nfmt(w.retired.length)}</dd></div>
        </dl>
        <p className="colophon-note">{T.note}</p>
        <h2 className="page-head small spaced">{T.display}</h2>
        <label className="check">
          <input type="checkbox" checked={pageTurn} disabled={!pageTurnAllowed()} onChange={(e) => setPageTurn(e.target.checked)} />
          <span>{T.pageTurn}</span>
        </label>
        <p className="aside-note">{pageTurnAllowed() ? T.pageTurnNote : T.pageTurnOff}</p>
        <label className="check">
          <input type="checkbox" checked={motion.reduceMotion} onChange={(e) => setMotion({ reduceMotion: e.target.checked })} />
          <span>{T.reduceMotion}</span>
        </label>
        <label className="check">
          <input type="checkbox" checked={motion.reduceFlash} onChange={(e) => setMotion({ reduceFlash: e.target.checked })} />
          <span>{T.reduceFlash}</span>
        </label>
        <p className="aside-note">{T.motionNote}</p>
        <SoundPanel />
      </section>
      <section className="page recto">
        <h2 className="page-head">{T.keeping}</h2>
        <div className="keep-actions">
          <article>
            <h3>{T.exportTitle}</h3>
            <p>{T.exportBody}</p>
            <button type="button" className="gilt-button" onClick={() => exportSave(w)}>{T.exportButton}</button>
          </article>
          <article>
            <h3>{T.importTitle}</h3>
            <p>{T.importBody}</p>
            <button type="button" className="ink-button" disabled={locked} onClick={() => input.current?.click()}>{T.importButton}</button>
            <input ref={input} type="file" accept=".json,application/json" hidden onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f && await importFile(f)) go({ kind: 'section', section: 'chronicle' });
            }} />
          </article>
          <article className="is-danger">
            <h3>{T.burnTitle}</h3>
            <p>{T.burnBody}</p>
            <button type="button" className="ink-button is-danger" onClick={async () => { if (await newUniverse()) go({ kind: 'section', section: 'chronicle' }); }}>{T.burnButton}</button>
          </article>
        </div>
      </section>
    </div>
  );
}

const SLIDERS: { key: Exclude<keyof SoundSettings, 'on'>; test: Parameters<typeof playCue>[0] }[] = [
  { key: 'master', test: 'breach' }, { key: 'sfx', test: 'knockout' }, { key: 'crowd', test: 'bigplay' },
  { key: 'music', test: 'showcase' }, { key: 'ui', test: 'tap' },
];

/** Sound on/off and one slider per mixer group, each with a test button. */
function SoundPanel() {
  const [s, set] = useSoundSettings();
  return (
    <div className="sound-panel">
      <h2 className="page-head small spaced">{T.sound}</h2>
      <label className="check">
        <input type="checkbox" checked={s.on} onChange={(e) => set({ on: e.target.checked })} />
        <span>{T.soundOn}</span>
      </label>
      <div className="sound-sliders">
        {SLIDERS.map(({ key, test }) => (
          <div key={key} className="sound-row">
            <label htmlFor={`vol-${key}`}>{T.volumes[key]}</label>
            <input id={`vol-${key}`} type="range" min={0} max={100} step={5} disabled={!s.on} value={Math.round(s[key] * 100)} onChange={(e) => set({ [key]: Number(e.target.value) / 100 })} />
            <output htmlFor={`vol-${key}`}>{Math.round(s[key] * 100)}</output>
            <button type="button" className="ink-button" disabled={!s.on} onClick={() => playCue(test)}>{T.soundTest}</button>
          </div>
        ))}
      </div>
      <p className="aside-note">{T.soundNote}</p>
    </div>
  );
}
