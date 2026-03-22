// src/components/LinkCard.jsx
import { useState } from 'react';
import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { formatDate, isExpired, timeAgo, truncate } from '../utils/helpers';
import { useToast } from './Toast';
import QRModal        from './QRModal';
import AnalyticsModal from './AnalyticsModal';

const BASE_URL = window.location.origin;

export default function LinkCard({ link, onDelete }) {
  const { show }      = useToast();
  const [showQR,      setShowQR]      = useState(false);
  const [showStats,   setShowStats]   = useState(false);
  const [deleting,    setDeleting]    = useState(false);
  const [confirmDel,  setConfirmDel]  = useState(false);

  const shortUrl = `${BASE_URL}/${link.shortCode}`;
  const expired  = isExpired(link.expiresAt);

  const copyLink = async () => {
    await navigator.clipboard.writeText(shortUrl);
    show('Copied to clipboard!', 'success');
  };

  const handleDelete = async () => {
    if (!confirmDel) { setConfirmDel(true); return; }
    setDeleting(true);
    try {
      await deleteDoc(doc(db, 'links', link.id));
      onDelete(link.id);
      show('Link deleted.', 'info');
    } catch {
      show('Could not delete link.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="card card-hover" style={styles.card}>
        {/* Top row */}
        <div style={styles.topRow}>
          <div style={styles.leftCol}>
            {/* Short URL */}
            <div style={styles.shortRow}>
              <a
                href={expired ? undefined : shortUrl}
                target={expired ? undefined : '_blank'}
                rel="noopener noreferrer"
                style={{ ...styles.shortUrl, opacity: expired ? 0.5 : 1 }}
              >
                {shortUrl}
              </a>
              <button
                className="btn btn-ghost btn-icon btn-sm"
                onClick={copyLink}
                title="Copy"
                style={{ padding: '4px 8px' }}
              >
                📋
              </button>
              {expired
                ? <span className="badge badge-danger">Expired</span>
                : <span className="badge badge-success">Active</span>
              }
            </div>

            {/* Original URL */}
            <p style={styles.originalUrl} title={link.originalUrl}>
              → {truncate(link.originalUrl, 60)}
            </p>
          </div>

          {/* Click count */}
          <div style={styles.clickBox}>
            <span style={styles.clickCount}>{link.clickCount ?? 0}</span>
            <span style={styles.clickLabel}>clicks</span>
          </div>
        </div>

        <hr className="divider" style={{ margin: '12px 0' }} />

        {/* Bottom row */}
        <div style={styles.bottomRow}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={styles.meta}>
              🕐 {timeAgo(link.createdAt)}
            </span>
            {link.expiresAt && (
              <span style={{ ...styles.meta, color: expired ? 'var(--danger)' : 'var(--muted)' }}>
                ⏳ Expires {formatDate(link.expiresAt)}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setShowStats(true)}
              title="Analytics"
            >
              📊 Analytics
            </button>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setShowQR(true)}
              title="QR Code"
            >
              ▣ QR
            </button>
            <button
              className={`btn btn-sm ${confirmDel ? 'btn-danger' : 'btn-ghost'}`}
              onClick={handleDelete}
              disabled={deleting}
              style={{ minWidth: 70 }}
            >
              {deleting ? '…' : confirmDel ? '⚠ Sure?' : '🗑'}
            </button>
          </div>
        </div>
      </div>

      {showQR    && <QRModal        link={link} onClose={() => setShowQR(false)} />}
      {showStats && <AnalyticsModal link={link} onClose={() => setShowStats(false)} />}
    </>
  );
}

const styles = {
  card: { padding: '16px 20px' },
  topRow: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'flex-start', gap: 12,
  },
  leftCol: { flex: 1, minWidth: 0 },
  shortRow: {
    display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap',
    marginBottom: 4,
  },
  shortUrl: {
    fontFamily: 'var(--font-mono)', fontSize: 14,
    color: 'var(--cyan)', textDecoration: 'none',
    fontWeight: 500,
  },
  originalUrl: {
    fontSize: 12, color: 'var(--muted)',
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  clickBox: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    background: 'var(--surface2)', border: '1px solid var(--border)',
    borderRadius: 10, padding: '8px 14px', flexShrink: 0,
  },
  clickCount: {
    fontFamily: 'var(--font-head)', fontSize: 22,
    color: 'var(--text)', lineHeight: 1,
  },
  clickLabel: {
    fontSize: 10, color: 'var(--muted)',
    textTransform: 'uppercase', letterSpacing: '0.05em',
  },
  bottomRow: {
    display: 'flex', alignItems: 'center',
    justifyContent: 'space-between', gap: 8, flexWrap: 'wrap',
  },
  meta: {
    fontSize: 12, color: 'var(--muted)',
    fontFamily: 'var(--font-mono)',
  },
};
