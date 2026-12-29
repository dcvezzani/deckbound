/**
 * dice-zones: a zone of dice everyone shares. A tap picks a die for my own rolls (sticky, kept by the server); Roll
 * rolls my picks, or every die when none are picked. Holding Roll (or its ▾) rolls for another player.
 */
import { useEffect, useRef, useState } from 'react';
import {
  effectivePicks,
  entryName,
  faceOf,
  onlyDice,
  rollLine,
  type DiceSet,
  type TableView,
  type ZoneView,
} from '@vct/shared';
import { Sheet } from '../components/ui';
import { useApp } from '../store/app';
import { useTable } from '../store/table';
import { DieShape, sayDie } from './DieFace';
import { HOLD_MS } from './gestures';
import { useDeck, zoneTitle } from './store';

/** The set's dice as a row of buttons that can be picked. */
export function DicePicker({
  set,
  values,
  picked,
  onToggle,
  label,
}: {
  set: DiceSet;
  values?: Record<string, number>;
  picked: string[];
  onToggle?: (id: string) => void;
  label: string;
}) {
  return (
    <div className="dk-dice-row" role="group" aria-label={label}>
      {set.dice.flatMap((e) =>
        Array.from({ length: e.count }, (_, i) => {
          const id = `${e.key}-${i + 1}`;
          const side = values?.[id];
          const face = side ? faceOf(e.design?.faces, side) : null;
          return (
            <button
              key={id}
              type="button"
              className="dk-die"
              data-die={id}
              aria-label={sayDie(entryName(e), String(i + 1), face)}
              {...(onToggle ? { 'aria-pressed': picked.includes(id) } : { disabled: true })}
              onClick={() => onToggle?.(id)}
            >
              <DieShape sides={e.sides} color={e.color} glyph={e.glyph} face={face} />
              <small aria-hidden="true">{entryName(e)}</small>
            </button>
          );
        }),
      )}
    </div>
  );
}

const flip = (list: string[], id: string) =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
const rollLabel = (n: number) => (n ? `Roll ${n}` : 'Roll all');
const pickKey = (z: ZoneView) => z.group ?? z.id;

