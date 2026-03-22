// src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import {
  collection, query, where,
  orderBy, onSnapshot,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import Navbar         from '../components/Navbar';
import LinkCard       from '../components/LinkCard';
import CreateLinkModal from '../components/CreateLinkModal';

const FILTERS = ['All', 'Active', 'Expired'];

export default function Dashboard() {
  const { user }   = useAuth();
  const [links,    setLinks]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [filter,   setFilter]   = useState('All');
  const [search,   setSearch]   = useState('');

  // Real-time subscription
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'links'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, (snap) => {
      setLinks(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsub;
  }, [user]);

  const handleCreated = (newLink) => {
    setLinks((prev) => [newLink, ...prev]);
  };

  const handleDelete = (id) => {
    setLinks((prev) => prev.filter((l) => l.id !== id));
  };

  // Filter + search
  const now = new Date();
  const visible = links.filter((l) => {
    const expired = l.expiresAt
      ? (l.expiresAt.toDate ? l.expiresAt.toDate() : new Date(l.expiresAt)) < now
      : false;

    if (filter === 'Active'  && expired)  return false;
    if (filter === 'Expired' && !expired) return false;

    if (search) {
      const s = search.toLowerCase();
      return (
        l.shortCode.toLowerCase().includes(s) ||
        l.originalUrl.toLowerCase().includes(s)
      );
    }
    return true;
  });

  // Summary stats
  const totalClicks = links.reduce((acc, l) => acc + (l.clickCount || 0), 0);
  const activeLinks = links.filter((l) => {
    const exp = l.expiresAt
      ? (l.expiresAt.toDate ? l.expiresAt.toDate() : new Date(l.expiresAt)) < now
      : false;
    return !exp;
  }).length;

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />

      <main style={styles.main}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>Dashboard</h1>
            <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 4 }}>
              Welcome back, <strong style={{ color: 'var(--text)' }}>{user?.displayName?.split(' ')[0]}</strong>
            </p>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => setShowCreate(true)}
          >
            + New link
          </button>
        </div>

        {/* Stats */}
        <div style={styles.statsRow}>
          <div className="stat-box">
            <span className="stat-value">{links.length}</span>
            <span className="stat-label">Total links</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{activeLinks}</span>
            <span className="stat-label">Active links</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{totalClicks}</span>
            <span className="stat-label">Total clicks</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">
              {links.length ? Math.round(totalClicks / links.length) : 0}
            </span>
            <span className="stat-label">Avg clicks/link</span>
          </div>
        </div>

        {/* Controls */}
        <div style={styles.controls}>
          <input
            className="input"
            style={{ maxWidth: 280, fontSize: 13 }}
            placeholder="🔍  Search links…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div style={styles.filterRow}>
            {FILTERS.map((f) => (
              <button
                key={f}
                className="btn btn-sm"
                style={{
                  background: filter === f ? 'var(--primary)' : 'var(--surface2)',
                  color: filter === f ? '#fff' : 'var(--muted)',
                  border: `1px solid ${filter === f ? 'var(--primary)' : 'var(--border2)'}`,
                }}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Links list */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60 }}>
            <span className="spinner" style={{ width: 28, height: 28 }} />
            <p style={{ color: 'var(--muted)', marginTop: 12, fontSize: 14 }}>
              Loading your links…
            </p>
          </div>
        ) : visible.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🔗</div>
            <h3>{search || filter !== 'All' ? 'No links match your filter' : 'No links yet'}</h3>
            <p>
              {search || filter !== 'All'
                ? 'Try a different search or filter.'
                : 'Create your first short link to get started.'}
            </p>
            {!search && filter === 'All' && (
              <button
                className="btn btn-primary"
                style={{ marginTop: 16 }}
                onClick={() => setShowCreate(true)}
              >
                + Create first link
              </button>
            )}
          </div>
        ) : (
          <div style={styles.linkList}>
            {visible.map((link) => (
              <LinkCard key={link.id} link={link} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </main>

      {showCreate && (
        <CreateLinkModal
          onClose={() => setShowCreate(false)}
          onCreated={handleCreated}
        />
      )}
    </div>
  );
}

const styles = {
  main: {
    maxWidth: 900, margin: '0 auto',
    padding: '40px 24px',
  },
  header: {
    display: 'flex', alignItems: 'flex-start',
    justifyContent: 'space-between', gap: 12,
    marginBottom: 28,
  },
  title: {
    fontFamily: 'var(--font-head)', fontSize: 30,
    letterSpacing: '-0.02em',
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: 12, marginBottom: 24,
  },
  controls: {
    display: 'flex', gap: 12, alignItems: 'center',
    justifyContent: 'space-between', flexWrap: 'wrap',
    marginBottom: 16,
  },
  filterRow: { display: 'flex', gap: 6 },
  linkList: { display: 'flex', flexDirection: 'column', gap: 12 },
};
