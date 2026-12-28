/**
 * bulk-card-edit: the "Edit N cards" sheet. Each field starts with the value the selected cards share, or "Mixed";
 * only the fields the owner changes are applied to all of them.
 */
import { useEffect, useMemo, useState } from 'react';
import type { CardDef, LibraryImage, MetaType, PropertyTemplate } from '@vct/shared';
import { api } from '../lib/api';
import { fromRows } from '../lib/cardPins';
import { cropResult, resetResult, sortFronts, summarize, type BulkPatch } from '../lib/bulkEdit';
import { fetchLibrary, type LibraryDeck } from '../lib/library';
import { ImagePicker } from '../pages/DeckEditor';
import { Sheet } from './ui';

type PropRow = {
  key: string;
  type: MetaType;
  value: string;
  /** how many of the cards have it before the edit (0 for a new row) */
  have: number;
  mixed: boolean;
  changed: boolean;
  isNew: boolean;
};

export function BulkEdit({
  cards,
  template,
  deck,
  onApply,
  onClose,
}: {
  cards: CardDef[];
  template: PropertyTemplate;
  deck?: LibraryDeck;
  /** `fronts`: old front image id → its auto-cropped image; `message`: the Auto-crop result */
  onApply: (patch: BulkPatch, fronts?: Record<string, string>, message?: string) => void;
  onClose: () => void;
}) {
  const sum = useMemo(() => summarize(cards), [cards]);
  const n = sum.total;
  const [name, setName] = useState(sum.name.mixed ? '' : sum.name.value);
  const [nameDirty, setNameDirty] = useState(false);
  const [numbered, setNumbered] = useState(false);
  const [desc, setDesc] = useState(sum.description.mixed ? '' : sum.description.value);
  const [descDirty, setDescDirty] = useState(false);
  const [back, setBack] = useState<string | null | undefined>(sum.back.mixed ? undefined : sum.back.value);
  const [backDirty, setBackDirty] = useState(false);
  const [count, setCount] = useState(sum.count.mixed ? '' : String(sum.count.value));
  const [countDirty, setCountDirty] = useState(false);
  const [rows, setRows] = useState<PropRow[]>(() =>
    sum.props.map((p) => ({
      key: p.key,
      type: p.type ?? 'text',
      value: p.value ?? (p.type === 'boolean' ? 'true' : ''),
      have: p.have,
      mixed: p.value === null,
      changed: false,
      isNew: false,
    })),
  );
  const [removed, setRemoved] = useState<string[]>([]);
  const [err, setErr] = useState('');
  // Auto-crop fronts
  const [lib, setLib] = useState<LibraryImage[] | null>(null);
  // reset-card-fronts: one Front artwork choice
  const [frontMode, setFrontMode] = useState<'leave' | 'crop' | 'reset'>('leave');
  const [editedChoice, setEditedChoice] = useState<'skip' | 'recrop' | null>(null);
  const [cropping, setCropping] = useState<{ done: number; total: number } | null>(null);
  useEffect(() => {
    fetchLibrary()
      .then(setLib)
      .catch(() => setLib([]));
  }, []);
  const fronts = useMemo(() => sortFronts(cards, lib ?? []), [cards, lib]);
  const croppable = fronts.crop.length + fronts.edited.length;

  const setRow = (i: number, ch: Partial<PropRow>) =>
    setRows(rows.map((r, j) => (j === i ? { ...r, ...ch, changed: true, mixed: false } : r)));
  const addRow = (key = '', type: MetaType = 'text') =>
    setRows([
      ...rows,
      {
        key,
        type,
        value: type === 'boolean' ? 'true' : '',
        have: 0,
        mixed: false,
        changed: true,
        isNew: true,
      },
    ]);
  const present = new Set(rows.map((r) => r.key));
  const suggestions = template.filter((t) => !present.has(t.key));

  /**
   * Crops (or, for Reset, un-crops) the chosen fronts a couple at a time; old id → new id, plus the result.
   */
  const runFronts = async () => {
    const reset = frontMode === 'reset';
    const ids = reset ? fronts.edited : [...fronts.crop, ...(editedChoice === 'recrop' ? fronts.edited : [])];
    const map: Record<string, string> = {};
    let notFound = 0;
    let noOriginal = fronts.noOriginal.length;
    let next = 0;
    let done = 0;
    setCropping({ done: 0, total: ids.length });
    const worker = async () => {
      while (next < ids.length) {
        const id = ids[next++];
        try {
          const r = await api<{ image: LibraryImage | null }>(
            'POST',
            `/api/library/images/${id}/${reset ? 'uncropped' : 'autocrop'}`,
          );
          if (r.image) map[id] = r.image.id;
          else notFound++;
        } catch {
          noOriginal++;
        }
        setCropping({ done: ++done, total: ids.length });
      }
    };
    await Promise.all(Array.from({ length: Math.min(2, ids.length) }, worker));
    if (reset)
      return {
        map,
        message: resetResult({ reset: Object.keys(map).length, notCropped: fronts.crop.length, noOriginal }),
      };
    const kept = editedChoice === 'skip' ? fronts.edited.length : 0;
    return { map, message: cropResult({ cropped: Object.keys(map).length, kept, noOriginal, notFound }) };
  };

  const apply = async () => {
    setErr('');
    const patch: BulkPatch = {};
    if (nameDirty || numbered) {
      const t = name.trim();
      if (!t) return setErr('Enter a name for the cards');
      patch.name = { text: t, number: numbered };
    }
    if (descDirty) patch.description = desc;
    if (backDirty) patch.back = back ?? null;
    if (countDirty) {
      const c = Number(count);
      if (!Number.isInteger(c) || c < 1 || c > 500)
        return setErr('Copies must be a whole number from 1 to 500');
      patch.count = c;
    }
    const set = rows.filter((r) => r.changed && r.key.trim());
    if (set.length) {
      const { md, err: e } = fromRows(set);
      if (e) return setErr(e);
      patch.setProps = md;
    }
    const gone = removed.filter((k) => !set.some((r) => r.key.trim() === k));
    if (gone.length) patch.removeProps = gone;
    const crop =
      (frontMode === 'crop' && croppable > 0) || (frontMode === 'reset' && fronts.edited.length > 0);
    if (frontMode === 'crop' && crop && fronts.edited.length && !editedChoice)
      return setErr('Choose whether to skip or re-crop the fronts edited by hand');
    if (!Object.keys(patch).length && !crop) return onClose();
    if (!crop) return onApply(patch);
    const { map, message } = await runFronts();
    setCropping(null);
    onApply(patch, map, message);
  };

  return (
    <Sheet title={`Edit ${n} card${n === 1 ? '' : 's'}`} label="Edit cards" onClose={onClose}>
      <label htmlFor="bulk-name">Name</label>
      <input
        id="bulk-name"
        value={name}
        maxLength={96}
        placeholder={sum.name.mixed ? 'Mixed' : ''}
        onChange={(e) => {
          setName(e.target.value);
          setNameDirty(true);
        }}
      />
      <label className="row small-text" style={{ gap: 6, marginTop: 4 }}>
        <input
          type="checkbox"
          style={{ width: 20, minHeight: 20 }}
          checked={numbered}
          onChange={(e) => setNumbered(e.target.checked)}
        />
        Number them ({name.trim() || 'Name'} 1, {name.trim() || 'Name'} 2, … in list order)
      </label>

      <label htmlFor="bulk-desc">Description</label>
      <textarea
        id="bulk-desc"
        value={desc}
        placeholder={sum.description.mixed ? 'Mixed' : ''}
        onChange={(e) => {
          setDesc(e.target.value);
          setDescDirty(true);
        }}
      />

      <label>Front artwork</label>
      {!lib ? (
        <p className="small-text muted" style={{ margin: 0 }}>
          Checking the fronts…
        </p>
      ) : (
        <>
          <div role="radiogroup" aria-label="Front artwork">
            {(
              [
                ['leave', 'Leave as they are', false],
                ['crop', 'Auto-crop fronts', !croppable],
                ['reset', 'Reset fronts to the uncropped photo', !fronts.edited.length],
              ] as const
            ).map(([mode, text, off]) => (
              <label key={mode} className="row small-text" style={{ gap: 6, margin: 0 }}>
                <input
                  type="radio"
                  name="front-mode"
                  style={{ width: 20, minHeight: 20 }}
                  checked={frontMode === mode}
                  disabled={off || !!cropping}
                  onChange={() => setFrontMode(mode)}
                />
                {text}
              </label>
            ))}
          </div>
          <p className="small-text muted" style={{ margin: '2px 0 0' }} data-testid="front-counts">
            {[
              frontMode === 'reset'
                ? `${fronts.edited.length} can be reset`
                : `${fronts.crop.length} can be cropped`,
              frontMode === 'reset'
                ? fronts.crop.length
                  ? `${fronts.crop.length} ${fronts.crop.length === 1 ? "isn't" : "aren't"} cropped`
                  : ''
                : fronts.edited.length
                  ? `${fronts.edited.length} edited by hand`
                  : '',
              fronts.noOriginal.length
                ? `${fronts.noOriginal.length} ${fronts.noOriginal.length === 1 ? 'has' : 'have'} no original`
                : '',
            ]
              .filter(Boolean)
              .join(', ')}
          </p>
          {frontMode === 'crop' && fronts.edited.length > 0 && (
            <div
              role="radiogroup"
              aria-label="Fronts edited by hand"
              className="card-tile"
              style={{ marginTop: 6 }}
            >
              <p className="small-text" style={{ margin: '0 0 4px' }}>
                {fronts.edited.length} of these fronts {fronts.edited.length === 1 ? 'was' : 'were'} already
                edited by hand.
              </p>
              <label className="row small-text" style={{ gap: 6, margin: 0 }}>
                <input
                  type="radio"
                  name="edited-fronts"
                  style={{ width: 20, minHeight: 20 }}
                  checked={editedChoice === 'skip'}
                  onChange={() => setEditedChoice('skip')}
                />
                Skip them: keep my crops
              </label>
              <label className="row small-text" style={{ gap: 6, margin: 0 }}>
                <input
                  type="radio"
                  name="edited-fronts"
                  style={{ width: 20, minHeight: 20 }}
                  checked={editedChoice === 'recrop'}
                  onChange={() => setEditedChoice('recrop')}
                />
                Re-crop them with Auto-crop
              </label>
            </div>
          )}
        </>
      )}

      <label>Back artwork</label>
      {sum.back.mixed && !backDirty && (
        <p className="small-text muted" style={{ margin: '0 0 4px' }}>
          Mixed: the cards have different backs.
        </p>
      )}
      {backDirty && !back && (
        <p className="small-text muted" style={{ margin: '0 0 4px' }} data-testid="bulk-back-note">
          The cards will use the deck back.
        </p>
      )}
      <div className="row wrap">
        <ImagePicker
          value={back ?? undefined}
          label="back"
          deck={deck}
          onChange={(id) => {
            setBack(id ?? null);
            setBackDirty(true);
          }}
        />
        <button
          className="small"
          onClick={() => {
            setBack(null);
            setBackDirty(true);
          }}
        >
          Use deck back
        </button>
      </div>

      <label htmlFor="bulk-count">Copies</label>
      <input
        id="bulk-count"
        type="number"
        min={1}
        max={500}
        style={{ width: 110 }}
        value={count}
        placeholder={sum.count.mixed ? 'Mixed' : ''}
        onChange={(e) => {
          setCount(e.target.value);
          setCountDirty(true);
        }}
      />

      <label>Properties</label>
      {rows.map((r, i) => (
        <div key={i} className="row wrap" style={{ marginBottom: 6 }} data-testid="bulk-prop">
          {r.isNew ? (
            <input
              aria-label="Property name"
              placeholder="name"
              value={r.key}
              style={{ flex: 1, minWidth: 80 }}
              onChange={(e) => setRow(i, { key: e.target.value })}
            />
          ) : (
            <strong style={{ flex: 1, minWidth: 80 }}>{r.key}</strong>
          )}
          <select
            aria-label={`Type of ${r.key || 'property'}`}
            value={r.type}
            style={{ width: 'auto' }}
            onChange={(e) =>
              setRow(i, {
                type: e.target.value as MetaType,
                value: e.target.value === 'boolean' ? 'true' : r.value,
              })
            }
          >
            <option value="text">text</option>
            <option value="number">number</option>
            <option value="boolean">yes/no</option>
            <option value="list">list</option>
          </select>
          {r.type === 'boolean' ? (
            <select
              aria-label={`Value of ${r.key || 'property'}`}
              value={r.mixed ? '' : r.value}
              style={{ flex: 1, minWidth: 80 }}
              onChange={(e) => setRow(i, { value: e.target.value })}
            >
              {r.mixed && <option value="">Mixed</option>}
              <option value="true">yes</option>
              <option value="false">no</option>
            </select>
          ) : (
            <input
              aria-label={`Value of ${r.key || 'property'}`}
              placeholder={r.mixed ? 'Mixed' : r.type === 'list' ? 'a, b, c' : 'value'}
              value={r.value}
              style={{ flex: 1, minWidth: 80 }}
              onChange={(e) => setRow(i, { value: e.target.value })}
            />
          )}
          <button
            className="ghost small"
            aria-label={`Remove ${r.key || 'property'} from all`}
            onClick={() => {
              if (!r.isNew) setRemoved([...removed, r.key]);
              setRows(rows.filter((_, j) => j !== i));
            }}
          >
            ✕
          </button>
          {!r.isNew && r.have < n && (
            <span className="small-text muted" style={{ width: '100%' }}>
              {r.have} of {n} have it{r.changed ? ` (all ${n} will)` : ''}
            </span>
          )}
        </div>
      ))}
      {removed.length > 0 && (
        <p className="small-text muted" style={{ margin: '0 0 6px' }} data-testid="bulk-removed">
          Removing from all: {removed.join(', ')}
        </p>
      )}
      <div className="row wrap">
        <button className="small" onClick={() => addRow()}>
          + Add property
        </button>
        {suggestions.map((t) => (
          <button key={t.key} className="small ghost" onClick={() => addRow(t.key, t.type)}>
            + {t.key}
          </button>
        ))}
      </div>

      {cropping && (
        <p className="small-text" role="status">
          {frontMode === 'reset' ? 'Resetting' : 'Cropping'} {cropping.done} of {cropping.total}…
        </p>
      )}
      {err && (
        <p className="err" role="alert">
          {err}
        </p>
      )}
      <div className="row" style={{ marginTop: 14 }}>
        <span className="grow" />
        <button onClick={onClose} disabled={!!cropping}>
          Cancel
        </button>
        <button className="primary" disabled={!!cropping} onClick={() => void apply()}>
          Apply to {n} card{n === 1 ? '' : 's'}
        </button>
      </div>
    </Sheet>
  );
}
