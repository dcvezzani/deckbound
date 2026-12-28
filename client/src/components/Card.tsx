import type { CSSProperties } from 'react';
import type { CardDef, CardView, CustomFace as CustomFaceDef, TableDeckView } from '@vct/shared';
import { imageUrl } from '../lib/api';
import { rotationTransform } from '../table/rotation';
import { markerStyle } from '../deck/markerSpot';

const SUIT: Record<string, { sym: string; red: boolean }> = {
  Spades: { sym: '♠', red: false },
  Hearts: { sym: '♥', red: true },
  Diamonds: { sym: '♦', red: true },
  Clubs: { sym: '♣', red: false },
  Joker: { sym: '★', red: true },
};

/** Generated face for cards without artwork: name plus key metadata. */
export function TextFace({ def }: { def: Pick<CardDef, 'name' | 'metadata'> }) {
  const md = def.metadata ?? {};
  const suit = typeof md.suit === 'string' ? SUIT[md.suit] : undefined;
  const corner = typeof md.rankLabel === 'string' ? md.rankLabel : undefined;
  const keys = Object.entries(md)
    .filter(([k]) => !['suit', 'rank', 'rankLabel', 'color'].includes(k))
    .slice(0, 3);
  return (
    <div className={`text-face ${suit?.red ? 'red' : ''}`}>
      {corner && suit ? (
        <>
          <span className="corner tl">
            {corner}
            <br />
            {suit.sym}
          </span>
          <span className="pip">{suit.sym}</span>
          <span className="corner br">
            {corner}
            <br />
            {suit.sym}
          </span>
        </>
      ) : (
        <>
          <span className="tf-name">{def.name}</span>
          {keys.map(([k, v]) => (
            <span key={k} className="tf-meta">
              {k}: {Array.isArray(v) ? v.join(', ') : String(v)}
            </span>
          ))}
        </>
      )}
      <span className="sr-only">{def.name}</span>
    </div>
  );
}

/** private-cards: a text size that fits the box (a fraction of the card's width, by the text's length). */
export function customTextSize(text: string, half: boolean): number {
  // private-card-line-breaks: fitted by the longest line (its width) and the number of lines (their height)
  const lines = text.split('\n');
  const n = Math.max(...lines.map((l) => l.length), 1);
  const wrapped = n <= 3 ? 30 : n <= 6 ? 22 : n <= 12 ? 16 : n <= 24 ? 12 : n <= 50 ? 9.5 : 7.5;
  const wide = Math.max(wrapped, Math.min(30, 150 / n));
  const tall = (half ? 50 : 100) / lines.length;
  return Math.min(half ? wide * 0.8 : wide, tall);
}

/** private-cards: a made card: optional text over an optional colour block, inside a black border with white padding. */
export function CustomFace({ face }: { face: CustomFaceDef }) {
  const block = face.block;
  const textHalf = face.textSize !== 'full';
  return (
    <div className="custom-face">
      <div className="cf-inner">
        {block && (
          <div
            className={`cf-block ${block.size === 'full' ? 'full' : 'half'}`}
            style={{ background: block.color }}
            data-testid="cf-block"
          />
        )}
        {face.text && (
          <div
            className={`cf-text ${textHalf ? 'half' : 'full'} ${face.ink === 'white' ? 'white' : 'black'}`}
            style={{ fontSize: `${customTextSize(face.text, textHalf)}cqw` }}
            data-testid="cf-text"
          >
            {face.text}
          </div>
        )}
      </div>
    </div>
  );
}

export function CardBack({ imageId, share }: { imageId?: string; share?: string }) {
  if (imageId)
    return <img className="card-img" src={imageUrl(imageId, true, share)} alt="" draggable={false} />;
  return <div className="gen-back" aria-hidden />;
}

export function findDef(decks: TableDeckView[], c: CardView): CardDef | undefined {
  if (!c.known) return undefined;
  return decks.find((d) => d.id === c.deck)?.defs.find((x) => x.id === c.def);
}

