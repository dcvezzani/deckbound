/** zone-library: a zone's definition for the library, built from what the table shows, and a short summary of one. */
import {
  diceIds,
  diceName,
  holdsCards,
  isZoneGroup,
  type SavedDef,
  type ZoneDef,
  type ZoneView,
} from '@vct/shared';

const KIND: Record<ZoneDef['layout'], string> = {
  pile: 'Pile',
  spread: 'Spread',
  column: 'Column',
  free: 'Free',
  counters: 'Counters',
  text: 'Text',
  dice: 'Dice',
};

/** The zone's definition (no cards). A free zone with cards but no card positions saves its cards' spots as positions. */
export function zoneDefOf(z: ZoneView, name = z.name): ZoneDef {
  const d: ZoneDef = { name: name.trim().slice(0, 40) || z.name, layout: z.layout, color: z.color };
  if (z.kind !== 'shared') d.perPlayer = true;
  if (z.width) d.width = z.width;
  if (z.newRow) d.newRow = true;
  if (z.compact) d.compact = true;
  if (z.overlap) d.overlap = true;
  if (z.drop !== 'default') d.drop = z.drop;
  if (z.layout === 'free' && z.snap !== 'default') d.snap = z.snap;
  if (holdsCards(z.layout) && z.face !== 'default') d.face = z.face;
  if (z.layout === 'text' && z.text) d.text = z.text;
  if (z.layout === 'dice' && z.dice) d.dice = z.dice;
  if (z.layout === 'free') {
    if (z.h) d.h = z.h;
    if (z.h && z.lockH) d.lockH = true;
    const slots = z.slots?.length ? z.slots : z.cards.map((c) => ({ x: c.x ?? 0.1, y: c.y ?? 0.1 }));
    if (slots.length)
      d.slots = slots.slice(0, 520).map((p) => ({ x: Math.min(1, Math.max(0, p.x)), y: Math.max(0, p.y) }));
    if (z.slotSnap === false) d.slotSnap = false;
  }
  return d;
}

/** e.g. "Free, 28 positions, locked", "Spread, one per player" or "Group of 7 zones: P1, P2, …". */
export function zoneSummary(d: SavedDef): string {
  if (isZoneGroup(d)) {
    const names = d.zones.map((z) => z.name);
    const shown = names.slice(0, 6).join(', ') + (names.length > 6 ? ', …' : '');
    return `Group of ${names.length} zones: ${shown}`;
  }
  const bits = [KIND[d.layout]];
  if (d.dice) bits.push(diceName(d.dice, diceIds(d.dice)));
  if (d.perPlayer) bits.push('one per player');
  if (d.slots?.length) bits.push(`${d.slots.length} position${d.slots.length === 1 ? '' : 's'}`);
  if (d.lockH) bits.push('locked');
  return bits.join(', ');
}

/** The zoneAdd fields for a saved definition. */
export function zoneAddFields(d: ZoneDef) {
  const { name, layout, ...rest } = d;
  return { name, layout, ...rest };
}
