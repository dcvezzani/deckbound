/** dice-images: choosing a library image for a side of a die, and cutting the square it shows. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { DieCrop } from '@vct/shared';
import { ImageLibrary } from '../components/ImageLibrary';
import { Sheet } from '../components/ui';
import { api } from '../lib/api';
import { clampSquare, turnSquare, zoomSquare, type Square } from '../lib/squareCrop';

export type Picked = { id: string; name: string };
export type DieImage = { diceImageId: string; fromImageId: string; crop: DieCrop };

export function PickDieImage({ onPick, onClose }: { onPick: (p: Picked) => void; onClose: () => void }) {
  return (
    <Sheet title="Choose an image" onClose={onClose}>
      <ImageLibrary mode="pick" onPick={(i) => onPick({ id: i.id, name: i.name })} />
    </Sheet>
  );
}

/** The square stays still; the picture under it is dragged, turned and zoomed. */
export function SquareCrop({
  imageId,
  crop,
  onDone,
  onClose,
}: {
  imageId: string;
  crop?: DieCrop;
  onDone: (i: DieImage) => void;
  onClose: () => void;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const [rot, setRot] = useState<DieCrop['rotate']>(crop?.rotate ?? 0);
  const [sq, setSq] = useState<Square | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(280);
  useLayoutEffect(() => setWidth(stage.current?.clientWidth || 280), []);
  useEffect(() => {
    let u = '';
    let on = true;
    api<Blob>('GET', `/api/library/images/${imageId}/die-source`)
      .then((b) => on && setUrl((u = URL.createObjectURL(b))))
      .catch((e) => on && setErr((e as Error).message));
    return () => {
      on = false;
      if (u) URL.revokeObjectURL(u);
    };
  }, [imageId]);

  const rw = nat ? (rot % 180 ? nat.h : nat.w) : 0;
  const rh = nat ? (rot % 180 ? nat.w : nat.h) : 0;
  const most = Math.min(rw, rh);
  const k = sq ? width / sq.size : 1;

  const loaded = (w: number, h: number) => {
    setNat({ w, h });
    const [tw, th] = rot % 180 ? [h, w] : [w, h];
    const size = Math.min(tw, th);
    setSq(clampSquare(crop ?? { x: (tw - size) / 2, y: (th - size) / 2, size }, tw, th));
  };
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const move = (e: React.PointerEvent) => {
    const prev = pts.current.get(e.pointerId);
    if (!prev || !sq) return;
    const before = [...pts.current.values()];
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const after = [...pts.current.values()];
    if (after.length === 1) {
      const dx = (e.clientX - prev.x) / k;
      const dy = (e.clientY - prev.y) / k;
      return setSq((q) => q && clampSquare({ ...q, x: q.x - dx, y: q.y - dy }, rw, rh));
    }
    const d = (p: { x: number; y: number }[]) => Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1;
    const by = d(before) / d(after);
    setSq((q) => q && zoomSquare(q, q.size * by, rw, rh));
  };
  const up = (e: React.PointerEvent) => pts.current.delete(e.pointerId);

  const done = async () => {
    if (!sq) return;
    const c: DieCrop = { rotate: rot, x: Math.floor(sq.x), y: Math.floor(sq.y), size: Math.floor(sq.size) };
    setBusy(true);
    try {
      const r = await api<{ id: string }>('POST', `/api/library/images/${imageId}/die`, c);
      onDone({ diceImageId: r.id, fromImageId: imageId, crop: c });
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <Sheet title="Crop to a square" onClose={onClose}>
      <p className="small-text muted">Drag the picture to place it. Zoom to show less of it.</p>
      <div
        ref={stage}
        className="dk-square-crop"
        data-testid="square-crop"
        data-crop={sq ? [sq.x, sq.y, sq.size].map(Math.floor).join(',') : ''}
        style={{ height: width }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onWheel={(e) => sq && setSq(zoomSquare(sq, sq.size * (e.deltaY < 0 ? 1 / 1.1 : 1.1), rw, rh))}
      >
        {url && (
          <img
            src={url}
            alt=""
            draggable={false}
            onLoad={(e) => !nat && loaded(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
            style={
              nat && sq
                ? {
                    width: nat.w * k,
                    height: nat.h * k,
                    left: (rw / 2 - sq.x) * k,
                    top: (rh / 2 - sq.y) * k,
                    transform: `translate(-50%, -50%) rotate(${rot}deg)`,
                  }
                : { visibility: 'hidden' }
            }
          />
        )}
        {!url && !err && <p className="small-text">Loading…</p>}
      </div>
      <label htmlFor="die-zoom">Zoom</label>
      <input
        id="die-zoom"
        type="range"
        min={0}
        max={100}
        disabled={!sq}
        value={sq && most ? Math.round((Math.log(most / sq.size) / Math.log(8)) * 100) : 0}
        onChange={(e) =>
          sq && setSq(zoomSquare(sq, most / Math.pow(8, Number(e.target.value) / 100), rw, rh))
        }
      />
      {err && (
        <p className="err" role="alert">
          {err}
        </p>
      )}
      <div className="actions">
        <button
          type="button"
          disabled={!sq}
          onClick={() => {
            if (!sq) return;
            setSq(turnSquare(sq, rh));
            setRot(((rot + 90) % 360) as DieCrop['rotate']);
          }}
        >
          Rotate 90°
        </button>
        <button type="button" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="primary" disabled={!sq || busy} onClick={() => void done()}>
          Use image
        </button>
      </div>
    </Sheet>
  );
}
