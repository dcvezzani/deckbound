import { useState, type CSSProperties } from 'react';
import type { CardDef, CardView, TableView, ZoneView } from '@vct/shared';
import { CardFace, findDef } from '../components/Card';
import { Sheet } from '../components/ui';
import { MetaList } from '../pages/DeckEditor';
import { seatName } from './store';

export interface CardInfoModel {
  card: CardView;
  zone: ZoneView;
  /** Present only when the viewer can see the card's face. */
  def?: CardDef;
  /** "Copy 2 of 3" (visible cards only). */
  copy?: string;
  /** The deck name, when another loaded deck has a card of the same name. */
  deckName?: string;
  /** Where the card is: "Draw, card 7 of 40", "In Sam's hand", "In your hand". */
  where: string;
  faceDown: boolean;
}

/** What card info may show about a card handle, from the viewer's own view of the table. */
export function cardInfoModel(view: TableView, h: string): CardInfoModel | null {
  for (const zone of view.zones) {
    const i = zone.cards.findIndex((c) => c.h === h);
    if (i < 0) continue;
    const card = zone.cards[i];
    let where: string;
    if (zone.kind === 'hand')
      where = zone.seatId === view.me.seatId ? 'In your hand' : `In ${seatName(view, zone.seatId)}'s hand`;
    else {
      const name = zone.kind === 'player' ? `${seatName(view, zone.seatId)}'s ${zone.name}` : zone.name;
      where = `${name}, card ${i + 1} of ${zone.cards.length}`;
    }
    const def = card.known ? findDef(view.decks, card) : undefined;
    if (!def) return { card, zone, where, faceDown: !card.faceUp };
    const deck = view.decks.find((d) => d.id === card.deck);
    const ambiguous = view.decks.some((d) => d.id !== deck?.id && d.defs.some((x) => x.name === def.name));
    return {
      card,
      zone,
      def,
      copy:
        card.copyNo !== undefined && card.copyOf !== undefined
          ? `Copy ${card.copyNo} of ${card.copyOf}`
          : undefined,
      deckName: ambiguous ? deck?.name : undefined,
      where,
      faceDown: !card.faceUp,
    };
  }
  return null;
}

/** Card info: the card large and upright with everything its deck's author gave it, or only its back and place when hidden. */
export function CardInfoSheet({ view, h, onClose }: { view: TableView; h: string; onClose: () => void }) {
  const [full, setFull] = useState(false);
  const m = cardInfoModel(view, h);
  if (!m) return null;
  const big = (
    <button className="dk-info-card" aria-label="Show the card full screen" onClick={() => setFull(true)}>
      <CardFace card={m.card} decks={view.decks} large upright />
    </button>
  );
  return (
    <>
      <Sheet title={m.def ? m.def.name : 'Face-down card'} onClose={onClose} label="Card info">
        <div className="dk-info" data-testid="card-info">
          {big}
          <div className="dk-info-text">
            {m.def ? (
              <>
                <p className="dk-info-copy">
                  <strong data-testid="copy-of">{m.copy}</strong>
                  {m.deckName && <span className="muted"> · from {m.deckName}</span>}
                </p>
                {m.def.description && <p className="dk-info-desc">{m.def.description}</p>}
                <MetaList def={m.def} />
                <p className="small-text muted">
                  {m.where}
                  {m.faceDown && ' · face down'}
                </p>
              </>
            ) : (
              <p data-testid="hidden-info">{m.where}</p>
            )}
          </div>
        </div>
      </Sheet>
      {full && <FullCard view={view} card={m.card} onClose={() => setFull(false)} />}
    </>
  );
}

/** The card as large as the screen allows; a tap returns to card info. */
function FullCard({ view, card, onClose }: { view: TableView; card: CardView; onClose: () => void }) {
  const w = Math.max(120, Math.min(window.innerWidth - 32, ((window.innerHeight - 32) * 2.5) / 3.5));
  return (
    <button className="dk-full" aria-label="Back to card info" onClick={onClose} data-testid="card-full">
      <span style={{ ['--card-w' as string]: `${w}px` } as CSSProperties}>
        <CardFace card={card} decks={view.decks} large upright />
      </span>
    </button>
  );
}
