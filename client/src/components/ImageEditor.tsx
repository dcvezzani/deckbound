/**
 * card-image-editing: crops a library image's original. The whole (rotated) picture is shown with a crop box over
 * it: drag an edge or a corner to resize the box, drag inside it to move it, and drag outside it, pinch, the slider
 * or the wheel to pan and zoom the view for precise edges. The result is the crop at its own shape, centred in the
 * card with transparent space around it (fit 'contain'); the preview shows it on a checkerboard. Saving makes a
 * new library image.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ImageEdit, LibraryImage } from '@vct/shared';
import { api } from '../lib/api';
import { autocrop, CARD_RATIO } from '../lib/autocrop';
import { Sheet } from './ui';

type View = { s: number; tx: number; ty: number };
type Rot = ImageEdit['rotate'];
export type Crop = { x: number; y: number; w: number; h: number };
type Handle = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw' | 'move';
const MAX_ZOOM = 8;
const HANDLES: Exclude<Handle, 'move'>[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
const HANDLE_NAMES: Record<Exclude<Handle, 'move'>, string> = {
  n: 'top edge',
  s: 'bottom edge',
  e: 'right edge',
  w: 'left edge',
  ne: 'top right corner',
  nw: 'top left corner',
  se: 'bottom right corner',
  sw: 'bottom left corner',
};
const PREVIEW_W = 96;
const PREVIEW_H = Math.round(PREVIEW_W / CARD_RATIO);

/** Keeps a crop inside a rw×rh picture, at least `min` px each way. */
export function clampCrop(c: Crop, rw: number, rh: number, min = 8): Crop {
  const w = Math.min(rw, Math.max(min, c.w));
  const h = Math.min(rh, Math.max(min, c.h));
  return { x: Math.min(rw - w, Math.max(0, c.x)), y: Math.min(rh - h, Math.max(0, c.y)), w, h };
}

/** Moves one edge (or two, for a corner) of the crop by (dx, dy) picture px, or the whole box for 'move'. */
export function dragCrop(c: Crop, h: Handle, dx: number, dy: number, rw: number, rh: number, min = 8): Crop {
  if (h === 'move') return clampCrop({ ...c, x: c.x + dx, y: c.y + dy }, rw, rh, min);
  let { x, y } = c;
  let r = c.x + c.w;
  let b = c.y + c.h;
  if (h.includes('w')) x = Math.min(r - min, Math.max(0, x + dx));
  if (h.includes('e')) r = Math.max(x + min, Math.min(rw, r + dx));
  if (h.includes('n')) y = Math.min(b - min, Math.max(0, y + dy));
  if (h.includes('s')) b = Math.max(y + min, Math.min(rh, b + dy));
  return { x, y, w: r - x, h: b - y };
}

