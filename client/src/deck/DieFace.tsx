/** custom-dice: draws a die: its shape by its number of sides, its colors, and what a side shows. */
import { createContext, useContext, useState } from 'react';
import { DIE_COLOR, charsOf, faceLabel, sideColors, type DieIcon, type Face } from '@vct/shared';
import { imageUrl } from '../lib/api';
import { glyphOn } from '../lib/contrast';
import { ICON_PATHS } from './dieIcons';

/** Known shapes in a 100 x 100 box, each with the room for its glyph: middle, width and height. */
const SHAPES: Record<number, { points?: string; y: number; w: number; h: number }> = {
  2: { y: 50, w: 66, h: 50 }, // a coin
  4: { points: '50,5 97,90 3,90', y: 66, w: 46, h: 38 },
  6: { points: '9,9 91,9 91,91 9,91', y: 50, w: 70, h: 60 },
  8: { points: '50,2 96,50 50,98 4,50', y: 50, w: 56, h: 44 },
  10: { points: '50,2 97,42 80,82 50,98 20,82 3,42', y: 51, w: 60, h: 48 },
  12: { points: '50,2 97,37 79,95 21,95 3,37', y: 54, w: 64, h: 50 },
  20: { points: '50,2 93,26 93,74 50,98 7,74 7,26', y: 50, w: 68, h: 50 },
};
/** Every other number of sides. */
const NEUTRAL = { points: '30,5 70,5 95,30 95,70 70,95 30,95 5,70 5,30', y: 50, w: 74, h: 54 };

/** dice-images: the share link a setup was opened with, which its dice's images need too. */
export const DiceShare = createContext<string | undefined>(undefined);

/** dice-images: a side's picture: an empty frame while it loads, and a question mark when it can't be shown. */
function FaceImage({ id, size, y, glyph }: { id: string; size: number; y: number; glyph: string }) {
  const share = useContext(DiceShare);
  const [state, setState] = useState<'loading' | 'ready' | 'missing'>('loading');
  const box = { x: 50 - size / 2, y: y - size / 2, width: size, height: size };
  return (
    <g data-image={state}>
      {state === 'loading' && <rect {...box} rx="4" fill={glyph} opacity="0.15" />}
      {state === 'missing' ? (
        <text x="50" y={y} textAnchor="middle" dominantBaseline="central" fill={glyph} fontSize={size * 0.8}>
          ?
        </text>
      ) : (
        <image
          {...box}
          href={imageUrl(id, false, share)}
          onLoad={() => setState('ready')}
          onError={() => setState('missing')}
        />
      )}
    </g>
  );
}

const isEmoji = (c: string) => /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(c);
/** The font size that fits a text into a width and height (the font's own widths, a little rounded up). */
export function glyphSize(text: string, w: number, h: number): number {
  const wide = charsOf(text).reduce((n, c) => n + (isEmoji(c) ? 1.35 : /[MWmw@]/.test(c) ? 0.95 : 0.68), 0);
  return Math.round(Math.min(h * 0.8, w / Math.max(wide, 0.68)) * 10) / 10;
}

export function DieShape({
  sides,
  color: dieColor = DIE_COLOR,
  glyph: dieGlyph,
  face,
}: {
  sides: number;
  color?: string;
  glyph?: string;
  /** What it reads (null = not rolled). */
  face: Face | null;
}) {
  const { color = DIE_COLOR, glyph: chosen } = sideColors({ color: dieColor, glyph: dieGlyph }, face);
  const glyph = glyphOn(color, chosen);
  const s = SHAPES[sides] ?? NEUTRAL;
  const line = { fill: color, stroke: glyph, strokeOpacity: 0.75, strokeWidth: 4 };
  const text = !face
    ? '–'
    : face.kind === 'number'
      ? String(face.value)
      : face.kind === 'text'
        ? face.text
        : '';
  const icon = Math.min(s.w, s.h);
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className="dk-die-shape"
      data-shape={SHAPES[sides] ? sides : 'other'}
    >
      {s.points ? (
        <polygon points={s.points} strokeLinejoin="round" {...line} />
      ) : (
        <circle cx="50" cy="50" r="46" {...line} />
      )}
      {face?.kind === 'icon' ? (
        <path
          d={ICON_PATHS[face.icon]}
          fill={glyph}
          transform={`translate(${50 - icon / 2} ${s.y - icon / 2}) scale(${icon / 256})`}
        />
      ) : face?.kind === 'image' ? (
        <FaceImage key={face.diceImageId} id={face.diceImageId} size={icon} y={s.y} glyph={glyph} />
      ) : (
        <text
          x="50"
          y={s.y}
          textAnchor="middle"
          dominantBaseline="central"
          fill={glyph}
          fontSize={glyphSize(text, s.w, s.h)}
        >
          {text}
        </text>
      )}
    </svg>
  );
}

const ICON_LABELS: Partial<Record<DieIcon, string>> = {
  x: 'Cross',
  smiley: 'Smile',
  'smiley-sad': 'Sad face',
  'castle-turret': 'Tower',
  'arrows-clockwise': 'Go again',
  'hand-fist': 'Fist',
  'paw-print': 'Paw',
  'heart-break': 'Broken heart',
  prohibit: 'Forbidden',
  question: 'Question mark',
};
export const iconLabel = (i: DieIcon): string =>
  ICON_LABELS[i] ?? (i[0].toUpperCase() + i.slice(1)).replaceAll('-', ' ');

/** For screen readers: "House die number 1, Heart (2)". */
export const sayDie = (name: string, n: string, face: Face | null) =>
  `${name} number ${n}, ${face ? faceLabel(face) : 'not rolled'}`;
