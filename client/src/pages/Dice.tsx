/** custom-dice: My dice: the player's own die designs. Adding one to a dice zone copies it into the zone. */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DIE_COLOR,
  DIE_ICONS,
  FACE_TEXT_MAX,
  GLYPH_COLOR,
  SIDES_MAX,
  SIDES_MIN,
  charsOf,
  faceLabel,
  faceOf,
  sideColors,
  tidyFaces,
  type DieDesign,
  type DieIcon,
  type Face,
  type SavedDie,
} from '@vct/shared';
import { Sheet } from '../components/ui';
import { ICON_PATHS } from '../deck/dieIcons';
import { DieShape, iconLabel } from '../deck/DieFace';
import { PickDieImage, SquareCrop, type DieImage, type Picked } from '../deck/DieImage';
import { api } from '../lib/api';
import { GLYPH_CONTRAST, contrast } from '../lib/contrast';
import { useApp } from '../store/app';

const NEW: DieDesign = { sides: 6, color: DIE_COLOR, glyph: GLYPH_COLOR, faces: {} };
/** Sides drawn at first (more on request, so a 1,000-sided die opens quickly). */
const SHOWN = 60;

export function DicePage() {
  const toast = useApp((s) => s.toast);
  const [dice, setDice] = useState<SavedDie[] | null>(null);
  const [editing, setEditing] = useState<SavedDie | 'new' | null>(null);
  const load = () =>
    api<{ dice: SavedDie[] }>('GET', '/api/dice')
      .then((r) => setDice(r.dice))
      .catch((e) => toast(e.message, 'error'));
  useEffect(() => {
    void load();
  }, []);
  const run = async (f: () => Promise<unknown>) => {
    try {
      await f();
      await load();
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };
  const copy = (d: SavedDie) => {
    const names = new Set(dice?.map((x) => x.name));
    const base = d.name.slice(0, 32);
    let name = `${base} copy`;
    for (let i = 2; names.has(name); i++) name = `${base} copy ${i}`;
    return run(() => api('POST', '/api/dice', { name, def: d.def }));
  };
  return (
    <div className="page">
      <header className="topbar">
        <Link to="/">
          <button aria-label="Back to lobby">←</button>
        </Link>
        <h1>My dice</h1>
      </header>
      <div className="content">
        <p className="muted small-text">
          Design dice here, then add them to a Dice zone at a table or in a setup. A zone keeps its own copy,
          so later changes here don&apos;t affect it.
        </p>
        <button className="primary" onClick={() => setEditing('new')}>
          + New die
        </button>
        {dice && !dice.length && <p className="muted">You have no dice yet.</p>}
        <ul className="list" aria-label="My dice">
          {dice?.map((d) => (
            <li key={d.id} className="dk-my-die">
              <DieShape
                sides={d.def.sides}
                color={d.def.color}
                glyph={d.def.glyph}
                face={faceOf(d.def.faces, 1)}
              />
              <span className="grow">
                <b>{d.name}</b> <span className="muted small-text">{d.def.sides} sides</span>
              </span>
              <span className="row" style={{ gap: 8 }}>
                <button className="small" aria-label={`Edit ${d.name}`} onClick={() => setEditing(d)}>
                  Edit
                </button>
                <button className="small" aria-label={`Copy ${d.name}`} onClick={() => void copy(d)}>
                  Copy
                </button>
                <button
                  className="small"
                  aria-label={`Delete ${d.name}`}
                  onClick={() => {
                    if (window.confirm(`Delete ${d.name} from My dice? Dice already at tables stay.`))
                      void run(() => api('DELETE', `/api/dice/${d.id}`));
                  }}
                >
                  Delete
                </button>
              </span>
            </li>
          ))}
        </ul>
      </div>
      {editing && (
        <DieEditor
          die={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            void load();
          }}
        />
      )}
    </div>
  );
}