/** The crop after turning the picture a quarter clockwise (the picture was rh tall before the turn). */
export function rotateCrop(c: Crop, rh: number): Crop {
  return { x: rh - (c.y + c.h), y: c.x, w: c.h, h: c.w };
}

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
  const [crop, setCrop] = useState<Crop | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [stage, setStage] = useState({ w: 300, h: 360 });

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
    const w = Math.max(200, Math.min(380, window.innerWidth - 48));
    const h = Math.max(220, Math.min(440, Math.round(window.innerHeight * 0.45)));
    setStage({ w, h });
  }, []);

  // the picture's size once rotated
  const rw = nat ? (rot % 180 ? nat.h : nat.w) : 0;
  const rh = nat ? (rot % 180 ? nat.w : nat.h) : 0;
  const PAD = 16; // room round the picture so edge handles can be grabbed
  const fit = nat ? Math.min((stage.w - PAD * 2) / rw, (stage.h - PAD * 2) / rh) : 1;
  const minS = fit;
  const maxS = fit * MAX_ZOOM;
  const fitted = (): View => ({ s: fit, tx: (stage.w - rw * fit) / 2, ty: (stage.h - rh * fit) / 2 });
  const whole = (): Crop => ({ x: 0, y: 0, w: rw, h: rh });

  // start from the last crop (kept inside the picture), or the whole picture
  useEffect(() => {
    if (!nat || view) return;
    setView(fitted());
    if (!crop) {
      const e = image.edit;
      setCrop(e && e.rotate === rot ? clampCrop(e, rw, rh) : whole());
    }
  }, [nat, view]);

  const clampS = (s: number) => Math.min(maxS, Math.max(minS, s));
  /** Zooms to `s` keeping the stage point (px, py) still. */
  const zoomAt = (v: View, s: number, px = stage.w / 2, py = stage.h / 2): View => {
    const n = clampS(s);
    return { s: n, tx: px - ((px - v.tx) * n) / v.s, ty: py - ((py - v.ty) * n) / v.s };
  };

  // pointers: a handle or the box drags the crop; elsewhere one finger pans, two pinch
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const grab = useRef<Handle | null>(null);
  const onDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const h = (e.target as HTMLElement).closest<HTMLElement>('[data-handle]')?.dataset.handle as
      Handle | undefined;
    grab.current = pts.current.size === 1 && h ? h : null;
  };
  const onMove = (e: React.PointerEvent) => {
    const prev = pts.current.get(e.pointerId);
    if (!prev || !view || !crop) return;
    const before = [...pts.current.values()];
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const after = [...pts.current.values()];
    if (after.length === 1) {
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      if (grab.current) setCrop(dragCrop(crop, grab.current, dx / view.s, dy / view.s, rw, rh));
      else setView({ ...view, tx: view.tx + dx, ty: view.ty + dy });
      return;
    }
    grab.current = null;
    const [a0, b0] = before;
    const [a1, b1] = after;
    const d0 = Math.hypot(a0.x - b0.x, a0.y - b0.y) || 1;
    const d1 = Math.hypot(a1.x - b1.x, a1.y - b1.y);
    const r = stageRef.current!.getBoundingClientRect();
    const mx0 = (a0.x + b0.x) / 2 - r.left;
    const my0 = (a0.y + b0.y) / 2 - r.top;
    const mx1 = (a1.x + b1.x) / 2 - r.left;
    const my1 = (a1.y + b1.y) / 2 - r.top;
    const z = zoomAt(view, (view.s * d1) / d0, mx0, my0);
    setView({ ...z, tx: z.tx + mx1 - mx0, ty: z.ty + my1 - my0 });
  };
  const onUp = (e: React.PointerEvent) => {
    pts.current.delete(e.pointerId);
    if (!pts.current.size) grab.current = null;
  };

  const rotate = () => {
    if (crop) setCrop(rotateCrop(crop, rh));
    setRot(((rot + 90) % 360) as Rot);
    setView(null); // re-fitted once the new size is known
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
    setCrop(clampCrop({ x: box.x / k, y: box.y / k, w: box.w / k, h: box.h / k }, rw, rh));
  };

  const save = async () => {
    if (!crop) return;
    const c = clampCrop(
      { x: Math.round(crop.x), y: Math.round(crop.y), w: Math.round(crop.w), h: Math.round(crop.h) },
      rw,
      rh,
    );
    const edit: ImageEdit = { rotate: rot, ...c, fit: 'contain' };
    setBusy(true);
    try {
      onSaved(await api<LibraryImage>('POST', `/api/library/images/${image.id}/edit`, edit));
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  // the slider runs on a log scale between "whole picture" and 8×
  const sliderOf = (s: number) => Math.round((Math.log(s / minS) / Math.log(maxS / minS)) * 100) || 0;
  const sOfSlider = (v: number) => minS * Math.pow(maxS / minS, v / 100);

  /** The rotated picture at scale `s`, its top left at (x, y). */
  const picture = (s: number, x: number, y: number, ref?: React.Ref<HTMLImageElement>) =>
    nat && (
      <div
        className="img-edit-pic"
        style={{ width: rw * s, height: rh * s, transform: `translate(${x}px, ${y}px)` }}
      >
        <img
          ref={ref}
          src={url!}
          alt={ref ? image.name : ''}
          draggable={false}
          style={{
            width: nat.w * s,
            height: nat.h * s,
            transform: `translate(-50%, -50%) rotate(${rot}deg)`,
          }}
        />
      </div>
    );

  // the preview: the crop centred at its own shape in the card
  const ps = crop ? Math.min(PREVIEW_W / crop.w, PREVIEW_H / crop.h) : 1;
  const pox = crop ? (PREVIEW_W - crop.w * ps) / 2 : 0;
  const poy = crop ? (PREVIEW_H - crop.h * ps) / 2 : 0;

  return (
    <Sheet title={`Edit ${image.name}`} label="Edit image" onClose={onClose}>
      <div
        ref={stageRef}
        className="img-edit-stage"
        data-testid="image-frame"
        style={{ width: stage.w, height: stage.h }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onWheel={(e) => view && setView(zoomAt(view, view.s * (e.deltaY < 0 ? 1.1 : 1 / 1.1)))}
      >
        {url && !nat && (
          <img
            src={url}
            alt=""
            style={{ display: 'none' }}
            onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          />
        )}
        {url && view && picture(view.s, view.tx, view.ty, imgRef)}
        {view && crop && (
          <div
            className="img-crop"
            data-testid="crop-box"
            data-crop={[crop.x, crop.y, crop.w, crop.h].map(Math.round).join(',')}
            data-handle="move"
            aria-label="Crop box"
            style={{
              left: view.tx + crop.x * view.s,
              top: view.ty + crop.y * view.s,
              width: crop.w * view.s,
              height: crop.h * view.s,
            }}
          >
            {HANDLES.map((h) => (
              <span
                key={h}
                className={`img-crop-h img-crop-${h}`}
                data-handle={h}
                aria-label={`Crop ${HANDLE_NAMES[h]}`}
              />
            ))}
          </div>
        )}
        {!url && !err && <p className="muted small-text">Loading the original…</p>}
      </div>
      <div className="row" style={{ marginTop: 10, alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <div className="row">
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
            <button
              className="small"
              disabled={!view}
              onClick={() => {
                setErr('');
                setCrop(whole());
                setView(fitted());
              }}
            >
              Reset
            </button>
          </div>
        </div>
        <div
          className="img-edit-preview"
          data-testid="crop-preview"
          aria-label="Preview"
          style={{ width: PREVIEW_W, height: PREVIEW_H }}
        >
          {url && crop && (
            <div
              style={{
                position: 'absolute',
                left: pox,
                top: poy,
                width: crop.w * ps,
                height: crop.h * ps,
                overflow: 'hidden',
              }}
            >
              {picture(ps, -crop.x * ps, -crop.y * ps)}
            </div>
          )}
        </div>
      </div>
      {err && (
        <p className="err" role="alert">
          {err}
        </p>
      )}
      <div className="row" style={{ marginTop: 12 }}>
        <span className="grow" />
        <button onClick={onClose}>Cancel</button>
        <button className="primary" disabled={!crop || busy} onClick={() => void save()}>
          Save
        </button>
      </div>
    </Sheet>
  );
}
