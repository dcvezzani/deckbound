import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { SetupContent, SetupDetail, SetupSummary, SetupZone } from '@vct/shared';
import { DEFAULT_DICE, holdsCards } from '@vct/shared';
import { DiceFields } from '../deck/DiceFields';
import { DiceShare } from '../deck/DieFace';
import { api } from '../lib/api';
import { Tabs } from '../components/ui';
import { useApp } from '../store/app';
import { formatCount, parseCount } from '../lib/setupCount';
import { useTable } from '../store/table';
import { useUI } from '../table/ui';

/** table-setups: the setup library (D7), following the Decks page. */
type Tab = 'mine' | 'archived' | 'gallery';

function SetupTile({ s, onOpen, extra }: { s: SetupSummary; onOpen: () => void; extra?: React.ReactNode }) {
  const players = s.players.min === s.players.max ? `${s.players.min}` : `${s.players.min}-${s.players.max}`;
  return (
    <li className="deck-tile" data-testid="setup-row">
      <div className="grow" onClick={onOpen} style={{ cursor: 'pointer' }}>
        <strong>{s.name}</strong>
        <div className="small-text muted">
          {players} player{s.players.max === 1 ? '' : 's'} · {s.zoneCount} zone{s.zoneCount === 1 ? '' : 's'}
          {s.slots.length ? ` · ${s.slots.map((x) => x.defaultDeckName ?? x.label).join(', ')}` : ''}
        </div>
        <div className="row wrap" style={{ gap: 4, marginTop: 2 }}>
          {!s.mine && s.ownerName && <span className="pill">by {s.ownerName}</span>}
          {s.mine && s.visibility !== 'private' && <span className="pill">{s.visibility === 'public' ? 'Public' : 'Link'}</span>}
          {s.cloneCount > 0 && <span className="pill">cloned {s.cloneCount}×</span>}
          {s.clonedFromLabel && <span className="pill">{s.clonedFromLabel}</span>}
          {s.fixed && <span className="pill">Fixed deal</span>}
          {s.hasDraft && <span className="pill warn">Unsaved draft</span>}
        </div>
      </div>
      {extra}
    </li>
  );
}