function DieEditor({
  die,
  onClose,
  onSaved,
}: {
  die: SavedDie | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(die?.name ?? '');
  const [def, setDef] = useState<DieDesign>(die?.def ?? NEW);
  const [sidesText, setSidesText] = useState(String(def.sides));
  const [shown, setShown] = useState(SHOWN);
  const [side, setSide] = useState<number | null>(null);
  const [preview, setPreview] = useState(1);
  const [error, setError] = useState('');

  /** Takes the typed number of sides; null when it can't be used or dropping changed sides was refused. */
  const takeSides = (): DieDesign | null => {
    const n = Number(sidesText);
    if (n === def.sides) return def;
    if (!Number.isInteger(n) || n < SIDES_MIN || n > SIDES_MAX) {
      setError(`A die has ${SIDES_MIN} to ${SIDES_MAX} sides.`);
      return null;
    }
    setError('');
    const lost = Object.keys(def.faces)
      .map(Number)
      .filter((s) => s > n);
    if (lost.length) {
      const what = lost.map((s) => {
        const f = def.faces[s];
        return f.kind === 'number' && f.value === s
          ? `the colors of side ${s}`
          : `${faceLabel(f)} on side ${s}`;
      });
      const list = what.slice(0, 5).join(', ') + (what.length > 5 ? ` and ${what.length - 5} more` : '');
      if (!window.confirm(`With ${n} sides, you lose: ${list}. Continue?`)) {
        setSidesText(String(def.sides));
        return null;
      }
    }
    const next = { ...def, sides: n, faces: tidyFaces(def.faces, n) };
    setDef(next);
    setPreview((p) => Math.min(p, n));
    return next;
  };
  const save = async () => {
    const d = takeSides();
    if (!d) return;
    try {
      if (die) await api('PUT', `/api/dice/${die.id}`, { name: name.trim(), def: d });
      else await api('POST', '/api/dice', { name: name.trim(), def: d });
      onSaved();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const setFace = (s: number, f: Face | null) => {
    const { [s]: _, ...rest } = def.faces;
    setDef({ ...def, faces: tidyFaces(f ? { ...rest, [s]: f } : rest, def.sides) });
    setPreview(s);
    setSide(null);
  };
  const hard = Object.keys(def.faces)
    .map(Number)
    .filter((s) => (def.faces[s].color || def.faces[s].glyph) && unreadable(def, def.faces[s]));
  return (
    <Sheet title={die ? `Edit ${die.name}` : 'New die'} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <label htmlFor="die-name">Name</label>
        <input
          id="die-name"
          value={name}
          maxLength={40}
          placeholder="e.g. House die"
          onChange={(e) => setName(e.target.value)}
        />
        <label htmlFor="die-sides">Number of sides</label>
        <input
          id="die-sides"
          type="number"
          inputMode="numeric"
          min={SIDES_MIN}
          max={SIDES_MAX}
          value={sidesText}
          onChange={(e) => setSidesText(e.target.value)}
          onBlur={() => void takeSides()}
        />
        <div className="dk-die-preview" data-testid="die-preview">
          <DieShape sides={def.sides} color={def.color} glyph={def.glyph} face={faceOf(def.faces, preview)} />
          <div className="dk-die-colors">
            <label>
              <input
                type="color"
                aria-label="Die color"
                value={def.color}
                onChange={(e) => setDef({ ...def, color: e.target.value })}
              />{' '}
              Die
            </label>
            <label>
              <input
                type="color"
                aria-label="Glyph color"
                value={def.glyph}
                onChange={(e) => setDef({ ...def, glyph: e.target.value })}
              />{' '}
              Numbers, text and icons
            </label>
          </div>
        </div>
        {contrast(def.color, def.glyph) < GLYPH_CONTRAST && (
          <p className="small-text" role="status" data-testid="die-contrast">
            These colors are close to each other, so the sides will be hard to read.
          </p>
        )}
        {hard.length > 0 && (
          <p className="small-text" role="status" data-testid="sides-contrast">
            Hard to read, because the colors are close to each other: side{hard.length > 1 ? 's' : ''}{' '}
            {hard.slice(0, 10).join(', ')}
            {hard.length > 10 ? ` and ${hard.length - 10} more` : ''}.
          </p>
        )}
        <p className="small-text muted">Tap a side to change what it shows and its colors.</p>
        <div className="dk-die-sides" role="group" aria-label="Sides">
          {Array.from({ length: Math.min(shown, def.sides) }, (_, i) => i + 1).map((s) => {
            const f = faceOf(def.faces, s);
            return (
              <button
                key={s}
                type="button"
                className={def.faces[s] ? 'changed' : ''}
                aria-label={`Side ${s}: ${faceLabel(f)}`}
                onClick={() => setSide(s)}
              >
                <DieShape sides={def.sides} color={def.color} glyph={def.glyph} face={f} />
                <small>{f.kind === 'number' ? '\u00a0' : faceLabel(f)}</small>
              </button>
            );
          })}
        </div>
        {def.sides > shown && (
          <button type="button" style={{ marginTop: 8 }} onClick={() => setShown(shown + 200)}>
            Show more sides ({def.sides - shown} left)
          </button>
        )}
        {error && (
          <p className="err" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary" disabled={!name.trim()}>
            Save
          </button>
        </div>
      </form>
      {side !== null && (
        <SideSheet side={side} def={def} onClose={() => setSide(null)} onSave={(f) => setFace(side, f)} />
      )}
    </Sheet>
  );
}

/** die-side-colors: are a side's colors too close to read? (An image doesn't use them.) */
function unreadable(def: DieDesign, f: Face): boolean {
  const c = sideColors(def, f);
  return f.kind !== 'image' && contrast(c.color!, c.glyph!) < GLYPH_CONTRAST;
}

const autoName = (f: Face) => (f.kind === 'text' ? f.text : f.kind === 'icon' ? iconLabel(f.icon) : '');
const whole = (t: string) => /^-?\d{1,4}$/.test(t.trim());

function SideSheet({
  side,
  def,
  onClose,
  onSave,
}: {
  side: number;
  def: DieDesign;
  onClose: () => void;
  /** null: back to its plain number. */
  onSave: (f: Face | null) => void;
}) {
  const was = faceOf(def.faces, side);
  const [kind, setKind] = useState<Face['kind']>(was.kind);
  const [number, setNumber] = useState(was.value === undefined ? '' : String(was.value));
  const [text, setText] = useState(was.kind === 'text' ? was.text : '');
  const [icon, setIcon] = useState<DieIcon | null>(was.kind === 'icon' ? was.icon : null);
  // die-side-colors: undefined = the die's
  const [own, setOwn] = useState<{ color?: string; glyph?: string }>({ color: was.color, glyph: was.glyph });
  // dice-images: the picture on this side, and the step of choosing or cropping one
  const [image, setImage] = useState<Partial<DieImage> | null>(was.kind === 'image' ? was : null);
  const [imageName, setImageName] = useState('');
  const [step, setStep] = useState<'pick' | (Picked & { crop?: DieImage['crop'] }) | null>(null);
  const [renamed, setRenamed] = useState(false);
  // the name follows the text or icon until the player types their own
  const [typed, setTyped] = useState<string | null>(
    was.kind === 'number' || was.name === autoName(was) ? null : was.name,
  );
  const auto = kind === 'text' ? text.trim() : kind === 'image' ? imageName : icon ? iconLabel(icon) : '';
  const name = typed ?? auto;
  const pickKind = (k: Face['kind']) => {
    // a plain number is not carried over as what the picture counts for
    if (kind === 'number' && k !== 'number' && was.kind === 'number') setNumber('');
    if (k === 'number' && !number.trim()) setNumber(String(side));
    setKind(k);
  };
  const value = number.trim() ? { value: Number(number) } : {};
  const long = charsOf(text.trim()).length > FACE_TEXT_MAX;
  const shows: Face | null =
    number.trim() && !whole(number)
      ? null
      : kind === 'number'
        ? number.trim()
          ? { kind, value: Number(number) }
          : null
        : !name.trim()
          ? null
          : kind === 'text'
            ? text.trim() && !long
              ? { kind, text: text.trim(), name: name.trim(), ...value }
              : null
            : kind === 'image'
              ? image?.diceImageId
                ? {
                    kind,
                    diceImageId: image.diceImageId,
                    fromImageId: image.fromImageId,
                    crop: image.crop,
                    name: name.trim(),
                    ...value,
                  }
                : null
              : icon
                ? { kind, icon, name: name.trim(), ...value }
                : null;
  const face: Face | null = shows && {
    ...shows,
    ...(own.color ? { color: own.color } : {}),
    ...(own.glyph ? { glyph: own.glyph } : {}),
  };
  return (
    <Sheet title={`Side ${side}`} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (face) onSave(face);
        }}
      >
        <div className="dk-die-preview">
          <DieShape sides={def.sides} color={def.color} glyph={def.glyph} face={face} />
          {kind === 'image' && face && (
            <span className="dk-die dk-die-actual" data-testid="die-at-table">
              <DieShape sides={def.sides} color={def.color} glyph={def.glyph} face={face} />
              <small>At the table</small>
            </span>
          )}
          <div role="radiogroup" aria-label="Shows" className="dk-die-colors">
            {(['number', 'text', 'icon', 'image'] as const).map((k) => (
              <label key={k}>
                <input
                  type="radio"
                  name="die-side-kind"
                  style={{ width: 20, minHeight: 32 }}
                  checked={kind === k}
                  onChange={() => pickKind(k)}
                />
                {{ number: 'Number', text: 'Text or emoji', icon: 'Icon', image: 'Image' }[k]}
              </label>
            ))}
          </div>
        </div>
        {kind === 'text' && (
          <>
            <label htmlFor="side-text">Text or emoji (up to {FACE_TEXT_MAX} characters)</label>
            <input id="side-text" value={text} onChange={(e) => setText(e.target.value)} />
            {long && (
              <p className="small-text" role="status">
                Use up to {FACE_TEXT_MAX} characters.
              </p>
            )}
          </>
        )}
        {kind === 'icon' && (
          <div className="dk-die-icons" role="group" aria-label="Icons">
            {DIE_ICONS.map((i) => (
              <button
                key={i}
                type="button"
                aria-label={iconLabel(i)}
                aria-pressed={icon === i}
                onClick={() => setIcon(i)}
              >
                <svg viewBox="0 0 256 256" aria-hidden="true">
                  <path d={ICON_PATHS[i]} />
                </svg>
              </button>
            ))}
          </div>
        )}
        {kind === 'image' && (
          <div className="row wrap">
            <button type="button" onClick={() => setStep('pick')}>
              {image ? 'Change image…' : 'Choose image…'}
            </button>
            {image?.fromImageId && (
              <button
                type="button"
                onClick={() => setStep({ id: image.fromImageId!, name: imageName, crop: image.crop })}
              >
                Crop again…
              </button>
            )}
          </div>
        )}
        {kind !== 'number' && (
          <>
            <label htmlFor="side-name">Name (shown in the log)</label>
            <input
              id="side-name"
              value={name}
              maxLength={40}
              onChange={(e) => {
                setTyped(e.target.value);
                setRenamed(true);
              }}
            />
          </>
        )}
        <label htmlFor="side-number">
          {kind === 'number' ? 'Number' : 'Counts as (optional; leave empty to add nothing)'}
        </label>
        <input id="side-number" type="number" value={number} onChange={(e) => setNumber(e.target.value)} />
        <div className="dk-side-colors" role="group" aria-label="Colors of this side">
          {(['color', 'glyph'] as const).map((k) => (
            <div key={k} className="row">
              <label>
                <input
                  type="color"
                  aria-label={k === 'color' ? 'Side die color' : 'Side glyph color'}
                  value={own[k] ?? def[k]}
                  onChange={(e) => setOwn({ ...own, [k]: e.target.value })}
                />{' '}
                {k === 'color' ? 'Die' : 'Numbers, text and icons'}
              </label>
              <span className="grow" />
              {own[k] ? (
                <button
                  type="button"
                  className="small"
                  aria-label={k === 'color' ? 'Reset side die color' : 'Reset side glyph color'}
                  onClick={() => setOwn({ ...own, [k]: undefined })}
                >
                  Reset
                </button>
              ) : (
                <span className="small-text muted">Same as die</span>
              )}
            </div>
          ))}
        </div>
        {face && unreadable(def, face) && (
          <p className="small-text" role="status" data-testid="side-contrast">
            These colors are close to each other, so this side will be hard to read.
          </p>
        )}
        <div className="actions">
          {def.faces[side] && (
            <button type="button" onClick={() => onSave(null)}>
              Back to {side}
            </button>
          )}
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary" disabled={!face}>
            Done
          </button>
        </div>
      </form>
      {step === 'pick' && <PickDieImage onPick={setStep} onClose={() => setStep(null)} />}
      {step && step !== 'pick' && (
        <SquareCrop
          imageId={step.id}
          crop={step.crop}
          onClose={() => setStep(null)}
          onDone={(i) => {
            if (i.fromImageId !== image?.fromImageId) {
              setImageName(step.name.slice(0, 40));
              if (!renamed) setTyped(null);
            }
            setImage(i);
            setStep(null);
          }}
        />
      )}
    </Sheet>
  );
}
