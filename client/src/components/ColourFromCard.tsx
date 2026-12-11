import { useEffect, useRef, useState } from 'react';
import type { CardDef, DeckSummary, TableView } from '@vct/shared';
import { api, imageUrl } from '../lib/api';
import { Sheet } from './ui';
import { zoneSources } from './zoneSources';

/** pick-colour-from-card: where a pointer falls on an image drawn with `object-fit: contain` in a box. */
export function toImagePixel(
  p: { x: number; y: number },
  box: { left: number; top: number; width: number; height: number },
  natural: { w: number; h: number },
): { x: number; y: number } | null {
  const scale = Math.min(box.width / natural.w, box.height / natural.h);
  const dw = natural.w * scale;
  const dh = natural.h * scale;
  const x = (p.x - box.left - (box.width - dw) / 2) / scale;
  const y = (p.y - box.top - (box.height - dh) / 2) / scale;
  if (x < 0 || y < 0 || x >= natural.w || y >= natural.h) return null;
  return { x: Math.floor(x), y: Math.floor(y) };
}

const hex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

type Source = { id: string; name: string; group: string; defs?: CardDef[] };

/**
 * pick-colour-from-card: choose a deck, scrub to a card with an image and press on it; a magnifier shows the
 * spot, and lifting the finger takes that colour.
 */
