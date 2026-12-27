/**
 * card-image-editing: frames a library image's original in the card shape. The frame stays put; the picture moves
 * (drag), zooms (pinch or the slider) and turns a quarter at a time under it. Saving makes a new library image.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ImageEdit, LibraryImage } from '@vct/shared';
import { api } from '../lib/api';
import { autocrop, CARD_RATIO } from '../lib/autocrop';
import { Sheet } from './ui';

type View = { s: number; tx: number; ty: number };
type Rot = ImageEdit['rotate'];
const MAX_ZOOM = 6;

export function ImageEditor({
  image,
  onSaved,
  onClose,
}: {
  image: Pick<LibraryImage, 'id' | 'name' | 'edit'>;
  onSaved: (img: LibraryImage) => void;
  onClose: () => void;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const [rot, setRot] = useState<Rot>(image.edit?.rotate ?? 0);
  const [view, setView] = useState<View | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [fw, setFw] = useState(280);
  const fh = fw / CARD_RATIO;

  useEffect(() => {
    let u = '';
    api<Blob>('GET', `/api/library/images/${image.id}/original`)
      .then((b) => setUrl((u = URL.createObjectURL(b))))
      .catch((e) => setErr(e.message));
    return () => {
      if (u) URL.revokeObjectURL(u);
    };
  }, [image.id]);
  useLayoutEffect(() => {
    const w = Math.min(320, window.innerWidth - 64, window.innerHeight * 0.5 * CARD_RATIO);
    setFw(Math.max(160, Math.round(w)));
  }, []);

  // the picture's size once rotated
  const rw = nat ? (rot % 180 ? nat.h : nat.w) : 0;
  const rh = nat ? (rot % 180 ? nat.w : nat.h) : 0;
  const cover = nat ? Math.max(fw / rw, fh / rh) : 1;
  const contain = nat ? Math.min(fw / rw, fh / rh) : 1;
  const minS = Math.min(contain, cover);
  const maxS = cover * MAX_ZOOM;
  const centred = (s: number): View => ({ s, tx: (fw - rw * s) / 2, ty: (fh - rh * s) / 2 });

  // start from the last framing, or the picture covering the frame
  useEffect(() => {
    if (!nat || view) return;
    const e = image.edit;
    if (e && e.rotate === rot) {
      const s = fw / e.w;
      setView({ s, tx: -e.x * s, ty: -e.y * s });
    } else setView(centred(cover));
  }, [nat, view]);

  const clampS = (s: number) => Math.min(maxS, Math.max(minS, s));
  /** Zooms to `s` keeping the frame point (px, py) still. */
  const zoomAt = (v: View, s: number, px = fw / 2, py = fh / 2): View => {
    const n = clampS(s);
    return { s: n, tx: px - ((px - v.tx) * n) / v.s, ty: py - ((py - v.ty) * n) / v.s };
  };

  // drag and pinch
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const onDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const onMove = (e: React.PointerEvent) => {
    const prev = pts.current.get(e.pointerId);
    if (!prev || !view) return;
    const before = [...pts.current.values()];
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const after = [...pts.current.values()];
    if (after.length === 1) {
      setView({ ...view, tx: view.tx + e.clientX - prev.x, ty: view.ty + e.clientY - prev.y });
      return;
    }
    const [a0, b0] = before;
    const [a1, b1] = after;
    const d0 = Math.hypot(a0.x - b0.x, a0.y - b0.y) || 1;
    const d1 = Math.hypot(a1.x - b1.x, a1.y - b1.y);
    const r = frameRef.current!.getBoundingClientRect();
    const mx0 = (a0.x + b0.x) / 2 - r.left;
    const my0 = (a0.y + b0.y) / 2 - r.top;
    const mx1 = (a1.x + b1.x) / 2 - r.left;
    const my1 = (a1.y + b1.y) / 2 - r.top;
    const z = zoomAt(view, (view.s * d1) / d0, mx0, my0);
    setView({ ...z, tx: z.tx + mx1 - mx0, ty: z.ty + my1 - my0 });
  };
  const onUp = (e: React.PointerEvent) => pts.current.delete(e.pointerId);

  const rotate = () => {
    setRot(((rot + 90) % 360) as Rot);
    setView(null); // re-centred once the new size is known
  };

  const autoCrop = () => {
    const el = imgRef.current;
    if (!el || !nat) return;
    const k = Math.min(1, 400 / Math.max(nat.w, nat.h));
    const cw = Math.round(rw * k);
    const ch = Math.round(rh * k);
    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    const g = c.getContext('2d', { willReadFrequently: true });
    if (!g) return;
    g.translate(cw / 2, ch / 2);
    g.rotate((rot * Math.PI) / 180);
    g.drawImage(el, (-nat.w * k) / 2, (-nat.h * k) / 2, nat.w * k, nat.h * k);
    const box = autocrop(g.getImageData(0, 0, cw, ch));
    if (!box) return setErr('No card found against the background. Frame it by hand.');
    setErr('');
    const s = clampS(fw / (box.w / k));
    setView({ s, tx: -(box.x / k) * s, ty: -(box.y / k) * s });
  };

  const save = async () => {
    if (!view) return;
    const edit: ImageEdit = {
      rotate: rot,
      x: Math.round(-view.tx / view.s),
      y: Math.round(-view.ty / view.s),
      w: Math.max(8, Math.round(fw / view.s)),
      h: Math.max(8, Math.round(fh / view.s)),
    };
    setBusy(true);
    try {
      onSaved(await api<LibraryImage>('POST', `/api/library/images/${image.id}/edit`, edit));
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  // the slider runs on a log scale between "whole picture" and 6× cover
  const sliderOf = (s: number) => Math.round((Math.log(s / minS) / Math.log(maxS / minS)) * 100) || 0;
  const sOfSlider = (v: number) => minS * Math.pow(maxS / minS, v / 100);

  return (
    <Sheet title={`Edit ${image.name}`} label="Edit image" onClose={onClose}>
      <div
        ref={frameRef}
        className="img-edit-frame"
        data-testid="image-frame"
        style={{ width: fw, height: fh }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onWheel={(e) => view && setView(zoomAt(view, view.s * (e.deltaY < 0 ? 1.1 : 1 / 1.1)))}
      >
        {url && (
          <div
            className="img-edit-pic"
            style={
              view && nat
                ? {
                    width: rw * view.s,
                    height: rh * view.s,
                    transform: `translate(${view.tx}px, ${view.ty}px)`,
                  }
                : { visibility: 'hidden' }
            }
          >
            <img
              ref={imgRef}
              src={url}
              alt={image.name}
              draggable={false}
              onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
              style={
                view && nat
                  ? {
                      width: nat.w * view.s,
                      height: nat.h * view.s,
                      transform: `translate(-50%, -50%) rotate(${rot}deg)`,
                    }
                  : undefined
              }
            />
          </div>
        )}
        {!url && !err && <p className="muted small-text">Loading the original…</p>}
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <label htmlFor="img-zoom" className="small-text">
          Zoom
        </label>
        <input
          id="img-zoom"
          type="range"
          min={0}
          max={100}
          value={view ? sliderOf(view.s) : 0}
          disabled={!view}
          onChange={(e) => view && setView(zoomAt(view, sOfSlider(Number(e.target.value))))}
          style={{ flex: 1 }}
        />
      </div>
      <div className="row wrap" style={{ marginTop: 8 }}>
        <button className="small" disabled={!view} onClick={autoCrop}>
          Auto-crop
        </button>
        <button className="small" disabled={!view} onClick={rotate}>
          Rotate 90°
        </button>
        <button className="small" disabled={!view} onClick={() => setView(centred(cover))}>
          Reset
        </button>
      </div>
      {err && (
        <p className="err" role="alert">
          {err}
        </p>
      )}
      <div className="row" style={{ marginTop: 12 }}>
        <span className="grow" />
        <button onClick={onClose}>Cancel</button>
        <button className="primary" disabled={!view || busy} onClick={() => void save()}>
          Save
        </button>
      </div>
    </Sheet>
  );
}
