/** zone-library: the player's saved zones: rename and delete (they are pulled into tables from Add zone). */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { SavedZone } from '@vct/shared';
import { api } from '../lib/api';
import { useApp } from '../store/app';
import { zoneSummary } from '../lib/zoneDef';

export function ZonesPage() {
  const toast = useApp((s) => s.toast);
  const [zones, setZones] = useState<SavedZone[] | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState('');
  const load = () =>
    api('GET', '/api/zones')
      .then((r) => setZones(r.zones))
      .catch((e) => toast(e.message, 'error'));
  useEffect(() => {
    void load();
  }, []);
  const rename = async (z: SavedZone) => {
    try {
      await api('PATCH', `/api/zones/${z.id}`, { name: name.trim() });
      setEditing(null);
      await load();
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };
  return (
    <div className="page">
      <header className="topbar">
        <Link to="/">
          <button aria-label="Back to lobby">←</button>
        </Link>
        <h1>My zones</h1>
      </header>
      <p className="muted small-text">
        Zones you saved from a table. While editing an area, choose + Add zone, then From My zones, to add a
        copy.
      </p>
      {zones && !zones.length && <p className="muted">You have no saved zones yet.</p>}
      <ul className="list" aria-label="Saved zones">
        {zones?.map((z) => (
          <li key={z.id} className="card-row">
            {editing === z.id ? (
              <form
                className="row"
                style={{ gap: 8, flexWrap: 'wrap' }}
                onSubmit={(e) => {
                  e.preventDefault();
                  void rename(z);
                }}
              >
                <input
                  aria-label={`New name for ${z.name}`}
                  value={name}
                  maxLength={40}
                  autoFocus
                  onChange={(e) => setName(e.target.value)}
                />
                <button className="primary">Save</button>
                <button type="button" onClick={() => setEditing(null)}>
                  Cancel
                </button>
              </form>
            ) : (
              <div className="row" style={{ gap: 8, flexWrap: 'wrap', justifyContent: 'space-between' }}>
                <span>
                  <b>{z.name}</b> <span className="muted small-text">{zoneSummary(z.def)}</span>
                </span>
                <span className="row" style={{ gap: 8 }}>
                  <button
                    className="small"
                    aria-label={`Rename ${z.name}`}
                    onClick={() => (setEditing(z.id), setName(z.name))}
                  >
                    Rename
                  </button>
                  <button
                    className="small"
                    aria-label={`Delete ${z.name}`}
                    onClick={async () => {
                      if (!window.confirm(`Delete ${z.name} from My zones? Zones already at tables stay.`))
                        return;
                      try {
                        await api('DELETE', `/api/zones/${z.id}`);
                        await load();
                      } catch (e) {
                        toast((e as Error).message, 'error');
                      }
                    }}
                  >
                    Delete
                  </button>
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