/** A card as rendered on the table. */
export function CardFace({
  card,
  decks,
  style,
  className = '',
  large = false,
  upright = false,
  turnFit,
  turnShift,
  decorative = false,
  mover,
}: {
  card: CardView;
  decks: TableDeckView[];
  style?: CSSProperties;
  className?: string;
  large?: boolean;
  /** card-rotation: draw the card upright whatever its rotation (consistent-card-orientation: no longer used by the Deckbound table). */
  upright?: boolean;
  /** card-rotation: a scale for the rotated card; the loupe and full view use one to fit their boxes. */
  turnFit?: number;
  /** pile-corner-stack: moves a rotated card (fractions of the card width) before it turns about its own centre. */
  turnShift?: { dx: number; dy: number };
  /** pile-shows-turned: a card drawn only to be seen beneath another: no handle, no label, no marks, not announced or tappable. */
  decorative?: boolean;
  /** out-of-turn-play: who put the card in its zone (initials on their color); absent for one's own cards. */
  mover?: { initials: string; color: string; ink: string; name: string };
}) {
  const def = findDef(decks, card);
  const turn = upright ? undefined : rotationTransform(card.rot, turnFit, turnShift);
  const showFace = card.known && (card.faceUp || !!def);
  // A known card that is face down (e.g. my hand, peeked) shows its face dimmed with a "face down" mark.
  const content =
    showFace && def ? (
      def.custom ? (
        <CustomFace face={def.custom} />
      ) : def.frontImageId ? (
        <img className="card-img" src={imageUrl(def.frontImageId, !large)} alt="" draggable={false} />
      ) : (
        <TextFace def={def} />
      )
    ) : (
      <CardBack imageId={card.back} />
    );
  // private-cards: "<owner> n/N" where cards show their copy number
  const deck = def ? decks.find((d) => d.id === card.deck) : undefined;
  const privateMark =
    deck?.private && def
      ? `${deck.ownerName ?? ''} ${deck.defs.indexOf(def) + 1}/${deck.defs.length}`.trim()
      : null;
  const label = def
    ? card.copyOf && card.copyOf > 1
      ? `${def.name} #${card.copyNo}`
      : def.name
    : 'Face-down card';
  return (
    <div
      className={`card ${showFace ? 'face' : 'back'} ${card.known && !card.faceUp ? 'known-down' : ''} ${turn ? 'rotated' : ''} ${className}`}
      style={style}
      {...(decorative ? { 'aria-hidden': true } : { 'data-h': card.h, 'aria-label': label, role: 'img' })}
    >
      {/* card-rotation: a rotated card turns as a whole (border and shadow too) at its normal size; its zone makes room */}
      {turn ? (
        <div className="card-turn" style={{ transform: turn }} data-testid="card-turn" data-rot={card.rot}>
          {content}
        </div>
      ) : (
        content
      )}
      {!decorative && showFace && privateMark && (
        <span className="copy-badge private-mark" data-testid="private-mark">
          {privateMark}
        </span>
      )}
      {!decorative && showFace && !privateMark && card.copyOf !== undefined && card.copyOf > 1 && (
        <span className="copy-badge" data-testid="copy-badge">
          {card.copyNo}/{card.copyOf}
        </span>
      )}
      {!decorative && mover && (
        <span
          className="mover-badge"
          data-testid="mover"
          title={`Played by ${mover.name}`}
          style={{
            background: mover.color,
            color: mover.ink,
            ...markerStyle(decks.find((d) => d.id === card.deck)?.markerSpot),
          }}
        >
          {mover.initials}
        </span>
      )}
      {!decorative && card.shownTo && (
        <span className="mark shown" title="Shown">
          👁
        </span>
      )}
      {!decorative && card.peeked && (
        <span className="mark peek" title="Peeking">
          🔍
        </span>
      )}
    </div>
  );
}

/** Card preview for deck editing/browsing (definition, not instance). */
export function DefCard({
  def,
  back,
  style,
}: {
  def: Pick<CardDef, 'name' | 'metadata' | 'frontImageId' | 'custom'>;
  back?: string;
  style?: CSSProperties;
}) {
  void back;
  return (
    <div className="card face" style={style} role="img" aria-label={def.name}>
      {def.custom ? (
        <CustomFace face={def.custom} />
      ) : def.frontImageId ? (
        <img className="card-img" src={imageUrl(def.frontImageId, true)} alt="" draggable={false} />
      ) : (
        <TextFace def={def} />
      )}
    </div>
  );
}
