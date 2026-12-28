/**
 * deck-selection-footer: with cards selected in the deck editor, a footer fixed to the bottom of the screen moves
 * them together (↑ ↓, Move to…), duplicates, edits, removes, selects all and clears. When it does not fit on one
 * line, Move to…, Duplicate, Remove and Select all go into More… (measured like the table's zone bar).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Sheet } from './ui';
import { movesAnything } from '../lib/deckOrder';

type To = { step: -1 | 1 } | { index: number };

export function DeckSelFooter({
  cards,
  selected,
  archived,
  onMove,
  onDuplicate,
  onEdit,
  onRemove,
  onSelectAll,
  onClear,
}: {
  cards: { id: string; name: string }[];
  selected: string[];
  archived: boolean;
  onMove: (to: To) => void;
  onDuplicate: () => void;
  onEdit: () => void;
  onRemove: () => void;
  onSelectAll: () => void;
  onClear: () => void;
}) {
  const bar = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  const [sheet, setSheet] = useState<null | 'move' | 'more'>(null);
  useLayoutEffect(() => {
    const el = bar.current;
    if (el && !compact && el.scrollWidth > el.clientWidth + 1) setCompact(true);
  });
  useEffect(() => {
    const again = () => setCompact(false);
    window.addEventListener('resize', again);
    return () => window.removeEventListener('resize', again);
  }, []);
  const many = selected.length > 1;
  useEffect(() => setCompact(false), [many]);
  const can = (to: To) => !archived && movesAnything(cards, selected, to);
  const allSelected = selected.length === cards.length;
  const want = new Set(selected);
  const rest = cards.filter((c) => !want.has(c.id));
  const go = (to: To) => {
    onMove(to);
    setSheet(null);
  };
  const extra = (inMore: boolean) => (
    <>
      <button className="small" disabled={archived || !rest.length} onClick={() => setSheet('move')}>
        Move to…
      </button>
      <button
        className="small"
        disabled={archived}
        onClick={() => {
          onDuplicate();
          if (inMore) setSheet(null);
        }}
      >
        Duplicate
      </button>
      <button
        className="small"
        disabled={archived}
        onClick={() => {
          onRemove();
          if (inMore) setSheet(null);
        }}
      >
        Remove
      </button>
      <button
        className="small ghost"
        disabled={allSelected}
        onClick={() => {
          onSelectAll();
          if (inMore) setSheet(null);
        }}
      >
        Select all
      </button>
    </>
  );
  return (
    <>
      <div
        ref={bar}
        className={`deck-selbar${compact ? ' compact' : ''}`}
        role="toolbar"
        aria-label="Selection actions"
      >
        <strong data-testid="deck-selection-count">{selected.length} selected</strong>
        <button
          className="small ghost"
          aria-label="Move selected cards up"
          disabled={!can({ step: -1 })}
          onClick={() => onMove({ step: -1 })}
        >
          ↑
        </button>
        <button
          className="small ghost"
          aria-label="Move selected cards down"
          disabled={!can({ step: 1 })}
          onClick={() => onMove({ step: 1 })}
        >
          ↓
        </button>
        {/* bulk-card-edit: name, description, back, copies and properties of all selected cards */}
        <button className="small" disabled={archived} onClick={onEdit}>
          Edit…
        </button>
        {compact ? (
          <button className="small" onClick={() => setSheet('more')}>
            More…
          </button>
        ) : (
          extra(false)
        )}
        <button className="small ghost" onClick={onClear}>
          Clear
        </button>
      </div>
      {sheet === 'more' && (
        <Sheet
          title={`${selected.length} selected`}
          label="More selection actions"
          onClose={() => setSheet(null)}
        >
          <div className="deck-selmore">{extra(true)}</div>
        </Sheet>
      )}
      {sheet === 'move' && (
        <Sheet
          title={`Move ${selected.length} card${selected.length === 1 ? '' : 's'}`}
          onClose={() => setSheet(null)}
        >
          <div className="deck-selmore">
            <button disabled={!can({ index: 0 })} onClick={() => go({ index: 0 })}>
              To the top
            </button>
            <button disabled={!can({ index: rest.length })} onClick={() => go({ index: rest.length })}>
              To the bottom
            </button>
          </div>
          {rest.length > 0 && (
            <>
              <h3 className="small-text muted">Before</h3>
              <div className="deck-selmore">
                {rest.map((c, i) => (
                  <button key={c.id} disabled={!can({ index: i })} onClick={() => go({ index: i })}>
                    Before {c.name}
                  </button>
                ))}
              </div>
            </>
          )}
        </Sheet>
      )}
    </>
  );
}
