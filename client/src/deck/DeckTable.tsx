import { turnPlayCounts } from '../lib/logMarks';
import { turnOrder } from '../lib/turnOrder';
import { turnedFit } from '../table/rotation';
import { ReactButton, ReactionBubbles } from './Reactions';
import {
  Fragment,
  useEffect,
  useMemo,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { api, ApiError } from '../lib/api';
import { zoneAddFields, zoneDefOf, zoneSummary } from '../lib/zoneDef';
import {
  groupOrder,
  halfwayIndex,
  isZoneGroup,
  nextSeat,
  parseSlot,
  slotGroup,
  type Action,
  type CardView,
  type SavedZone,
  type TableView,
  type ZoneLayout,
  type ZoneView,
  DEFAULT_DICE,
  holdsCards,
} from '@vct/shared';
import { useTable } from '../store/table';
import { getSocket, switchPerson, useApp } from '../store/app';
import { CardFace } from '../components/Card';
import { Chat } from '../components/Chat';
import { Sheet } from '../components/ui';
import { PinToggle } from '../components/PinToggle';
import { loadDealPins, saveDealPins, type DealPins } from './dealPins';
import { useUI } from '../table/ui';
import { DecksSheet, SettingsSheet } from '../table/Sheets';
import { ApplySetupSheet, SaveSetupSheet } from '../table/SetupSheets';
import { effectiveHandView, handCollapsed, readHeaderHidden, useHand } from './handView';
import {
  HOLD_MS,
  closePile,
  installGestures,
  landingFaces,
  lensMove,
  refreshFocus,
  turnCarried,
} from './gestures';
import { cascadeHeight, pileDisplay, selectionHs, telescopeLayout, telescopeRole } from './handling';
import { FullView } from './CardInfo';
import { markDropped, useTableAnims } from './anims';
import { sendPoint, usePointPulses } from './points';
import { TextSheet, TextZoneBody } from './TextZone';
import { DiceHeaderRoll, DiceMenu, DiceZoneBody, RollForSheet } from './DiceZone';
import { DiceFields } from './DiceFields';
import { ZoneArrow, ZoneMoveMenu, moveSlots } from './ZoneArrows';
import { initialsOf, moverOf } from '../lib/mover';
import { inkOn } from '../table/anim';
import { markerShown, useMarkers } from './markers';
import { Dial } from './CardDial';
import { NO_DRAG, scrollerAtTop, shouldClose } from './swipeClose';
import { drawCountFor, getDrawCount, setDrawCount, useDrawCount } from '../lib/drawCount';
import { useShared } from '../table/sharedPhone';
import { phonePeople } from '../lib/guests';
import {
  areaItems,
  areaZones,
  itemZones,
  currentArea,
  handOf,
  NO_SEL,
  pruneSel,
  selHas,
  selZones,
  playerLabel,
  resetDeckUI,
  seatName,
  shownSeatOf,
  useDeck,
  zoneTitle,
  fillsLine,
  zoneRuns,
  type AreaItem,
} from './store';
import { PullPrivateEntry } from '../components/PrivateCards';
import { pagesFor } from './selPages';
import {
  align,
  alignToZone,
  alignVerb,
  BASE_H,
  gridPoints,
  shift,
  zoneHeight,
  type AlignHow,
} from './freeLayout';
import { getSnapPrefs, setSnapPref, snapFor } from '../lib/snapPrefs';
import { freeCardSize, selectionMove, toStored } from './gestures';

type LayerTo = 'front' | 'top' | 'bottom' | 'back';
import './deck.css';

const LAYOUT_NAMES: Record<ZoneLayout, string> = {
  pile: 'Pile',
  spread: 'Spread',
  column: 'Column',
  free: 'Free',
  counters: 'Counters',
  text: 'Text',
  dice: 'Dice',
};

async function act(action: Action) {
  // the table store already shows the server's error or notice for every action
  const ack = await useTable.getState().send(action);
  return ack.ok;
}

export function DeckTable({ view }: { view: TableView }) {
  const nav = useNavigate();
  const st = useDeck();
  const oldSheet = useUI((s) => s.sheet);
  const seen = shownSeatOf(view, st.viewSeat);
  const viewingOther = !!seen && seen !== view.me.seatId;
  const area = currentArea(view, st.area);
  const items = areaItems(view, area?.id ?? null, seen);
  const zones = items.flatMap(itemZones);
  const myHand = handOf(view, view.me.seatId);
  // collapsible-hands: the player chips and area tabs can be folded away (remembered per table on this device)
  const headerHidden = useHand((h) => (h.table === view.id ? h.headerHidden : readHeaderHidden(view.id)));
  // private-cards-entry: "+ Private cards" while mine are not here; once pulled in, show their area when it arrives
  const pullable = !view.me.spectator && !view.decks.some((d) => d.private && d.ownerId === view.me.playerId);
  const goPrivate = () => useDeck.setState({ goPrivate: true });
  const privateArea = view.areas.find((a) => a.private)?.id;
  const wantPrivate = useDeck((s) => s.goPrivate);
  useEffect(() => {
    if (wantPrivate && privateArea) useDeck.setState({ area: privateArea, goPrivate: false });
  }, [wantPrivate, privateArea]);
  useEffect(() => useHand.getState().load(view.id), [view.id]);
  const editing = !!area && view.areaLocks[area.id] === view.me.playerId;
  // move-area-tabs: after a move, the edited tab stays in view so its arrows keep working
  const areaAt = area ? view.areas.indexOf(area) : -1;
  useEffect(() => {
    if (!editing || !area) return;
    document
      .querySelector(`.dk-tabs [data-area="${CSS.escape(area.id)}"]`)
      ?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  }, [editing, area?.id, areaAt]);
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => resetDeckUI(), []);
  // shuffle-animation: the server's animation events (shuffles for now)
  useTableAnims(view);
  usePointPulses(view);
  // gestures read the latest view from the store, so they are installed once
  useEffect(
    () =>
      installGestures({
        onPile: (zone) => useDeck.getState().setSheet({ kind: 'zone', zone }),
        onInfo: (h) => useDeck.getState().setSheet({ kind: 'cardInfo', h }),
        onChipTap: (seat) =>
          useDeck.setState({
            viewSeat: seat === useTable.getState().view?.me.seatId ? null : seat,
            sel: NO_SEL,
          }),
        onChipHold: (seat) => chipHold(seat),
        onSwipe: (dir) => {
          const v = useTable.getState().view;
          if (!v) return;
          const i = v.areas.findIndex((a) => a.id === currentArea(v, useDeck.getState().area)?.id);
          const j = Math.max(0, Math.min(v.areas.length - 1, i + dir));
          if (j !== i) useDeck.setState({ area: v.areas[j].id });
        },
      }),
    [],
  );
  // live presence: whose side of the table I'm looking at
  const lookingAt = viewingOther ? seen : null;
  useEffect(() => {
    const t = setTimeout(
      () => getSocket()?.send({ t: 'table.view', tableId: view.id, seat: lookingAt }),
      150,
    );
    return () => clearTimeout(t);
  }, [lookingAt, view.id]);
  // a selection drops cards that moved away
  useEffect(() => {
    const { sel } = useDeck.getState();
    const next = pruneSel(sel, (id) => view.zones.find((x) => x.id === id)?.cards.map((c) => c.h));
    if (next !== sel) useDeck.setState({ sel: next });
  }, [view]);
  // move-zone-groups: the picked zones are dropped on leaving edit mode or changing area, and when they leave the area
  const areaSlots = editing ? (area?.slots ?? []) : null;
  useEffect(() => {
    const { zoneSel } = useDeck.getState();
    if (!zoneSel.length) return;
    const next = areaSlots ? zoneSel.filter((x) => areaSlots.includes(x)) : [];
    if (next.length !== zoneSel.length) useDeck.setState({ zoneSel: next });
  }, [areaSlots]);
  useEffect(() => useDeck.setState({ zoneSel: [] }), [area?.id]);
  // a pile's open fan folds back when the pile is emptied or removed
  useEffect(() => {
    const open = useDeck.getState().openPile;
    if (open && !view.zones.find((z) => z.id === open)?.cards.length) closePile();
  }, [view]);
  // announcements: other people's table changes (areas, zones, turns, seats) pop up for everyone
  const lastLog = useRef<number | null>(null);
  useEffect(() => {
    const last = view.log.at(-1)?.id ?? 0;
    if (lastLog.current === null) {
      lastLog.current = last;
      return;
    }
    for (const e of view.log) {
      if (e.id <= lastLog.current) continue;
      if (e.actor === view.me.playerId) continue;
      // (Show has its own lasting banner, so viewing is not repeated here)
      if (e.kind === 'system' || e.kind === 'turn') useDeck.getState().toast(e.text, e.kind === 'system');
      // hands-while-viewing: cards moved into or out of someone else's hand are announced to everyone
      else if (e.announce) useDeck.getState().toast(e.text, true);
    }
    lastLog.current = last;
  }, [view.log, view.me.playerId]);

  const chipHold = (seat: string) => useDeck.getState().setSheet({ kind: 'turn', seat });

  const [drawer, setDrawer] = useState<DrawerTab | null>(null);
  const selecting = st.sel.items.length > 0;
  useEffect(() => {
    if (selecting) setDrawer(null);
  }, [selecting]);
  const seenHand = viewingOther ? handOf(view, seen) : undefined;
  const sel = st.sel;
  // multi-zone-selection: the picks of every zone, each zone's cards in its order
  const selZoneViews = selZones(sel).flatMap((id) => view.zones.find((z) => z.id === id) ?? []);
  const selInOthers = selZoneViews.some((z) => z.kind !== 'shared' && z.seatId !== view.me.seatId);
  const selected = selZoneViews.flatMap((z) => z.cards.filter((c) => selHas(sel, c.h)));

  return (
    <div className="dk" data-testid="deck-table">
      <header className="dk-top dk-px">
        <button className="dk-icon" aria-label="Back to lobby" onClick={() => nav('/')}>
          ←
        </button>
        <h1 title={view.settings.name}>{view.settings.name}</h1>
        <ModePill view={view} collapsed={headerHidden} onSwitch={() => st.setSheet({ kind: 'mode' })} />
        {view.canUndo && <UndoButton ms={view.undoMsLeft} version={view.version} />}
        <button
          className="dk-icon"
          aria-label={headerHidden ? 'Show players and areas' : 'Hide players and areas'}
          aria-expanded={!headerHidden}
          onClick={() => useHand.getState().setHeaderHidden(view.id, !headerHidden)}
        >
          {headerHidden ? '\u25BE' : '\u25B4'}
        </button>
        <button
          className="dk-icon"
          aria-label="Table settings"
          onClick={() => useUI.getState().setSheet({ kind: 'settings' })}
        >
          ⚙
        </button>
      </header>

      {!headerHidden && <PlayerChips view={view} seen={seen} hover={st.drag?.hover ?? null} />}

      <Banners view={view} editing={editing} areaName={area?.name ?? ''} areaId={area?.id ?? ''} />

      {!headerHidden && (
        <nav
          className="dk-tabs dk-px"
          aria-label="Areas"
          // drag-tab-targets: while dragging, the tabs are targets and the rest of the row scrolls the board up
          {...(st.drag ? { 'data-t': 'edge:up' } : {})}
        >
          {view.areas.map((a, i) => {
            const holder = view.areaLocks[a.id];
            // move-area-tabs: the area I'm editing moves one place left or right from its arrows
            const moving = editing && a.id === area?.id && view.areas.length > 1;
            const arrow = (dir: -1 | 1) => (
              <button
                key={`${a.id}${dir}`}
                className="dk-tabmove"
                aria-label={`Move ${a.name} ${dir < 0 ? 'left' : 'right'}`}
                disabled={dir < 0 ? i === 0 : i === view.areas.length - 1}
                onClick={() => void act({ type: 'areaMove', area: a.id, index: i + dir })}
              >
                {dir < 0 ? '‹' : '›'}
              </button>
            );
            return [
              moving && arrow(-1),
              <button
                key={a.id}
                data-area={a.id}
                {...(st.drag ? { 'data-t': `area:${a.id}` } : {})}
                className={`dk-tab${a.id === area?.id ? ' on' : ''}${st.drag?.hover === `area:${a.id}` ? ' hot' : ''}`}
                aria-pressed={a.id === area?.id}
                onClick={() => useDeck.setState({ area: a.id })}
              >
                {a.name}
                {holder && holder !== view.me.playerId && <small> · {playerLabel(view, holder)}</small>}
              </button>,
              moving && arrow(1),
            ];
          })}
          {pullable && (
            <PullPrivateEntry table={view} className="dk-tab dk-tab-add" onPulled={() => goPrivate()} />
          )}
          <button
            className={`dk-tab end${st.drag?.hover === 'corner' ? ' hot' : ''}`}
            {...(st.drag ? { 'data-t': 'corner' } : {})}
            onClick={() => useDeck.setState({ map: 'tap' })}
          >
            Map
          </button>
          {!view.me.spectator && area && (
            <button
              className="dk-tab"
              aria-pressed={editing}
              onClick={() => act({ type: 'areaEdit', area: area.id, on: !editing })}
            >
              {editing ? 'Done' : 'Edit'}
            </button>
          )}
        </nav>
      )}

      <div className="dk-board dk-px" ref={boardRef}>
        <div className="dk-zones">
          {zoneRuns(items).map((run, r) => {
            const editOf = (slot: string): SlotEdit | null =>
              editing && area
                ? { areaId: area.id, slot, index: area.slots.indexOf(slot), count: area.slots.length }
                : null;
            // per-area-zone-views: every copy drawn as a zone acts on one slot, so only its first copy gets the edit buttons
            const box = (it: Extract<AreaItem, { kind: 'zone' }>, i: number) => (
              <ZoneBox
                key={`${it.slot}#${i}`}
                view={view}
                zone={it.zone}
                edit={
                  items.findIndex((x) => x.kind === 'zone' && x.slot === it.slot) === i
                    ? editOf(it.slot)
                    : null
                }
                short={!!it.short}
              />
            );
            // zone-rows-and-width: a zone set to start a new row begins a new line
            const brk = run.newRow && r > 0 ? <div className="dk-break" aria-hidden /> : null;
            if (run.kind === 'players')
              return (
                <Fragment key={run.item.groups[0].slot}>
                  {brk}
                  <PlayersBlock view={view} groups={run.item.groups} editOf={editOf} />
                </Fragment>
              );
            // compact zones next to each other sit close together, so seven columns fit across a phone
            if (run.kind === 'compact')
              return (
                <Fragment key={`run#${run.at}`}>
                  {brk}
                  <div className="dk-compact-run">{run.items.map((it, k) => box(it, run.at + k))}</div>
                </Fragment>
              );
            // overlapping-columns: overlapping columns next to each other share a row, each partly covering the last
            // (while editing they draw as ordinary columns, so their edit buttons fit)
            if (run.kind === 'overlap' && editing)
              return (
                <Fragment key={`og#${run.at}`}>
                  {brk}
                  {run.items.map((it, k) => box(it, run.at + k))}
                </Fragment>
              );
            if (run.kind === 'overlap')
              return (
                <Fragment key={`og#${run.at}`}>
                  {brk}
                  <OverlapGroup view={view} items={run.items} />
                </Fragment>
              );
            return (
              <Fragment key={`z#${run.at}`}>
                {brk}
                {box(run.item, run.at)}
              </Fragment>
            );
          })}
        </div>
        {!zones.length && (
          <p className="dk-empty">
            This area has no zones yet.{!view.me.spectator && ' Tap Edit to add some.'}
          </p>
        )}
        {editing && (
          <div className="dk-edit-actions">
            <button onClick={() => st.setSheet({ kind: 'addZone' })}>+ Add zone</button>
            <button onClick={() => st.setSheet({ kind: 'addExisting' })}>
              + Show zones from other areas
            </button>
            <button onClick={() => st.setSheet({ kind: 'renameArea' })}>Rename, move or remove area</button>
            <button onClick={() => st.setSheet({ kind: 'removeEmpty' })}>Remove empty zones</button>
          </div>
        )}
        {view.decks.length === 0 && view.me.isHost && (
          <button
            className="dk-primary"
            style={{ margin: '12px 0' }}
            onClick={() => useUI.getState().setSheet({ kind: 'decks' })}
          >
            Load a deck
          </button>
        )}
      </div>

      {view.me.spectator && <div className="dk-banner dk-px">You are watching. Hands stay hidden.</div>}
      {(myHand && !view.me.spectator) || seenHand ? (
        <HandDock view={view} hand={view.me.spectator ? undefined : myHand} other={seenHand} />
      ) : null}

      {/* the selection toolbar takes the bottom tabs' place at the same height, so nothing moves */}
      {selected.length > 0 ? (
        <SelBar
          count={selected.length}
          zones={selZoneViews.length}
          handles={selected.map((c) => c.h)}
          inOthers={selInOthers}
          // hide-shown-cards: Show and Hide when every selected card is in my hand
          mine={
            !!view.me.seatId && selZoneViews.every((z) => z.kind === 'hand' && z.seatId === view.me.seatId)
              ? {
                  anyHidden: selected.some((c) => !c.shownTo?.includes('*')),
                  anyShown: selected.some((c) => !!c.shownTo?.length),
                }
              : null
          }
          spectator={view.me.spectator}
          // free-zone-arrange: two or more cards, all in one free zone
          free={
            selZoneViews.length === 1 && selZoneViews[0].layout === 'free'
              ? {
                  zone: selZoneViews[0],
                  cards: selected.map((c) => ({ h: c.h, x: c.x ?? 0.1, y: c.y ?? 0.1 })),
                }
              : null
          }
        />
      ) : editing && area && st.zoneSel.length > 0 ? (
        <ZoneSelBar slots={area.slots} areaId={area.id} picked={st.zoneSel} />
      ) : (
        <nav className="dk-nav dk-px" aria-label="Panels">
          {(
            [
              ['room', 'Room'],
              ['lobby', 'Lobby'],
              ['log', 'Log'],
              ['notes', 'Notes'],
              ['info', 'Info'],
            ] as const
          ).map(([tab, label]) => (
            <button
              key={tab}
              aria-pressed={drawer === tab}
              onClick={() => setDrawer(drawer === tab ? null : tab)}
            >
              {label}
              <Unread view={view} tab={tab} />
            </button>
          ))}
        </nav>
      )}

      {drawer && <Drawer view={view} tab={drawer} onClose={() => setDrawer(null)} />}
      <ReactionBubbles view={view} />
      <DragAids boardRef={boardRef} />
      <Ghost view={view} />
      <Loupe view={view} />
      <Lens view={view} />
      <PlaceCaret />
      <TurnOver boardRef={boardRef} />
      <PileFan view={view} />
      <AreaMap view={view} seat={seen} />
      <ZoneMoveMenu view={view} areaId={editing && area ? area.id : null} />
      <DeckSheets view={view} seat={seen} areaId={area?.id ?? ''} />
      {oldSheet?.kind === 'settings' && (
        <SettingsSheet view={view} onClose={() => useUI.getState().setSheet(null)} />
      )}
      {oldSheet?.kind === 'decks' && (
        <DecksSheet view={view} onClose={() => useUI.getState().setSheet(null)} />
      )}
      {oldSheet?.kind === 'applySetup' && (
        <ApplySetupSheet
          view={view}
          preset={oldSheet.preset}
          onClose={() => useUI.getState().setSheet(null)}
        />
      )}
      {oldSheet?.kind === 'saveSetup' && (
        <SaveSetupSheet view={view} onClose={() => useUI.getState().setSheet(null)} />
      )}
    </div>
  );
}

function Unread({ view, tab }: { view: TableView; tab: string }) {
  const n = useApp((s) =>
    tab === 'room' ? (s.unread[`table:${view.id}`] ?? 0) : tab === 'lobby' ? (s.unread.lobby ?? 0) : 0,
  );
  return n ? <span className="badge">{n}</span> : null;
}

function UndoButton({ ms, version }: { ms: number; version: number }) {
  const [left, setLeft] = useState(ms);
  useEffect(() => {
    const end = Date.now() + ms;
    setLeft(ms);
    const t = setInterval(() => setLeft(Math.max(0, end - Date.now())), 250);
    return () => clearInterval(t);
  }, [ms, version]);
  if (left <= 0) return null;
  return (
    <button className="dk-pill" aria-label="Undo" onClick={() => act({ type: 'undo' })}>
      Undo {Math.ceil(left / 1000)}
    </button>
  );
}

/** Who is looking at a zone (Show), shown next to it. */
function Watchers({ view, zone }: { view: TableView; zone: string }) {
  const names = view.views
    .filter((v) => v.zone === zone && v.player !== view.me.playerId)
    .map((v) => playerLabel(view, v.player));
  if (!names.length) return null;
  return <em className="dk-eye">{names.join(', ')} viewing</em>;
}

