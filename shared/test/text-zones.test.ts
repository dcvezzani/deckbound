import { describe, expect, it } from 'vitest';
import { ActionError, expandSetup, recordSetup, SetupContentSchema, checkSetup, type TableState } from '@vct/shared';
import { ALEX, SAM, KIM, run, setup, hand, zoneByName, standardDeck } from './helpers.js';

// text-zones: a zone that shows a short text anyone seated can change
const seatOf = (s: TableState, pid: string) => s.seats.find((x) => x.playerId === pid)!.id;
const code = (f: () => unknown) => {
  try {
    f();
  } catch (e) {
    return (e as ActionError).code;
  }
  return null;
};

function table() {
  const { eng, deckZone } = setup([SAM, KIM]);
  let s = run(eng.state, { type: 'zoneAdd', name: 'Conditions', layout: 'text' }, ALEX.playerId).state;
  s = run(s, { type: 'zoneAdd', name: 'Status', layout: 'text', perPlayer: true }, ALEX.playerId).state;
  return { s, deckZone, cond: zoneByName(s, 'Conditions').id };
}

describe('text-zones', () => {
  it('anyone seated writes the text (trimmed, line breaks kept); it is logged, cut to 80 characters', () => {
    const t = table();
    let s = run(t.s, { type: 'zoneText', zone: t.cond, text: '  Dark Arts\nactive ' }, SAM.playerId).state;
    expect(s.zones[t.cond].text).toBe('Dark Arts\nactive');
    expect(s.log.at(-1)!.text).toBe('Sam changed Conditions: Dark Arts active');
    s = run(s, { type: 'zoneText', zone: t.cond, text: 'x'.repeat(120) }, KIM.playerId).state;
    expect(s.log.at(-1)!.text).toBe(`Kim changed Conditions: ${'x'.repeat(79)}…`);
    s = run(s, { type: 'zoneText', zone: t.cond, text: '' }, KIM.playerId).state;
    expect(s.zones[t.cond].text).toBeUndefined();
    expect(s.log.at(-1)!.text).toBe('Kim cleared Conditions');
    // the same text again changes nothing
    const n = s.log.length;
    expect(run(s, { type: 'zoneText', zone: t.cond, text: '' }, KIM.playerId).state.log.length).toBe(n);
  });

  it('refuses cards, spectators, non-text zones; the Strict turn rule does not block it', () => {
    const t = table();
    const card = t.s.zones[t.deckZone].cards[0];
    expect(code(() => run(t.s, { type: 'move', cards: [card], to: t.cond }, ALEX.playerId))).toBe('NOT_A_CARD_ZONE');
    expect(code(() => run(t.s, { type: 'gather', zones: 'all', to: t.cond }, ALEX.playerId))).toBe('NOT_A_CARD_ZONE');
    expect(code(() => run(t.s, { type: 'zoneText', zone: t.cond, text: 'hi' }, 'nobody'))).toBe('SPECTATOR');
    expect(code(() => run(t.s, { type: 'zoneText', zone: t.deckZone, text: 'hi' }, ALEX.playerId))).toBe('NOT_TEXT_ZONE');
    let s = run(t.s, { type: 'setMode', mode: 'turn' }, ALEX.playerId).state;
    s = run(s, { type: 'settings', turnRule: 'strict' }, ALEX.playerId).state;
    s = run(s, { type: 'zoneText', zone: t.cond, text: 'Round 2' }, SAM.playerId).state;
    expect(s.zones[t.cond].text).toBe('Round 2');
  });

  it('a zone becomes text only when empty, and forgets its text when it stops being text', () => {
    const t = table();
    let s = run(t.s, { type: 'zoneText', zone: t.cond, text: 'x' }, ALEX.playerId).state;
    s = run(s, { type: 'zoneUpdate', zone: t.cond, layout: 'spread' }, ALEX.playerId).state;
    expect(s.zones[t.cond].text).toBeUndefined();
    expect(code(() => run(s, { type: 'zoneUpdate', zone: t.deckZone, layout: 'text' }, ALEX.playerId))).toBe(
      'ZONE_NOT_EMPTY',
    );
  });

  it('per player: each copy has its own text; switching keeps the actor’s', () => {
    const t = table();
    const samStatus = `${zoneByName(t.s, 'Status').group}:${seatOf(t.s, SAM.playerId)}`;
    let s = run(t.s, { type: 'zoneText', zone: samStatus, text: 'Stunned' }, KIM.playerId).state;
    expect(s.log.at(-1)!.text).toBe("Kim changed Sam's Status: Stunned");
    const others = Object.values(s.zones).filter((z) => z.group && z.id !== samStatus && z.layout === 'text');
    expect(others.every((z) => !z.text)).toBe(true);
    // to shared: the actor's copy's text
    const alexStatus = `${zoneByName(s, 'Status').group}:${seatOf(s, ALEX.playerId)}`;
    s = run(s, { type: 'zoneText', zone: alexStatus, text: 'Ready' }, ALEX.playerId).state;
    s = run(s, { type: 'zoneSetPerPlayer', zone: samStatus, perPlayer: false }, ALEX.playerId).state;
    expect(zoneByName(s, 'Status').text).toBe('Ready');
    // back to one per player: only the actor's copy keeps it
    s = run(s, { type: 'zoneSetPerPlayer', zone: zoneByName(s, 'Status').id, perPlayer: true }, ALEX.playerId).state;
    const texts = Object.values(s.zones)
      .filter((z) => z.name === 'Status')
      .map((z) => [z.seatId, z.text ?? '']);
    expect(texts).toContainEqual([seatOf(s, ALEX.playerId), 'Ready']);
    expect(texts.filter(([, x]) => x)).toHaveLength(1);
    expect(hand(s, ALEX.playerId)).toBeTruthy();
  });

  it('setups record text zones with their text, check them, and apply them', () => {
    const t = table();
    let s = run(t.s, { type: 'zoneText', zone: t.cond, text: 'Round 1' }, ALEX.playerId).state;
    s = run(s, { type: 'zoneText', zone: `${zoneByName(s, 'Status').group}:${seatOf(s, ALEX.playerId)}`, text: 'Ready' }, ALEX.playerId).state;
    const content = SetupContentSchema.parse(recordSetup(s, { name: 'Notes' }));
    expect(content.zones.find((z) => z.name === 'Conditions')).toMatchObject({ layout: 'text', text: 'Round 1', down: 0, up: 0 });
    expect(content.zones.find((z) => z.name === 'Status')).toMatchObject({ text: 'Ready', perSeat: true });
    expect(checkSetup({ ...content, zones: content.zones.map((z) => (z.layout === 'text' ? { ...z, down: 2 } : z)) })).toMatch(/cannot be dealt/);
    const seated = s.seats.filter((x) => x.playerId);
    const r = expandSetup(content, { seats: seated.map((x) => ({ name: x.name })), deckSizes: Object.fromEntries(content.slots.map((sl) => [sl.id, 52])) });
    if (!r.ok) throw new Error(r.message);
    s = run(s, { type: 'applySetup', setup: { id: 'x', versionId: 'v', name: 'Notes' }, decks: content.slots.map((sl) => ({ slot: sl.id, deck: { ...standardDeck('tdS'), homeZoneId: '' } })), plan: r.plan }, ALEX.playerId).state;
    expect(zoneByName(s, 'Conditions')).toMatchObject({ layout: 'text', text: 'Round 1' });
    expect(Object.values(s.zones).filter((z) => z.name === 'Status').every((z) => z.text === 'Ready')).toBe(true);
  });
});