export function DiceZoneBody({ view, zone }: { view: TableView; zone: ZoneView }) {
  const set = zone.dice!;
  const me = view.me;
  // another player's copy: Roll there is for them, so my own picks are not marked on it
  const theirs = zone.kind === 'player' && zone.seatId !== me.seatId;
  const own = view.dicePicks?.[pickKey(zone)]?.[me.playerId];
  // a tap shows at once; quick taps build on each other until the server has them
  const [pending, setPending] = useState<string[] | null>(null);
  const tap = useRef(0);
  const picked = me.spectator || theirs ? [] : pending ? onlyDice(set, pending) : effectivePicks(set, own);
  const others = view.seats.some((s) => s.playerId && s.id !== me.seatId);
  const choose = async (dice: string[] | null) => {
    const n = ++tap.current;
    setPending(dice);
    await useTable.getState().send({ type: 'dicePick', zone: zone.id, dice });
    if (tap.current === n) setPending(null);
  };
  const rollFor = () =>
    useDeck
      .getState()
      .setSheet({ kind: 'rollFor', zone: zone.id, ...(theirs && zone.seatId ? { seat: zone.seatId } : {}) });
  const roll = () =>
    theirs ? rollFor() : void useTable.getState().send({ type: 'diceRoll', zone: zone.id });

  const hold = useRef<{ t: number; x: number; y: number } | null>(null);
  const held = useRef(false);
  const cancel = () => {
    if (hold.current) clearTimeout(hold.current.t);
    hold.current = null;
  };
  useEffect(() => cancel, []);
  const owner = theirs ? view.seats.find((s) => s.id === zone.seatId) : undefined;
  return (
    <div className="dk-dice" data-testid={`dice-${zone.name}`}>
      <DicePicker
        set={set}
        values={zone.diceValues}
        picked={picked}
        onToggle={me.spectator || theirs ? undefined : (id) => void choose(flip(picked, id))}
        label={`Dice in ${zoneTitle(view, zone)}`}
      />
      <p className="dk-dice-last" role="status" data-testid="last-roll">
        {zone.lastRoll ? rollLine(zone.lastRoll) : 'Not rolled yet'}
      </p>
      {!me.spectator && (!theirs || owner?.playerId) && (
        <div className="dk-dice-actions">
          <span className="dk-roll">
            <button
              type="button"
              className="primary"
              title={others ? 'Press and hold to roll for another player' : undefined}
              onPointerDown={(e) => {
                held.current = false;
                cancel();
                if (e.button > 0 || !others) return;
                hold.current = {
                  x: e.clientX,
                  y: e.clientY,
                  t: window.setTimeout(() => {
                    hold.current = null;
                    held.current = true;
                    navigator.vibrate?.(10);
                    rollFor();
                  }, HOLD_MS),
                };
              }}
              onPointerMove={(e) => {
                if (hold.current && Math.hypot(e.clientX - hold.current.x, e.clientY - hold.current.y) > 10)
                  cancel();
              }}
              onPointerUp={cancel}
              onPointerCancel={cancel}
              onContextMenu={(e) => e.preventDefault()}
              onClick={() => {
                // (the click that ends a hold only opened the sheet)
                if (held.current) held.current = false;
                else roll();
              }}
            >
              {owner ? `Roll for ${owner.name}…` : rollLabel(picked.length)}
            </button>
            {others && !theirs && (
              <button type="button" aria-label="Roll for another player" onClick={rollFor}>
                ▾
              </button>
            )}
          </span>
          {!theirs && (own !== undefined || pending) && (
            <button type="button" className="dk-dice-default" onClick={() => void choose(null)}>
              Use table default
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** Rolls for another player: choose the zone and the player where needed, then their dice for this one roll. */
export function RollForSheet({
  view,
  zones,
  zoneId,
  seatId,
  onClose,
}: {
  view: TableView;
  /** The dice zones to choose from when none is given. */
  zones: ZoneView[];
  zoneId?: string;
  seatId?: string;
  onClose: () => void;
}) {
  const [zid, setZid] = useState(zoneId ?? (zones.length === 1 ? zones[0].id : undefined));
  const [sid, setSid] = useState(seatId);
  const [dice, setDice] = useState<string[] | null>(null);
  const others = view.seats.filter((s) => s.playerId && s.id !== view.me.seatId);
  const seat = others.find((s) => s.id === sid);
  const picked = view.zones.find((z) => z.id === zid && z.layout === 'dice');
  // a one-per-player zone: the dice on that player's own copy
  const zone =
    picked?.kind === 'player' && seat
      ? view.zones.find((z) => z.group === picked.group && z.seatId === seat.id)
      : picked;
  if (view.me.spectator) return null;
  if (sid && !seat)
    return (
      <Sheet title="Roll dice" onClose={onClose}>
        <p>That player has left the table.</p>
      </Sheet>
    );
  if (!seat)
    return (
      <Sheet title="Roll for…" onClose={onClose}>
        <div className="dk-menu">
          {others.map((s) => (
            <button key={s.id} onClick={() => setSid(s.id)}>
              {s.name}
              {!s.connected && !s.guest && !s.phoneHost ? ' (away)' : ''}
            </button>
          ))}
        </div>
      </Sheet>
    );
  if (!zone?.dice)
    return (
      <Sheet title={`Roll for ${seat.name}`} onClose={onClose}>
        {zones.length ? (
          <div className="dk-menu">
            {zones.map((z) => (
              <button key={z.id} onClick={() => setZid(z.id)}>
                {z.name}
              </button>
            ))}
          </div>
        ) : (
          <p>Those dice are gone.</p>
        )}
      </Sheet>
    );
  const theirs = effectivePicks(zone.dice, view.dicePicks?.[pickKey(zone)]?.[seat.playerId!]);
  const now = dice ? onlyDice(zone.dice, dice) : theirs;
  const roll = async () => {
    const ack = await useTable
      .getState()
      .send({ type: 'diceRoll', zone: zone.id, as: seat.id, ...(dice ? { dice: now } : {}) });
    if (!ack.ok) return;
    onClose();
    // their copy may not be on my screen: tell me what came up
    const after = useTable.getState().view?.zones.find((z) => z.id === zone.id);
    if (after?.lastRoll && !document.querySelector(`[data-z="${CSS.escape(zone.id)}"]`))
      useApp.getState().toast(rollLine(after.lastRoll));
  };
  return (
    <Sheet title={`Roll for ${seat.name}`} onClose={onClose}>
      <DicePicker
        set={zone.dice}
        values={zone.diceValues}
        picked={now}
        onToggle={(id) => setDice(flip(now, id))}
        label={`Dice for ${seat.name}`}
      />
      <p className="muted small-text">
        {dice
          ? 'Changed for this roll only.'
          : `${seat.name}'s picks. Tap to change them for this roll only.`}
      </p>
      <div className="actions">
        <button type="button" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="primary" onClick={() => void roll()}>
          {rollLabel(now.length)}
        </button>
      </div>
    </Sheet>
  );
}