export function ColourFromCard({
  table,
  onPick,
  onClose,
}: {
  /** pick-colour-from-table: the viewer's table, when the maker is opened at one */
  table?: TableView;
  onPick: (color: string) => void;
  onClose: () => void;
}) {
  // the table's zones first (pick-colour-from-table), then its decks, then my decks and the built-in ones
  const [sources, setSources] = useState<Source[]>(() => [
    ...(table ? zoneSources(table).map((z) => ({ id: z.id, name: z.name, group: 'On the table' })) : []),
    ...(table?.decks ?? []).map((d) => ({
      id: `t:${d.id}`,
      name: d.name,
      group: 'At this table',
      defs: d.defs,
    })),
  ]);
  // a zone's cards are taken when it is chosen, from the table as it is then, so the scrubber holds still
  const latest = useRef(table);
  latest.current = table;
  const [pick, setPick] = useState<string>('');
  const [defs, setDefs] = useState<CardDef[] | null>(null);
  const [i, setI] = useState(0);
  useEffect(() => {
    api('GET', '/api/decks').then(
      (r: { decks: DeckSummary[]; builtIn: DeckSummary[] }) =>
        setSources((s) => [
          ...s,
          ...r.decks.map((d) => ({ id: d.id, name: d.name, group: 'My decks' })),
          ...r.builtIn.map((d) => ({ id: d.id, name: d.name, group: 'Built-in' })),
        ]),
      () => {},
    );
  }, []);
  useEffect(() => {
    if (!pick) return;
    const s = sources.find((x) => x.id === pick);
    setI(0);
    if (pick.startsWith('z:'))
      setDefs(latest.current ? (zoneSources(latest.current).find((z) => z.id === pick)?.defs ?? []) : []);
    else if (s?.defs) setDefs(s.defs.filter((d) => d.frontImageId));
    else {
      setDefs(null);
      api('GET', `/api/decks/${pick}`).then(
        (d) => setDefs((d.content.cards as CardDef[]).filter((c) => c.frontImageId)),
        () => setDefs([]),
      );
    }
  }, [pick]);
  const groups = [...new Set(sources.map((s) => s.group))];
  const card = defs?.[i];
  return (
    <Sheet title="Pick from a card" onClose={onClose}>
      <select aria-label="Deck" value={pick} onChange={(e) => setPick(e.target.value)}>
        <option value="">{table ? 'Choose cards on the table or a deck…' : 'Choose a deck…'}</option>
        {groups.map((g) => (
          <optgroup key={g} label={g}>
            {sources
              .filter((s) => s.group === g)
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
      {pick && defs && !defs.length && <p className="muted small-text">No card images here.</p>}
      {card && (
        <>
          <Sampler key={card.frontImageId} imageId={card.frontImageId!} name={card.name} onPick={onPick} />
          <div className="row" style={{ alignItems: 'center', gap: 8 }}>
            <button aria-label="Previous card" disabled={i <= 0} onClick={() => setI(i - 1)}>
              ‹
            </button>
            <input
              type="range"
              aria-label="Scrub through the cards"
              min={0}
              max={defs!.length - 1}
              value={i}
              onChange={(e) => setI(Number(e.target.value))}
              style={{ flex: 1 }}
            />
            <button aria-label="Next card" disabled={i >= defs!.length - 1} onClick={() => setI(i + 1)}>
              ›
            </button>
          </div>
          <p className="small-text muted" style={{ textAlign: 'center', margin: 0 }}>
            {card.name} · {i + 1} of {defs!.length} · press on the card and lift to take a colour
          </p>
        </>
      )}
    </Sheet>
  );
}

const LENS = 96;
const ZOOM = 6;

function Sampler({ imageId, name, onPick }: { imageId: string; name: string; onPick: (c: string) => void }) {
  const img = useRef<HTMLImageElement>(null);
  const data = useRef<HTMLCanvasElement | null>(null);
  const lens = useRef<HTMLCanvasElement>(null);
  const [bad, setBad] = useState(false);
  const [at, setAt] = useState<{ x: number; y: number; color: string } | null>(null);
  const load = () => {
    const el = img.current!;
    const k = Math.min(1, 1200 / Math.max(el.naturalWidth, el.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(el.naturalWidth * k));
    c.height = Math.max(1, Math.round(el.naturalHeight * k));
    try {
      c.getContext('2d', { willReadFrequently: true })!.drawImage(el, 0, 0, c.width, c.height);
      c.getContext('2d')!.getImageData(0, 0, 1, 1);
      data.current = c;
    } catch {
      setBad(true);
    }
  };
  const sample = (e: React.PointerEvent): string | null => {
    const c = data.current;
    if (!c) return null;
    const r = img.current!.getBoundingClientRect();
    const p = toImagePixel({ x: e.clientX, y: e.clientY }, r, { w: c.width, h: c.height });
    if (!p) return null;
    const x0 = Math.max(0, p.x - 1);
    const y0 = Math.max(0, p.y - 1);
    const w = Math.min(3, c.width - x0);
    const h = Math.min(3, c.height - y0);
    const px = c.getContext('2d')!.getImageData(x0, y0, w, h).data;
    let rr = 0,
      gg = 0,
      bb = 0,
      n = 0;
    for (let j = 0; j < px.length; j += 4) {
      if (px[j + 3] < 128) continue; // transparent letterbox
      rr += px[j];
      gg += px[j + 1];
      bb += px[j + 2];
      n++;
    }
    if (!n) return null;
    const color = hex(rr / n, gg / n, bb / n);
    setAt({ x: e.clientX, y: e.clientY, color });
    // the magnifier: the spot under the finger, enlarged, above the finger
    const l = lens.current?.getContext('2d');
    if (l) {
      l.imageSmoothingEnabled = false;
      l.clearRect(0, 0, LENS, LENS);
      const s = LENS / ZOOM;
      l.drawImage(c, p.x - s / 2, p.y - s / 2, s, s, 0, 0, LENS, LENS);
    }
    return color;
  };
  return (
    <div className="cfc-stage">
      <img
        ref={img}
        className="cfc-img"
        src={imageUrl(imageId)}
        alt={name}
        draggable={false}
        onLoad={load}
        onError={() => setBad(true)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          sample(e);
        }}
        onPointerMove={(e) => at && sample(e)}
        onPointerUp={(e) => {
          const c = sample(e) ?? at?.color;
          setAt(null);
          if (c) onPick(c);
        }}
        onPointerCancel={() => setAt(null)}
      />
      {bad && <p className="muted small-text">Can't read this image.</p>}
      <div
        className="cfc-lens"
        aria-hidden
        style={at ? { left: at.x - LENS / 2, top: at.y - LENS - 36 } : { display: 'none' }}
      >
        <canvas ref={lens} width={LENS} height={LENS} />
        <span className="cfc-cross" />
        {at && <span className="cfc-chip" style={{ background: at.color }} data-testid="sampled" />}
      </div>
    </div>
  );
}
