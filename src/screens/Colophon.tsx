import { useEffect, useRef, useState } from 'react';
import { nfmt, useGame } from '../game/context';
import { exportSave } from '../storage';
import { ES } from '../i18n/es';
import { TEXT_SIZES, pageTurnAllowed, useMotionPrefs, usePageTurn, useTextSize } from '../ui/prefs';
import { MANUAL_SLOTS, type SlotMeta } from '../storage';
import { playCue, useSoundSettings, type SoundSettings } from '../audio';

const T = ES.settings;

export function Colophon() {
  const { world: w, go, locked, importFile, newUniverse } = useGame();
  const input = useRef<HTMLInputElement>(null);
  const [pageTurn, setPageTurn] = usePageTurn();
  const [motion, setMotion] = useMotionPrefs();
  const [textSize, setTextSize] = useTextSize();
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
        <div className="text-size-row">
          <label htmlFor="text-size">{T.textSize}</label>
          <input id="text-size" type="range" min={0} max={TEXT_SIZES.length - 1} step={1} value={TEXT_SIZES.indexOf(textSize as (typeof TEXT_SIZES)[number])}
            aria-valuetext={`${textSize} %`} onChange={(e) => setTextSize(TEXT_SIZES[Number(e.target.value)])} />
          <output htmlFor="text-size">{textSize} %</output>
        </div>
        <p className="aside-note">{T.textSizeNote}</p>
        <SoundPanel />
      </section>
      <section className="page recto">
        <SlotsPanel />
        <h2 className="page-head spaced">{T.keeping}</h2>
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

/** The autosave and the three manual slots: save, load, overwrite, delete. */
function SlotsPanel() {
  const { world: w, slots, refreshSlots, saveSlot, openSlot, removeSlot, go, locked, busy } = useGame();
  const S = ES.slots;
  const [names, setNames] = useState<Record<string, string>>({});
  useEffect(() => { void refreshSlots(); }, [refreshSlots, w.lastUpdated]);
  const when = (m: SlotMeta) => new Date(m.savedAt).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' });
  const row = (m: SlotMeta) => <><small>{S.meta(m.season, m.week, m.champion)}</small><small>{S.savedAt(when(m))}</small></>;
  return (
    <section className="slots-panel" aria-labelledby="slots-title">
      <h2 id="slots-title" className="page-head">{S.title}</h2>
      <p className="aside-note">{S.intro}</p>
      <ul className="slot-list">
        <li className="slot is-auto">
          <div className="slot-info"><strong>{S.auto}</strong> <em>{S.autoNote}</em>{slots?.main && row(slots.main)}</div>
        </li>
        {MANUAL_SLOTS.map((key, i) => {
          const m = slots?.[key] ?? null;
          const name = names[key] ?? m?.name ?? S.defaultName(key);
          return (
            <li key={key} className={`slot ${m ? '' : 'is-empty'}`}>
              <div className="slot-info">
                <label className="slot-name"><span className="visually-hidden">{S.nameLabel(i + 1)}</span>
                  <input type="text" maxLength={40} value={name} onChange={(e) => setNames({ ...names, [key]: e.target.value })} />
                </label>
                {m ? row(m) : <small>{S.empty}</small>}
              </div>
              <div className="slot-actions">
                <button type="button" className={m ? 'ink-button' : 'gilt-button'} disabled={locked || busy} onClick={() => void saveSlot(key, name)}>{m ? S.overwrite : S.save}</button>
                {m && <button type="button" className="gilt-button" disabled={locked || busy} onClick={async () => { if (await openSlot(key)) go({ kind: 'section', section: 'chronicle' }); }}>{S.load}</button>}
                {m && <button type="button" className="ink-button is-danger" onClick={() => void removeSlot(key)}>{S.remove}</button>}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="aside-note">{S.atomic}</p>
    </section>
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
