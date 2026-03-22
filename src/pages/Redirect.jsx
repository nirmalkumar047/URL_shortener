// src/pages/Redirect.jsx
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  collection, query, where, getDocs,
  updateDoc, doc, arrayUnion, increment, Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { isExpired, getBrowserInfo } from '../utils/helpers';

export default function Redirect() {
  const { slug }      = useParams();
  const [status, setStatus] = useState('loading'); // loading | redirecting | expired | notfound

  useEffect(() => {
    const run = async () => {
      try {
        const q    = query(collection(db, 'links'), where('shortCode', '==', slug));
        const snap = await getDocs(q);

        if (snap.empty) { setStatus('notfound'); return; }

        const linkDoc = snap.docs[0];
        const data    = linkDoc.data();

        if (isExpired(data.expiresAt)) { setStatus('expired'); return; }

        // Log click async (don't await in critical path)
        updateDoc(doc(db, 'links', linkDoc.id), {
          clickCount: increment(1),
          clicks: arrayUnion({
            timestamp: Timestamp.now(),
            browser:   getBrowserInfo(),
            referrer:  document.referrer || 'Direct',
          }),
        }).catch(console.error);

        setStatus('redirecting');

        // Small delay so user sees the redirect screen
        setTimeout(() => {
          window.location.replace(data.originalUrl);
        }, 700);

      } catch (err) {
        console.error(err);
        setStatus('notfound');
      }
    };
    run();
  }, [slug]);

  const screens = {
    loading: {
      icon: '⚡',
      title: 'Looking up link…',
      sub: null,
      anim: true,
    },
    redirecting: {
      icon: '🚀',
      title: 'Redirecting you now',
      sub: 'Hold on, taking you there…',
      anim: true,
    },
    expired: {
      icon: '⏳',
      title: 'Link has expired',
      sub: `The link /${slug} is no longer active.`,
      anim: false,
    },
    notfound: {
      icon: '🔍',
      title: 'Link not found',
      sub: `We couldn't find anything at /${slug}.`,
      anim: false,
    },
  };

  const s = screens[status];

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Logo */}
        <Link to="/" style={styles.logo}>⚡ snip.ly</Link>

        {/* Icon */}
        <div style={{ ...styles.iconWrap, animation: s.anim ? 'pulse 1.5s ease-in-out infinite' : 'none' }}>
          <span style={styles.icon}>{s.icon}</span>
        </div>

        <h1 style={styles.title}>{s.title}</h1>
        {s.sub && <p style={styles.sub}>{s.sub}</p>}

        {/* Progress bar for redirecting */}
        {status === 'redirecting' && (
          <div style={styles.progressWrap}>
            <div style={styles.progressBar} />
          </div>
        )}

        {/* Error actions */}
        {(status === 'expired' || status === 'notfound') && (
          <div style={{ marginTop: 24, display: 'flex', gap: 10, justifyContent: 'center' }}>
            <Link to="/" className="btn btn-ghost btn-sm">← Home</Link>
            <Link to="/dashboard" className="btn btn-primary btn-sm">Go to dashboard</Link>
          </div>
        )}
      </div>

      <style>{`
        @keyframes progress {
          from { width: 0 }
          to   { width: 100% }
        }
      `}</style>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 24,
    background: 'var(--bg)',
    backgroundImage: 'radial-gradient(circle at 50% 40%, rgba(99,102,241,0.08) 0%, transparent 60%)',
  },
  card: {
    background: 'var(--surface)', border: '1px solid var(--border2)',
    borderRadius: 24, padding: '48px 40px',
    textAlign: 'center', maxWidth: 380, width: '100%',
    boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
  },
  logo: {
    display: 'inline-block', marginBottom: 32,
    fontFamily: 'var(--font-head)', fontSize: 20,
    fontWeight: 800, color: 'var(--text)', textDecoration: 'none',
  },
  iconWrap: {
    width: 72, height: 72, borderRadius: '50%',
    background: 'rgba(99,102,241,0.1)',
    border: '1px solid rgba(99,102,241,0.2)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    margin: '0 auto 20px',
  },
  icon: { fontSize: 32 },
  title: {
    fontFamily: 'var(--font-head)', fontSize: 22,
    marginBottom: 8, letterSpacing: '-0.01em',
  },
  sub: { fontSize: 14, color: 'var(--muted)', lineHeight: 1.6 },
  progressWrap: {
    marginTop: 24, height: 3,
    background: 'var(--surface2)',
    borderRadius: 2, overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    background: 'linear-gradient(90deg, var(--primary), var(--cyan))',
    animation: 'progress 0.7s ease forwards',
  },
};