export function SetupsPage() {
  const nav = useNavigate();
  const toast = useApp((s) => s.toast);
  const [tab, setTab] = useState<Tab>('mine');
  const [mine, setMine] = useState<SetupSummary[]>([]);
  const [archived, setArchived] = useState<SetupSummary[]>([]);
  const [builtIn, setBuiltIn] = useState<SetupSummary[]>([]);
  const [gallery, setGallery] = useState<SetupSummary[]>([]);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<'newest' | 'cloned'>('newest');
  const [newName, setNewName] = useState('');
  const load = async () => {
    const r = await api('GET', '/api/setups');
    setMine(r.setups);
    setBuiltIn(r.builtIn);
    setArchived((await api('GET', '/api/setups?status=archived')).setups);
  };
  useEffect(() => {
    load().catch((e) => toast(e.message, 'error'));
  }, []);
  useEffect(() => {
    if (tab !== 'gallery') return;
    const t = setTimeout(() => api('GET', `/api/setup-gallery?q=${encodeURIComponent(q)}&sort=${sort}`).then((r) => setGallery(r.setups)), 200);
    return () => clearTimeout(t);
  }, [tab, q, sort]);
  return (
    <div className="page">
      <header className="topbar">
        <Link to="/">
          <button aria-label="Back to lobby">←</button>
        </Link>
        <h1>Setups</h1>
      </header>
      <Tabs<Tab>
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'mine', label: 'My setups' },
          { id: 'archived', label: `Archived${archived.length ? ` (${archived.length})` : ''}` },
          { id: 'gallery', label: 'Gallery' },
        ]}
      />
      <div className="content">
        {tab === 'mine' && (
          <>
            <form
              className="row"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newName.trim()) return;
                const s = await api('POST', '/api/setups', { name: newName.trim() });
                setNewName('');
                nav(`/setups/${s.id}`);
              }}
            >
              <input aria-label="New setup name" placeholder="New setup name" value={newName} maxLength={40} onChange={(e) => setNewName(e.target.value)} />
              <button className="primary">Create</button>
            </form>
            <p className="small-text muted">Or set up a table by hand and use Save table as setup in its settings.</p>
            <ul className="list" aria-label="My setups">
              {mine.length === 0 && <li className="empty">No setups yet.</li>}
              {mine.map((s) => (
                <SetupTile key={s.id} s={s} onOpen={() => nav(`/setups/${s.id}`)} />
              ))}
            </ul>
            <h3>Built-in</h3>
            <ul className="list" aria-label="Built-in setups">
              {builtIn.map((s) => (
                <SetupTile key={s.id} s={s} onOpen={() => nav(`/setups/${s.id}`)} />
              ))}
            </ul>
          </>
        )}
        {tab === 'gallery' && (
          <>
            <div className="row">
              <input aria-label="Search setups" placeholder="Search by setup or owner" value={q} onChange={(e) => setQ(e.target.value)} />
              <select aria-label="Sort setups" value={sort} onChange={(e) => setSort(e.target.value as 'newest')} style={{ width: 'auto' }}>
                <option value="newest">Newest</option>
                <option value="cloned">Most cloned</option>
              </select>
            </div>
            <ul className="list" aria-label="Setup gallery">
              {gallery.length === 0 && <li className="empty">No public setups found.</li>}
              {gallery.map((s) => (
                <SetupTile key={s.id} s={s} onOpen={() => nav(`/setups/${s.id}`)} />
              ))}
            </ul>
          </>
        )}
        {tab === 'archived' && (
          <ul className="list" aria-label="Archived setups">
            {archived.length === 0 && <li className="empty">No archived setups.</li>}
            {archived.map((s) => (
              <SetupTile
                key={s.id}
                s={s}
                onOpen={() => nav(`/setups/${s.id}`)}
                extra={
                  <div className="row">
                    <button
                      onClick={async () => {
                        await api('POST', `/api/setups/${s.id}/restore`);
                        toast(`Restored "${s.name}"`);
                        load();
                      }}
                    >
                      Restore
                    </button>
                    <button
                      aria-label={`Delete ${s.name} permanently`}
                      onClick={async () => {
                        if (!confirm(`Permanently delete "${s.name}"? This cannot be undone.`)) return;
                        await api('DELETE', `/api/setups/${s.id}`, { confirm: true });
                        toast(`Deleted "${s.name}"`);
                        load();
                      }}
                    >
                      Delete
                    </button>
                  </div>
                }
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/** /s/:token: a link-shared setup (setup-sharing D8). */
export function SetupSharePage() {
  const { token } = useParams();
  const [setup, setSetup] = useState<SetupDetail | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    api('GET', `/api/setup-share/${token}`)
      .then(setSetup)
      .catch((e) => setErr(e.message));
  }, [token]);
  if (err)
    return (
      <div className="page">
        <div className="content empty" role="alert">
          {err} <Link to="/">Back to the lobby</Link>
        </div>
      </div>
    );
  if (!setup) return <div className="page"><div className="content">Loading…</div></div>;
  return (
    <DiceShare.Provider value={token}>
      <SetupEditor setup={setup} reload={() => {}} share={token} />
    </DiceShare.Provider>
  );
}

export function SetupPage() {
  const { id } = useParams();
  const toast = useApp((s) => s.toast);
  const [setup, setSetup] = useState<SetupDetail | null>(null);
  // every reload (save, discard, restore) remounts the editor from the server's copy
  const [loads, setLoads] = useState(0);
  const reload = () =>
    api('GET', `/api/setups/${id}`)
      .then((d) => {
        setSetup(d);
        setLoads((n) => n + 1);
      })
      .catch((e) => toast(e.message, 'error'));
  useEffect(() => {
    reload();
  }, [id]);
  if (!setup) return <div className="page"><div className="content">Loading…</div></div>;
  return <SetupEditor key={`${setup.id}:${loads}`} setup={setup} reload={reload} />;
}

/** A count field that accepts "7", "rest" or "2:10, 3-4:7". */
function CountText({ value, onChange, label, caption, wide }: { value: SetupZone['down']; onChange: (c: SetupZone['down']) => void; label: string; caption: string; wide?: boolean }) {
  const [text, setText] = useState(formatCount(value));
  const bad = parseCount(text) === null;
  return (
    <label className={`count-l ${wide ? 'wide' : ''}`}>
      <span>{caption}</span>
      <input
        className={`count-text ${bad ? 'bad' : ''}`}
        aria-label={label}
        aria-invalid={bad}
        value={text}
        placeholder="0"
        onChange={(e) => {
          setText(e.target.value);
          const c = parseCount(e.target.value);
          if (c !== null) onChange(c);
        }}
      />
    </label>
  );
}

function SetupEditor({ setup, reload, share }: { setup: SetupDetail; reload: () => void; share?: string }) {
  const nav = useNavigate();
  const toast = useApp((s) => s.toast);
  const [content, setContent] = useState<SetupContent>(setup.draft ?? setup.content);
  const [dirty, setDirty] = useState(!!setup.draft);
  const [decks, setDecks] = useState<{ id: string; name: string }[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const archived = setup.status === 'archived';
  const myTableId = useApp((s) => s.myTableId);
  const me = useApp((s) => s.me);
  const tableView = useTable((s) => s.view);
  const myTableHost = useApp((s) => s.myTableHost);
  const hostingTable = !!myTableId && (tableView?.id === myTableId ? tableView.hostId === me?.id : myTableHost);
  const [visibility, setVisibility] = useState(setup.visibility);
  useEffect(() => {
    api('GET', '/api/decks')
      .then((r) => setDecks([...r.builtIn, ...r.decks].map((d: any) => ({ id: d.id, name: d.name }))))
      .catch(() => {});
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const update = (f: (c: SetupContent) => void) =>
    setContent((prev) => {
      const next = structuredClone(prev);
      f(next);
      setDirty(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => api('PUT', `/api/setups/${setup.id}/draft`, { content: next }).catch((e) => toast(e.message, 'error')), 300);
      return next;
    });
  const flush = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const save = async () => {
    flush();
    try {
      await api('POST', `/api/setups/${setup.id}/save`, { content });
      toast('Setup saved');
      setDirty(false);
      reload();
    } catch (e: any) {
      toast(e.message, 'error');
    }
  };
  const discard = async () => {
    flush();
    await api('DELETE', `/api/setups/${setup.id}/draft`);
    toast('Changes discarded');
    reload();
  };
  const nextKey = (prefix: string, taken: string[]) => {
    let i = taken.length + 1;
    while (taken.includes(`${prefix}${i}`)) i++;
    return `${prefix}${i}`;
  };
  // setup-areas: no areas yet means one implicit Main with every zone; the first edit makes the list
  const areas: NonNullable<SetupContent['areas']> = content.areas ?? [{ name: 'Main', zones: content.zones.map((z) => ({ key: z.key })) }];
  const editAreas = (f: (a: NonNullable<SetupContent['areas']>, c: SetupContent) => void) =>
    update((c) => {
      c.areas ??= [{ name: 'Main', zones: c.zones.map((z) => ({ key: z.key })) }];
      f(c.areas, c);
    });
  const inNoArea = (key: string) => !!content.areas && !content.areas.some((a) => a.zones.some((x) => x.key === key));
  const homeChoices = content.zones.filter((z) => !z.perSeat && holdsCards(z.layout));
  const disabled = archived || !setup.mine;
  const unshareable = setup.slots.filter((x) => x.defaultDeckId && !x.defaultDeckShareable);
  const shareUrl = setup.shareToken ? `${location.origin}/s/${setup.shareToken}` : '';
  const changeVisibility = async (v: SetupDetail['visibility']) => {
    if (v !== 'private' && unshareable.length)
      toast(`Other players can't use ${unshareable.map((x) => x.defaultDeckName ?? x.label).join(', ')}; they will choose their own deck for that slot.`);
    await api('PUT', `/api/setups/${setup.id}/visibility`, { visibility: v });
    setVisibility(v);
    reload();
  };

  return (
    <div className="page">
      <header className="topbar">
        <Link to="/setups">
          <button aria-label="Back">←</button>
        </Link>
        <h1>{content.name}</h1>
        {setup.mine && dirty && (
          <span className="pill warn" data-testid="unsaved">
            Unsaved
          </span>
        )}
      </header>
      {archived && (
        <div className="banner">
          This setup is archived.{' '}
          <button
            className="small"
            onClick={async () => {
              await api('POST', `/api/setups/${setup.id}/restore`);
              reload();
            }}
          >
            Restore
          </button>
        </div>
      )}
      <div className="content setup-editor">
        {!setup.mine && (
          <p className="small-text muted" data-testid="setup-owner">
            {setup.builtIn ? 'Built-in setup' : `By ${setup.ownerName ?? 'someone'}`}. View only: clone it to make your own version.
          </p>
        )}
        {setup.clonedFromLabel && <p className="small-text muted">{setup.clonedFromLabel}</p>}
        {setup.mine && dirty && hostingTable && !archived && (
          <p id="use-hint" className="small-text muted">
            Save first to use it at your table: tables use the last saved version.
          </p>
        )}
        <div className="row wrap">
          {setup.mine && (
            <>
              <button disabled={!dirty} onClick={discard}>
                Discard
              </button>
              <button className="primary" disabled={!dirty || disabled} onClick={save}>
                Save
              </button>
            </>
          )}
          <span className="grow" />
          {hostingTable && !archived && (
            <button
              className="primary"
              disabled={setup.mine && dirty}
              aria-describedby={setup.mine && dirty ? 'use-hint' : undefined}
              onClick={() => {
                useUI.setState({ sheet: { kind: 'applySetup', preset: { id: setup.id, name: setup.name, share } } });
                nav(`/t/${myTableId}`);
              }}
            >
              Use at my table
            </button>
          )}
          <button
            onClick={async () => {
              const c = await api('POST', `/api/setups/${setup.id}/clone${share ? `?share=${share}` : ''}`);
              toast(`Cloned "${c.name}"`);
              nav(`/setups/${c.id}`);
            }}
          >
            Clone
          </button>
          {!setup.mine && !setup.builtIn && setup.visibility === 'public' && (
            <button
              onClick={async () => {
                const reason = prompt('Report this setup? It will be hidden from the gallery pending review. Reason (optional):');
                if (reason === null) return;
                await api('POST', `/api/setups/${setup.id}/report`, { reason: reason || undefined });
                toast('Thanks, the setup has been reported');
              }}
            >
              Report
            </button>
          )}
          {setup.mine && !archived && (
            <button
              onClick={async () => {
                await api('POST', `/api/setups/${setup.id}/archive`);
                toast(`Archived "${setup.name}"`);
                nav('/setups');
              }}
            >
              Archive
            </button>
          )}
        </div>

        {setup.mine && !archived && (
          <>
            <label htmlFor="svisibility">Visibility</label>
            <select id="svisibility" value={visibility} onChange={(e) => changeVisibility(e.target.value as SetupDetail['visibility'])}>
              <option value="private">Private: only you</option>
              <option value="link">Link: anyone with the link</option>
              <option value="public">Public: listed in the setup gallery</option>
            </select>
            {visibility !== 'private' && unshareable.length > 0 && (
              <p className="small-text warn-text" role="note">
                Other players can't use {unshareable.map((x) => x.defaultDeckName ?? x.label).join(', ')}. They will choose their own deck for that slot.
              </p>
            )}
            {visibility !== 'private' && shareUrl && (
              <div className="row">
                <input readOnly aria-label="Setup share link" value={shareUrl} />
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(shareUrl);
                    toast('Link copied');
                  }}
                >
                  Copy
                </button>
              </div>
            )}
          </>
        )}
        <label htmlFor="sname">Name</label>
        <input id="sname" value={content.name} maxLength={40} disabled={disabled} onChange={(e) => update((c) => void (c.name = e.target.value || ' '))} />

        <h3>Players</h3>
        <div className="row">
          <label className="row" style={{ margin: 0 }}>
            From
            <input aria-label="Fewest players" type="number" min={1} max={12} style={{ width: 70 }} value={content.players.min} disabled={disabled} onChange={(e) => update((c) => void (c.players.min = Math.max(1, Math.min(12, Number(e.target.value) || 1))))} />
          </label>
          <label className="row" style={{ margin: 0 }}>
            to
            <input aria-label="Most players" type="number" min={1} max={12} style={{ width: 70 }} value={content.players.max} disabled={disabled} onChange={(e) => update((c) => void (c.players.max = Math.max(1, Math.min(12, Number(e.target.value) || 1))))} />
          </label>
        </div>
        {/* draw-count: the table's default draw count */}
        <label htmlFor="sdraw">Default draw count</label>
        <input id="sdraw" type="number" min={1} max={20} style={{ width: 70 }} value={content.drawCount ?? 1} disabled={disabled} onChange={(e) => update((c) => { const n = Math.max(1, Math.min(20, Math.floor(Number(e.target.value)) || 1)); if (n > 1) c.drawCount = n; else delete c.drawCount; })} />

        {/* out-of-turn-play: the table's turn rule */}
        <label htmlFor="sturn">Turn rule</label>
        <select id="sturn" value={content.turnRule ?? 'relaxed'} disabled={disabled} style={{ width: 'auto' }} onChange={(e) => update((c) => void (e.target.value === 'strict' ? (c.turnRule = 'strict') : delete c.turnRule))}>
          <option value="relaxed">Relaxed: anyone may play at any time</option>
          <option value="strict">Strict: only the active player changes the table</option>
        </select>

        {/* setup-private-cards: a per-seat pile for each player's private cards, in a Private area */}
        <label className="row" style={{ margin: '12px 0 0' }}>
          <input type="checkbox" style={{ width: 18, minHeight: 18 }} checked={content.zones.some((z) => z.private)} disabled={disabled} onChange={(e) =>
              update((c) => {
                if (e.target.checked) {
                  c.areas ??= [{ name: 'Main', zones: c.zones.map((z) => ({ key: z.key })) }];
                  const key = nextKey('z', c.zones.map((x) => x.key));
                  c.zones.push({ key, name: 'Private cards', layout: 'pile', perSeat: true, private: true, down: 0, up: 0 });
                  if (c.areas.length < 12) c.areas.push({ name: 'Private', zones: [{ key, copies: 'all' }], private: true });
                  else c.areas[0].zones.push({ key, copies: 'all' });
                } else {
                  const keys = new Set(c.zones.filter((z) => z.private).map((z) => z.key));
                  c.zones = c.zones.filter((z) => !z.private);
                  for (const a of c.areas ?? []) a.zones = a.zones.filter((x) => !keys.has(x.key));
                  if (c.areas) c.areas = c.areas.filter((a) => !a.private);
                  if (c.areas && !c.areas.length) delete c.areas;
                }
              })
            } />
          Include players' private cards
        </label>
        <p className="small-text muted" style={{ marginTop: 4 }}>Each player's private cards go to their own pile when the setup is applied, or when they join.</p>

        <h3>Decks</h3>
        <ul className="list" aria-label="Deck slots">
          {content.slots.map((s, i) => (
            <li key={s.id} className="setup-row">
              <input aria-label={`Deck slot ${i + 1} name`} value={s.label} maxLength={40} disabled={disabled} onChange={(e) => update((c) => void (c.slots[i].label = e.target.value || ' '))} />
              <select aria-label={`Deck slot ${i + 1} default deck`} value={s.defaultDeckId ?? ''} disabled={disabled} onChange={(e) => update((c) => void (c.slots[i].defaultDeckId = e.target.value || null))}>
                <option value="">Choose when applying</option>
                {decks.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <select aria-label={`Deck slot ${i + 1} home zone`} value={content.homes[s.id] ?? ''} disabled={disabled} onChange={(e) => update((c) => void (c.homes[s.id] = e.target.value))}>
                <option value="">Home zone…</option>
                {homeChoices.map((z) => (
                  <option key={z.key} value={z.key}>
                    {z.name}
                  </option>
                ))}
              </select>
              <button
                className="small"
                aria-label={`Remove deck slot ${i + 1}`}
                disabled={disabled}
                onClick={() =>
                  update((c) => {
                    c.slots.splice(i, 1);
                    delete c.homes[s.id];
                    // deal-source-visible: deals from the removed slot go back to the first slot
                    for (const z of c.zones) if (z.slot === s.id) delete z.slot;
                    if (c.hands?.slot === s.id) delete c.hands.slot;
                    for (const z of c.zones) if (z.slot && z.slot === c.slots[0]?.id) delete z.slot;
                    if (c.hands?.slot && c.hands.slot === c.slots[0]?.id) delete c.hands.slot;
                  })
                }
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
        <button
          disabled={disabled}
          onClick={() =>
            update((c) => {
              const id = nextKey('s', c.slots.map((x) => x.id));
              c.slots.push({ id, label: 'Deck', defaultDeckId: decks[0]?.id ?? null });
              const pile = c.zones.find((z) => z.layout === 'pile' && !z.perSeat);
              if (pile) c.homes[id] = pile.key;
            })
          }
        >
          + Deck slot
        </button>

        <h3>Zones</h3>
        <p className="small-text muted">Cards each zone gets: a number, "rest", or by player count like "2:10, 3-4:7". A deck's home zone keeps whatever is left.</p>
        <ul className="list" aria-label="Zones">
          {content.zones.map((z, i) => (
            <li key={z.key} className="setup-row zone-edit">
              <input aria-label={`Zone ${i + 1} name`} value={z.name} maxLength={40} disabled={disabled} onChange={(e) => update((c) => void (c.zones[i].name = e.target.value || ' '))} />
              {z.private && <span className="small-text muted">Holds each player's private cards</span>}
              <select aria-label={`Zone ${i + 1} layout`} value={z.layout} disabled={disabled} onChange={(e) =>
                  update((c) => {
                    const zz = c.zones[i];
                    zz.layout = e.target.value as SetupZone['layout'];
                    // settings the new layout does not offer go
                    if (zz.layout !== 'column') delete zz.overlap;
                    if (zz.layout !== 'column' && zz.layout !== 'spread') delete zz.drop;
                    if (zz.layout !== 'free') {
                      delete zz.snap;
                      delete zz.spots;
                      delete zz.h;
                      delete zz.lockH;
                      delete zz.slots;
                      delete zz.slotSnap;
                    }
                    // text-zones: a text zone is dealt no cards; only it has text
                    if (zz.layout === 'text' || zz.layout === 'dice') {
                      zz.down = 0;
                      zz.up = 0;
                      delete zz.face;
                      delete zz.slot;
                    }
                    if (zz.layout !== 'text') delete zz.text;
                    // dice-zones: only a dice zone has dice
                    if (zz.layout === 'dice') zz.dice ??= structuredClone(DEFAULT_DICE);
                    else delete zz.dice;
                  })
                }>
                <option value="pile">Pile</option>
                <option value="spread">Spread</option>
                <option value="column">Column</option>
                <option value="free">Free</option>
                {z.layout === 'counters' && <option value="counters">Counters</option>}
                {!z.private && <option value="text">Text</option>}
                {!z.private && <option value="dice">Dice</option>}
              </select>
              {z.layout === 'dice' && (
                <DiceFields label={`Zone ${i + 1} dice`} value={z.dice ?? DEFAULT_DICE} disabled={disabled} onChange={(v) => update((c) => void (c.zones[i].dice = v))} />
              )}
              {z.layout === 'text' && (
                <textarea aria-label={`Zone ${i + 1} text`} rows={2} maxLength={500} placeholder="Starting text" value={z.text ?? ''} disabled={disabled} onChange={(e) => update((c) => void (e.target.value.trim() ? (c.zones[i].text = e.target.value) : delete c.zones[i].text))} />
              )}
              <select aria-label={`Zone ${i + 1} width`} value={z.width ?? ''} disabled={disabled} onChange={(e) => update((c) => void (e.target.value ? (c.zones[i].width = e.target.value as 'fit') : delete c.zones[i].width))}>
                <option value="">Auto width</option>
                <option value="fit">Fit</option>
                <option value="half">Half</option>
                <option value="full">Full</option>
              </select>
              {/* zone-arrival-face: every card placed in the zone turns this way (Default: played from a hand face up, others keep their face) */}
              {z.layout !== 'text' && z.layout !== 'dice' && (
              <select aria-label={`Zone ${i + 1} face on arrival`} value={z.face ?? ''} disabled={disabled} onChange={(e) => update((c) => void (e.target.value ? (c.zones[i].face = e.target.value as 'up' | 'down') : delete c.zones[i].face))}>
                <option value="">Arrive: default</option>
                <option value="up">Arrive face up</option>
                <option value="down">Arrive face down</option>
              </select>
              )}
              {z.layout !== 'text' && z.layout !== 'dice' && (
                <>
              <CountText caption="Face down" label={`Zone ${i + 1} face down`} value={z.down} onChange={(v) => update((c) => void (c.zones[i].down = v))} />
              <CountText caption="Face up" label={`Zone ${i + 1} face up`} value={z.up} onChange={(v) => update((c) => void (c.zones[i].up = v))} />
                </>
              )}
              <label className="row small-text" style={{ margin: 0 }}>
                <input type="checkbox" style={{ width: 18, minHeight: 18 }} checked={!!z.newRow} disabled={disabled} onChange={(e) => update((c) => void (c.zones[i].newRow = e.target.checked || undefined))} />
                New row
              </label>
              <label className="row small-text" style={{ margin: 0 }}>
                <input type="checkbox" style={{ width: 18, minHeight: 18 }} checked={!!z.perSeat} disabled={disabled || z.private} onChange={(e) =>
                    update((c) => {
                      c.zones[i].perSeat = e.target.checked || undefined;
                      // a shared zone has no copies or Show as; one entry per area remains
                      if (!e.target.checked)
                        for (const a of c.areas ?? []) {
                          const seen = a.zones.filter((x) => x.key === z.key);
                          a.zones = a.zones.filter((x) => x.key !== z.key || x === seen[0]);
                          if (seen[0]) {
                            delete seen[0].copies;
                            delete seen[0].as;
                          }
                        }
                    })
                  } />
                Per seat
              </label>
              <label className="row small-text" style={{ margin: 0 }}>
                <input type="checkbox" style={{ width: 18, minHeight: 18 }} checked={!!z.compact} disabled={disabled} onChange={(e) => update((c) => void (c.zones[i].compact = e.target.checked || undefined))} />
                Compact
              </label>
              {z.layout === 'column' && (
                <label className="row small-text" style={{ margin: 0 }}>
                  <input type="checkbox" style={{ width: 18, minHeight: 18 }} checked={!!z.overlap} disabled={disabled} onChange={(e) => update((c) => void (c.zones[i].overlap = e.target.checked || undefined))} />
                  Overlap
                </label>
              )}
              {(z.layout === 'column' || z.layout === 'spread') && (
                <select aria-label={`Zone ${i + 1} drop spot`} value={z.drop ?? ''} disabled={disabled} onChange={(e) => update((c) => void (e.target.value ? (c.zones[i].drop = e.target.value as 'inplace' | 'lens') : delete c.zones[i].drop))}>
                  <option value="">Drop: default</option>
                  <option value="inplace">Drop in place</option>
                  <option value="lens">Drop with lens</option>
                </select>
              )}
              {z.layout === 'free' && (
                <select aria-label={`Zone ${i + 1} snap`} value={z.snap ?? ''} disabled={disabled} onChange={(e) => update((c) => void (e.target.value ? (c.zones[i].snap = e.target.value as 'off' | 'cards' | 'grid') : delete c.zones[i].snap))}>
                  <option value="">Snap: default</option>
                  <option value="off">Snap: off</option>
                  <option value="cards">Snap to cards</option>
                  <option value="grid">Snap to cards and grid</option>
                </select>
              )}
              {/* free-zone-height: locking with no set height uses one that fits the saved spots */}
              {z.layout === 'free' && (
                <label className="row small-text" style={{ gap: 4, margin: 0 }}>
                  <input type="checkbox" aria-label={`Zone ${i + 1} lock height`} checked={!!z.lockH} disabled={disabled} onChange={(e) => update((c) => {
                    const zz = c.zones[i];
                    if (e.target.checked) {
                      zz.lockH = true;
                      if (!zz.h) zz.h = Math.round(Math.max(1, ...(zz.spots ?? []).map((p) => p.y + 1.4)) * 100) / 100;
                    } else delete zz.lockH;
                  })} /> Lock height
                </label>
              )}
              {/* deal-source-visible: a zone that deals says which deck it deals from */}
              {content.slots.length > 0 && z.layout !== 'text' && z.layout !== 'dice' && (z.down !== 0 || z.up !== 0) && (
                <span className="row small-text" style={{ gap: 4, margin: 0 }}>
                  From:
                  {content.slots.length > 1 ? (
                    <select aria-label={`Zone ${i + 1} deck`} value={z.slot ?? content.slots[0].id} disabled={disabled} onChange={(e) => update((c) => void (e.target.value === c.slots[0].id ? delete c.zones[i].slot : (c.zones[i].slot = e.target.value)))} style={{ width: 'auto' }}>
                      {content.slots.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <b data-testid={`zone-${i + 1}-from`}>{content.slots[0].label}</b>
                  )}
                </span>
              )}
              {inNoArea(z.key) && <span className="small-text muted">in no area</span>}
              <span className="row" style={{ gap: 4 }}>
                <button className="small" aria-label={`Move zone ${i + 1} up`} disabled={disabled || i === 0} onClick={() => update((c) => void c.zones.splice(i - 1, 0, ...c.zones.splice(i, 1)))}>
                  ↑
                </button>
                <button className="small" aria-label={`Move zone ${i + 1} down`} disabled={disabled || i === content.zones.length - 1} onClick={() => update((c) => void c.zones.splice(i + 1, 0, ...c.zones.splice(i, 1)))}>
                  ↓
                </button>
                <button className="small" aria-label={`Remove zone ${i + 1}`} disabled={disabled} onClick={() =>
                    update((c) => {
                      c.zones.splice(i, 1);
                      for (const a of c.areas ?? []) a.zones = a.zones.filter((x) => x.key !== z.key);
                    })
                  }>
                  ✕
                </button>
              </span>
            </li>
          ))}
        </ul>
        <button
          disabled={disabled}
          onClick={() =>
            update((c) => {
              const key = nextKey('z', c.zones.map((x) => x.key));
              c.zones.push({ key, name: `Zone ${c.zones.length + 1}`, layout: 'spread', down: 0, up: 0 });
              c.areas?.[0]?.zones.push({ key });
            })
          }>
          + Zone
        </button>

        <h3>Areas</h3>
        <p className="small-text muted">Tabs on the table, in order. Tick the zones each one shows.</p>
        <ul className="list" aria-label="Areas">
          {areas.map((a, ai) => (
            <li key={ai} className="setup-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
              <div className="row" style={{ gap: 4 }}>
                <input aria-label={`Area ${ai + 1} name`} value={a.name} maxLength={40} disabled={disabled} onChange={(e) => editAreas((as) => void (as[ai].name = e.target.value || ' '))} />
                <button className="small" aria-label={`Move area ${ai + 1} up`} disabled={disabled || ai === 0} onClick={() => editAreas((as) => void as.splice(ai - 1, 0, ...as.splice(ai, 1)))}>
                  ↑
                </button>
                <button className="small" aria-label={`Move area ${ai + 1} down`} disabled={disabled || ai === areas.length - 1} onClick={() => editAreas((as) => void as.splice(ai + 1, 0, ...as.splice(ai, 1)))}>
                  ↓
                </button>
                <button className="small" aria-label={`Remove area ${ai + 1}`} disabled={disabled || areas.length === 1} onClick={() => editAreas((as) => void as.splice(ai, 1))}>
                  ✕
                </button>
              </div>
              <div className="row wrap" style={{ gap: 8 }}>
                {content.zones.map((z) => {
                  const entry = a.zones.find((x) => x.key === z.key);
                  const zoneName = z.name.replace('{name}', 'Player').trim() || z.key;
                  return (
                    <span key={z.key} className="row small-text" style={{ gap: 4, margin: 0 }}>
                      <label className="row" style={{ margin: 0, gap: 4 }}>
                        <input
                          type="checkbox"
                          aria-label={`Area ${ai + 1} shows ${zoneName}`}
                          style={{ width: 18, minHeight: 18 }}
                          checked={!!entry}
                          disabled={disabled}
                          onChange={(e) =>
                            editAreas((as, c) => {
                              const t = as[ai];
                              if (!e.target.checked) t.zones = t.zones.filter((x) => x.key !== z.key);
                              else {
                                // keep the Zones list order
                                const order = c.zones.map((x) => x.key);
                                t.zones.push({ key: z.key });
                                t.zones.sort((p, q) => order.indexOf(p.key) - order.indexOf(q.key));
                              }
                            })
                          }
                        />
                        {zoneName}
                      </label>
                      {entry && z.perSeat && (
                        <>
                          <select
                            aria-label={`Area ${ai + 1} ${zoneName} copies`}
                            value={entry.copies === undefined ? '' : String(entry.copies)}
                            disabled={disabled}
                            style={{ width: 'auto' }}
                            onChange={(e) =>
                              editAreas((as) => {
                                const x = as[ai].zones.find((y) => y.key === z.key)!;
                                const v = e.target.value;
                                if (v === '') delete x.copies;
                                else x.copies = v === 'all' ? 'all' : Number(v);
                              })
                            }>
                            <option value="">Viewed player</option>
                            <option value="all">Every player</option>
                            {Array.from({ length: content.players.max }, (_, n) => (
                              <option key={n} value={n}>
                                Seat {n + 1}
                              </option>
                            ))}
                          </select>
                          <select
                            aria-label={`Area ${ai + 1} ${zoneName} show as`}
                            value={entry.as ?? ''}
                            disabled={disabled}
                            style={{ width: 'auto' }}
                            onChange={(e) =>
                              editAreas((as) => {
                                const x = as[ai].zones.find((y) => y.key === z.key)!;
                                if (e.target.value) x.as = 'zones';
                                else delete x.as;
                              })
                            }>
                            <option value="">Show by player</option>
                            <option value="zones">Show as zones</option>
                          </select>
                        </>
                      )}
                    </span>
                  );
                })}
              </div>
            </li>
          ))}
        </ul>
        <button disabled={disabled || areas.length >= 12} onClick={() => editAreas((as) => void as.push({ name: `Area ${as.length + 1}`, zones: [] }))}>
          + Add area
        </button>

        <h3>Each player's hand</h3>
        <div className="row wrap">
          <CountText caption="Cards" wide label="Cards in each hand" value={content.hands?.count ?? 0} onChange={(v) => update((c) => void (v === 0 ? delete c.hands : (c.hands = { ...(c.hands ?? { face: 'down' }), count: v })))} />
          <select aria-label="Hand cards face" value={content.hands?.face ?? 'down'} disabled={disabled || !content.hands} onChange={(e) => update((c) => void (c.hands && (c.hands.face = e.target.value as 'down')))} style={{ width: 'auto' }}>
            <option value="down">Face down</option>
            <option value="up">Face up</option>
          </select>
          {content.slots.length > 1 && content.hands && (
            <select aria-label="Hand cards deck" value={content.hands.slot ?? content.slots[0].id} disabled={disabled} onChange={(e) => update((c) => void (c.hands && (e.target.value === c.slots[0].id ? delete c.hands.slot : (c.hands.slot = e.target.value))))} style={{ width: 'auto' }}>
              {content.slots.map((s) => (
                <option key={s.id} value={s.id}>
                  From {s.label}
                </option>
              ))}
            </select>
          )}
        </div>

        <h3>Counters</h3>
        <ul className="list" aria-label="Counters">
          {content.counters.map((k, i) => (
            <li key={i} className="setup-row">
              <input aria-label={`Counter ${i + 1} label`} value={k.label} maxLength={40} disabled={disabled} onChange={(e) => update((c) => void (c.counters[i].label = e.target.value || ' '))} />
              <input aria-label={`Counter ${i + 1} starting value`} type="number" style={{ width: 90 }} value={k.value} disabled={disabled} onChange={(e) => update((c) => void (c.counters[i].value = Math.trunc(Number(e.target.value) || 0)))} />
              <label className="row small-text" style={{ margin: 0 }}>
                <input type="checkbox" style={{ width: 18, minHeight: 18 }} checked={!!k.perSeat} disabled={disabled} onChange={(e) => update((c) => void (c.counters[i].perSeat = e.target.checked || undefined))} />
                Per seat
              </label>
              <button className="small" aria-label={`Remove counter ${i + 1}`} disabled={disabled} onClick={() => update((c) => void c.counters.splice(i, 1))}>
                ✕
              </button>
            </li>
          ))}
        </ul>
        <button disabled={disabled} onClick={() => update((c) => void c.counters.push({ label: '{name} score', value: 0, perSeat: true }))}>
          + Counter
        </button>
        <p className="small-text muted">In per-seat names, {'{name}'} becomes each player's name.</p>

        {content.fixed && (
          <>
            <h3>Fixed deal</h3>
            <p className="small-text">
              Recorded for {content.fixed.players} player{content.fixed.players === 1 ? '' : 's'}: every apply recreates exactly the recorded cards, and its decks are locked.
            </p>
            <button disabled={disabled} onClick={() => update((c) => void delete c.fixed)}>
              Remove fixed deal
            </button>
          </>
        )}
      </div>
    </div>
  );
}
