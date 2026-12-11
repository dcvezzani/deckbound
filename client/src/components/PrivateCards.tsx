import { useEffect, useState } from 'react';
import {
  CUSTOM_MAX_LINES,
  normalizeCustomText,
  type CardDef,
  type CustomFace as CustomFaceDef,
  type TableView,
} from '@vct/shared';
import { api } from '../lib/api';
import { getSocket, useApp } from '../store/app';
import { CustomFace } from './Card';
import { Sheet } from './ui';
import { ColourFromCard } from './ColourFromCard';

/** private-cards: the owner's private deck as the server returns it. */
export interface PrivateDeck {
  id: string;
  name: string;
  cards: CardDef[];
  tables: string[];
}

const SWATCHES = ['#2e9d4f', '#c0392b', '#f2c14e', '#2f6fdb', '#8e44ad', '#111111', '#ffffff', '#ff8a3d'];

/** Saves a card (new when `cardId` is absent) and returns the updated deck. */
export function savePrivateCard(custom: CustomFaceDef, cardId?: string): Promise<PrivateDeck> {
  return cardId
    ? api('PUT', `/api/private-deck/cards/${cardId}`, { custom })
    : api('POST', '/api/private-deck/cards', { custom });
}

/**
 * delete-private-card-at-table: deletes a private card, asking first when it is out on tables (naming them).
 * Resolves to the updated deck, or null when the player cancelled.
 */
export async function deletePrivateCard(
  c: Pick<CardDef, 'id' | 'name'>,
  /** called once the player has confirmed, just before the card goes */
  onConfirmed?: () => void,
): Promise<PrivateDeck | null> {
  const r = await api('DELETE', `/api/private-deck/cards/${c.id}`);
  if (!r.confirm) return r;
  const where = (r.tables as string[]).join(', ');
  if (!confirm(`Delete "${c.name}" from your private cards? It leaves every table it's on: ${where}.`))
    return null;
  onConfirmed?.();
  return api('DELETE', `/api/private-deck/cards/${c.id}?confirm=1`);
}

/** The card maker: optional text (size, ink) above an optional colour block (size, colour), with a live preview. */
export function PrivateCardMaker({
  initial,
  title,
  table,
  onSave,
  onClose,
}: {
  initial?: CustomFaceDef;
  /** clone-private-card-at-table: "Clone card" when the maker starts from a copy */
  title?: string;
  /** pick-colour-from-table: the viewer's table, whose zones and decks are offered first when picking a colour */
  table?: TableView;
  onSave: (face: CustomFaceDef) => Promise<unknown>;
  onClose: () => void;
}) {
  const [picking, setPicking] = useState(false);
  const [text, setText] = useState(initial?.text ?? '');
  const [textSize, setTextSize] = useState<'full' | 'half'>(
    initial?.textSize ?? (initial?.block ? 'half' : 'full'),
  );
  const [ink, setInk] = useState<'black' | 'white'>(initial?.ink ?? 'black');
  const [hasBlock, setHasBlock] = useState(!!initial?.block);
  const [color, setColor] = useState(initial?.block?.color ?? SWATCHES[0]);
  const [blockSize, setBlockSize] = useState<'full' | 'half'>(initial?.block?.size ?? 'half');
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState('');
  const face: CustomFaceDef = {
    text: normalizeCustomText(text) || undefined,
    textSize,
    ink,
    ...(hasBlock ? { block: { color, size: blockSize } } : {}),
  };
  const empty = !face.text && !face.block;
  const save = async () => {
    if (empty) return setHint('Add text or a colour');
    setBusy(true);
    try {
      await onSave(face);
      onClose();
    } catch (e: any) {
      setHint(e.message);
    } finally {
      setBusy(false);
    }
  };
  const seg = <T extends string>(label: string, value: T, set: (v: T) => void, opts: [T, string][]) => (
    <div className="row" role="radiogroup" aria-label={label} style={{ gap: 4 }}>
      {opts.map(([v, l]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          className={value === v ? 'small primary' : 'small'}
          onClick={() => set(v)}
        >
          {l}
        </button>
      ))}
    </div>
  );
  return (
    <>
      <Sheet title={title ?? (initial ? 'Edit card' : 'New card')} label="Card maker" onClose={onClose}>
        <div className="pc-maker">
          <div
            className="card face pc-preview"
            role="img"
            aria-label="Preview"
            style={{ ['--card-w' as any]: '120px' }}
          >
            {empty ? (
              <div className="pc-empty muted small-text">Add text or a colour</div>
            ) : (
              <CustomFace face={face} />
            )}
          </div>
          <div className="pc-fields">
            <label>
              Text
              <textarea
                aria-label="Card text"
                rows={3}
                maxLength={120}
                value={text}
                placeholder="Yes, No, Wait…"
                onKeyDown={(e) => {
                  // private-card-line-breaks: no fifth line
                  if (e.key === 'Enter' && text.split('\n').length >= CUSTOM_MAX_LINES) e.preventDefault();
                }}
                onChange={(e) => {
                  const lines = e.target.value.split('\n');
                  setText(lines.slice(0, CUSTOM_MAX_LINES).join('\n'));
                  setHint(lines.length > CUSTOM_MAX_LINES ? `At most ${CUSTOM_MAX_LINES} lines` : '');
                }}
              />
            </label>
            {seg('Text size', textSize, setTextSize, [
              ['full', 'Full'],
              ['half', 'Half'],
            ])}
            {seg('Text colour', ink, setInk, [
              ['black', 'Black'],
              ['white', 'White'],
            ])}
            <label className="row" style={{ gap: 6 }}>
              <input
                type="checkbox"
                checked={hasBlock}
                onChange={(e) => (setHasBlock(e.target.checked), setHint(''))}
                style={{ width: 'auto' }}
              />
              Colour block
            </label>
            <button
              type="button"
              className="small"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => setPicking(true)}
            >
              Pick from a card
            </button>
            {hasBlock && (
              <>
                <div className="row wrap" role="radiogroup" aria-label="Block colour" style={{ gap: 4 }}>
                  {SWATCHES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      role="radio"
                      aria-checked={color === c}
                      aria-label={c}
                      className={`pc-swatch${color === c ? ' on' : ''}`}
                      style={{ background: c }}
                      onClick={() => setColor(c)}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label="Other colour"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    style={{ width: 36, padding: 0 }}
                  />
                </div>
                {seg('Block size', blockSize, setBlockSize, [
                  ['full', 'Full'],
                  ['half', 'Half'],
                ])}
              </>
            )}
          </div>
        </div>
        {hint && (
          <p className="error small-text" role="alert">
            {hint}
          </p>
        )}
        <div className="row" style={{ justifyContent: 'flex-end', marginTop: 10 }}>
          <button onClick={onClose}>Cancel</button>
          <button className="primary" disabled={busy} onClick={save}>
            Save
          </button>
        </div>
      </Sheet>
      {picking && (
        <ColourFromCard
          table={table}
          onClose={() => setPicking(false)}
          onPick={(c) => {
            setColor(c);
            if (!hasBlock) {
              setHasBlock(true);
              setBlockSize('half');
            }
            setHint('');
            setPicking(false);
          }}
        />
      )}
    </>
  );
}

