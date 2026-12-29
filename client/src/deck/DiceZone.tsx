/**
 * dice-zones: a zone of dice everyone shares. A tap picks a die for my own rolls (sticky, kept by the server); Roll
 * rolls my picks, or every die when none are picked. Holding Roll (or its ▾) rolls for another player.
 */
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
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

/**
 * My picks the server doesn't have yet, by table and zone: a tap shows at once, wherever the zone's dice are drawn, and
 * quick taps build on each other. `n` counts the taps.
 */
const usePending = create<Record<string, { n: number; dice: string[] | null } | undefined>>(() => ({}));

function useDice(view: TableView, zone: ZoneView) {
  const set = zone.dice!;
  const me = view.me;
  // another player's copy: Roll there is for them, so my own picks are not marked on it
  const theirs = zone.kind === 'player' && zone.seatId !== me.seatId;
  const own = view.dicePicks?.[pickKey(zone)]?.[me.playerId];
  const key = `${view.id} ${pickKey(zone)}`;
  const waiting = usePending((s) => s[key]);
  const pending = waiting?.dice ?? null;
  const picked = me.spectator || theirs ? [] : pending ? onlyDice(set, pending) : effectivePicks(set, own);
  const choose = async (dice: string[] | null) => {
    const n = (usePending.getState()[key]?.n ?? 0) + 1;
    usePending.setState({ [key]: { n, dice } });
    await useTable.getState().send({ type: 'dicePick', zone: zone.id, dice });
    if (usePending.getState()[key]?.n === n) usePending.setState({ [key]: undefined });
  };
  const rollFor = () =>
    useDeck
      .getState()
      .setSheet({ kind: 'rollFor', zone: zone.id, ...(theirs && zone.seatId ? { seat: zone.seatId } : {}) });
  const owner = theirs ? view.seats.find((s) => s.id === zone.seatId) : undefined;
  return {
    set,
    theirs,
    picked,
    others: view.seats.some((s) => s.playerId && s.id !== me.seatId),
    canRoll: !me.spectator && (!theirs || !!owner?.playerId),
    hasOwn: !me.spectator && !theirs && (own !== undefined || !!pending),
    toggle: me.spectator || theirs ? undefined : (id: string) => void choose(flip(picked, id)),
    useDefault: () => void choose(null),
    rollFor,
    /** Rolls my picks (true once rolled); on another player's copy, asks what to roll for them. */
    roll: async () => {
      if (!theirs) return (await useTable.getState().send({ type: 'diceRoll', zone: zone.id })).ok;
      rollFor();
      return false;
    },
    label: owner ? `Roll for ${owner.name}…` : rollLabel(picked.length),
  };
}

/** Rolls on a tap; holding it rolls for another player. */
function RollButton({
  dice,
  className = 'primary',
}: {
  dice: ReturnType<typeof useDice>;
  className?: string;
}) {
  const { others, rollFor, roll, label } = dice;
  const hold = useRef<{ t: number; x: number; y: number } | null>(null);
  const held = useRef(false);
  const cancel = () => {
    if (hold.current) clearTimeout(hold.current.t);
    hold.current = null;
  };
  useEffect(() => cancel, []);
  return (
    <button
      type="button"
      className={className}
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
        if (hold.current && Math.hypot(e.clientX - hold.current.x, e.clientY - hold.current.y) > 10) cancel();
      }}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => e.preventDefault()}
      onClick={() => {
        // (the click that ends a hold only opened the sheet)
        if (held.current) held.current = false;
        else void roll();
      }}
    >
      {label}
    </button>
  );
}

const LastRoll = ({ zone, hidden = false }: { zone: ZoneView; hidden?: boolean }) => (
  <p className={`dk-dice-last${hidden ? ' sr-only' : ''}`} role="status" data-testid="last-roll">
    {zone.lastRoll ? rollLine(zone.lastRoll) : 'Not rolled yet'}
  </p>
);

/** The zone's dice and, unless it is compact (compact-dice: Roll is on its header line then), their actions. */
export function DiceZoneBody({
  view,
  zone,
  compact = false,
}: {
  view: TableView;
  zone: ZoneView;
  compact?: boolean;
}) {
  const dice = useDice(view, zone);
  return (
    <div className="dk-dice" data-testid={`dice-${zone.name}`}>
      <DicePicker
        set={dice.set}
        values={zone.diceValues}
        picked={dice.picked}
        onToggle={dice.toggle}
        label={`Dice in ${zoneTitle(view, zone)}`}
      />
      {/* (a compact zone only says the roll to screen readers) */}
      <LastRoll zone={zone} hidden={compact} />
      {!compact && dice.canRoll && (
        <div className="dk-dice-actions">
          <span className="dk-roll">
            <RollButton dice={dice} />
            {dice.others && !dice.theirs && (
              <button type="button" aria-label="Roll for another player" onClick={dice.rollFor}>
                ▾
              </button>
            )}
          </span>
          {dice.hasOwn && (
            <button type="button" className="dk-dice-default" onClick={dice.useDefault}>
              Use table default
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** compact-dice: Roll on a compact zone's header line. */
export function DiceHeaderRoll({ view, zone }: { view: TableView; zone: ZoneView }) {
  const dice = useDice(view, zone);
  return dice.canRoll ? <RollButton dice={dice} className="primary dk-head-roll" /> : null;
}

/** compact-dice: a dice zone's part of its header menu: the dice with their names, the last roll and every action. */
export function DiceMenu({ view, zone, onClose }: { view: TableView; zone: ZoneView; onClose: () => void }) {
  const dice = useDice(view, zone);
  return (
    <>
      <DicePicker
        set={dice.set}
        values={zone.diceValues}
        picked={dice.picked}
        onToggle={dice.toggle}
        label={`Dice in ${zoneTitle(view, zone)}`}
      />
      <LastRoll zone={zone} />
      {dice.canRoll && (
        <div className="actions">
          <button
            type="button"
            className="primary"
            onClick={async () => {
              if (await dice.roll()) onClose();
            }}
          >
            {dice.label}
          </button>
          {dice.others && !dice.theirs && (
            <button type="button" onClick={dice.rollFor}>
              Roll for…
            </button>
          )}
          {dice.hasOwn && (
            <button type="button" onClick={dice.useDefault}>
              Use table default
            </button>
          )}
        </div>
      )}
    </>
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