function Banners({
  view,
  editing,
  areaName,
  areaId,
}: {
  view: TableView;
  editing: boolean;
  areaName: string;
  areaId: string;
}) {
  const toasts = useDeck((s) => s.toasts);
  const mine = view.views.filter((v) => v.player === view.me.playerId);
  const others = view.views.filter((v) => v.player !== view.me.playerId);
  const z = (id: string) => view.zones.find((x) => x.id === id);
  if (!mine.length && !others.length && !editing && !toasts.length) return null;
  return (
    <div className="dk-banners dk-px" aria-live="polite">
      {mine.map((v) => (
        <div key={v.zone} className="dk-banner">
          <span>You're viewing {zoneTitle(view, z(v.zone))}. Everyone can see that.</span>
          <button onClick={() => act({ type: 'unview', zone: v.zone })}>Close</button>
        </div>
      ))}
      {others.map((v) => (
        <div
          key={v.player + v.zone}
          className={`dk-banner${z(v.zone)?.seatId === view.me.seatId && z(v.zone)?.kind === 'hand' ? ' loud' : ''}`}
        >
          <span>
            {playerLabel(view, v.player)} is viewing {zoneTitle(view, z(v.zone))}
          </span>
        </div>
      ))}
      {editing && (
        <div className="dk-banner loud">
          <span>You're editing {areaName}. Everyone sees that, and each change is announced.</span>
          <button onClick={() => act({ type: 'areaEdit', area: areaId, on: false })}>Done</button>
        </div>
      )}
      {toasts.map((t) => (
        <div key={t.id} className={`dk-banner${t.loud ? ' loud' : ''}`} role="status">
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
}

function Card({ view, card, badge = true }: { view: TableView; card: CardView; badge?: boolean }) {
  const sel = useDeck((s) => selHas(s.sel, card.h));
  const lifted = useDeck((s) => !!s.drag?.hs.includes(card.h));
  // fading-player-markers: for a few seconds after another player's move, or always with Show markers on
  const marked = useMarkers((s) => markerShown(s, card.h));
  return (
    <CardFace
      card={card}
      decks={view.decks}
      mover={badge && marked ? moverOf(view, card) : undefined}
      className={`${sel ? 'selected dk-sel' : ''}${lifted ? ' dk-lifted' : ''}`}
    />
  );
}

function rowTestId(view: TableView, zone: ZoneView) {
  if (zone.kind === 'hand') return zone.seatId === view.me.seatId ? 'row-hand' : 'row-other-hand';
  return `row-${zone.name}`;
}

/** A row's content width and its card width (from --card-w), kept up to date as the row resizes. */
function useRowBox(ref: React.RefObject<HTMLDivElement>, present: boolean) {
  const [box, setBox] = useState({ w: 0, cw: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const cs = getComputedStyle(el);
      const w = el.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
      const cw =
        parseFloat(cs.getPropertyValue('--card-w')) ||
        el.querySelector<HTMLElement>('.card')?.offsetWidth ||
        52;
      setBox((b) => (Math.abs(b.w - w) < 0.5 && b.cw === cw ? b : { w, cw }));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, present]);
  return box;
}

/** A column: cards cascading downward. After a scrub (or while full view shows one of its cards) it rests on that card. */
function ColumnView({ view, zone }: { view: TableView; zone: ZoneView }) {
  const focus = useDeck((st) => (st.focus?.zone === zone.id ? st.focus.h : null));
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    refreshFocus(zone.id, ref.current);
  });
  return (
    <div ref={ref} className="dk-col" data-testid={`row-${zone.name}`}>
      {zone.cards.map((c) => (
        <div className={`dk-cslot${c.h === focus ? ' focus' : ''}`} key={c.h}>
          <Card view={view} card={c} />
        </div>
      ))}
      {!zone.cards.length && <span className="dk-empty-row">Empty</span>}
    </div>
  );
}

function CardRowView({
  view,
  zone,
  cards,
  testId,
}: {
  view: TableView;
  zone: ZoneView;
  cards?: CardView[];
  testId?: string;
}) {
  const list = cards ?? zone.cards;
  // every card is placed from the row's measured width; the placement never changes for a scrub, so the row looks the
  // same while scrubbing and after the finger lifts (the card in focus stays magnified with its neighbours)
  const focus = useDeck((st) => (st.focus?.zone === zone.id ? st.focus.h : null));
  const focusIdx = focus ? list.findIndex((c) => c.h === focus) : -1;
  const ref = useRef<HTMLDivElement>(null);
  // (measured again when the row appears: an empty row renders without it)
  const box = useRowBox(ref, list.length > 0);
  const layout = box.w ? telescopeLayout(list.length, box.w, box.cw, null) : null;
  useLayoutEffect(() => {
    refreshFocus(zone.id, ref.current);
  });
  if (!list.length)
    return (
      <div className="dk-row" data-testid={testId ?? rowTestId(view, zone)}>
        <span className="dk-empty-row">Empty</span>
      </div>
    );
  return (
    <div
      ref={ref}
      className={`dk-row placed${focusIdx >= 0 ? ' focused' : ''}`}
      data-testid={testId ?? rowTestId(view, zone)}
    >
      {list.map((c, i) => (
        <div
          className={`dk-slot ${telescopeRole(i, focusIdx >= 0 ? focusIdx : null)}`}
          key={c.h}
          style={layout ? { left: layout.left[i], width: layout.strip[i] } : undefined}
        >
          <Card view={view} card={c} />
        </div>
      ))}
    </div>
  );
}

/** move-zone-groups: a slot's name, as the Move to sheet lists it. */
function slotName(view: TableView, slot: string): string {
  const p = parseSlot(slot, view.zones);
  const g = slotGroup(slot);
  const z = view.zones.find((x) => x.id === g || x.group === g);
  const name = z?.name ?? 'Zone';
  if (p.kind === 'all') return `Every player's ${name}`;
  if (p.kind === 'seat') return `${view.seats.find((x) => x.id === p.seatId)?.name ?? 'A player'}'s ${name}`;
  return name;
}

/** move-zone-groups: pick or unpick a slot of the area being edited. */
function toggleZonePick(slot: string) {
  const { zoneSel } = useDeck.getState();
  useDeck.setState({
    zoneSel: zoneSel.includes(slot) ? zoneSel.filter((x) => x !== slot) : [...zoneSel, slot],
  });
}

/** move-zone-groups: with zones picked while editing, the bar moves them together. */
function ZoneSelBar({ slots, areaId, picked }: { slots: string[]; areaId: string; picked: string[] }) {
  const same = (to: { step: -1 | 1 }) => groupOrder(slots, picked, to).every((x, i) => x === slots[i]);
  // zone-library-groups: when the bar would not fit on one line, Move to…, Duplicate, Edit… and Save… go into More…
  const bar = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  const many = picked.length > 1;
  useLayoutEffect(() => {
    const el = bar.current;
    if (el && !compact && el.scrollWidth > el.clientWidth + 1) setCompact(true);
  });
  useEffect(() => {
    const again = () => setCompact(false);
    window.addEventListener('resize', again);
    return () => window.removeEventListener('resize', again);
  }, []);
  useEffect(() => setCompact(false), [many]);
  return (
    <div ref={bar} className="dk-selbar dk-px" role="toolbar" aria-label="Zone selection">
      <b data-testid="zone-selection-count">
        {compact
          ? `${picked.length} selected`
          : picked.length === 1
            ? '1 zone selected'
            : `${picked.length} zones selected`}
      </b>
      <ZoneArrow
        area={areaId}
        slots={picked}
        dir={-1}
        label="Move selected zones earlier"
        disabled={same({ step: -1 })}
      />
      <ZoneArrow
        area={areaId}
        slots={picked}
        dir={1}
        label="Move selected zones later"
        disabled={same({ step: 1 })}
      />
      {!compact && (
        <>
          <button onClick={() => useDeck.getState().setSheet({ kind: 'zonesMove' })}>Move to…</button>
          <button onClick={() => void act({ type: 'zonesDuplicate', area: areaId, slots: picked })}>
            Duplicate
          </button>
        </>
      )}
      {!compact && picked.length > 1 && (
        <button onClick={() => useDeck.getState().setSheet({ kind: 'zonesEdit' })}>Edit…</button>
      )}
      {!compact && <button onClick={() => useDeck.getState().setSheet({ kind: 'saveZones' })}>Save…</button>}
      {compact && <button onClick={() => useDeck.getState().setSheet({ kind: 'zonesMore' })}>More…</button>}
      <button onClick={() => useDeck.setState({ zoneSel: [] })}>Clear</button>
    </div>
  );
}

/** move-zone-groups: where the picked zones go: the start or end of this area, before another zone, or another area. */
function ZonesMoveSheet({ view, areaId, onClose }: { view: TableView; areaId: string; onClose: () => void }) {
  const picked = useDeck((s) => s.zoneSel);
  const a = view.areas.find((x) => x.id === areaId);
  if (!a) return null;
  const rest = a.slots.filter((x) => !picked.includes(x));
  const go = async (to: { index: number } | { area: string }) => {
    if ('area' in to) {
      if (await act({ type: 'zonesMove', area: areaId, slots: picked, to }))
        useDeck.setState({ zoneSel: [] });
    } else await moveSlots(areaId, picked, to);
    onClose();
  };
  const n = picked.length === 1 ? '1 zone' : `${picked.length} zones`;
  return (
    <Sheet title={`Move ${n}`} onClose={onClose}>
      <div className="dk-menu">
        <button onClick={() => go({ index: 0 })}>To the start</button>
        <button onClick={() => go({ index: halfwayIndex(a.slots, picked, -1) })}>Halfway to the start</button>
        <button onClick={() => go({ index: halfwayIndex(a.slots, picked, 1) })}>Halfway to the end</button>
        <button onClick={() => go({ index: rest.length })}>To the end</button>
      </div>
      {rest.length > 0 && (
        <>
          <h3 className="dk-menu-head">Before</h3>
          <div className="dk-menu">
            {rest.map((slot, i) => (
              <button key={slot} onClick={() => go({ index: i })}>
                Before {slotName(view, slot)}
              </button>
            ))}
          </div>
        </>
      )}
      {view.areas.length > 1 && (
        <>
          <h3 className="dk-menu-head">Other areas</h3>
          <div className="dk-menu">
            {view.areas
              .filter((x) => x.id !== areaId)
              .map((x) => (
                <button key={x.id} onClick={() => go({ area: x.id })}>
                  To {x.name}
                </button>
              ))}
          </div>
        </>
      )}
      <div className="actions">
        <button type="button" onClick={onClose}>
          Cancel
        </button>
      </div>
    </Sheet>
  );
}

/** zone-library-groups: Save… from the zone selection bar: one zone, or the picked zones as a group. */
function SaveZonesSheet({ view, areaId, onClose }: { view: TableView; areaId: string; onClose: () => void }) {
  const picked = useDeck((s) => s.zoneSel);
  const area = view.areas.find((a) => a.id === areaId);
  const zones = (area?.slots ?? [])
    .filter((x) => picked.includes(x))
    .map((x) => zoneOfSlot(view, x))
    .filter((z): z is ZoneView => !!z && z.kind !== 'hand');
  const [saved, setSaved] = useState('');
  return (
    <Sheet
      title={zones.length > 1 ? `Save ${zones.length} zones to My zones` : 'Save to My zones'}
      onClose={onClose}
    >
      {zones.length > 1 && <p className="small-text muted">{zones.map((z) => z.name).join(', ')}</p>}
      {zones.length > 0 && <SaveToLibrary zones={zones} startOpen onSaved={setSaved} />}
      <div className="actions">
        <button onClick={onClose}>{saved ? 'Done' : 'Cancel'}</button>
      </div>
    </Sheet>
  );
}

/** zone-library-groups: the zone selection bar's overflow (on a narrow screen). */
function ZonesMoreSheet({ areaId, onClose }: { areaId: string; onClose: () => void }) {
  const picked = useDeck((s) => s.zoneSel);
  return (
    <Sheet title="More" onClose={onClose}>
      <div className="dk-menu">
        <button onClick={() => useDeck.getState().setSheet({ kind: 'zonesMove' })}>Move to…</button>
        <button
          onClick={async () => {
            await act({ type: 'zonesDuplicate', area: areaId, slots: picked });
            onClose();
          }}
        >
          Duplicate
        </button>
        {picked.length > 1 && (
          <button onClick={() => useDeck.getState().setSheet({ kind: 'zonesEdit' })}>Edit…</button>
        )}
        <button onClick={() => useDeck.getState().setSheet({ kind: 'saveZones' })}>Save…</button>
      </div>
      <div className="actions">
        <button onClick={onClose}>Cancel</button>
      </div>
    </Sheet>
  );
}

/** log-rewind: confirm going back to the table as it was right after a log entry, listing what it undoes. */
function RewindSheet({ view, to, onClose }: { view: TableView; to: number; onClose: () => void }) {
  const ids = view.rewindIds ?? [];
  const entry = view.log.find((e) => e.id === to);
  const later = new Set(ids.filter((id) => id > to));
  const undone = view.log.filter((e) => later.has(e.id));
  const gone = !ids.slice(0, -1).includes(to);
  return (
    <Sheet title="Go back to here?" onClose={onClose}>
      <p className="dk-rewind-entry">
        <b>{entry?.text ?? 'An earlier point'}</b>
        {entry && (
          <span className="muted small-text">
            {' '}
            ({new Date(entry.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
          </span>
        )}
      </p>
      {gone ? (
        <p data-testid="rewind-gone">That point can no longer be gone back to.</p>
      ) : (
        <>
          <p>This undoes {later.size === 1 ? '1 action' : `${later.size} actions`}:</p>
          <ul aria-label="Actions undone" className="dk-rewind-list">
            {undone.map((e) => (
              <li key={e.id}>{e.text}</li>
            ))}
          </ul>
          <p className="muted small-text">
            Everyone at the table is told. You can Undo it for a few seconds.
          </p>
        </>
      )}
      <div className="actions">
        <button onClick={onClose}>Cancel</button>
        {!gone && (
          <button className="primary" onClick={async () => (await act({ type: 'rewind', to })) && onClose()}>
            Go back
          </button>
        )}
      </div>
    </Sheet>
  );
}

/** zone-group-edits: the zone an area slot shows (a per-player group's first copy). */
const zoneOfSlot = (view: TableView, slot: string) => {
  const g = slot.includes(':') ? slot.slice(0, slot.indexOf(':')) : slot;
  return view.zones.find((z) => z.id === g || z.group === g);
};

/** zone-group-edits: one value shared by every zone, or undefined when they differ. */
function common<T>(vals: T[]): T | undefined {
  return vals.every((v) => v === vals[0]) ? vals[0] : undefined;
}

/** zone-group-edits: a select whose untouched value is the zones' shared one, or Mixed. */
function MixedSelect<T extends string>({
  id,
  label,
  current,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  current: T | undefined;
  value: T | undefined;
  onChange: (v: T) => void;
  options: [T, string][];
}) {
  const shown = value ?? current ?? '';
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <select id={id} value={shown} onChange={(e) => onChange(e.target.value as T)}>
        {shown === '' && <option value="">Mixed</option>}
        {options.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </>
  );
}

/** zone-group-edits: a checkbox that shows Mixed (indeterminate) until it is changed. */
function MixedCheck({
  label,
  current,
  value,
  onChange,
}: {
  label: string;
  current: boolean | undefined;
  value: boolean | undefined;
  onChange: (v: boolean) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const shown = value ?? current;
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = shown === undefined;
  });
  return (
    <label className="row small-text" style={{ marginTop: 8 }}>
      <input ref={ref} type="checkbox" checked={!!shown} onChange={(e) => onChange(e.target.checked)} />{' '}
      {label}
      {shown === undefined && <span className="muted"> (mixed)</span>}
    </label>
  );
}

/** zone-group-edits: Edit… for two or more picked zones: the settings they all have, Kind and Name as. */
function ZonesEditSheet({ view, areaId, onClose }: { view: TableView; areaId: string; onClose: () => void }) {
  const picked = useDeck((s) => s.zoneSel);
  const area = view.areas.find((a) => a.id === areaId);
  const slots = (area?.slots ?? []).filter((x) => picked.includes(x));
  const zones = slots.map((x) => zoneOfSlot(view, x)).filter((z): z is ZoneView => !!z);
  const [nameAs, setNameAs] = useState('');
  const [kind, setKind] = useState<ZoneLayout>();
  const [width, setWidth] = useState<'fit' | 'half' | 'full'>();
  const [newRow, setNewRow] = useState<boolean>();
  const [compact, setCompact] = useState<boolean>();
  const [overlap, setOverlap] = useState<boolean>();
  const [drop, setDrop] = useState<DropSpot>();
  const [snap, setSnap] = useState<SnapChoice>();
  const [face, setFace] = useState<ArrivalFace>();
  const [lockH, setLockH] = useState<boolean>();
  const [slotSnap, setSlotSnap] = useState<boolean>();
  if (!area || zones.length < 2) return null;
  const curKind = common(zones.map((z) => z.layout));
  const kinds = kind ? [kind] : [...new Set(zones.map((z) => z.layout))];
  const all = (f: (l: ZoneLayout) => boolean) => kinds.every(f);
  const isFree = all((l) => l === 'free');
  const allSlots = isFree && !kind && zones.every((z) => !!z.slots?.length);
  const losing =
    kind && kind !== 'free' ? zones.filter((z) => z.layout === 'free' && z.cards.length).length : 0;
  const mustEmpty = kind && !holdsCards(kind) ? zones.filter((z) => z.cards.length) : [];
  const save = async () => {
    const set: Record<string, unknown> = {};
    if (width) set.width = width;
    if (newRow !== undefined) set.newRow = newRow;
    if (compact !== undefined) set.compact = compact;
    if (overlap !== undefined && all((l) => l === 'column')) set.overlap = overlap;
    if (drop && all(offersDrop)) set.drop = drop === 'default' ? null : drop;
    if (snap && isFree) set.snap = snap === 'default' ? null : snap;
    if (face && all(holdsCards)) set.face = face === 'default' ? null : face;
    if (lockH !== undefined && isFree) set.lockH = lockH;
    if (slotSnap !== undefined && allSlots) set.slotSnap = slotSnap;
    const heights: Record<string, number> = {};
    if (lockH)
      for (const z of zones) {
        const el = document.querySelector<HTMLElement>(`[data-z="${CSS.escape(z.id)}"] .dk-free`);
        if (el) heights[z.id] = Math.min(50, Math.max(1, el.getBoundingClientRect().height / BASE_H));
      }
    const ok = await act({
      type: 'zonesEdit',
      area: areaId,
      slots,
      set,
      ...(kind && kind !== curKind ? { kind } : {}),
      ...(nameAs.trim() ? { nameAs: nameAs.trim() } : {}),
      ...(Object.keys(heights).length ? { heights } : {}),
    });
    if (ok) onClose();
  };
  const cur = <T,>(f: (z: ZoneView) => T) => common(zones.map(f));
  return (
    <Sheet title={`Edit ${zones.length} zones`} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <label htmlFor="dk-gn">Name as</label>
        <input
          id="dk-gn"
          value={nameAs}
          maxLength={36}
          placeholder="Keep their names"
          onChange={(e) => setNameAs(e.target.value)}
        />
        {nameAs.trim() && (
          <p className="small-text muted" data-testid="name-as-note">
            {nameAs.trim()} 1 to {nameAs.trim()} {zones.length}, in board order
          </p>
        )}
        <MixedSelect
          id="dk-gk"
          label="Kind"
          current={curKind}
          value={kind}
          onChange={setKind}
          options={(Object.keys(LAYOUT_NAMES) as ZoneLayout[]).map((l) => [l, LAYOUT_NAMES[l]])}
        />
        {losing > 0 && (
          <p className="small-text" role="alert" data-testid="kind-warning">
            {losing === 1 ? '1 free zone' : `${losing} free zones`} will lose their card spots and positions.
          </p>
        )}
        {mustEmpty.length > 0 && (
          <p className="small-text" role="alert" data-testid="kind-refused">
            Empty {mustEmpty.map((z) => z.name).join(', ')} first.
          </p>
        )}
        <MixedSelect
          id="dk-gw"
          label="Width"
          current={cur((z) => z.width ?? 'fit')}
          value={width}
          onChange={setWidth}
          options={[
            ['fit', 'Fit its cards'],
            ['half', 'Half the row'],
            ['full', 'Full row'],
          ]}
        />
        <MixedCheck
          label="Start a new row"
          current={cur((z) => !!z.newRow)}
          value={newRow}
          onChange={setNewRow}
        />
        <MixedCheck
          label="Compact (small cards, only the room they need)"
          current={cur((z) => !!z.compact)}
          value={compact}
          onChange={setCompact}
        />
        {all((l) => l === 'column') && (
          <MixedCheck
            label="Overlap with neighbouring columns (bigger cards)"
            current={cur((z) => !!z.overlap)}
            value={overlap}
            onChange={setOverlap}
          />
        )}
        {all(offersDrop) && (
          <MixedSelect
            id="dk-gd"
            label="Drop spot"
            current={cur((z) => (z.drop ?? 'default') as DropSpot)}
            value={drop}
            onChange={setDrop}
            options={[
              ['default', "Default (each player's own)"],
              ['inplace', 'In place'],
              ['lens', 'Choose with the lens'],
            ]}
          />
        )}
        {isFree && (
          <MixedSelect
            id="dk-gs"
            label="Snap"
            current={cur((z) => (z.snap ?? 'default') as SnapChoice)}
            value={snap}
            onChange={setSnap}
            options={[
              ['default', "Default (each player's own)"],
              ['off', 'Off'],
              ['cards', 'To other cards'],
              ['grid', 'To a grid'],
            ]}
          />
        )}
        {isFree && (
          <MixedCheck
            label="Lock height (cards stop at its bottom edge)"
            current={kind ? false : cur((z) => !!z.lockH)}
            value={lockH}
            onChange={setLockH}
          />
        )}
        {allSlots && (
          <MixedCheck
            label="Snap to card positions"
            current={cur((z) => z.slotSnap !== false)}
            value={slotSnap}
            onChange={setSlotSnap}
          />
        )}
        {all(holdsCards) && (
          <MixedSelect
            id="dk-gf"
            label="Face on arrival"
            current={cur((z) => (z.face ?? 'default') as ArrivalFace)}
            value={face}
            onChange={setFace}
            options={[
              ['default', 'Default'],
              ['up', 'Face up'],
              ['down', 'Face down'],
            ]}
          />
        )}
        <div className="actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary" disabled={mustEmpty.length > 0}>
            Save
          </button>
        </div>
      </form>
    </Sheet>
  );
}

/** zone-group-edits: the area's zones Remove empty zones would take off the table. */
function emptyZones(view: TableView, areaId: string) {
  const area = view.areas.find((a) => a.id === areaId);
  const homes = new Set(view.decks.map((d) => d.homeZoneId));
  const seen = new Set<string>();
  const out: { id: string; name: string; also: string[] }[] = [];
  for (const slot of area?.slots ?? []) {
    const z = zoneOfSlot(view, slot);
    if (!z || z.kind === 'hand' || !holdsCards(z.layout)) continue;
    const id = z.kind === 'player' && z.group ? z.group : z.id;
    if (seen.has(id)) continue;
    seen.add(id);
    const copies = z.kind === 'player' ? view.zones.filter((x) => x.group === z.group) : [z];
    if (copies.some((c) => c.cards.length || homes.has(c.id))) continue;
    const of = (sl: string) => (sl.includes(':') ? sl.slice(0, sl.indexOf(':')) : sl) === id;
    const also = view.areas.filter((a) => a.id !== areaId && a.slots.some(of)).map((a) => a.name);
    out.push({ id, name: z.name, also });
  }
  return out;
}

/** zone-group-edits: Remove empty zones: a confirm listing them (and where else each is shown). */
function RemoveEmptySheet({
  view,
  areaId,
  onClose,
}: {
  view: TableView;
  areaId: string;
  onClose: () => void;
}) {
  const list = emptyZones(view, areaId);
  const area = view.areas.find((a) => a.id === areaId);
  return (
    <Sheet title="Remove empty zones" onClose={onClose}>
      {list.length === 0 ? (
        <p data-testid="no-empty-zones">{area?.name ?? 'This area'} has no empty zones to remove.</p>
      ) : (
        <>
          <p>
            Remove {list.length === 1 ? 'this zone' : `these ${list.length} zones`} from the table? Text and
            counter zones and decks&apos; home piles are kept.
          </p>
          <ul aria-label="Empty zones" className="dk-empty-list">
            {list.map((z) => (
              <li key={z.id}>
                {z.name}
                {z.also.length > 0 && (
                  <span className="muted small-text">
                    {' '}
                    (also in {z.also.join(', ')}: removing it takes it off the table)
                  </span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="actions">
        <button onClick={onClose}>Cancel</button>
        {list.length > 0 && (
          <button
            className="danger"
            onClick={async () =>
              (await act({ type: 'zonesRemoveEmpty', area: areaId, zones: list.map((z) => z.id) })) &&
              onClose()
            }
          >
            Remove {list.length === 1 ? '1 zone' : `${list.length} zones`}
          </button>
        )}
      </div>
    </Sheet>
  );
}

/** Where a zone sits in the area being edited: the edit buttons move or remove exactly this slot. */
interface SlotEdit {
  areaId: string;
  slot: string;
  index: number;
  count: number;
}

function EditControls({ zone, edit, name }: { zone: ZoneView; edit: SlotEdit; name?: string }) {
  const setSheet = useDeck((s) => s.setSheet);
  const label = name ?? zone.name;
  return (
    <span className="dk-zx">
      <ZoneArrow
        area={edit.areaId}
        slots={[edit.slot]}
        dir={-1}
        label={`Move ${label} earlier`}
        disabled={edit.index === 0}
      />
      <ZoneArrow
        area={edit.areaId}
        slots={[edit.slot]}
        dir={1}
        label={`Move ${label} later`}
        disabled={edit.index === edit.count - 1}
      />
      <button
        aria-label={`Edit ${label}`}
        onClick={() => setSheet({ kind: 'zoneEdit', zone: zone.id, slot: edit.slot })}
      >
        ✎
      </button>
      <button
        aria-label={`Remove ${label}`}
        onClick={() => setSheet({ kind: 'zoneRemove', zone: zone.id, slot: edit.slot })}
      >
        ×
      </button>
    </span>
  );
}

/**
 * A player's copies in a by-player block, in order: overlapping columns next to each other form one overlapped group
 * (overlapping-columns), every other zone stands alone.
 */
function playerRuns(groups: { slot: string; zones: ZoneView[] }[], seatId: string) {
  const runs: Extract<AreaItem, { kind: 'zone' }>[][] = [];
  const overlaps = (z: ZoneView) => !!z.overlap && z.layout === 'column';
  for (const g of groups) {
    const z = g.zones.find((c) => c.seatId === seatId);
    if (!z) continue;
    const item = { kind: 'zone' as const, slot: g.slot, zone: z, short: true };
    const prev = runs[runs.length - 1];
    if (prev && overlaps(z) && overlaps(prev[prev.length - 1].zone) && !z.newRow) prev.push(item);
    else runs.push([item]);
  }
  return runs;
}

/** move-zone-groups: a by-player group's name and edit buttons; a tap outside the buttons picks it. */
function PlayersZonePick({ slot, children }: { slot: string; children: ReactNode }) {
  const picked = useDeck((s) => s.zoneSel.includes(slot));
  return (
    <span
      className={`dk-players-zone${picked ? ' zpicked' : ''}`}
      data-zpick=""
      aria-selected={picked}
      onClick={(e) => {
        if (!(e.target as Element).closest('button')) toggleZonePick(slot);
      }}
    >
      {children}
    </span>
  );
}

/**
 * Every-player zones that follow each other in an area, by player: one row per seat (color strip, name, hand count)
 * holding that player's copy of each zone as compact columns, like the whole table at a glance.
 */
function PlayersBlock({
  view,
  groups,
  editOf,
}: {
  view: TableView;
  groups: { slot: string; name: string; zones: ZoneView[] }[];
  editOf: (slot: string) => SlotEdit | null;
}) {
  const seatIdx = new Map(view.seats.map((s, i) => [s.id, i]));
  // empty-seat-cleanup: an empty seat with nothing in any of its zones has no row
  const holds = (seatId: string) => view.zones.some((z) => z.seatId === seatId && z.cards.length > 0);
  const seats = [...new Set(groups.flatMap((g) => g.zones.map((z) => z.seatId!)))]
    .filter((id) => {
      const seat = view.seats.find((x) => x.id === id);
      return !seat || seat.playerId || seat.handCount > 0 || holds(id);
    })
    .sort((a, b) => (seatIdx.get(a) ?? 0) - (seatIdx.get(b) ?? 0));
  const names = groups.map((g) => g.name);
  return (
    <section
      className="dk-players"
      aria-label={
        groups.every((g) => g.slot.endsWith(':*'))
          ? `Every player's ${names.join(', ')}`
          : `${names.join(', ')}, by player`
      }
    >
      {groups.some((g) => editOf(g.slot)) && (
        <div className="dk-players-edit">
          {groups.map((g) => (
            <PlayersZonePick key={g.slot} slot={g.slot}>
              <b>{g.name}</b>
              <EditControls zone={g.zones[0]} edit={editOf(g.slot)!} name={g.name} />
            </PlayersZonePick>
          ))}
        </div>
      )}
      {seats.map((seatId) => {
        const seat = view.seats.find((x) => x.id === seatId);
        return (
          <div
            key={seatId}
            className="dk-player-row"
            style={{ ['--owner' as string]: seat?.color } as CSSProperties}
            role="group"
            aria-label={`${seat?.name ?? 'Seat'}'s zones`}
          >
            <div className="dk-player-name">
              <b>{seat?.id === view.me.seatId ? `${seat?.name} (you)` : seat?.name}</b>
              <span>{seat?.handCount ?? 0} in hand</span>
            </div>
            <div className="dk-player-zones">
              {playerRuns(groups, seatId).map((run) =>
                run.length > 1 ? (
                  <OverlapGroup key={`og#${run[0].slot}`} view={view} items={run} />
                ) : (
                  <ZoneBox key={run[0].slot} view={view} zone={run[0].zone} edit={null} short />
                ),
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}

function ZoneBox({
  view,
  zone,
  edit,
  short = false,
  forceCompact = false,
}: {
  view: TableView;
  zone: ZoneView;
  /** Set while the area is being edited. */
  edit: SlotEdit | null;
  /** Show only the zone's name (its player is named by the row around it). */
  short?: boolean;
  /** Draw it compact whatever its own setting (in a by-player block). */
  forceCompact?: boolean;
}) {
  const compact = forceCompact || zone.compact;
  const hot = useDeck((s) => s.drag?.hover === `zone:${zone.id}`);
  const picked = useDeck((s) => !!edit && s.zoneSel.includes(edit.slot));
  const title = zone.kind === 'player' ? zoneTitle(view, zone, false) : zone.name;
  // move-selection-here: tapping the header outside Edit mode opens the zone's actions sheet (piles open it on a tap too)
  const menuable = !edit && zone.layout !== 'pile' && !view.me.spectator;
  let body: ReactNode;
  if (zone.layout === 'pile') {
    const top = zone.cards[0];
    body = (
      <div className={`dk-pile${zone.cards.length > 1 ? ' stack' : ''}`} data-testid={`pile-${zone.name}`}>
        {top ? <Card view={view} card={top} badge={false} /> : <div className="dk-empty-slot" />}
        {zone.cards.length > 0 && <em className="dk-ct">{zone.cards.length}</em>}
      </div>
    );
  } else if (zone.layout === 'column') {
    body = <ColumnView view={view} zone={zone} />;
  } else if (zone.layout === 'free') {
    body = <FreeBody view={view} zone={zone} edit={!!edit} />;
  } else if (zone.layout === 'counters') body = <Counters view={view} zone={zone} />;
  else if (zone.layout === 'text') body = <TextZoneBody view={view} zone={zone} />;
  else if (zone.layout === 'dice')
    body = zone.dice ? <DiceZoneBody view={view} zone={zone} compact={!!compact} /> : null;
  else body = <CardRowView view={view} zone={zone} />;
  return (
    <section
      className={`dk-zone k-${zone.layout} w-${zone.width}${hot ? ' hot' : ''}${compact ? ' compact' : ''}${fillsLine(zone) ? ' fills' : ''}${edit ? ' editing' : ''}${picked ? ' zpicked' : ''}`}
      style={{ ['--n' as string]: Math.max(2, zone.cards.length) } as CSSProperties}
      data-z={zone.id}
      {...(holdsCards(zone.layout) ? { 'data-t': `zone:${zone.id}` } : {})}
      aria-label={title}
    >
      <div
        className="dk-zh"
        {...(edit
          ? {
              'data-zpick': '',
              'aria-selected': picked,
              onClick: (e) => {
                if (!(e.target as Element).closest('button')) toggleZonePick(edit.slot);
              },
            }
          : menuable
            ? {
                onClick: (e) => {
                  if (!(e.target as Element).closest('button, input'))
                    useDeck.getState().setSheet({ kind: 'zone', zone: zone.id });
                },
              }
            : {})}
      >
        <b>{short ? zone.name : title}</b>
        {holdsCards(zone.layout) && <span>{zone.cards.length}</span>}
        <Watchers view={view} zone={zone.id} />
        {edit && <EditControls zone={zone} edit={edit} />}
        {!edit && compact && zone.layout === 'dice' && zone.dice && (
          <DiceHeaderRoll view={view} zone={zone} />
        )}
      </div>
      {body}
    </section>
  );
}

/** overlapping-columns: the header strip above an overlapped group's cards. */
const OG_HEAD = 28;

/**
 * overlapping-columns: column zones drawn across one row, each partly covering the one before it (as cards in a
 * spread), so their cards can be bigger. The headers sit in their own strip and are never covered. A column being
 * scrubbed down its cards, or resting after a scrub, comes to the front so its magnified cards show whole. Every
 * column is still its own zone and its own drop target.
 */
function OverlapGroup({ view, items }: { view: TableView; items: Extract<AreaItem, { kind: 'zone' }>[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setW(el.clientWidth);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const focus = useDeck((s) => s.focus?.zone ?? null);
  const front = useDeck((s) => s.ogFront);
  const pick = useDeck((s) => s.ogPick);
  const hover = useDeck((s) => s.drag?.hover ?? null);
  const cardW = typeof window !== 'undefined' && window.innerWidth >= 900 ? 80 : 64;
  // even strips, as a spread at rest: the layout never changes for a scrub
  const lay = w ? telescopeLayout(items.length, w, cardW, null) : null;
  const height = OG_HEAD + Math.max(...items.map((it) => cascadeHeight(it.zone.cards.length, cardW))) + 6;
  const strip = (i: number) =>
    lay ? (i < items.length - 1 ? lay.left[i + 1] - lay.left[i] : w - lay.left[i]) : 0;
  return (
    <div
      className="dk-overlap"
      ref={ref}
      data-og=""
      style={{ height, ['--card-w' as string]: `${cardW}px` } as CSSProperties}
      data-testid="overlap-group"
    >
      {/* (columns appear once the group is measured, so they never slide in from a guessed place) */}
      {lay &&
        items.map((it, i, all) => {
          const z = it.zone;
          // per-area-zone-views: a pinned or every-player copy drawn as a zone is titled with its player's name
          const title = z.kind === 'player' && !it.short ? zoneTitle(view, z, false) : z.name;
          const up = front === z.id || (!front && focus === z.id);
          // as a spread around the card in focus: the column in front on top, those to its left each above the one
          // before, those to its right each below the one before
          const f = all.findIndex((x) => x.zone.id === (front ?? focus));
          const zIndex = f < 0 || i < f ? i + 1 : i === f ? 50 : 50 - (i - f);
          return (
            <Fragment key={`${it.slot}#${i}`}>
              <div
                className={`dk-ohead${pick === z.id ? ' pick' : ''}${hover === `zone:${z.id}` ? ' hot' : ''}`}
                style={{ left: lay.left[i], width: strip(i) }}
                // (its own attribute: zone lookups by data-z find the column itself)
                data-zh={z.id}
                data-t={`zone:${z.id}`}
                data-testid={`ohead-${z.name}`}
              >
                <b>{title}</b>
                <span>{z.cards.length}</span>
              </div>
              <section
                className={`dk-zone k-column dk-ocol${up ? ' front' : ''}${hover === `zone:${z.id}` ? ' hot' : ''}`}
                style={
                  {
                    left: lay.left[i],
                    zIndex,
                    width: cardW,
                    ['--card-w' as string]: `${cardW}px`,
                  } as CSSProperties
                }
                data-z={z.id}
                data-t={`zone:${z.id}`}
                aria-label={title}
              >
                <ColumnView view={view} zone={z} />
              </section>
            </Fragment>
          );
        })}
    </div>
  );
}

/**
 * collapsible-hands: the player's own hand at the bottom. It can fold to a thin bar (the player's choice, else the
 * table's default) and stays a drop target; carrying a card over the bar opens it, and cards arriving open it for a
 * moment.
 */
function HandDock({
  view,
  hand,
  other,
}: {
  view: TableView;
  /** The player's own hand (none for a spectator). */
  hand?: ZoneView;
  /** hands-dock: the hand of the player whose side is being viewed, docked beside one's own. */
  other?: ZoneView;
}) {
  const ref = useRef<HTMLElement>(null);
  const { choice, manual, flash, hold, load } = useHand();
  useEffect(() => load(view.id), [load, view.id]);
  const ids = [hand?.id, other?.id].filter(Boolean) as string[];
  const hover = useDeck((s) => s.drag?.hover ?? null);
  const lens = useDeck((s) => s.lens);
  const carried = useDeck((s) => !!s.drag) && ids.some((id) => hover === `zone:${id}` || lens === id);
  const hv = effectiveHandView(choice, view.settings.handView);
  const count = hand?.cards.length ?? 0;
  const collapsed = handCollapsed({ view: hv, count, manual, temp: carried || flash || hold });
  // hands-dock: the viewed hand starts with most of the width; a tap or a held card widens the other in place
  const handFocus = useDeck((s) => s.handFocus);
  const viewedSeat = other?.seatId ?? null;
  useEffect(() => useDeck.setState({ handFocus: null }), [viewedSeat]);
  const focused = handFocus && ids.includes(handFocus) ? handFocus : (other?.id ?? hand?.id);
  // cards arriving while it is folded open it for a moment (not my own drops: carrying them opened it already)
  const prev = useRef(count);
  useEffect(() => {
    const was = prev.current;
    prev.current = count;
    if (count <= was) return;
    const h = useHand.getState();
    if (performance.now() - h.droppedAt < 1500) return;
    if (!handCollapsed({ view: hv, count, manual: h.manual, temp: false })) return;
    useHand.setState({ flash: true });
    const t = window.setTimeout(() => useHand.setState({ flash: false }), 2500);
    return () => clearTimeout(t);
  }, [count, hv]);
  // a press inside while it flashed open keeps it open until a press outside; a press outside drops a quick open
  useEffect(() => {
    const down = (e: PointerEvent) => {
      const inside = !!ref.current?.contains(e.target as Node);
      const h = useHand.getState();
      if (inside) {
        if (h.flash) useHand.setState({ hold: true });
      } else if (h.hold || h.manual === 'open')
        useHand.setState({ hold: false, manual: h.manual === 'open' ? null : h.manual });
    };
    document.addEventListener('pointerdown', down, true);
    return () => document.removeEventListener('pointerdown', down, true);
  }, []);
  const chev = (
    <button
      className="dk-chev"
      aria-label={collapsed ? 'Open your hand' : 'Collapse your hand'}
      aria-expanded={!collapsed}
      onClick={() =>
        useHand.setState({ manual: collapsed ? 'open' : 'collapsed', flash: false, hold: false })
      }
    >
      {collapsed ? '\u25B4' : '\u25BE'}
    </button>
  );
  if (!other && hand) {
    // one's own side: one full-width hand, as before
    const hot = hover === `zone:${hand.id}`;
    return (
      <section
        ref={ref}
        className={`dk-dock dk-px${hot ? ' hot' : ''}${collapsed ? ' collapsed' : ''}`}
        data-z={hand.id}
        data-t={`zone:${hand.id}`}
        aria-label="Your hand"
      >
        <div className="dk-zh">
          <b>Your hand</b>
          <span>{count}</span>
          <Watchers view={view} zone={hand.id} />
          <ReactButton tableId={view.id} />
          {chev}
        </div>
        {!collapsed && <CardRowView view={view} zone={hand} />}
      </section>
    );
  }
  if (!other) return null;
  const name = seatName(view, other.seatId);
  const shown = view.views.some((v) => v.player === view.me.playerId && v.zone === other.id);
  const pane = (z: ZoneView, label: string, caption: string) => {
    const narrow = !!hand && z.id !== focused;
    return (
      <section
        key={z.id}
        className={`dk-pane${narrow ? ' narrow' : hand ? ' focus' : ''}${hover === `zone:${z.id}` ? ' hot' : ''}`}
        data-z={z.id}
        data-t={`zone:${z.id}`}
        aria-label={label}
        onClick={() => narrow && useDeck.setState({ handFocus: z.id })}
      >
        <div className="dk-pcap">
          <b>{caption}</b>
          <span>{z.cards.length}</span>
          <Watchers view={view} zone={z.id} />
        </div>
        <CardRowView view={view} zone={z} />
      </section>
    );
  };
  return (
    <section
      ref={ref}
      className={`dk-dock dk-px split${collapsed ? ' collapsed' : ''}${collapsed && hand && hover === `zone:${hand.id}` ? ' hot' : ''}`}
      // folded, the bar takes drops into one's own hand, as before
      {...(collapsed && hand ? { 'data-z': hand.id, 'data-t': `zone:${hand.id}` } : {})}
      aria-label="Hands"
    >
      <div className="dk-zh">
        <b>Viewing {name}</b>
        {!view.me.spectator && (
          <button
            className="dk-mini"
            onClick={() => act(shown ? { type: 'unview', zone: other.id } : { type: 'view', zone: other.id })}
          >
            {shown ? 'Hide' : 'Show'}
          </button>
        )}
        {hand && (
          <button
            className="dk-mini dk-back"
            aria-label="Back to your view"
            onClick={() => useDeck.setState({ viewSeat: null })}
          >
            Back
          </button>
        )}
        {hand && <ReactButton tableId={view.id} />}
        {chev}
      </div>
      {!collapsed && (
        <div className={`dk-panes${hand ? (focused === hand.id ? ' mine' : ' theirs') : ' solo'}`}>
          {pane(other, `${name}'s hand`, name)}
          {hand && pane(hand, 'Your hand', 'You')}
        </div>
      )}
    </section>
  );
}

/** zone-arrival-face: while carrying cards, a button that turns them over for this move (tap it with a second finger). */
function TurnOver({ boardRef }: { boardRef: React.RefObject<HTMLDivElement> }) {
  const turned = useDeck((s) => (s.drag ? !!s.drag.turned : null));
  const map = useDeck((s) => s.map);
  const [top, setTop] = useState<number | null>(null);
  const dragging = turned !== null;
  useLayoutEffect(() => {
    // over the panel tabs (not usable while carrying), else just above the board's bottom scroll edge
    const nav = document.querySelector('.dk-nav')?.getBoundingClientRect();
    const b = boardRef.current?.getBoundingClientRect();
    setTop(
      !dragging ? null : nav && nav.height ? nav.top + nav.height / 2 - 21 : b ? b.bottom - 34 - 50 : null,
    );
  }, [dragging, boardRef]);
  if (turned === null || top === null || map) return null;
  return (
    <button
      className={`dk-turnover${turned ? ' on' : ''}`}
      aria-pressed={turned}
      style={{ top }}
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        turnCarried();
      }}
    >
      Turn over
    </button>
  );
}

/**
 * free-zone-group-tools: a free zone's cards at their spots (x across the width, y in 190px units). The zone is tall
 * enough for its lowest card and half a card more, and grows under the drop preview while cards are carried.
 */
function FreeBody({ view, zone, edit }: { view: TableView; zone: ZoneView; edit: boolean }) {
  const preview = useDeck((s) => {
    const fd = s.freeDrop?.zone === zone.id ? s.freeDrop : null;
    return fd
      ? zoneHeight(
          fd.spots.map((p) => p.y),
          fd.card,
        )
      : 0;
  });
  // card-positions-on-carry: open positions show while editing, or while this player carries cards over this zone
  const carrying = useDeck((s) => s.freeDrop?.zone === zone.id);
  const showPos = edit || carrying;
  const lowest = Math.max(0, ...zone.cards.map((c) => c.y ?? 0.1)) * BASE_H;
  // free-zone-height: a set height is a floor while unlocked; locked, the zone stays at it
  const [live, setLive] = useState<number | null>(null);
  // the dragged height stays until the table's new height arrives (or a moment passes)
  useEffect(() => setLive(null), [zone.h]);
  useEffect(() => {
    if (live === null) return;
    const t = window.setTimeout(() => setLive(null), 3000);
    return () => window.clearTimeout(t);
  }, [live]);
  const setH = (zone.h ?? 0) * BASE_H;
  const locked = !!zone.lockH && !!zone.h;
  const height = locked
    ? `${setH}px`
    : `max(${BASE_H}px, calc(${zone.cards.length ? lowest : 0}px + var(--card-w) * 2.1), ${preview}px, ${live ?? setH}px)`;
  return (
    <div
      className="dk-free"
      data-testid={`row-${zone.name}`}
      style={{ height }}
      {...(locked ? { 'data-lock': '1' } : {})}
    >
      {(showPos ? openSlots(zone) : []).map((p, i) => (
        <div
          className="dk-fpos"
          key={`pos${i}`}
          aria-hidden="true"
          style={{ left: `${p.x * 100}%`, top: `${p.y * BASE_H}px` }}
        />
      ))}
      {zone.cards.map((c) => (
        <div
          className="dk-fslot"
          key={c.h}
          style={{ left: `${(c.x ?? 0.1) * 100}%`, top: `${(c.y ?? 0.1) * BASE_H}px` }}
        >
          <Card view={view} card={c} />
        </div>
      ))}
      <FreePreview zone={zone.id} />
      {edit && !locked && <FreeResize zone={zone} live={live} setLive={setLive} />}
    </div>
  );
}

/** zone-library: Save to My zones… in a zone's Edit sheet (a name; a taken name asks before replacing). */
function SaveToLibrary({
  zone,
  zones,
  startOpen = false,
  onSaved,
}: {
  zone?: ZoneView;
  /** zone-library-groups: two or more zones save as a group (in this order) */
  zones?: ZoneView[];
  startOpen?: boolean;
  onSaved?: (text: string) => void;
}) {
  const toast = useApp((s) => s.toast);
  const list = zones ?? (zone ? [zone] : []);
  const group = list.length > 1;
  const [open, setOpen] = useState(startOpen);
  const [name, setName] = useState(
    group ? `${list[0].name}–${list[list.length - 1].name}`.slice(0, 40) : (list[0]?.name ?? ''),
  );
  const [done, setDone] = useState('');
  const save = async () => {
    const n = name.trim();
    if (!n || !list.length) return;
    const def = group ? { zones: list.map((z) => zoneDefOf(z)) } : zoneDefOf(list[0], n);
    try {
      await api('POST', '/api/zones', { name: n, def });
    } catch (e) {
      if (!(e instanceof ApiError) || e.code !== 'NAME_TAKEN') return toast((e as Error).message, 'error');
      if (!window.confirm(`You already have a zone named ${n}. Replace it?`)) return;
      try {
        await api('POST', '/api/zones', { name: n, def, replace: true });
      } catch (e2) {
        return toast((e2 as Error).message, 'error');
      }
    }
    const text = `Saved ${n} to My zones`;
    setDone(text);
    setOpen(false);
    onSaved?.(text);
  };
  return (
    <div className="dk-save-zone" style={{ marginTop: 12 }}>
      {!open ? (
        <button type="button" onClick={() => (setOpen(true), setDone(''))}>
          Save to My zones…
        </button>
      ) : (
        <div className="row" style={{ gap: 8, flexWrap: 'wrap', alignItems: 'end' }}>
          <label htmlFor="dk-szn" className="small-text">
            {group ? 'Saved group name' : 'Saved zone name'}
          </label>
          <input id="dk-szn" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
          <button type="button" onClick={() => void save()}>
            {group ? 'Save group' : 'Save zone'}
          </button>
          {!startOpen && (
            <button type="button" onClick={() => setOpen(false)}>
              Cancel
            </button>
          )}
        </div>
      )}
      {done && (
        <p className="small-text muted" role="status">
          {done}
        </p>
      )}
    </div>
  );
}

/** zone-library: Add zone's From My zones list; each Add puts an empty copy in the area being edited. */
function SavedZonePicker({ areaId }: { areaId: string }) {
  const toast = useApp((s) => s.toast);
  const [zones, setZones] = useState<SavedZone[] | null>(null);
  const [added, setAdded] = useState('');
  useEffect(() => {
    api('GET', '/api/zones')
      .then((r) => setZones(r.zones))
      .catch((e) => (toast(e.message, 'error'), setZones([])));
  }, []);
  if (!zones) return <p className="small-text muted">Loading…</p>;
  if (!zones.length)
    return (
      <p className="small-text muted" data-testid="no-saved-zones">
        You have no saved zones yet. To save one, open a zone&apos;s Edit sheet and choose Save to My zones…
      </p>
    );
  return (
    <div className="dk-saved-zones">
      <ul className="dk-saved-list" aria-label="My zones">
        {zones.map((sz) => (
          <li key={sz.id}>
            <span>
              <b>{sz.name}</b> <span className="small-text muted">{zoneSummary(sz.def)}</span>
            </span>
            <button
              type="button"
              aria-label={`Add ${sz.name}`}
              onClick={async () => {
                const d = sz.def;
                // zone-library-groups: a group's zones come in together, in order
                const ok = isZoneGroup(d)
                  ? await act({ type: 'zonesAdd', area: areaId, name: sz.name, zones: d.zones })
                  : await act({ type: 'zoneAdd', ...zoneAddFields({ ...d, name: sz.name }), area: areaId });
                if (ok) setAdded(`Added ${sz.name}`);
              }}
            >
              Add
            </button>
          </li>
        ))}
      </ul>
      {added && (
        <p className="small-text muted" role="status">
          {added}
        </p>
      )}
    </div>
  );
}

/** free-zone-card-positions: the zone's positions with no card on them (outlined). */
function openSlots(zone: ZoneView): { x: number; y: number }[] {
  const slots = zone.slots ?? [];
  if (!slots.length) return [];
  const on = (p: { x: number; y: number }) =>
    zone.cards.some((c) => Math.abs((c.x ?? 0.1) - p.x) < 0.005 && Math.abs((c.y ?? 0.1) - p.y) < 0.02);
  return slots.filter((p) => !on(p));
}

/** free-zone-height: lock at the height the zone shows on this screen (so no card is cut off), or unlock. */
function lockAction(zoneId: string, on: boolean): Action {
  if (!on) return { type: 'zoneHeight', zone: zoneId, lockH: false };
  const el = document.querySelector<HTMLElement>(`[data-z="${CSS.escape(zoneId)}"] .dk-free`);
  const px = el?.getBoundingClientRect().height ?? BASE_H;
  return { type: 'zoneHeight', zone: zoneId, h: Math.min(50, Math.max(1, px / BASE_H)), lockH: true };
}

/** free-zone-height: the grip on an unlocked free zone's bottom edge; dragging sets its height (never less than fits its cards). */
function FreeResize({
  zone,
  live,
  setLive,
}: {
  zone: ZoneView;
  live: number | null;
  setLive: (n: number | null) => void;
}) {
  const drag = useRef<{ y0: number; h0: number; fit: number; at: number } | null>(null);
  const lastTap = useRef(0);
  const fitPx = (el: HTMLElement) => {
    const zEl = el.closest<HTMLElement>('[data-z]');
    const card = zEl ? freeCardSize(zEl) : { w: 52, h: 73 };
    return zone.cards.length
      ? zoneHeight(
          zone.cards.map((c) => (c.y ?? 0.1) * BASE_H),
          card,
        )
      : BASE_H;
  };
  const shown = (el: HTMLElement) => el.parentElement?.getBoundingClientRect().height ?? BASE_H;
  const send = (px: number | null) =>
    void act({
      type: 'zoneHeight',
      zone: zone.id,
      h: px === null ? null : Math.min(50, Math.max(0.5, px / BASE_H)),
    });
  return (
    <button
      type="button"
      className="dk-fresize"
      role="slider"
      aria-label={`Resize ${zone.name}`}
      aria-orientation="vertical"
      aria-valuemin={BASE_H}
      aria-valuemax={50 * BASE_H}
      aria-valuenow={Math.round(live ?? (zone.h ?? 0) * BASE_H)}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        e.preventDefault();
        const el = e.currentTarget;
        const next = Math.max(fitPx(el), shown(el) + (e.key === 'ArrowDown' ? 19 : -19));
        send(next);
      }}
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const el = e.currentTarget;
        el.setPointerCapture(e.pointerId);
        drag.current = { y0: e.clientY, h0: shown(el), fit: fitPx(el), at: e.timeStamp };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const px = Math.max(d.fit, BASE_H, d.h0 + e.clientY - d.y0);
        setLive(px);
        // near the board's edges, scroll it (as card drags do)
        const board = document.querySelector('.dk-board');
        const b = board?.getBoundingClientRect();
        if (board && b) {
          if (e.clientY > b.bottom - 40) board.scrollBy(0, 9);
          else if (e.clientY < b.top + 40) board.scrollBy(0, -9);
        }
      }}
      onPointerUp={(e) => {
        const d = drag.current;
        drag.current = null;
        if (!d) return;
        const moved = Math.abs(e.clientY - d.y0) > 4;
        if (!moved) {
          // a double tap returns the zone to fitting its cards
          if (e.timeStamp - lastTap.current < 400) {
            lastTap.current = 0;
            setLive(null);
            send(null);
          } else lastTap.current = e.timeStamp;
          return;
        }
        const px = Math.max(d.fit, BASE_H, d.h0 + e.clientY - d.y0);
        setLive(px);
        send(px);
      }}
      onPointerCancel={() => {
        drag.current = null;
        setLive(null);
      }}
    >
      <span aria-hidden="true" />
    </button>
  );
}

/** free-zone-arrange: dashed outlines where carried cards will land in a free zone, guide lines and grid dots. */
function FreePreview({ zone }: { zone: string }) {
  const fd = useDeck((s) => (s.freeDrop?.zone === zone ? s.freeDrop : null));
  if (!fd) return null;
  const { box, card } = fd;
  return (
    <div className="dk-freeprev" aria-hidden data-testid="free-preview">
      {fd.grid &&
        gridPoints(box, card).map((p, i) => (
          <i key={`g${i}`} className="dk-gdot" style={{ left: p.x, top: p.y }} />
        ))}
      {fd.guides.map((g, i) => (
        <i
          key={`l${i}`}
          className={`dk-guide ${'x' in g ? 'v' : 'h'}`}
          data-testid="snap-guide"
          style={'x' in g ? { left: g.x } : { top: g.y }}
        />
      ))}
      {fd.spots.map((p, i) => (
        <i
          key={`s${i}`}
          className="dk-outline"
          data-testid="drop-outline"
          style={{ left: p.x, top: p.y, width: card.w, height: card.h }}
        />
      ))}
    </div>
  );
}

/** in-place-drop: the gold bar marking where carried cards will land in the zone itself (across a column, upright in a row). */
function PlaceCaret() {
  const bar = useDeck((s) => s.place?.bar);
  if (!bar || !bar.len) return null;
  const style = bar.vertical
    ? { left: bar.x, top: bar.y - 2, width: bar.len, height: 4 }
    : { left: bar.x - 2, top: bar.y, width: 4, height: bar.len };
  return <div className="dk-place-caret" data-testid="place-caret" style={style} />;
}

function Counters({ view, zone }: { view: TableView; zone: ZoneView }) {
  const firstCounters = view.zones.find((z) => z.layout === 'counters')?.id;
  const list = view.counters.filter((c) => c.zone === zone.id || (!c.zone && zone.id === firstCounters));
  const [label, setLabel] = useState('');
  const ro = view.me.spectator;
  return (
    <div className="dk-ctrs">
      {list.map((c) => (
        <div key={c.id} className="dk-ctr">
          <span>{c.label}</span>
          {!ro && (
            <button
              aria-label={`Decrease ${c.label}`}
              onClick={() => act({ type: 'counterChange', counter: c.id, delta: -1 })}
            >
              −
            </button>
          )}
          <b data-testid={`counter-${c.label}`}>{c.value}</b>
          {!ro && (
            <button
              aria-label={`Increase ${c.label}`}
              onClick={() => act({ type: 'counterChange', counter: c.id, delta: 1 })}
            >
              +
            </button>
          )}
          {!ro && (
            <button
              className="dk-x"
              aria-label={`Remove ${c.label}`}
              onClick={() => act({ type: 'counterRemove', counter: c.id })}
            >
              ×
            </button>
          )}
        </div>
      ))}
      {!ro && (
        <form
          className="dk-ctr-add"
          onSubmit={(e) => {
            e.preventDefault();
            if (!label.trim()) return;
            void act({ type: 'counterAdd', label: label.trim(), value: 0, zone: zone.id });
            setLabel('');
          }}
        >
          <input
            aria-label={`New counter in ${zone.name}`}
            placeholder="New counter, e.g. Round"
            value={label}
            maxLength={40}
            onChange={(e) => setLabel(e.target.value)}
          />
          <button>Add</button>
        </form>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// selection-bar-more: the selection toolbar's More menu
// ---------------------------------------------------------------------------

type BarAction = { key: string; label: string; run: () => void; pressed?: boolean };

/**
 * selection-bar-pages: the selection toolbar shows the selection's actions itself, in a fixed order; when they don't
 * fit on one line it shows a page of them and More… (just before Clear) moves to the next page, round and round.
 * Nothing floats over the cards, and acting keeps the page, so an action can be repeated.
 */
function SelBar({
  count,
  zones,
  handles,
  inOthers,
  mine,
  spectator,
  free,
}: {
  count: number;
  zones: number;
  handles: string[];
  inOthers: boolean;
  mine: { anyHidden: boolean; anyShown: boolean } | null;
  spectator: boolean;
  free: { zone: ZoneView; cards: { h: string; x: number; y: number }[] } | null;
}) {
  const paint = useDeck((s) => s.paint);
  const [aligning, setAligning] = useState(false);
  const actions: BarAction[] = [];
  if (count === 1)
    actions.push({
      key: 'info',
      label: 'Info',
      run: () => useDeck.getState().setSheet({ kind: 'cardInfo', h: handles[0] }),
    });
  // free-zone-arrange: the Align tools open over the bar; first, so they are on the bar's first page
  if (free && !inOthers)
    actions.push({ key: 'align', label: 'Align', run: () => setAligning((o) => !o), pressed: aligning });
  // point-out: show everyone these cards; the selection stays, so they can be pointed at again or acted on
  if (!spectator) actions.push({ key: 'point', label: 'Point', run: () => sendPoint({ cards: handles }) });
  // hide-shown-cards: show my hand cards to everyone, or stop showing them
  if (mine?.anyHidden)
    actions.push({
      key: 'show',
      label: 'Show',
      run: () => void act({ type: 'show', cards: handles, to: 'all' }),
    });
  if (mine?.anyShown)
    actions.push({ key: 'hide', label: 'Hide', run: () => void act({ type: 'unshow', cards: handles }) });
  // cards still in another player's hand or zone can be taken, not turned or rearranged where they lie
  if (!inOthers) {
    // more-menu-stays-open: the cards stay selected, following fresh handles when an action hides them from me
    actions.push({ key: 'flip', label: 'Flip', run: () => void act({ type: 'flip', cards: handles }) });
    actions.push({
      key: 'rotate',
      label: 'Rotate',
      run: () => void act({ type: 'rotate', cards: handles, by: 1 }),
    });
    // reversing reorders cards within one zone
    if (zones === 1)
      actions.push({
        key: 'reverse',
        label: 'Reverse',
        run: () => void act({ type: 'reverseCards', cards: handles }),
      });
  }
  actions.push({
    key: 'paint',
    label: `Paint ${paint ? 'on' : 'off'}`,
    run: () => useDeck.setState({ paint: !paint }),
    pressed: paint,
  });
  const keys = actions.map((a) => a.key).join(' ');

  const bar = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<number[][]>([actions.map((_, i) => i)]);
  const [page, setPage] = useState(0);
  useLayoutEffect(() => {
    const el = bar.current;
    const m = measure.current;
    if (!el || !m) return;
    const fit = () => {
      const cs = getComputedStyle(el);
      const gap = parseFloat(cs.columnGap) || 0;
      const inner = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const kids = [...m.children] as HTMLElement[];
      // the measuring row holds: the count, each action, More…, Clear
      const w = kids.map((k) => k.getBoundingClientRect().width + gap);
      const [countW, ...rest] = w;
      const clearW = rest.pop()!;
      const moreW = rest.pop()!;
      const room = inner - countW - clearW + gap;
      setPages(pagesFor(rest, room, moreW));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [keys, count, zones]);
  const at = Math.min(page, pages.length - 1);
  const shown = (pages[at] ?? []).map((i) => actions[i]).filter(Boolean);
  // on a narrow phone only the number shows, leaving room for actions (the words stay for screen readers)
  const countText = (
    <>
      {count}
      <span className="dk-sel-words"> selected{zones > 1 ? ` in ${zones} zones` : ''}</span>
    </>
  );
  const btn = (a: BarAction) => (
    <button
      key={a.key}
      onClick={a.run}
      {...(a.key === 'align' ? { 'aria-expanded': aligning } : {})}
      {...(a.key === 'paint'
        ? {
            'aria-pressed': a.pressed,
            title: 'Scrubbing paints the selection while on; while off it only looks, so you can tap a card',
          }
        : {})}
    >
      {a.label}
    </button>
  );
  return (
    <>
      {free && aligning && !spectator && !inOthers && (
        <AlignPanel zone={free.zone} cards={free.cards} bar={bar} onClose={() => setAligning(false)} />
      )}
      {!spectator && <MoveHint bar={bar} />}
      <div className="dk-selbar dk-px" role="toolbar" aria-label="Selection" ref={bar}>
        <b data-testid="selection-count">{countText}</b>
        {shown.map(btn)}
        {pages.length > 1 && (
          <button
            aria-label={`More…, page ${at + 1} of ${pages.length}`}
            onClick={() => setPage((at + 1) % pages.length)}
          >
            More…
          </button>
        )}
        <button onClick={() => useDeck.getState().clearSel()}>Clear</button>
        {/* the same buttons, unseen, to measure what fits */}
        <div className="dk-selbar-measure" aria-hidden="true" ref={measure}>
          <b>{countText}</b>
          {actions.map((a) => (
            <button key={a.key} tabIndex={-1}>
              {a.key === 'paint' ? 'Paint off' : a.label}
            </button>
          ))}
          <button tabIndex={-1}>More…</button>
          <button tabIndex={-1}>Clear</button>
        </div>
      </div>
    </>
  );
}

const ALIGN_TOOLS: [AlignHow, string][][] = [
  [
    ['top', 'Top'],
    ['middle', 'Middle'],
    ['bottom', 'Bottom'],
  ],
  [
    ['left', 'Left'],
    ['center', 'Center'],
    ['right', 'Right'],
  ],
  [
    ['spaceX', 'Space across'],
    ['spaceY', 'Space down'],
  ],
];

const LAYERS: [LayerTo, string][] = [
  ['front', 'Bring to front'],
  ['top', 'Level with top'],
  ['bottom', 'Level with bottom'],
  ['back', 'Send to back'],
];
const ARROWS: [string, string, number, number][] = [
  ['up', 'Move up', 0, -1],
  ['left', 'Move left', -1, 0],
  ['right', 'Move right', 1, 0],
  ['down', 'Move down', 0, 1],
];

/**
 * free-zone-arrange, free-zone-group-tools: the Align tools for cards in one free zone (the selection is one block),
 * the Move arrows, layering, and this device's snap switches.
 */
function AlignPanel({
  zone,
  cards,
  bar,
  onClose,
}: {
  zone: ZoneView;
  cards: { h: string; x: number; y: number }[];
  bar: React.RefObject<HTMLDivElement>;
  onClose: () => void;
}) {
  const [prefs, setPrefs] = useState(getSnapPrefs);
  const [to, setTo] = useState<'each' | 'zone'>(cards.length > 1 ? 'each' : 'zone');
  const [bottom, setBottom] = useState(60);
  useLayoutEffect(() => {
    const r = bar.current?.getBoundingClientRect();
    if (r) setBottom(window.innerHeight - r.top + 6);
  }, [bar]);
  // the latest cards, for arrows held down while the table updates
  const latest = useRef(cards);
  latest.current = cards;
  const hs = cards.map((c) => c.h);
  const single = cards.length < 2;
  const each = to === 'each' && !single;
  /** The zone's box and card size on this screen, and the cards' spots in pixels. */
  const measure = () => {
    const zEl = document.querySelector<HTMLElement>(`[data-z="${CSS.escape(zone.id)}"]`);
    const fEl = zEl?.querySelector<HTMLElement>('.dk-free');
    const r = fEl?.getBoundingClientRect();
    if (!zEl || !fEl || !r) return null;
    const box = { w: r.width, h: r.height, lock: fEl.dataset.lock === '1' };
    const spots = latest.current.map((c) => ({ x: c.x * box.w, y: c.y * BASE_H }));
    return { box, card: freeCardSize(zEl), spots };
  };
  const send = (spots: { x: number; y: number }[], width: number, verb: 'aligned' | 'spaced' | 'moved') => {
    const now = latest.current;
    const positions = Object.fromEntries(now.map((c, i) => [c.h, toStored(spots[i], width)]));
    void act({ type: 'arrangeCards', cards: now.map((c) => c.h), positions, verb });
  };
  const run = (how: AlignHow) => {
    if (each) {
      const spots = align(how, cards);
      const positions = Object.fromEntries(cards.map((c, i) => [c.h, { x: spots[i].x, y: spots[i].y }]));
      void act({ type: 'arrangeCards', cards: hs, positions, verb: alignVerb(how) });
      return;
    }
    const m = measure();
    if (!m || how === 'spaceX' || how === 'spaceY') return;
    send(alignToZone(how, m.spots, m.box, m.card), m.box.w, 'aligned');
  };
  // steps in quick succession build on the spots last sent, not on a table update still on its way
  const sent = useRef<{ key: string; at: number; spots: { x: number; y: number }[] } | null>(null);
  const step = (dx: number, dy: number) => {
    const m = measure();
    if (!m) return;
    const key = latest.current.map((c) => c.h).join(' ');
    const base =
      sent.current?.key === key && Date.now() - sent.current.at < 1500 ? sent.current.spots : m.spots;
    const grid = snapFor(zone, getSnapPrefs()).grid;
    const sx = grid ? m.card.w / 2 : 1;
    const sy = grid ? m.card.h / 2 : 1;
    const spots = shift(base, dx * sx, dy * sy, m.box, m.card);
    sent.current = { key, at: Date.now(), spots };
    send(spots, m.box.w, 'moved');
  };
  // holding an arrow repeats
  const timer = useRef<number | null>(null);
  const stop = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);
  const press = (dx: number, dy: number) => {
    stop();
    step(dx, dy);
    const again = (delay: number) => {
      timer.current = window.setTimeout(() => {
        step(dx, dy);
        again(80);
      }, delay);
    };
    again(400);
  };
  const toggle = (k: 'cards' | 'grid') => {
    setSnapPref(k, !prefs[k]);
    setPrefs(getSnapPrefs());
  };
  // align-panel-see-through: pressing any of its buttons fades the panel (the pressed one stays solid) until a moment
  // after the press ends, so the cards it moves can be watched
  const [live, setLive] = useState<Element | null>(null);
  const fadeTimer = useRef<number | null>(null);
  useEffect(() => {
    if (!live) return;
    const end = () => {
      if (fadeTimer.current !== null) window.clearTimeout(fadeTimer.current);
      fadeTimer.current = window.setTimeout(() => setLive(null), 1000);
    };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    return () => {
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
  }, [live]);
  useEffect(
    () => () => {
      if (fadeTimer.current !== null) window.clearTimeout(fadeTimer.current);
    },
    [],
  );
  useEffect(() => {
    live?.setAttribute('data-live', '');
    return () => live?.removeAttribute('data-live');
  }, [live]);
  return (
    <div
      className="dk-align dk-px"
      role="group"
      aria-label="Align"
      style={{ bottom }}
      data-testid="align-panel"
      {...(live ? { 'data-fade': '' } : {})}
      onPointerDownCapture={(e) => {
        const b = (e.target as Element).closest('button');
        if (!b || (b as HTMLButtonElement).disabled) return;
        if (fadeTimer.current !== null) window.clearTimeout(fadeTimer.current);
        setLive(b);
      }}
    >
      <div className="dk-align-head">
        <b>Align</b>
        <button className="dk-x" aria-label="Close Align" onClick={onClose}>
          ✕
        </button>
      </div>
      <div className="dk-align-to" role="radiogroup" aria-label="Align to">
        <span>Align to</span>
        <div className="dk-align-seg">
          <button role="radio" aria-checked={each} disabled={single} onClick={() => setTo('each')}>
            Each other
          </button>
          <button role="radio" aria-checked={!each} onClick={() => setTo('zone')}>
            Zone
          </button>
        </div>
      </div>
      {ALIGN_TOOLS.map((row, i) => (
        <div className="dk-align-row" key={i}>
          {row.map(([how, label]) => (
            <button key={how} onClick={() => run(how)} disabled={!each && how.startsWith('space')}>
              {label}
            </button>
          ))}
        </div>
      ))}
      <div className="dk-align-move">
        <div className="dk-arrows" role="group" aria-label="Move">
          {ARROWS.map(([k, label, dx, dy]) => (
            <button
              key={k}
              className={`dk-arrow ${k}`}
              aria-label={label}
              onPointerDown={(e) => {
                e.preventDefault();
                press(dx, dy);
              }}
              onPointerUp={stop}
              onPointerLeave={stop}
              onPointerCancel={stop}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  step(dx, dy);
                }
              }}
            >
              {{ up: '▲', down: '▼', left: '◀', right: '▶' }[k]}
            </button>
          ))}
        </div>
        <div className="dk-layers" role="group" aria-label="Layer">
          {LAYERS.map(([k, label]) => (
            <button key={k} onClick={() => void act({ type: 'layerCards', cards: hs, to: k })}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <label>
        <input type="checkbox" checked={prefs.cards} onChange={() => toggle('cards')} /> Snap to cards
      </label>
      <label>
        <input type="checkbox" checked={prefs.grid} onChange={() => toggle('grid')} /> Snap to grid
      </label>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Drag overlays
// ---------------------------------------------------------------------------

function DragAids({ boardRef }: { boardRef: React.RefObject<HTMLDivElement> }) {
  const dragging = useDeck((s) => !!s.drag);
  const hover = useDeck((s) => s.drag?.hover ?? null);
  const map = useDeck((s) => s.map);
  const [box, setBox] = useState<{
    b: DOMRect;
    bands: { top: number; bottom: number }[];
    corner: boolean;
  } | null>(null);
  useLayoutEffect(() => {
    if (!dragging) return setBox(null);
    const b = boardRef.current?.getBoundingClientRect();
    // drag-header-scroll: the top line of the header (always there) and, when shown, the area tabs down to the board;
    // the player chips between them stay drop targets
    const top = document.querySelector('.dk-top')?.getBoundingClientRect();
    const tabs = document.querySelector('.dk-tabs')?.getBoundingClientRect();
    if (!b || !top) return;
    // drag-tab-targets: the tab row is its own target (its tabs, the rest scrolls); without it, the top line reaches
    // down to the board and keeps one Area map corner at its right end
    setBox({ b, bands: [{ top: top.top, bottom: tabs ? top.bottom : b.top }], corner: !tabs });
  }, [dragging, boardRef]);
  if (!dragging || !box || map) return null;
  const { b, bands, corner } = box;
  const cw = corner ? 78 : 0;
  return (
    <>
      {bands.map((band, i) => {
        // the band next to the board reaches a little into it, as the corner always has
        const h = band.bottom - band.top + (corner ? 20 : 0);
        return (
          <Fragment key={i}>
            {corner && (
              <div
                className={`dk-corner r${hover === 'corner' ? ' hot' : ''}`}
                data-t="corner"
                style={{ left: b.right - cw, top: band.top, width: cw, height: h }}
              >
                Area map
              </div>
            )}
            <div
              className="dk-edge"
              data-t="edge:up"
              style={{
                left: b.left,
                width: b.width - cw,
                top: band.top,
                height: band.bottom - band.top,
              }}
            />
          </Fragment>
        );
      })}
      <div
        className="dk-edge down"
        data-t="edge:down"
        style={{ left: b.left, width: b.width, top: b.bottom - 34, height: 34 }}
      />
    </>
  );
}

function findCard(view: TableView, h: string) {
  for (const z of view.zones) {
    const c = z.cards.find((x) => x.h === h);
    if (c) return { card: c, zone: z };
  }
  return null;
}

function Ghost({ view }: { view: TableView }) {
  const drag = useDeck((s) => s.drag);
  if (!drag) return null;
  // zone-arrival-face: the carried cards show how they will land over the zone under the finger
  const faces = landingFaces(view, drag.hs, drag.hover, !!drag.turned);
  const landing = (c: CardView | undefined) => {
    if (!c) return { card: c, mark: false };
    if (faces[c.h] === 'down') return { card: { ...c, known: false }, mark: false };
    return c.known ? { card: { ...c, faceUp: true }, mark: false } : { card: c, mark: true };
  };
  const t = landing(findCard(view, drag.hs[drag.hs.length - 1])?.card);
  const top = t.card;
  // several carried: the last card (first in order) peeks up behind the top one
  const last = drag.hs.length > 1 ? landing(findCard(view, drag.hs[0])?.card).card : null;
  // drag-ghost-free-zone-fade: over a free zone the carried card is see-through, so what lies beneath shows
  const over = drag.hover?.startsWith('zone:')
    ? view.zones.find((z) => `zone:${z.id}` === drag.hover)
    : undefined;
  const see = over?.layout === 'free';
  return (
    <div
      className={`dk-ghost${see ? ' see' : ''}`}
      {...(see ? { 'data-see': '' } : {})}
      data-testid="drag-ghost"
      style={{ transform: `translate(${drag.x - 32}px, ${drag.y - 96}px)` }}
      aria-hidden
    >
      {last ? (
        <div className="dk-ghost-peek" data-testid="drag-peek" data-card={last.h}>
          <CardFace card={last} decks={view.decks} />
        </div>
      ) : null}
      {top ? (
        <div className="dk-ghost-top" data-testid="drag-top" data-card={top.h} data-face={faces[top.h]}>
          <CardFace card={top} decks={view.decks} />
          {t.mark && <span className="dk-upmark">Face up</span>}
        </div>
      ) : null}
      {drag.hs.length > 1 && <em>{drag.hs.length}</em>}
    </div>
  );
}

function Loupe({ view }: { view: TableView }) {
  const h = useDeck((s) => s.loupe);
  const box = useDeck((s) => s.loupeBox);
  const c = h ? findCard(view, h)?.card : null;
  if (!c) return null;
  return (
    <div
      className="dk-loupe"
      aria-hidden
      data-testid="loupe"
      style={box ? ({ top: box.top, ['--card-w' as string]: `${box.width}px` } as CSSProperties) : undefined}
    >
      {/* consistent-card-orientation: turned as on the table, fitted to the loupe's box */}
      <CardFace card={c} decks={view.decks} large turnFit={turnedFit(c.rot, 1)} mover={moverOf(view, c)} />
    </div>
  );
}

/** Where a floating row opens: under the point, kept on screen (shared by the pile fan and the drop lens). */
function floatingBox(at: { x: number; y: number } | null) {
  const w = Math.min(window.innerWidth * 0.94, 760);
  return at
    ? {
        left: Math.max(8, Math.min(window.innerWidth - w - 8, at.x - w / 2)),
        top: Math.max(8, Math.min(window.innerHeight - 210, at.y - 110)),
        width: w,
      }
    : undefined;
}

/**
 * A pile's fan: its cards bottom to top as a row floating over the zones around it, under the finger, like the drop
 * lens. The pile stays where it is; the fan is handled like a spread until a press elsewhere or Done.
 */
function PileFan({ view }: { view: TableView }) {
  const id = useDeck((s) => s.openPile);
  const at = useDeck((s) => s.openPileAt);
  const dragging = useDeck((s) => !!s.drag);
  const z = id ? view.zones.find((x) => x.id === id && x.layout === 'pile') : undefined;
  if (!z || !z.cards.length || dragging) return null;
  return (
    <div
      className="dk-fan"
      data-z={z.id}
      style={floatingBox(at)}
      role="region"
      aria-label={`${zoneTitle(view, z)}, fanned out`}
    >
      <div className="dk-lh">
        <b>{zoneTitle(view, z)}</b>
        <small>bottom ← → top</small>
        <button className="dk-mini" onClick={() => closePile()}>
          Done
        </button>
      </div>
      {/* one row whatever the pile's size, like the drop lens: telescoping and magnification make big piles workable */}
      <CardRowView view={view} zone={z} cards={pileDisplay(z.cards)} testId={`fan-${z.name}`} />
    </div>
  );
}

function Lens({ view }: { view: TableView }) {
  const id = useDeck((s) => s.lens);
  const drag = useDeck((s) => s.drag);
  const z = id ? view.zones.find((x) => x.id === id) : undefined;
  const at = useDeck((s) => s.lensAt);
  // laid out again when the lens moves (it shifts to put its row's end under the finger) or its cards change
  useLayoutEffect(() => {
    if (z && drag) lensMove(drag.x);
  }, [z?.id, z?.cards.length, at?.x]);
  if (!z || !drag) return null;
  const rest = z.cards.filter((c) => !drag.hs.includes(c.h));
  const shown = z.layout === 'pile' ? pileDisplay(rest) : rest;
  // the lens opens with the end of its row under the finger (the default drop spot), kept on screen
  const pos = floatingBox(at);
  return (
    <div className="dk-lens" style={pos} data-t={`lens:${z.id}`} aria-label={`Choose where in ${z.name}`}>
      <div className="dk-lh">
        <b>{zoneTitle(view, z)}</b>
        <small>{z.layout === 'pile' ? 'bottom ← → top' : 'slide to choose the spot'}</small>
      </div>
      <div className="dk-lens-row">
        {shown.map((c) => (
          <div className="dk-lens-card" key={c.h}>
            <CardFace card={c} decks={view.decks} />
          </div>
        ))}
        <i className="dk-caret" />
      </div>
    </div>
  );
}

function AreaMap({ view, seat }: { view: TableView; seat: string | null }) {
  const map = useDeck((s) => s.map);
  const hover = useDeck((s) => s.drag?.hover ?? null);
  const area = currentArea(
    view,
    useDeck((s) => s.area),
  );
  if (!map) return null;
  return (
    <div className="dk-map dk-px" role="dialog" aria-label="Area map">
      <div className="dk-maph">
        <h2>Area map</h2>
        {map === 'drag' ? (
          <span>Hold over an area to open it</span>
        ) : (
          <button className="dk-pill" onClick={() => useDeck.setState({ map: null })}>
            Close
          </button>
        )}
      </div>
      <div className="dk-mapg">
        {view.areas.map((a) => (
          <button
            key={a.id}
            className={`dk-mapa${a.id === area?.id ? ' on' : ''}${hover === `area:${a.id}` ? ' hot' : ''}`}
            data-t={`area:${a.id}`}
            onClick={() => map === 'tap' && useDeck.setState({ area: a.id, map: null })}
          >
            {a.name}
            <div>
              {areaZones(view, a.id, seat).map((z) => (
                <span key={z.id} className="dk-mz">
                  {z.kind === 'player' ? zoneTitle(view, z, false) : z.name}
                  {holdsCards(z.layout) ? ` · ${z.cards.length}` : ''}
                </span>
              ))}
            </div>
          </button>
        ))}
        {map === 'tap' &&
          !view.me.spectator &&
          !view.decks.some((d) => d.private && d.ownerId === view.me.playerId) && (
            <PullPrivateEntry
              table={view}
              className="dk-mapa add"
              onPulled={() => useDeck.setState({ map: null, goPrivate: true })}
            />
          )}
        {map === 'tap' && !view.me.spectator && (
          <button
            className="dk-mapa add"
            onClick={() => useDeck.setState({ map: null, sheet: { kind: 'newArea' } })}
          >
            + New area
          </button>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sheets
// ---------------------------------------------------------------------------

function DeckSheets({ view, seat, areaId }: { view: TableView; seat: string | null; areaId: string }) {
  const sheet = useDeck((s) => s.sheet);
  const close = () => useDeck.getState().setSheet(null);
  if (!sheet) return null;
  switch (sheet.kind) {
    case 'zone':
      return <ZoneSheet view={view} zoneId={sheet.zone} onClose={close} />;
    case 'peek':
      return <PeekSheet view={view} zoneId={sheet.zone} onClose={close} />;
    case 'turn':
      return <PlayerMenu view={view} seat={sheet.seat} onClose={close} />;
    case 'mode':
      return <ModeSheet view={view} onClose={close} />;
    case 'addZone':
      return <AddZoneSheet view={view} areaId={areaId} onClose={close} />;
    case 'addExisting':
      return <AddExistingSheet view={view} areaId={areaId} seat={seat} onClose={close} />;
    case 'zoneEdit':
      return (
        <ZoneEditSheet view={view} zoneId={sheet.zone} slot={sheet.slot} areaId={areaId} onClose={close} />
      );
    case 'zoneRemove':
      return (
        <ZoneRemoveSheet view={view} zoneId={sheet.zone} slot={sheet.slot} areaId={areaId} onClose={close} />
      );
    case 'deal':
      return <DealSheet view={view} zoneId={sheet.zone} onClose={close} />;
    case 'cardInfo':
      return <FullView view={view} h={sheet.h} onClose={close} />;
    case 'newArea':
      return <NewAreaSheet onClose={close} />;
    case 'renameArea':
      return <RenameAreaSheet view={view} areaId={areaId} onClose={close} />;
    case 'zonesMove':
      return <ZonesMoveSheet view={view} areaId={areaId} onClose={close} />;
    case 'zonesEdit':
      return <ZonesEditSheet view={view} areaId={areaId} onClose={close} />;
    case 'removeEmpty':
      return <RemoveEmptySheet view={view} areaId={areaId} onClose={close} />;
    case 'rewind':
      return <RewindSheet view={view} to={sheet.to} onClose={close} />;
    case 'saveZones':
      return <SaveZonesSheet view={view} areaId={areaId} onClose={close} />;
    case 'zonesMore':
      return <ZonesMoreSheet areaId={areaId} onClose={close} />;
    case 'text':
      return <TextSheet view={view} zoneId={sheet.zone} onClose={close} />;
    case 'rollFor':
      return (
        <RollForSheet
          view={view}
          zones={diceZonesHere(view, areaId)}
          zoneId={sheet.zone}
          seatId={sheet.seat}
          onClose={close}
        />
      );
  }
}

/**
 * draw-count: Draw takes the player's count (shown on the button). A tap draws; a hold, a right-click or the
 * context-menu key opens a picker that only sets the count.
 */
function DrawButton({ view, onDraw }: { view: TableView; onDraw: (count: number) => void }) {
  useDrawCount((s) => s.version);
  const n = drawCountFor(view);
  const own = getDrawCount(view.id, view.me.playerId);
  const tableDefault = view.settings.drawCount ?? 1;
  const [picking, setPicking] = useState(false);
  const [value, setValue] = useState(n);
  const hold = useRef<{ timer: number; x: number; y: number } | null>(null);
  const held = useRef(false);
  const open = () => {
    setValue(n);
    setPicking(true);
  };
  const cancel = () => {
    if (hold.current) clearTimeout(hold.current.timer);
    hold.current = null;
  };
  const pick = (v: number | null) => {
    setDrawCount(view.id, view.me.playerId, v);
    setPicking(false);
  };
  return (
    <>
      <button
        className="dk-draw"
        aria-label={`Draw ${n} (hold to change)`}
        onPointerDown={(e) => {
          held.current = false;
          cancel();
          hold.current = {
            x: e.clientX,
            y: e.clientY,
            timer: window.setTimeout(() => {
              held.current = true;
              hold.current = null;
              navigator.vibrate?.(10);
              open();
            }, HOLD_MS),
          };
        }}
        onPointerMove={(e) => {
          if (hold.current && Math.hypot(e.clientX - hold.current.x, e.clientY - hold.current.y) > 10)
            cancel();
        }}
        onPointerUp={cancel}
        onPointerCancel={cancel}
        onContextMenu={(e) => {
          e.preventDefault();
          cancel();
          held.current = true;
          open();
        }}
        onClick={() => {
          // (the click that ends a hold only opened the picker)
          if (held.current) {
            held.current = false;
            return;
          }
          onDraw(n);
        }}
      >
        Draw {n}
        <small>hold to change</small>
      </button>
      {picking && (
        <div className="dk-drawpick" role="dialog" aria-label="Cards to draw">
          <b>Cards to draw</b>
          <div className="dk-drawpick-row">
            {[1, 2, 3, 4, 5].map((k) => (
              <button key={k} aria-pressed={k === n} onClick={() => pick(k)}>
                {k}
              </button>
            ))}
          </div>
          <div className="dk-drawpick-row">
            <button aria-label="Fewer" disabled={value <= 1} onClick={() => setValue(value - 1)}>
              −
            </button>
            <output aria-label="Count">{value}</output>
            <button aria-label="More" disabled={value >= 20} onClick={() => setValue(value + 1)}>
              +
            </button>
            <button className="primary" onClick={() => pick(value)}>
              Set {value}
            </button>
          </div>
          {own !== null && <button onClick={() => pick(null)}>Use table default ({tableDefault})</button>}
          <button onClick={() => setPicking(false)}>Cancel</button>
        </div>
      )}
    </>
  );
}

/** move-selection-here: the first-selection hint above the toolbar, once per browser. */
const HINT_KEY = 'dk-hint-move-here';
const hintSeen = () => {
  try {
    return !!localStorage.getItem(HINT_KEY);
  } catch {
    return true;
  }
};
const setHintSeen = () => {
  try {
    localStorage.setItem(HINT_KEY, '1');
  } catch {
    /* private mode: shown again next time */
  }
};
function MoveHint({ bar }: { bar: React.RefObject<HTMLDivElement> }) {
  const [open, setOpen] = useState(() => !hintSeen());
  const [bottom, setBottom] = useState(60);
  useLayoutEffect(() => {
    const r = bar.current?.getBoundingClientRect();
    if (r) setBottom(window.innerHeight - r.top + 6);
  }, [bar]);
  useEffect(() => {
    if (!open) return;
    const t = setInterval(() => hintSeen() && setOpen(false), 500);
    return () => clearInterval(t);
  }, [open]);
  if (!open) return null;
  return (
    <div className="dk-hint" role="note" style={{ bottom }}>
      <span>Tap a zone&apos;s name to move them there</span>
      <button
        aria-label="Close hint"
        onClick={() => {
          setHintSeen();
          setOpen(false);
        }}
      >
        ×
      </button>
    </div>
  );
}

/** move-selection-here: Move N selected cards here, as a drop of the selection on this zone would. */
function MoveHere({ view, zone, onClose }: { view: TableView; zone: ZoneView; onClose: () => void }) {
  const sel = useDeck((s) => s.sel);
  if (!sel.items.length || view.me.spectator) return null;
  const hs = selectionHs(sel, (id) => view.zones.find((x) => x.id === id)?.cards.map((c) => c.h) ?? []);
  if (!hs.length || hs.every((h) => zone.cards.some((c) => c.h === h))) return null;
  return (
    <button
      onClick={async () => {
        markDropped(hs);
        if (await act(selectionMove(view, hs, zone))) {
          useDeck.getState().clearSel();
          setHintSeen();
          onClose();
        }
      }}
    >
      Move {hs.length} selected card{hs.length === 1 ? '' : 's'} here
    </button>
  );
}

/**
 * move-selection-here: every zone's actions sheet (a pile's, or any zone's header). Piles keep their full set; spreads,
 * columns and free zones share the zone-wide actions; counter and text zones only Point out.
 */
function ZoneSheet({ view, zoneId, onClose }: { view: TableView; zoneId: string; onClose: () => void }) {
  const z = view.zones.find((x) => x.id === zoneId);
  if (!z) return null;
  const pile = z.layout === 'pile';
  const cardy = holdsCards(z.layout);
  const hidden = cardy && z.cards.some((c) => !c.known);
  const myHand = handOf(view, view.me.seatId);
  const ro = view.me.spectator;
  const run = (a: Action) => {
    void act(a);
    onClose();
  };
  return (
    <Sheet title={cardy ? `${zoneTitle(view, z)} · ${z.cards.length}` : zoneTitle(view, z)} onClose={onClose}>
      {pile && <p className="muted">Or pull the top card up to drag it.</p>}
      {z.layout === 'dice' && z.dice && <DiceMenu view={view} zone={z} onClose={onClose} />}
      {ro && pile && z.cards[0] && (
        <div className="actions">
          <button onClick={() => useDeck.getState().setSheet({ kind: 'cardInfo', h: z.cards[0].h })}>
            Top card info
          </button>
        </div>
      )}
      {!ro && (
        <div className="actions">
          {cardy && <MoveHere view={view} zone={z} onClose={onClose} />}
          <button
            onClick={() => {
              sendPoint({ zone: z.id });
              onClose();
            }}
          >
            Point out
          </button>
          {hidden && (
            <button
              onClick={async () => {
                if (await act({ type: 'view', zone: z.id }))
                  useDeck.getState().setSheet({ kind: 'peek', zone: z.id });
              }}
            >
              Show
            </button>
          )}
          {cardy && z.layout !== 'free' && z.cards.length > 1 && (
            <button onClick={() => run({ type: 'shuffle', zone: z.id })}>Shuffle</button>
          )}
          {pile && z.cards.length > 0 && myHand && (
            <DrawButton
              view={view}
              onDraw={(count) => run({ type: 'draw', zone: z.id, count, from: 'top', to: myHand.id })}
            />
          )}
          {pile && z.cards.length > 0 && view.seats.some((s) => s.playerId) && (
            <button onClick={() => useDeck.getState().setSheet({ kind: 'deal', zone: z.id })}>Deal…</button>
          )}
          {pile && z.cards.length > 0 && (
            <button onClick={() => run({ type: 'flipZone', zone: z.id })}>Turn over</button>
          )}
          {cardy && (
            <button onClick={() => run({ type: 'gather', zones: 'all', to: z.id })}>
              Gather all cards here
            </button>
          )}
          {/* gather-by-deck: with two or more decks loaded, gather just one deck's cards */}
          {cardy &&
            view.decks.length > 1 &&
            view.decks.map((d) => (
              <button key={d.id} onClick={() => run({ type: 'gather', zones: 'all', to: z.id, deck: d.id })}>
                Gather {d.name} here
              </button>
            ))}
          {cardy && z.cards.length > 0 && (
            <button
              onClick={() => {
                const r = document.querySelector(`[data-z="${CSS.escape(z.id)}"]`)?.getBoundingClientRect();
                useDeck.setState({
                  ...(pile
                    ? {
                        openPile: z.id,
                        openPileAt: r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null,
                      }
                    : {}),
                  // added to any picks from other zones
                  sel: {
                    items: [
                      ...useDeck.getState().sel.items.filter((i) => i.zone !== z.id),
                      ...z.cards.map((c) => ({ zone: z.id, h: c.h })),
                    ],
                  },
                });
                onClose();
              }}
            >
              Select all
            </button>
          )}
          {pile && z.cards.length > 0 && (
            <button onClick={() => run({ type: 'flip', cards: [z.cards[0].h] })}>Flip top card</button>
          )}
          {cardy && z.cards.length > 0 && (
            <button onClick={() => run({ type: 'flipZone', zone: z.id, face: 'down' })}>All face down</button>
          )}
          {cardy && z.cards.length > 0 && (
            <button onClick={() => run({ type: 'flipZone', zone: z.id, face: 'up' })}>All face up</button>
          )}
          {pile && z.cards[0] && (
            <button onClick={() => useDeck.getState().setSheet({ kind: 'cardInfo', h: z.cards[0].h })}>
              Top card info
            </button>
          )}
        </div>
      )}
    </Sheet>
  );
}

/** Deal: how many cards each chosen player gets, who gets them, face down or up. "Draw 3" is Just me with 3. */
function DealSheet({ view, zoneId, onClose }: { view: TableView; zoneId: string; onClose: () => void }) {
  const z = view.zones.find((x) => x.id === zoneId);
  const seated = view.seats.filter((s) => s.playerId);
  // deal-pins: pinned Cards each and Face open at the last values dealt with from this pile (this device)
  const [pins, setPins] = useState<DealPins>(() => loadDealPins(view.id, zoneId));
  const [count, setCount] = useState(() => pins.count ?? 1);
  const [to, setTo] = useState<string[]>(() => seated.map((s) => s.id));
  const [face, setFace] = useState<'down' | 'up'>(() => pins.face ?? 'down');
  const keep = (p: DealPins) => {
    setPins(p);
    saveDealPins(view.id, zoneId, p);
  };
  const pinTitle = (on: boolean) =>
    on ? 'Kept for the next deal from this pile' : 'Keep this for the next deal from this pile';
  if (!z) return null;
  const toggle = (id: string) => setTo((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));
  const me = view.me.seatId;
  const total = count * to.length;
  return (
    <Sheet title={`Deal from ${zoneTitle(view, z)}`} onClose={onClose}>
      <form
        className="dk-deal"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!to.length) return;
          if (pins.count !== undefined || pins.face !== undefined)
            keep({ ...(pins.count !== undefined && { count }), ...(pins.face !== undefined && { face }) });
          if (await act({ type: 'deal', zone: z.id, count, seats: to, face })) onClose();
        }}
      >
        <div className="row">
          <label htmlFor="dk-deal" className="grow">
            Cards each
          </label>
          <PinToggle
            on={pins.count !== undefined}
            label="Cards each"
            title={pinTitle(pins.count !== undefined)}
            onToggle={() => keep({ ...pins, count: pins.count !== undefined ? undefined : count })}
          />
          <button type="button" aria-label="Fewer cards" onClick={() => setCount((c) => Math.max(1, c - 1))}>
            −
          </button>
          <input
            id="dk-deal"
            type="number"
            min={1}
            max={500}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(500, Number(e.target.value) || 1)))}
            style={{ width: 72, textAlign: 'center' }}
          />
          <button type="button" aria-label="More cards" onClick={() => setCount((c) => Math.min(500, c + 1))}>
            +
          </button>
        </div>
        <fieldset className="dk-fieldset">
          <legend>To</legend>
          <div className="dk-toggles">
            {seated.map((s) => (
              <label key={s.id} className={`dk-toggle${to.includes(s.id) ? ' on' : ''}`}>
                <input type="checkbox" checked={to.includes(s.id)} onChange={() => toggle(s.id)} />
                {s.id === me ? `${s.name} (you)` : s.name}
              </label>
            ))}
          </div>
          <div className="row" style={{ marginTop: 6 }}>
            <button type="button" onClick={() => setTo(seated.map((s) => s.id))}>
              Everyone
            </button>
            {me && (
              <button type="button" onClick={() => setTo([me])}>
                Just me
              </button>
            )}
          </div>
        </fieldset>
        <fieldset className="dk-fieldset">
          <legend className="dk-deal-legend">
            Face
            <PinToggle
              on={pins.face !== undefined}
              label="Face"
              title={pinTitle(pins.face !== undefined)}
              onToggle={() => keep({ ...pins, face: pins.face !== undefined ? undefined : face })}
            />
          </legend>
          <div className="dk-toggles">
            {(['down', 'up'] as const).map((f) => (
              <label key={f} className={`dk-toggle${face === f ? ' on' : ''}`}>
                <input type="radio" name="dk-face" checked={face === f} onChange={() => setFace(f)} />
                Face {f}
              </label>
            ))}
          </div>
        </fieldset>
        <p className="muted small-text">
          {to.length
            ? `${total} card${total === 1 ? '' : 's'} from ${z.cards.length}`
            : 'Choose who gets cards'}
        </p>
        <div className="actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary" disabled={!to.length}>
            Deal
          </button>
        </div>
      </form>
    </Sheet>
  );
}

function PeekSheet({ view, zoneId, onClose }: { view: TableView; zoneId: string; onClose: () => void }) {
  const z = view.zones.find((x) => x.id === zoneId);
  const done = () => {
    void act({ type: 'unview', zone: zoneId });
    onClose();
  };
  if (!z) return null;
  return (
    <Sheet title={`${zoneTitle(view, z)}: only you can see these`} onClose={done}>
      <p className="dk-note">Everyone sees that you are viewing {zoneTitle(view, z, false)}.</p>
      <p className="muted">{z.layout === 'pile' ? 'Top card first.' : 'In order.'}</p>
      <div className="dk-grid">
        {z.cards.map((c) => (
          <CardFace key={c.h} card={c} decks={view.decks} />
        ))}
      </div>
      <div className="actions">
        <button className="primary" onClick={done}>
          Done
        </button>
      </div>
    </Sheet>
  );
}

/**
 * The player menu (hold a chip): everything about that player in one place. Turn changes still ask for confirmation;
 * on a shared phone it switches the phone to that person behind the pass cover.
 */
/** dice-zones: the dice zones of the area on screen, a one-per-player zone once. */
function diceZonesHere(view: TableView, areaId = currentArea(view, useDeck.getState().area)?.id) {
  if (!areaId) return [];
  const seen = shownSeatOf(view, useDeck.getState().viewSeat);
  return areaZones(view, areaId, seen).filter(
    (z, i, all) => z.layout === 'dice' && all.findIndex((x) => (x.group ?? x.id) === (z.group ?? z.id)) === i,
  );
}

function PlayerMenu({ view, seat, onClose }: { view: TableView; seat: string; onClose: () => void }) {
  const [confirm, setConfirm] = useState<'done' | 'turn' | 'kick' | null>(null);
  const [withPrivate, setWithPrivate] = useState(true);
  const s = view.seats.find((x) => x.id === seat);
  if (!s) return null;
  const mine = seat === view.me.seatId;
  const viewing = useDeck.getState().viewSeat === seat && !mine;
  const turnMode = view.mode === 'turn';
  const myTurn = view.turn.active === view.me.seatId;
  const people = phonePeople(view.id);
  const person = people.find((p) => p.id === s.playerId);
  const meId = view.me.playerId;
  const hand = handOf(view, seat);
  const showing = !!hand && view.views.some((v) => v.player === meId && v.zone === hand.id);
  if (confirm === 'done')
    return (
      <Confirm
        title="End your turn?"
        body="The turn passes to the next player."
        label="I'm done"
        onClose={onClose}
        onYes={() => act({ type: 'endTurn' })}
      />
    );
  if (confirm === 'turn') {
    const now = view.turn.active === view.me.seatId ? 'your' : `${seatName(view, view.turn.active)}'s`;
    return (
      <Confirm
        title={`Make it ${mine ? 'your' : `${s.name}'s`} turn?`}
        body={`It's ${now} turn now. Everyone will be notified.`}
        label="Make it their turn"
        onClose={onClose}
        onYes={() => act({ type: 'setActive', seat })}
      />
    );
  }
  if (confirm === 'kick') {
    // empty-seat-cleanup: the host removes a player, and their private cards too if they choose
    const hasPrivate = view.decks.some((d) => d.private && d.ownerId === s.playerId);
    return (
      <Sheet title={`Remove ${s.name} from the table?`} onClose={onClose}>
        {hasPrivate && (
          <label className="row" style={{ gap: 6 }}>
            <input
              type="checkbox"
              style={{ width: 20 }}
              checked={withPrivate}
              onChange={(e) => setWithPrivate(e.target.checked)}
            />
            Also remove their private cards
          </label>
        )}
        <div className="actions">
          <button onClick={onClose}>Cancel</button>
          <button
            className="primary"
            onClick={() => {
              void getSocket()?.request({
                t: 'table.kick',
                tableId: view.id,
                playerId: s.playerId!,
                ...(hasPrivate && withPrivate ? { withPrivate: true } : {}),
              });
              onClose();
            }}
          >
            Remove {s.name}
          </button>
        </div>
      </Sheet>
    );
  }
  const go = (f: () => void) => () => {
    f();
    onClose();
  };
  return (
    <Sheet title={mine ? `${s.name} (you)` : s.name} onClose={onClose} label={`${s.name}'s menu`}>
      <p className="muted small-text">
        {s.handCount} card{s.handCount === 1 ? '' : 's'} in hand
        {turnMode && view.turn.active === seat ? ' · their turn' : ''}
      </p>
      <div className="dk-menu">
        {mine ? (
          useDeck.getState().viewSeat && (
            <button onClick={go(() => useDeck.setState({ viewSeat: null }))}>Back to my side</button>
          )
        ) : viewing ? (
          <button onClick={go(() => useDeck.setState({ viewSeat: null }))}>Back to my side</button>
        ) : (
          <button onClick={go(() => useDeck.setState({ viewSeat: seat, sel: NO_SEL }))}>
            See {s.name}&apos;s side
          </button>
        )}
        {!mine && !view.me.spectator && hand && (
          <button
            onClick={go(() => {
              useDeck.setState({ viewSeat: seat });
              void act(showing ? { type: 'unview', zone: hand.id } : { type: 'view', zone: hand.id });
            })}
          >
            {showing ? `Hide ${s.name}'s hand` : `Show ${s.name}'s hand`}
          </button>
        )}
        {turnMode && !view.me.spectator && mine && myTurn && (
          <button onClick={() => setConfirm('done')}>I&apos;m done</button>
        )}
        {turnMode && !view.me.spectator && view.turn.active !== seat && (
          <button onClick={() => setConfirm('turn')}>
            {mine ? 'Make it my turn' : `Make it ${s.name}'s turn`}
          </button>
        )}
        {!mine && !view.me.spectator && s.playerId && !!diceZonesHere(view).length && (
          <button onClick={() => useDeck.getState().setSheet({ kind: 'rollFor', seat })}>
            Roll dice for {s.name}
          </button>
        )}
        {person && person.id !== meId && (
          <button
            onClick={go(() => {
              useShared.getState().setCover({ kind: 'pass', personId: person.id });
              switchPerson(person);
            })}
          >
            Switch the phone to {s.name}
          </button>
        )}
        {mine && people.length > 1 && (
          <button onClick={go(() => useShared.getState().setCover({ kind: 'pick' }))}>
            Who&apos;s playing?
          </button>
        )}
        {view.me.isHost && !mine && s.playerId && !s.guest && (
          <button onClick={() => setConfirm('kick')}>Remove from the table</button>
        )}
      </div>
    </Sheet>
  );
}

function ModeSheet({ view, onClose }: { view: TableView; onClose: () => void }) {
  const toTurn = view.mode !== 'turn';
  return (
    <Confirm
      title={toTurn ? 'Switch to turn-based?' : 'Switch to real-time?'}
      body={
        toTurn
          ? 'One player at a time, in seat order. Everyone will be notified.'
          : 'There are no turns: everyone can play at the same time.'
      }
      label="Switch"
      onClose={onClose}
      onYes={() => act({ type: 'setMode', mode: toTurn ? 'turn' : 'realtime' })}
    />
  );
}

function Confirm({
  title,
  body,
  label,
  onClose,
  onYes,
}: {
  title: string;
  body: string;
  label: string;
  onClose: () => void;
  onYes: () => unknown;
}) {
  return (
    <Sheet title={title} onClose={onClose}>
      <p>{body}</p>
      <div className="actions">
        <button onClick={onClose}>Cancel</button>
        <button
          className="primary"
          onClick={() => {
            void onYes();
            onClose();
          }}
        >
          {label}
        </button>
      </div>
    </Sheet>
  );
}

/** Which copies of a per-player zone an area shows: the viewed player's, every player's, or one player's. */
function CopiesChoice({
  view,
  value,
  onChange,
  id,
}: {
  view: TableView;
  value: string;
  onChange: (v: string) => void;
  id: string;
}) {
  return (
    <>
      <label htmlFor={id}>Show in this area</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="viewed">The copy of the player whose side is shown</option>
        <option value="all">Every player&apos;s copy, side by side</option>
        {view.seats
          .filter((x) => x.playerId)
          .map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}&apos;s copy
            </option>
          ))}
      </select>
    </>
  );
}

/** per-area-zone-views: how this area draws a per-player zone: by player (rows), or as ordinary zones. */
function ShowAsChoice({
  value,
  onChange,
  id,
  label = 'Show as',
}: {
  value: 'players' | 'zones';
  onChange: (v: 'players' | 'zones') => void;
  id: string;
  label?: string;
}) {
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as 'players' | 'zones')}>
        <option value="players">By player (a row for each player)</option>
        <option value="zones">As zones (each zone&apos;s own layout)</option>
      </select>
    </>
  );
}

type DropSpot = 'default' | 'inplace' | 'lens';
/** in-place-drop: whether a layout offers the Drop spot setting (piles always use the lens). */
const offersDrop = (l: ZoneLayout) => l === 'column' || l === 'spread';

/** in-place-drop: the Drop spot select of the Add zone and Edit sheets. */
function DropSpotChoice({
  id,
  value,
  onChange,
}: {
  id: string;
  value: DropSpot;
  onChange: (v: DropSpot) => void;
}) {
  return (
    <>
      <label htmlFor={id}>Drop spot</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as DropSpot)}>
        <option value="default">Default (each player's own)</option>
        <option value="inplace">In place</option>
        <option value="lens">Lens</option>
      </select>
    </>
  );
}

type SnapChoice = 'default' | 'off' | 'cards' | 'grid';

/** free-zone-arrange: the Snap select of the Add zone and Edit sheets (free zones only). */
function SnapChoiceSelect({
  id,
  value,
  onChange,
}: {
  id: string;
  value: SnapChoice;
  onChange: (v: SnapChoice) => void;
}) {
  return (
    <>
      <label htmlFor={id}>Snap</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as SnapChoice)}>
        <option value="default">Default (each player's own)</option>
        <option value="off">Off</option>
        <option value="cards">Cards</option>
        <option value="grid">Cards and grid</option>
      </select>
    </>
  );
}

type ArrivalFace = 'default' | 'up' | 'down';

/** zone-arrival-face: the Face on arrival select of the Add zone and Edit sheets (not for counter zones). */
function FaceChoice({
  id,
  value,
  onChange,
}: {
  id: string;
  value: ArrivalFace;
  onChange: (v: ArrivalFace) => void;
}) {
  return (
    <>
      <label htmlFor={id}>Face on arrival</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as ArrivalFace)}>
        <option value="default">Default (played from a hand: face up; others keep their face)</option>
        <option value="up">Face up</option>
        <option value="down">Face down</option>
      </select>
    </>
  );
}

function AddZoneSheet({ view, areaId, onClose }: { view: TableView; areaId: string; onClose: () => void }) {
  const [name, setName] = useState('');
  const [layout, setLayout] = useState<ZoneLayout>('spread');
  const [perPlayer, setPerPlayer] = useState(false);
  const [compact, setCompact] = useState(false);
  const [overlap, setOverlap] = useState(false);
  const [drop, setDrop] = useState<DropSpot>('default');
  const [snapTo, setSnapTo] = useState<SnapChoice>('default');
  const [face, setFace] = useState<ArrivalFace>('default');
  const [copies, setCopies] = useState('viewed');
  const [showAs, setShowAs] = useState<'players' | 'zones'>('players');
  const [added, setAdded] = useState('');
  const [from, setFrom] = useState<'new' | 'saved'>('new');
  const [dice, setDice] = useState(DEFAULT_DICE);
  return (
    <Sheet title="Add a zone" onClose={onClose}>
      <div className="dk-seg" role="radiogroup" aria-label="Add">
        <button type="button" role="radio" aria-checked={from === 'new'} onClick={() => setFrom('new')}>
          New
        </button>
        <button type="button" role="radio" aria-checked={from === 'saved'} onClick={() => setFrom('saved')}>
          From My zones
        </button>
      </div>
      {from === 'saved' ? (
        <SavedZonePicker areaId={areaId} />
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!name.trim()) return;
            const ok = await act({
              type: 'zoneAdd',
              name: name.trim(),
              layout,
              area: areaId,
              ...(compact ? { compact: true } : {}),
              ...(overlap && layout === 'column' ? { overlap: true } : {}),
              ...(drop !== 'default' && offersDrop(layout) ? { drop } : {}),
              ...(snapTo !== 'default' && layout === 'free' ? { snap: snapTo } : {}),
              ...(face !== 'default' && holdsCards(layout) ? { face } : {}),
              ...(layout === 'dice' ? { dice } : {}),
              ...(perPlayer
                ? { perPlayer: true, copies, ...(showAs === 'zones' ? { as: 'zones' as const } : {}) }
                : {}),
            });
            // the sheet stays open with its entries, so similar zones can be added one after another
            if (ok) setAdded(`Added ${name.trim()}`);
          }}
        >
          <label htmlFor="dk-zn">Name</label>
          <input
            id="dk-zn"
            value={name}
            maxLength={40}
            placeholder="e.g. Discard"
            onChange={(e) => (setName(e.target.value), setAdded(''))}
            autoFocus
          />
          <label htmlFor="dk-zl">Kind</label>
          <select id="dk-zl" value={layout} onChange={(e) => setLayout(e.target.value as ZoneLayout)}>
            {(Object.keys(LAYOUT_NAMES) as ZoneLayout[]).map((l) => (
              <option key={l} value={l}>
                {LAYOUT_NAMES[l]}
              </option>
            ))}
          </select>
          <label className="row small-text" style={{ marginTop: 8 }}>
            <input type="checkbox" checked={perPlayer} onChange={(e) => setPerPlayer(e.target.checked)} /> One
            per player (each player gets their own)
          </label>
          {perPlayer && <CopiesChoice view={view} value={copies} onChange={setCopies} id="dk-zc" />}
          {perPlayer && <ShowAsChoice value={showAs} onChange={setShowAs} id="dk-zs" />}
          <label className="row small-text" style={{ marginTop: 8 }}>
            <input type="checkbox" checked={compact} onChange={(e) => setCompact(e.target.checked)} /> Compact
            (small cards, only the room they need)
          </label>
          {layout === 'column' && (
            <label className="row small-text" style={{ marginTop: 8 }}>
              <input type="checkbox" checked={overlap} onChange={(e) => setOverlap(e.target.checked)} />{' '}
              Overlap with neighbouring columns (bigger cards)
            </label>
          )}
          {offersDrop(layout) && <DropSpotChoice id="dk-zd" value={drop} onChange={setDrop} />}
          {layout === 'free' && <SnapChoiceSelect id="dk-zs" value={snapTo} onChange={setSnapTo} />}
          {layout === 'dice' && <DiceFields value={dice} onChange={setDice} />}
          {holdsCards(layout) && <FaceChoice id="dk-zf" value={face} onChange={setFace} />}
          <p className="small-text" role="status" data-testid="zone-added">
            {added}
          </p>
          <div className="actions">
            <button type="button" onClick={onClose}>
              Done
            </button>
            <button className="primary" disabled={!name.trim()}>
              Add
            </button>
          </div>
        </form>
      )}
    </Sheet>
  );
}

function AddExistingSheet({
  view,
  areaId,
  seat,
  onClose,
}: {
  view: TableView;
  areaId: string;
  seat: string | null;
  onClose: () => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const [copies, setCopies] = useState('all');
  const [showAs, setShowAs] = useState<'players' | 'zones'>('players');
  const here = new Set(view.areas.find((a) => a.id === areaId)?.slots ?? []);
  const others = view.areas
    .filter((a) => a.id !== areaId)
    .flatMap((a) => areaZones(view, a.id, seat).map((z) => ({ z, a })))
    .filter(({ z }, i, all) => all.findIndex((x) => (x.z.group ?? x.z.id) === (z.group ?? z.id)) === i)
    // a shared zone already here is done; a per-player zone can be shown here in another form
    .filter(({ z }) => z.kind === 'player' || !here.has(z.id));
  const anyPerPlayer = others.some(({ z }) => picked.includes(z.id) && z.kind === 'player');
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  return (
    <Sheet title="Show zones from other areas" onClose={onClose}>
      <p className="muted">They stay the same zones: changes show in every area they&apos;re in.</p>
      {!others.length && <p>Every zone is already here.</p>}
      {others.length > 1 && (
        <div className="row">
          <button type="button" onClick={() => setPicked(others.map(({ z }) => z.id))}>
            Select all
          </button>
          <button type="button" onClick={() => setPicked([])}>
            Clear
          </button>
        </div>
      )}
      <div className="dk-toggles" style={{ marginTop: 8 }}>
        {others.map(({ z, a }) => (
          <label key={z.id} className={`dk-toggle${picked.includes(z.id) ? ' on' : ''}`}>
            <input type="checkbox" checked={picked.includes(z.id)} onChange={() => toggle(z.id)} />
            {z.name} <small>({a.name})</small>
          </label>
        ))}
      </div>
      {anyPerPlayer && <CopiesChoice view={view} id="dk-copies" value={copies} onChange={setCopies} />}
      {anyPerPlayer && <ShowAsChoice value={showAs} onChange={setShowAs} id="dk-ss" />}
      <div className="actions">
        <button type="button" onClick={onClose}>
          Cancel
        </button>
        <button
          className="primary"
          disabled={!picked.length}
          onClick={async () => {
            // added together, in the order they appear in their areas
            for (const { z } of others.filter(({ z }) => picked.includes(z.id)))
              await act({
                type: 'slotAdd',
                area: areaId,
                zone: z.id,
                ...(z.kind === 'player'
                  ? { copies, ...(showAs === 'zones' ? { as: 'zones' as const } : {}) }
                  : {}),
              });
            onClose();
          }}
        >
          {picked.length === 1 ? 'Show 1 zone here' : `Show ${picked.length} zones here`}
        </button>
      </div>
    </Sheet>
  );
}

function ZoneEditSheet({
  view,
  zoneId,
  slot,
  areaId,
  onClose,
}: {
  view: TableView;
  zoneId: string;
  /** The area slot it was opened from: per-area-zone-views offers that area's Show as choice. */
  slot?: string;
  areaId: string;
  onClose: () => void;
}) {
  const z = view.zones.find((x) => x.id === zoneId);
  const area = view.areas.find((a) => a.id === areaId);
  const hasShowAs = !!slot && z?.kind === 'player' && !!area?.slots.includes(slot);
  const wasAs = slot && area?.asZones?.includes(slot) ? 'zones' : 'players';
  const [showAs, setShowAs] = useState<'players' | 'zones'>(wasAs);
  const [name, setName] = useState(z?.name ?? '');
  const [layout, setLayout] = useState<ZoneLayout>(z?.layout ?? 'spread');
  const [newRow, setNewRow] = useState(!!z?.newRow);
  const [width, setWidth] = useState(z?.width ?? 'fit');
  // split-dice-colors: what each die that was split off here was in the zone
  const [diceFrom, setDiceFrom] = useState<Record<string, string>>({});
  const [compact, setCompact] = useState(!!z?.compact);
  const [overlap, setOverlap] = useState(!!z?.overlap);
  const [drop, setDrop] = useState<DropSpot>(z?.drop ?? 'default');
  const [snapTo, setSnapTo] = useState<SnapChoice>(z?.snap ?? 'default');
  const [face, setFace] = useState<ArrivalFace>(z?.face ?? 'default');
  const [dice, setDice] = useState(z?.dice ?? DEFAULT_DICE);
  // switch-per-player: shared and one per player can be switched; the copies choice and Show as come with a new switch
  const wasPer = z?.kind === 'player';
  const [perPlayer, setPerPlayer] = useState(wasPer);
  const [copies, setCopies] = useState('viewed');
  const [newAs, setNewAs] = useState<'players' | 'zones'>('players');
  const [lockH, setLockH] = useState(!!z?.lockH);
  const [slotSnap, setSlotSnap] = useState(z?.slotSnap !== false);
  if (!z) return null;
  const hasSlots = !!z.slots?.length;
  const switching = z.kind !== 'hand' && perPlayer !== wasPer;
  // the zone's id once switched: a copy of the group (the zone's id), or the group's id back
  const seatIds = view.seats.map((x) => x.id);
  const afterId = !switching ? z.id : perPlayer ? `${z.id}:${view.me.seatId ?? seatIds[0]}` : z.group!;
  return (
    <Sheet title={`Edit ${z.name}`} onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (
            (!switching ||
              (await act({
                type: 'zoneSetPerPlayer',
                zone: z.id,
                perPlayer,
                area: areaId,
                ...(perPlayer ? { copies, ...(newAs === 'zones' ? { as: 'zones' as const } : {}) } : {}),
              }))) &&
            (await act({
              type: 'zoneUpdate',
              zone: afterId,
              name: name.trim() || z.name,
              layout,
              newRow,
              width,
              compact,
              overlap: overlap && layout === 'column',
              drop: drop !== 'default' && offersDrop(layout) ? drop : null,
              snap: snapTo !== 'default' && layout === 'free' ? snapTo : null,
              face: face !== 'default' && holdsCards(layout) ? face : null,
              ...(layout === 'dice' ? { dice } : {}),
              ...(layout === 'dice' && Object.keys(diceFrom).length ? { diceFrom } : {}),
            })) &&
            (layout !== 'free' || lockH === !!z.lockH || (await act(lockAction(afterId, lockH)))) &&
            (layout !== 'free' ||
              !hasSlots ||
              slotSnap === (z.slotSnap !== false) ||
              (await act({ type: 'zoneSlots', zone: afterId, slotSnap }))) &&
            (!hasShowAs ||
              switching ||
              showAs === wasAs ||
              (await act({ type: 'slotShow', area: areaId, slot: slot!, as: showAs })))
          )
            onClose();
        }}
      >
        <label htmlFor="dk-en">Name</label>
        <input id="dk-en" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
        <label htmlFor="dk-el">Kind</label>
        <select id="dk-el" value={layout} onChange={(e) => setLayout(e.target.value as ZoneLayout)}>
          {(Object.keys(LAYOUT_NAMES) as ZoneLayout[]).map((l) => (
            <option key={l} value={l}>
              {LAYOUT_NAMES[l]}
            </option>
          ))}
        </select>
        <label htmlFor="dk-ew">Width</label>
        <select id="dk-ew" value={width} onChange={(e) => setWidth(e.target.value as typeof width)}>
          <option value="fit">Fit its cards</option>
          <option value="half">Half the row</option>
          <option value="full">Full row</option>
        </select>
        <label className="row small-text" style={{ marginTop: 8 }}>
          <input type="checkbox" checked={newRow} onChange={(e) => setNewRow(e.target.checked)} /> Start a new
          row
        </label>
        <label className="row small-text" style={{ marginTop: 8 }}>
          <input type="checkbox" checked={compact} onChange={(e) => setCompact(e.target.checked)} /> Compact
          (small cards, only the room they need)
        </label>
        {layout === 'column' && (
          <label className="row small-text" style={{ marginTop: 8 }}>
            <input type="checkbox" checked={overlap} onChange={(e) => setOverlap(e.target.checked)} /> Overlap
            with neighbouring columns (bigger cards)
          </label>
        )}
        {offersDrop(layout) && <DropSpotChoice id="dk-ed" value={drop} onChange={setDrop} />}
        {layout === 'free' && <SnapChoiceSelect id="dk-es" value={snapTo} onChange={setSnapTo} />}
        {layout === 'free' && (
          <label className="row small-text" style={{ marginTop: 8 }}>
            <input type="checkbox" checked={lockH} onChange={(e) => setLockH(e.target.checked)} /> Lock height
            (cards stop at its bottom edge)
          </label>
        )}
        {layout === 'free' && z.layout === 'free' && (
          <div className="dk-slot-tools" role="group" aria-label="Card positions">
            <p className="small-text muted" style={{ margin: '8px 0 4px' }}>
              Card positions: {hasSlots ? z.slots!.length : 'none'}
            </p>
            <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                disabled={!z.cards.length}
                onClick={() =>
                  void act({
                    type: 'zoneSlots',
                    zone: z.id,
                    slots: z.cards.slice(0, 520).map((c) => ({ x: c.x ?? 0.1, y: c.y ?? 0.1 })),
                  })
                }
              >
                Use current spots as card positions
              </button>
              <button
                type="button"
                disabled={!hasSlots}
                onClick={() => void act({ type: 'zoneSlots', zone: z.id, slots: null })}
              >
                Clear card positions
              </button>
            </div>
            {hasSlots && (
              <label className="row small-text" style={{ marginTop: 8 }}>
                <input type="checkbox" checked={slotSnap} onChange={(e) => setSlotSnap(e.target.checked)} />{' '}
                Snap to card positions
              </label>
            )}
          </div>
        )}
        {layout === 'dice' && (
          <DiceFields
            value={dice}
            onChange={(v, split) => {
              setDice(v);
              if (split) setDiceFrom((m) => ({ ...m, [split.id]: m[split.was] ?? split.was }));
            }}
          />
        )}
        {holdsCards(layout) && <FaceChoice id="dk-ef" value={face} onChange={setFace} />}
        {z.kind !== 'hand' && (
          <label className="row small-text" style={{ marginTop: 8 }}>
            <input type="checkbox" checked={perPlayer} onChange={(e) => setPerPlayer(e.target.checked)} /> One
            per player (each player gets their own)
          </label>
        )}
        {switching && perPlayer && (
          <>
            <p className="small-text muted" data-testid="switch-note">
              {holdsCards(z.layout)
                ? 'Its cards go to your own copy.'
                : 'What it shows now goes to your own copy.'}
            </p>
            <CopiesChoice view={view} value={copies} onChange={setCopies} id="dk-ec" />
            <ShowAsChoice value={newAs} onChange={setNewAs} id="dk-eas" />
          </>
        )}
        {switching && !perPlayer && (
          <p className="small-text muted" data-testid="switch-note">
            {holdsCards(z.layout)
              ? "Every player's cards are gathered into one zone, player by player."
              : 'The shared zone shows what your own copy shows now.'}
          </p>
        )}
        {hasShowAs && !switching && (
          <ShowAsChoice id="dk-es" label={`In ${area!.name}: Show as`} value={showAs} onChange={setShowAs} />
        )}
        {z.kind !== 'hand' && <SaveToLibrary zone={z} />}
        <div className="actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary">Save</button>
        </div>
      </form>
    </Sheet>
  );
}

function ZoneRemoveSheet({
  view,
  zoneId,
  slot: slotArg,
  areaId,
  onClose,
}: {
  view: TableView;
  zoneId: string;
  slot?: string;
  areaId: string;
  onClose: () => void;
}) {
  const z = view.zones.find((x) => x.id === zoneId);
  const [dest, setDest] = useState('');
  if (!z) return null;
  const group = z.kind === 'player' ? z.group! : z.id;
  const slot = slotArg ?? group;
  const ofGroup = (sl: string) => (sl.includes(':') ? sl.slice(0, sl.indexOf(':')) : sl) === group;
  // anywhere else this zone shows, in any form, besides this exact slot
  const elsewhere = view.areas.filter((a) =>
    a.slots.some((sl) => ofGroup(sl) && (a.id !== areaId || sl !== slot)),
  );
  const copies = z.kind === 'player' ? view.zones.filter((x) => x.group === z.group) : [z];
  const cards = copies.reduce((n, c) => n + c.cards.length, 0);
  const targets = view.zones.filter(
    (x) => x.kind === 'shared' && holdsCards(x.layout) && !copies.includes(x),
  );
  return (
    <Sheet title={`Remove ${z.name}?`} onClose={onClose}>
      {elsewhere.length > 0 && (
        <>
          <p>It's also in {elsewhere.map((a) => a.name).join(', ')}.</p>
          <div className="actions">
            <button
              className="primary"
              onClick={async () =>
                (await act({ type: 'slotRemove', area: areaId, zone: z.id, slot })) && onClose()
              }
            >
              Remove from this area only
            </button>
          </div>
          <h4>Or remove it everywhere</h4>
        </>
      )}
      {cards > 0 && (
        <>
          <label htmlFor="dk-rm">
            It holds {cards} card{cards === 1 ? '' : 's'}. Move them to
          </label>
          <select id="dk-rm" value={dest} onChange={(e) => setDest(e.target.value)}>
            <option value="">Choose a zone</option>
            {targets.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </>
      )}
      <p className="muted">Everyone at the table is told.</p>
      <div className="actions">
        <button onClick={onClose}>Cancel</button>
        <button
          className="danger"
          disabled={cards > 0 && !dest}
          onClick={async () =>
            (await act({ type: 'zoneRemove', zone: z.id, ...(dest ? { moveTo: dest } : {}) })) && onClose()
          }
        >
          Remove everywhere
        </button>
      </div>
    </Sheet>
  );
}

function NewAreaSheet({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  return (
    <Sheet title="New area" onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const before = new Set(useTable.getState().view?.areas.map((a) => a.id));
          if (!name.trim() || !(await act({ type: 'areaAdd', name: name.trim() }))) return;
          const added = useTable.getState().view?.areas.find((a) => !before.has(a.id));
          if (added) {
            useDeck.setState({ area: added.id });
            await act({ type: 'areaEdit', area: added.id, on: true });
          }
          onClose();
        }}
      >
        <label htmlFor="dk-an">Name</label>
        <input
          id="dk-an"
          value={name}
          maxLength={40}
          placeholder="e.g. Characters"
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
        <div className="actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary" disabled={!name.trim()}>
            Add area
          </button>
        </div>
      </form>
    </Sheet>
  );
}

function RenameAreaSheet({
  view,
  areaId,
  onClose,
}: {
  view: TableView;
  areaId: string;
  onClose: () => void;
}) {
  const a = view.areas.find((x) => x.id === areaId);
  const [name, setName] = useState(a?.name ?? '');
  if (!a) return null;
  const i = view.areas.indexOf(a);
  return (
    <Sheet title={`Area: ${a.name}`} onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (
            name.trim() &&
            name.trim() !== a.name &&
            (await act({ type: 'areaUpdate', area: a.id, name: name.trim() }))
          )
            onClose();
        }}
      >
        <label htmlFor="dk-ar">Name</label>
        <div className="row">
          <input id="dk-ar" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
          <button className="primary">Rename</button>
        </div>
      </form>
      <div className="actions">
        <button disabled={i === 0} onClick={() => act({ type: 'areaMove', area: a.id, index: i - 1 })}>
          Move tab left
        </button>
        <button
          disabled={i === view.areas.length - 1}
          onClick={() => act({ type: 'areaMove', area: a.id, index: i + 1 })}
        >
          Move tab right
        </button>
        <button
          className="danger"
          disabled={view.areas.length === 1}
          onClick={async () => {
            if (await act({ type: 'areaRemove', area: a.id })) {
              useDeck.setState({ area: null });
              onClose();
            }
          }}
        >
          Remove area
        </button>
      </div>
      <p className="muted">
        Removing an area keeps its zones: any not shown elsewhere move to the first area.
      </p>
    </Sheet>
  );
}

type DrawerTab = 'room' | 'lobby' | 'log' | 'notes' | 'info';

/** Chat, log, notes and table info: a panel above the bottom tabs that leaves the tabs usable. */
/** turn-order-chips: the player chips, in turn order from the active player in turn-based mode, with Next on the active chip. */
function PlayerChips({
  view,
  seen,
  hover,
}: {
  view: TableView;
  seen: string | null | undefined;
  hover: string | null;
}) {
  const turnMode = view.mode === 'turn';
  const active = turnMode ? view.turn.active : null;
  const order = turnOrder(view.seats, active, view.turn.direction);
  const shown = order;
  const rowRef = useRef<HTMLDivElement>(null);
  const lefts = useRef(new Map<string, number>());
  const key = shown.map((s) => s.id).join(',');
  // the current player at the left edge whenever the turn moves
  useEffect(() => {
    rowRef.current?.scrollTo?.({ left: 0, behavior: 'smooth' });
  }, [active, view.turn.direction]);
  // a short slide when the chips reorder (FLIP)
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const next = new Map<string, number>();
    for (const el of Array.from(row.children) as HTMLElement[]) {
      const id = el.dataset.slot ?? el.dataset.chip;
      if (!id) continue;
      const left = el.getBoundingClientRect().left + row.scrollLeft;
      next.set(id, left);
      const prev = lefts.current.get(id);
      if (prev !== undefined && prev !== left && el.animate)
        el.animate([{ transform: `translateX(${prev - left}px)` }, { transform: 'none' }], {
          duration: 250,
          easing: 'ease-out',
        });
    }
    lefts.current = next;
  }, [key]);
  const mine = turnMode && active === view.me.seatId;
  const chip = (s: (typeof order)[number]) => {
    const turn = turnMode && active === s.id;
    const lookers = view.views.filter((v) => v.zone === `hand:${s.id}`).length;
    return (
      <button
        key={s.id}
        role="listitem"
        className={`dk-chip${turn ? ' turn' : ''}${turn && mine ? ' mine' : ''}${seen === s.id ? ' viewing' : ''}${hover === `seat:${s.id}` ? ' hot' : ''}`}
        data-chip={s.id}
        data-seat={s.id}
        data-t={`seat:${s.id}`}
        data-testid={`seat-${s.name}`}
        style={{ ['--pc' as string]: s.color } as CSSProperties}
        title={turn ? 'Hold a chip to change turns' : undefined}
        aria-label={`${s.name}${s.id === view.me.seatId ? ' (you)' : ''}, ${s.handCount} cards${turn ? (mine ? ', your turn' : ', their turn') : ''}`}
      >
        <span className="dot" />
        {s.name}
        {s.id === view.me.seatId && <span className="you"> (you)</span>}
        <span className="n">{s.handCount}</span>
        {turn && <span className="t">{mine ? 'your turn' : 'turn'}</span>}
        {lookers > 0 && (
          <span className="eye" title="Someone is viewing this hand">
            ◉
          </span>
        )}
        {(s.guest || s.phoneHost) && !s.connected ? (
          <span className="off">shared phone</span>
        ) : (
          s.disconnected && <span className="off">away</span>
        )}
      </button>
    );
  };
  return (
    <div className="dk-chips dk-px" role="list" aria-label="Players" ref={rowRef}>
      {shown.map((s) =>
        turnMode && s.id === active ? (
          <div
            key={s.id}
            className={`dk-turnchip${mine ? ' mine' : ''}`}
            data-slot={s.id}
            data-testid="turn-bar"
          >
            {chip(s)}
            {mine && (
              <button className="dk-next" onClick={() => act({ type: 'endTurn' })}>
                Next
              </button>
            )}
          </div>
        ) : (
          chip(s)
        ),
      )}
    </div>
  );
}

function Drawer({ view, tab, onClose }: { view: TableView; tab: DrawerTab; onClose: () => void }) {
  const playCounts = useMemo(() => turnPlayCounts(view.log), [view.log]);
  // log-rewind: every kept state but the newest (now) can be gone back to
  const canGoBack = useMemo(() => new Set((view.rewindIds ?? []).slice(0, -1)), [view.rewindIds]);
  const titles = {
    room: 'Room chat',
    lobby: 'Lobby chat',
    log: 'Table log',
    notes: 'Shared notes',
    info: 'Table',
  };
  const panel = useRef<HTMLDivElement>(null);
  useSwipeClose(panel, onClose);
  return (
    <div className="dk-drawer" role="region" aria-label={`${tab} panel`} ref={panel}>
      <div className="dk-grab" aria-hidden data-testid="panel-grab" />
      <div className="row dk-drawer-head">
        <h2 className="grow">{titles[tab]}</h2>
        <button className="ghost" aria-label="Close panel" onClick={onClose}>
          ✕
        </button>
      </div>
      <div className="dk-drawer-body">
        {tab === 'room' && (
          <Chat
            channel={`table:${view.id}`}
            log={view.log.filter((e) => e.kind !== 'action' || e.cardAction)}
            title="Room chat"
          />
        )}
        {tab === 'lobby' && <Chat channel="lobby" title="Lobby chat" />}
        {tab === 'log' && (
          <ol className="log-list" aria-label="Table log">
            {view.log
              .slice()
              .reverse()
              .map((e) => {
                const time = new Date(e.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                if (e.kind === 'turn')
                  return (
                    <li key={e.id} className="turn turn-divider">
                      <span className="turn-text">{e.text}</span>
                      <span className="muted small-text">{time}</span>
                    </li>
                  );
                const n = playCounts.get(e.id);
                const body = (
                  <>
                    <span className="muted small-text">{time}</span>{' '}
                    {e.played ? (
                      <>
                        <span className="played-tag">Played{e.played > 1 ? ` ×${e.played}` : ''}</span>{' '}
                      </>
                    ) : e.moved ? (
                      <>
                        <span className="moved-tag">Moved{e.moved > 1 ? ` ×${e.moved}` : ''}</span>{' '}
                      </>
                    ) : null}
                    {e.text}
                    {n ? <span className="muted small-text"> · {n} this turn</span> : null}
                  </>
                );
                return (
                  <li key={e.id} className={e.kind + (e.played ? ' played' : '')}>
                    {canGoBack.has(e.id) ? (
                      <button
                        type="button"
                        className="dk-log-go"
                        aria-label={`Go back to: ${e.text}`}
                        onClick={() => useDeck.getState().setSheet({ kind: 'rewind', to: e.id })}
                      >
                        {body}
                      </button>
                    ) : (
                      body
                    )}
                  </li>
                );
              })}
          </ol>
        )}
        {tab === 'notes' && <Notes view={view} />}
        {tab === 'info' && (
          <div>
            <dl className="kv">
              <dt>Host</dt>
              <dd>{view.seats.find((s) => s.playerId === view.hostId)?.name}</dd>
              <dt>Mode</dt>
              <dd>{view.mode === 'turn' ? 'Turn-based' : 'Real-time'}</dd>
              <dt>Areas</dt>
              <dd>{view.areas.map((a) => a.name).join(', ')}</dd>
            </dl>
            <InfoActions view={view} onClose={onClose} />
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * swipe-down-panels: a downward swipe closes the panel: from its header always, from its content only when that is
 * scrolled to the top. The panel follows the finger; let go past a third of its height (or flicked) it closes,
 * otherwise it springs back.
 */
function useSwipeClose(ref: React.RefObject<HTMLDivElement>, onClose: () => void) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = () =>
      typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let g: {
      x: number;
      y: number;
      t: number;
      ok: boolean;
      on: boolean;
      dy: number;
      v: number;
      lt: number;
      ly: number;
    } | null = null;
    const set = (dy: number, animate: boolean) => {
      el.style.transition = animate && !reduced() ? 'transform 0.18s ease-out' : 'none';
      el.style.transform = dy > 0 && !reduced() ? `translateY(${dy}px)` : '';
    };
    const start = (e: TouchEvent) => {
      if (e.touches.length !== 1) return (g = null);
      const target = e.target as Element;
      if (target.closest(NO_DRAG)) return (g = null);
      const head = !target.closest('.dk-drawer-body');
      const t = e.touches[0];
      g = {
        x: t.clientX,
        y: t.clientY,
        t: e.timeStamp,
        ok: head || scrollerAtTop(target, el),
        on: false,
        dy: 0,
        v: 0,
        lt: e.timeStamp,
        ly: t.clientY,
      };
    };
    const move = (e: TouchEvent) => {
      if (!g || !g.ok) return;
      const t = e.touches[0];
      const dx = t.clientX - g.x;
      const dy = t.clientY - g.y;
      if (!g.on) {
        if (Math.abs(dy) < 8 && Math.abs(dx) < 8) return;
        // only a downward, mostly vertical drag; anything else is the content's (a scroll, a selection)
        if (dy <= 0 || Math.abs(dx) > dy) return void (g.ok = false);
        g.on = true;
      }
      e.preventDefault();
      const dt = e.timeStamp - g.lt;
      if (dt > 0) g.v = (t.clientY - g.ly) / dt;
      g.lt = e.timeStamp;
      g.ly = t.clientY;
      g.dy = Math.max(0, dy);
      set(g.dy, false);
    };
    const end = () => {
      const d = g;
      g = null;
      if (!d?.on) return;
      if (shouldClose(d.dy, el.getBoundingClientRect().height, d.v)) {
        set(0, false);
        close.current();
      } else set(0, true);
    };
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', move, { passive: false });
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
    return () => {
      el.removeEventListener('touchstart', start);
      el.removeEventListener('touchmove', move);
      el.removeEventListener('touchend', end);
      el.removeEventListener('touchcancel', end);
    };
  }, [ref]);
}

/**
 * collapsed-turn-button: the header's mode pill. A tap offers to switch modes, except while the header is collapsed in
 * turn-based mode: then it reads Next for the active player (a tap ends the turn) or whose turn it is for others (a
 * tap only says so), and a press held for HOLD_MS offers to switch modes.
 */
function ModePill({
  view,
  collapsed,
  onSwitch,
}: {
  view: TableView;
  collapsed: boolean;
  onSwitch: () => void;
}) {
  const turnButton = collapsed && view.mode === 'turn' && !view.me.spectator;
  const hold = useRef<{ t: ReturnType<typeof setTimeout>; x: number; y: number; fired: boolean } | null>(
    null,
  );
  const swallow = useRef(false);
  const cancel = () => {
    if (hold.current) clearTimeout(hold.current.t);
    hold.current = null;
  };
  useEffect(() => cancel, []);
  if (!turnButton)
    return (
      <button className="dk-pill" data-testid="mode-chip" disabled={view.me.spectator} onClick={onSwitch}>
        {view.mode === 'turn' ? 'Turn-based' : 'Real-time'}
      </button>
    );
  const mine = view.turn.active === view.me.seatId;
  const who = seatName(view, view.turn.active);
  const label = mine ? 'Next' : `${who}'s turn`;
  // turn-pill-markers: who plays now (left) and next (right), as on the cards
  const nowSeat = view.seats.find((s) => s.id === view.turn.active);
  const nextId = nextSeat(view, view.turn.active);
  const nextUp = nextId && nextId !== view.turn.active ? view.seats.find((s) => s.id === nextId) : undefined;
  const mark = (s: { name: string; color: string } | undefined, id: string) =>
    s && (
      <span
        className="dk-pill-mark"
        data-testid={id}
        aria-hidden="true"
        style={{ background: s.color, color: inkOn(s.color) }}
      >
        {initialsOf(s.name)}
      </span>
    );
  const after = nextUp ? (nextUp.id === view.me.seatId ? 'you' : nextUp.name) : '';
  const spoken = mine
    ? `Next${nextUp ? `: ${nextUp.name} plays after you` : ''}`
    : `${who}'s turn${after ? `, then ${after}` : ''}`;
  const tap = () => {
    if (mine) void act({ type: 'endTurn' });
    else useApp.getState().toast(`It's ${who}'s turn`);
  };
  return (
    <button
      className={`dk-pill dk-pill-turn${mine ? ' mine' : ''}`}
      data-testid="mode-chip"
      aria-label={`${spoken}. Hold to switch to real-time`}
      title="Tap for the turn; press and hold to switch to real-time"
      onPointerDown={(e) => {
        if (e.button > 0) return;
        cancel();
        swallow.current = false;
        const x = e.clientX;
        const y = e.clientY;
        hold.current = {
          x,
          y,
          fired: false,
          t: setTimeout(() => {
            if (!hold.current) return;
            hold.current.fired = true;
            swallow.current = true;
            onSwitch();
          }, HOLD_MS),
        };
      }}
      onPointerMove={(e) => {
        const h = hold.current;
        if (h && !h.fired && Math.hypot(e.clientX - h.x, e.clientY - h.y) > 10) {
          cancel();
          swallow.current = true; // a press that slid off is neither a tap nor a hold
        }
      }}
      onPointerUp={() => {
        if (hold.current && !hold.current.fired) clearTimeout(hold.current.t);
        hold.current = null;
      }}
      onPointerCancel={cancel}
      onContextMenu={(e) => e.preventDefault()}
      onClick={() => {
        // the click after a hold that opened the switch sheet is not a tap
        if (swallow.current) {
          swallow.current = false;
          return;
        }
        tap();
      }}
    >
      {mark(nowSeat, 'pill-now')}
      <span className="dk-pill-label">{label}</span>
      {mark(nextUp, 'pill-next')}
    </button>
  );
}

type InfoAction = 'leave' | 'decks' | 'settings' | 'markers';

/**
 * fading-player-markers: Info's actions. Leave table is a dial: a tap leaves (after asking); a press that slides opens
 * a ring with Decks, Settings and Show/Hide markers. A spectator, who has no seat to leave, gets those as buttons.
 */
function InfoActions({ view, onClose }: { view: TableView; onClose: () => void }) {
  const showAll = useMarkers((s) => s.showAll);
  const label = (a: InfoAction) =>
    a === 'leave'
      ? 'Leave table'
      : a === 'decks'
        ? 'Decks'
        : a === 'settings'
          ? 'Settings'
          : showAll
            ? 'Hide markers'
            : 'Show markers';
  const leave = async () => {
    if (confirm('Leave this table?')) await useTable.getState().leave();
  };
  const run = (a: InfoAction) => {
    if (a === 'markers') return useMarkers.getState().setShowAll(!showAll);
    if (a === 'leave') return void leave();
    onClose();
    useUI.getState().setSheet({ kind: a === 'decks' ? 'decks' : 'settings' });
  };
  // dial-button-follows: Leave table, the button's own action, is in the ring too
  const actions: InfoAction[] = ['leave', 'decks', 'settings', 'markers'];
  if (view.me.spectator)
    return (
      <div className="actions">
        <button onClick={() => run('decks')}>Decks & card reference</button>
        <button onClick={() => run('settings')}>Table settings & invite</button>
        <button aria-pressed={showAll} onClick={() => run('markers')}>
          {label('markers')}
        </button>
      </div>
    );
  return (
    <div className="actions dk-info-actions">
      <Dial
        actions={actions}
        label={label}
        closes={(a) => a !== 'markers'}
        onTap={leave}
        onAct={run}
        className="dk-info-leave"
        home="leave"
        centred
        title="Tap to leave; press and slide for more"
        menuLabel="Table actions"
      >
        Leave table
      </Dial>
      <span className="small-text muted">Hold and slide for Decks, Settings and markers</span>
    </div>
  );
}

function Notes({ view }: { view: TableView }) {
  const [notes, setNotes] = useState(view.notes);
  useEffect(() => setNotes(view.notes), [view.notes]);
  return (
    <>
      <label htmlFor="dk-notes">Everyone at the table can read and edit these.</label>
      <textarea
        id="dk-notes"
        rows={8}
        value={notes}
        disabled={view.me.spectator}
        onChange={(e) => setNotes(e.target.value)}
        onBlur={() => notes !== view.notes && act({ type: 'setNotes', notes })}
      />
    </>
  );
}
