/** custom-dice: the dice a zone holds and its table default: used by Add zone, Edit zone and the setup editor. */
import { useEffect, useRef, useState } from 'react';
import {
  DICE_MAX,
  DIE_COLOR,
  SIDES_MAX,
  SIDES_MIN,
  diceTotal,
  entryName,
  faceOf,
  plainKey,
  splitDie,
  tidyDice,
  zoneFaces,
  type DiceSet,
  type DieEntry,
  type SavedDie,
} from '@vct/shared';
import { api } from '../lib/api';
import { glyphOn } from '../lib/contrast';
import { DicePicker } from './DiceZone';
import { DieShape } from './DieFace';

const QUICK = [4, 6, 8, 10, 12, 20];

const same = (a: Omit<DieEntry, 'key' | 'count'>, b: Omit<DieEntry, 'key' | 'count'>) => {
  const j = (e: typeof a) =>
    JSON.stringify([e.sides, e.color ?? DIE_COLOR, glyphOn(e.color, e.glyph), e.design]);
  return j(a) === j(b);
};

/** Adds one die: to its entry if the set has the same die, else as a new entry with its own key. */
export function addDie(set: DiceSet, die: Omit<DieEntry, 'key' | 'count'>): DiceSet {
  const at = set.dice.find((e) => same(e, die));
  if (at) return { ...set, dice: set.dice.map((e) => (e === at ? { ...e, count: e.count + 1 } : e)) };
  const taken = (k: string) => set.dice.some((e) => e.key === k);
  let key = die.design ? '' : plainKey(set, die.sides);
  while (!key || taken(key)) key = `x${Math.random().toString(36).slice(2, 8)}`;
  return { ...set, dice: [...set.dice, { ...die, key, count: 1 }] };
}

