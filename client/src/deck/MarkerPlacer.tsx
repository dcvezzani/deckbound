import { useRef, useState, type CSSProperties } from 'react';
import type { CardView, TableDeckView, TableView } from '@vct/shared';
import { CardFace } from '../components/Card';
import { initialsOf } from '../lib/mover';
import { inkOn } from '../table/anim';
import { useTable } from '../store/table';
import { spotFromPoint, type Spot } from './markerSpot';

/**
 * marker-placement: choose where player markers sit on a deck's cards, for the whole table. The card is drawn large
 * with a sample marker in my colour: a tap moves it to that spot and a drag carries it; Save sets it for every card of
 * the deck, Reset to corner puts it back at the top left.
 */
export function MarkerPlacer({
  view,
  card,
  deck,
  width,
  onClose,
}: {
  view: TableView;
  card: CardView;
  deck: TableDeckView;
  width: number;
  onClose: () => void;
}) {
  const [spot, setSpot] = useState<Spot | null>(deck.markerSpot ?? null);
  const box = useRef<HTMLSpanElement>(null);
  const dragging = useRef(false);
  const me = view.seats.find((s) => s.id === view.me.seatId);
  const name = me?.name ?? 'Me';
  const color = me?.color ?? '#888';
  const sample = { initials: initialsOf(name), color, ink: inkOn(color), name };
  // the card drawn with this deck's spot as it would be saved
  const decks = view.decks.map((d) => (d.id === deck.id ? { ...d, markerSpot: spot ?? undefined } : d));
  const moveTo = (x: number, y: number) => {
    const el = box.current?.querySelector<HTMLElement>('.card');
    if (el) setSpot(spotFromPoint(el.getBoundingClientRect(), x, y));
  };
  const save = () => {
    void useTable.getState().send({ type: 'markerSpot', deck: deck.id, spot });
    onClose();
  };
  return (
    // full view's own swipes and taps stay out of the placer
    <div
      className="dk-marker-placer"
      role="dialog"
      aria-label="Place marker"
      onPointerDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <h2>Place marker</h2>
      <p className="muted small-text">
        Drag the marker or tap a spot. It moves on every {deck.name} card, for everyone.
      </p>
      <span
        ref={box}
        className="dk-marker-card"
        data-testid="marker-card"
        style={{ ['--card-w' as string]: `${width}px` } as CSSProperties}
        onPointerDown={(e) => {
          if (e.button > 0) return;
          dragging.current = true;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          moveTo(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (dragging.current) moveTo(e.clientX, e.clientY);
        }}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <CardFace card={card} decks={decks} large upright mover={sample} />
      </span>
      <div className="dk-marker-actions">
        <button className="ghost" onClick={() => setSpot(null)} disabled={!spot}>
          Reset to corner
        </button>
        <button className="ghost" onClick={onClose}>
          Cancel
        </button>
        <button className="primary" onClick={save}>
          Save
        </button>
      </div>
    </div>
  );
}
