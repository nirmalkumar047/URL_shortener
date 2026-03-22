// src/components/CreateLinkModal.jsx
import { useState } from 'react';
import {
  collection, addDoc, query, where,
  getDocs, serverTimestamp, Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import {
  isValidUrl, isValidAlias, generateShortCode,
} from '../utils/helpers';
import { useToast } from './Toast';

const BASE_URL = window.location.origin;

export default function CreateLinkModal({ onClose, onCreated }) {
  const { user }   = useAuth();
  const { show }   = useToast();

  const [originalUrl,  setOriginalUrl]  = useState('');
  const [useAlias,     setUseAlias]     = useState(false);
  const [alias,        setAlias]        = useState('');
  const [hasExpiry,    setHasExpiry]    = useState(false);
  const [expiryDate,   setExpiryDate]   = useState('');
  const [loading,      setLoading]      = useState(false);
  const [errors,       setErrors]       = useState({});

  const validate = () => {
    const e = {};
    if (!originalUrl.trim())       e.url = 'URL is required';
    else if (!isValidUrl(originalUrl)) e.url = 'Please enter a valid URL (include https://)';
    if (useAlias) {
      if (!alias.trim())              e.alias = 'Alias is required';
      else if (!isValidAlias(alias))  e.alias = '3–20 chars, letters/numbers/- only';
    }
    if (hasExpiry && !expiryDate)   e.expiry = 'Please pick an expiry date';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    try {
      let shortCode = useAlias ? alias.trim() : generateShortCode();

      // Check uniqueness
      const q = query(collection(db, 'links'), where('shortCode', '==', shortCode));
      const snap = await getDocs(q);
      if (!snap.empty) {
        if (useAlias) {
          setErrors({ alias: 'This alias is already taken' });
          setLoading(false);
          return;
        }
        shortCode = generateShortCode(); // regenerate on collision
      }

      const expiresAt = hasExpiry && expiryDate
        ? Timestamp.fromDate(new Date(expiryDate))
        : null;

      const docRef = await addDoc(collection(db, 'links'), {
        originalUrl:   originalUrl.trim(),
        shortCode,
        userId:        user.uid,
        userEmail:     user.email,
        userName:      user.displayName,
        createdAt:     serverTimestamp(),
        expiresAt,
        clickCount:    0,
        clicks:        [],
      });

      show(`Link created! ${BASE_URL}/${shortCode}`, 'success');
      onCreated({
        id: docRef.id,
        originalUrl: originalUrl.trim(),
        shortCode, userId: user.uid,
        createdAt: { toDate: () => new Date() },
        expiresAt,
        clickCount: 0, clicks: [],
      });
      onClose();
    } catch (err) {
      show('Failed to create link. Try again.', 'error');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const todayStr = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Create short link</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Original URL */}
          <div className="form-group">
            <label className="label">Destination URL</label>
            <input
              className={`input ${errors.url ? 'error' : ''}`}
              placeholder="https://example.com/your-long-url"
              value={originalUrl}
              onChange={(e) => setOriginalUrl(e.target.value)}
              autoFocus
            />
            {errors.url && <p className="text-danger">{errors.url}</p>}
          </div>

          {/* Custom alias toggle */}
          <div style={styles.toggleRow}>
            <div>
              <p style={{ fontSize: 14, fontWeight: 500 }}>Custom alias</p>
              <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                Choose your own short code (e.g. /my-project)
              </p>
            </div>
            <Toggle value={useAlias} onChange={setUseAlias} />
          </div>

          {useAlias && (
            <div className="form-group" style={{ animation: 'slideUp 0.15s ease' }}>
              <label className="label">Custom alias</label>
              <div style={styles.aliasRow}>
                <span style={styles.aliasPrefix}>{BASE_URL}/</span>
                <input
                  className={`input mono ${errors.alias ? 'error' : ''}`}
                  style={{ borderRadius: '0 10px 10px 0', borderLeft: 'none' }}
                  placeholder="my-link"
                  value={alias}
                  onChange={(e) => setAlias(e.target.value.toLowerCase())}
                />
              </div>
              {errors.alias && <p className="text-danger">{errors.alias}</p>}
            </div>
          )}

          {/* Expiry toggle */}
          <div style={styles.toggleRow}>
            <div>
              <p style={{ fontSize: 14, fontWeight: 500 }}>Link expiry</p>
              <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                Auto-disable link after a set date
              </p>
            </div>
            <Toggle value={hasExpiry} onChange={setHasExpiry} />
          </div>

          {hasExpiry && (
            <div className="form-group" style={{ animation: 'slideUp 0.15s ease' }}>
              <label className="label">Expires on</label>
              <input
                type="date"
                className={`input ${errors.expiry ? 'error' : ''}`}
                min={todayStr}
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                style={{ colorScheme: 'dark' }}
              />
              {errors.expiry && <p className="text-danger">{errors.expiry}</p>}
            </div>
          )}

          <hr className="divider" />

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading
                ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Creating…</>
                : '⚡ Create link'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Toggle({ value, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      style={{
        ...styles.toggle,
        background: value ? 'var(--primary)' : 'var(--surface2)',
        borderColor: value ? 'var(--primary)' : 'var(--border2)',
      }}
    >
      <span style={{
        ...styles.toggleKnob,
        transform: value ? 'translateX(20px)' : 'translateX(2px)',
      }} />
    </button>
  );
}

const styles = {
  toggleRow: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '12px 14px', background: 'var(--surface2)',
    borderRadius: 10, border: '1px solid var(--border)',
  },
  toggle: {
    width: 44, height: 24, borderRadius: 12,
    border: '1px solid', cursor: 'pointer',
    position: 'relative', transition: 'all 0.2s', flexShrink: 0,
  },
  toggleKnob: {
    position: 'absolute', top: 2, width: 18, height: 18,
    borderRadius: '50%', background: '#fff',
    transition: 'transform 0.2s', display: 'block',
  },
  aliasRow: {
    display: 'flex', alignItems: 'stretch',
  },
  aliasPrefix: {
    display: 'flex', alignItems: 'center',
    padding: '11px 12px',
    background: 'rgba(99,102,241,0.08)',
    border: '1px solid var(--border2)',
    borderRight: 'none',
    borderRadius: '10px 0 0 10px',
    fontSize: 12, color: 'var(--cyan)',
    fontFamily: 'var(--font-mono)',
    whiteSpace: 'nowrap',
  },
};