export function DiceFields({
  value,
  onChange,
  label = 'Dice',
  disabled = false,
}: {
  value: DiceSet;
  /** `split`: the die that was split off: its id now, and before (split-dice-colors). */
  onChange: (v: DiceSet, split?: { id: string; was: string }) => void;
  label?: string;
  disabled?: boolean;
}) {
  const [mine, setMine] = useState<SavedDie[]>([]);
  const [sides, setSides] = useState('');
  useEffect(() => {
    let on = true;
    api<{ dice: SavedDie[] }>('GET', '/api/dice')
      .then((r) => on && setMine(r.dice))
      .catch(() => {}); // plain dice still work
    return () => {
      on = false;
    };
  }, []);
  const n = diceTotal(value);
  const full = n >= DICE_MAX;
  const preset = value.preset ?? [];
  const put = (key: string, f: Partial<DieEntry> | null) =>
    onChange(
      tidyDice({
        ...value,
        dice: value.dice.flatMap((e) => (e.key !== key ? [e] : f ? [{ ...e, ...f }] : [])),
      }),
    );
  // split-dice-colors: the new row's color is next
  const list = useRef<HTMLUListElement>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  useEffect(() => {
    if (!fresh) return;
    list.current?.querySelector<HTMLElement>(`[data-entry="${fresh}"] input`)?.focus();
    setFresh(null);
  }, [fresh]);
  const split = (key: string) => {
    const r = splitDie(value, key);
    if (!r) return;
    onChange(r.set, { id: r.id, was: r.was });
    setFresh(r.id.slice(0, r.id.lastIndexOf('-')));
  };
  const other = Number(sides);
  const otherOk = Number.isInteger(other) && other >= SIDES_MIN && other <= SIDES_MAX;
  const addOther = () => {
    if (!otherOk || full) return;
    onChange(addDie(value, { sides: other }));
    setSides('');
  };
  // two entries can have the same name (red d6, blue d6)
  const nameOf = (e: DieEntry, i: number) => {
    const before = value.dice.slice(0, i).filter((x) => entryName(x) === entryName(e)).length;
    return before ? `${entryName(e)} (${before + 1})` : entryName(e);
  };
  return (
    <fieldset className="dk-dice-fields" aria-label={label} disabled={disabled}>
      <legend>
        {label} <small>{`${n} of ${DICE_MAX}`}</small>
      </legend>
      <ul ref={list} className="dk-dice-entries">
        {value.dice.map((e, i) => {
          const name = nameOf(e, i);
          return (
            <li key={e.key} role="group" aria-label={name} data-entry={e.key}>
              <DieShape sides={e.sides} color={e.color} glyph={e.glyph} face={faceOf(e.design?.faces, 1)} />
              <b>{name}</b>
              <button
                type="button"
                aria-label={`Fewer ${name}`}
                disabled={e.count <= 1}
                onClick={() => put(e.key, { count: e.count - 1 })}
              >
                −
              </button>
              <output aria-label={`Number of ${name}`}>{e.count}</output>
              <button
                type="button"
                aria-label={`More ${name}`}
                disabled={full}
                onClick={() => put(e.key, { count: e.count + 1 })}
              >
                +
              </button>
              <button
                type="button"
                aria-label={`Remove ${name}`}
                disabled={value.dice.length === 1}
                onClick={() => put(e.key, null)}
              >
                ✕
              </button>
              {!e.design && (
                <span className="dk-dice-colors">
                  <label>
                    <input
                      type="color"
                      aria-label={`${name} die color`}
                      value={e.color ?? DIE_COLOR}
                      onChange={(x) => put(e.key, { color: x.target.value })}
                    />{' '}
                    Die
                  </label>
                  <label>
                    <input
                      type="color"
                      aria-label={`${name} glyph color`}
                      value={glyphOn(e.color, e.glyph)}
                      onChange={(x) => put(e.key, { glyph: x.target.value })}
                    />{' '}
                    Numbers
                  </label>
                  {e.count > 1 && (
                    <button
                      type="button"
                      className="small"
                      aria-label={`Different color for one ${name}`}
                      onClick={() => split(e.key)}
                    >
                      Different color
                    </button>
                  )}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <div className="dk-dice-add" role="group" aria-label="Add dice">
        {QUICK.map((q) => (
          <button
            key={q}
            type="button"
            aria-label={`Add d${q}`}
            disabled={full}
            onClick={() => onChange(addDie(value, { sides: q }))}
          >
            + d{q}
          </button>
        ))}
        <span className="dk-dice-other">
          <input
            type="number"
            inputMode="numeric"
            aria-label="Other number of sides"
            placeholder="Sides"
            min={SIDES_MIN}
            max={SIDES_MAX}
            value={sides}
            onChange={(e) => setSides(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return;
              e.preventDefault(); // (it would submit the zone's form)
              addOther();
            }}
          />
          <button type="button" disabled={!otherOk || full} onClick={addOther}>
            {sides && otherOk ? `Add d${other}` : 'Add die'}
          </button>
        </span>
      </div>
      {sides !== '' && !otherOk && (
        <p className="small-text" role="status">
          A die has {SIDES_MIN} to {SIDES_MAX} sides.
        </p>
      )}
      {mine.length > 0 && (
        <div className="dk-dice-add" role="group" aria-label="My dice">
          {mine.map((d) => (
            <button
              key={d.id}
              type="button"
              aria-label={`Add ${d.name}`}
              disabled={full}
              onClick={() =>
                onChange(
                  addDie(value, {
                    sides: d.def.sides,
                    color: d.def.color,
                    glyph: d.def.glyph,
                    design: { name: d.name, faces: zoneFaces(d.def.faces) },
                  }),
                )
              }
            >
              <DieShape
                sides={d.def.sides}
                color={d.def.color}
                glyph={d.def.glyph}
                face={faceOf(d.def.faces, 1)}
              />
              + {d.name}
            </button>
          ))}
        </div>
      )}
      <p className="small-text muted">
        Table default: tap the dice that start picked for players who haven&apos;t chosen their own. None
        means roll all.
      </p>
      <DicePicker
        set={value}
        picked={preset}
        onToggle={(id) =>
          onChange(
            tidyDice({
              ...value,
              preset: preset.includes(id) ? preset.filter((x) => x !== id) : [...preset, id],
            }),
          )
        }
        label="Table default"
      />
    </fieldset>
  );
}