/** Decks: the owner's private cards: New card, Edit, Clone, Delete (each saves at once). */
export function MyPrivateCards() {
  const toast = useApp((s) => s.toast);
  const [deck, setDeck] = useState<PrivateDeck | null>(null);
  const [making, setMaking] = useState<{ card?: CardDef } | null>(null);
  useEffect(() => {
    api('GET', '/api/private-deck').then(setDeck, (e) => toast(e.message, 'error'));
  }, []);
  const run = (p: Promise<any>) =>
    p.then(
      (d) => {
        setDeck(d);
        return d;
      },
      (e) => toast(e.message, 'error'),
    );
  const remove = async (c: CardDef) => {
    await deletePrivateCard(c).then(
      (d) => d && setDeck(d),
      (e) => toast(e.message, 'error'),
    );
  };
  const n = deck?.cards.length ?? 0;
  return (
    <section aria-label="My private cards" className="pc-section">
      <div className="row">
        <h3 className="grow" style={{ margin: 0 }}>
          My private cards
        </h3>
        <button className="primary small" onClick={() => setMaking({})}>
          New card
        </button>
      </div>
      <p className="small-text muted" style={{ margin: '4px 0 8px' }}>
        Quick cards to say something at any table. Pull them in from a table's Decks sheet.
      </p>
      {deck && n === 0 && <p className="empty">No private cards yet.</p>}
      <ul className="pc-grid" aria-label="Private cards">
        {deck?.cards.map((c, i) => (
          <li key={c.id} className="pc-item" data-testid="private-card">
            <div className="card face" role="img" aria-label={c.name} style={{ ['--card-w' as any]: '84px' }}>
              {c.custom && <CustomFace face={c.custom} />}
              <span className="copy-badge private-mark">
                {i + 1}/{n}
              </span>
            </div>
            <div className="pc-actions">
              <button
                className="small ghost"
                aria-label={`Edit ${c.name}`}
                onClick={() => setMaking({ card: c })}
              >
                Edit
              </button>
              <button
                className="small ghost"
                aria-label={`Clone ${c.name}`}
                onClick={() => run(api('POST', `/api/private-deck/cards/${c.id}/clone`))}
              >
                Clone
              </button>
              <button className="small ghost" aria-label={`Delete ${c.name}`} onClick={() => remove(c)}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
      {making && (
        <PrivateCardMaker
          initial={making.card?.custom}
          onClose={() => setMaking(null)}
          onSave={(face) => savePrivateCard(face, making.card?.id).then(setDeck)}
        />
      )}
    </section>
  );
}

/** private-cards: asks the server to bring my private cards to this table. */
export function pullPrivate(tableId: string): Promise<unknown> {
  const s = getSocket();
  if (!s) return Promise.reject(Object.assign(new Error('Not connected'), { code: 'OFFLINE' }));
  return s.request({ t: 'table.pullPrivate', tableId });
}

/**
 * private-cards-entry: "+ Private cards" in the Areas row (or the area map). One tap pulls my cards in;
 * with none yet it opens the card maker, and saving the first card pulls it in. `onPulled` follows the cards.
 */
export function PullPrivateEntry({
  table,
  className,
  onPulled,
}: {
  /** the viewer's table (pick-colour-from-table: its zones and decks are offered when picking a colour) */
  table: TableView;
  className: string;
  onPulled: () => void;
}) {
  const tableId = table.id;
  const toast = useApp((s) => s.toast);
  const [making, setMaking] = useState(false);
  const [busy, setBusy] = useState(false);
  const pull = async () => {
    setBusy(true);
    try {
      await pullPrivate(tableId);
      onPulled();
    } catch (e: any) {
      if (e.code === 'NO_CARDS') setMaking(true);
      else toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <button className={className} aria-label="Pull in my private cards" disabled={busy} onClick={pull}>
        + Private cards
      </button>
      {making && (
        <PrivateCardMaker
          table={table}
          onClose={() => setMaking(false)}
          onSave={async (face) => {
            await savePrivateCard(face);
            await pullPrivate(tableId);
            onPulled();
          }}
        />
      )}
    </>
  );
}
