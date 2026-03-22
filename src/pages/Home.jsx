// src/pages/Home.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  collection, addDoc, query, where,
  getDocs, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { isValidUrl, generateShortCode } from '../utils/helpers';
import Navbar from '../components/Navbar';
import { useToast } from '../components/Toast';

const BASE_URL = window.location.origin;

const FEATURES = [
  { icon: '⚡', title: 'Instant shortening', desc: 'Turn any long URL into a clean, shareable link in seconds.' },
  { icon: '📊', title: 'Click analytics',    desc: 'Track total clicks, browsers, and trends over time.' },
  { icon: '▣',  title: 'QR codes',           desc: 'Every link comes with a downloadable QR code.' },
  { icon: '⏳', title: 'Link expiry',        desc: 'Set links to auto-expire on a date of your choice.' },
  { icon: '✏️', title: 'Custom aliases',     desc: 'Use your own slug instead of random characters.' },
  { icon: '🔒', title: 'Secure & private',   desc: 'Your links are tied to your Google account only.' },
];

export default function Home() {
  const { user, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const { show } = useToast();

  const [url,       setUrl]       = useState('');
  const [result,    setResult]    = useState(null);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');
  const [copied,    setCopied]    = useState(false);

  const handleShorten = async (e) => {
    e.preventDefault();
    setError('');

    if (!url.trim()) { setError('Please enter a URL'); return; }
    if (!isValidUrl(url))  { setError('Please enter a valid URL (include https://)'); return; }

    if (!user) {
      try { await signInWithGoogle(); }
      catch { return; }
    }

    setLoading(true);
    try {
      const shortCode = generateShortCode();
      const q = query(collection(db, 'links'), where('shortCode', '==', shortCode));
      const snap = await getDocs(q);
      const finalCode = snap.empty ? shortCode : generateShortCode();

      await addDoc(collection(db, 'links'), {
        originalUrl:   url.trim(),
        shortCode:     finalCode,
        userId:        user.uid,
        userEmail:     user.email,
        userName:      user.displayName,
        createdAt:     serverTimestamp(),
        expiresAt:     null,
        clickCount:    0,
        clicks:        [],
      });

      setResult(`${BASE_URL}/${finalCode}`);
    } catch (err) {
      show('Something went wrong. Try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const copyResult = async () => {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    show('Copied!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={styles.page}>
      <Navbar />

      {/* Hero */}
      <section style={styles.hero}>
        <div style={styles.heroInner}>
          <div style={styles.pill}>⚡ Fast · Analytics · QR Codes · Custom aliases</div>
          <h1 style={styles.heroTitle}>
            Short links,<br />
            <span style={styles.heroAccent}>big impact</span>
          </h1>
          <p style={styles.heroSub}>
            Shorten any URL, track every click, and share with confidence.
            No fluff — just a fast, smart link tool.
          </p>

          {/* Shortener form */}
          <form onSubmit={handleShorten} style={styles.form}>
            <div style={styles.inputWrap}>
              <input
                className="input"
                style={styles.heroInput}
                placeholder="https://your-very-long-url.com/goes/here"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
              <button
                type="submit"
                className="btn btn-primary"
                style={styles.heroBtn}
                disabled={loading}
              >
                {loading
                  ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Shortening…</>
                  : '⚡ Shorten'}
              </button>
            </div>
            {error && <p className="text-danger" style={{ marginTop: 8, fontSize: 13 }}>{error}</p>}
          </form>

          {/* Result */}
          {result && (
            <div style={styles.resultBox}>
              <div style={styles.resultLeft}>
                <span style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Your short link
                </span>
                <a href={result} target="_blank" rel="noopener noreferrer" style={styles.resultUrl}>
                  {result}
                </a>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-ghost btn-sm" onClick={copyResult}>
                  {copied ? '✓ Copied' : '📋 Copy'}
                </button>
                <button className="btn btn-primary btn-sm" onClick={() => navigate('/dashboard')}>
                  Dashboard →
                </button>
              </div>
            </div>
          )}

          {!user && (
            <p style={styles.loginHint}>
              Sign in with Google to manage your links, see analytics &amp; more.
            </p>
          )}
        </div>
      </section>

      {/* Features */}
      <section style={styles.features}>
        <div style={styles.featuresInner}>
          <p style={styles.sectionLabel}>Why snip.ly</p>
          <h2 style={styles.sectionTitle}>Everything you need in one place</h2>
          <div style={styles.grid}>
            {FEATURES.map((f) => (
              <div key={f.title} style={styles.featureCard}>
                <div style={styles.featureIcon}>{f.icon}</div>
                <h3 style={styles.featureTitle}>{f.title}</h3>
                <p style={styles.featureDesc}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={styles.footer}>
        <p style={{ color: 'var(--muted2)', fontSize: 13 }}>
          Built with React + Firebase · Nirmal Kumar
        </p>
      </footer>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', flexDirection: 'column' },
  hero: {
    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '80px 24px 60px',
  },
  heroInner: {
    maxWidth: 680, width: '100%', textAlign: 'center',
  },
  pill: {
    display: 'inline-block',
    background: 'rgba(99,102,241,0.1)',
    border: '1px solid rgba(99,102,241,0.25)',
    borderRadius: 20, padding: '5px 14px',
    fontSize: 12, color: 'var(--primary-h)',
    fontFamily: 'var(--font-mono)', marginBottom: 24,
    letterSpacing: '0.02em',
  },
  heroTitle: {
    fontSize: 'clamp(40px, 7vw, 72px)',
    fontWeight: 800, lineHeight: 1.1,
    marginBottom: 18, letterSpacing: '-0.03em',
  },
  heroAccent: {
    background: 'linear-gradient(135deg, #6366F1, #22D3EE)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  heroSub: {
    fontSize: 17, color: 'var(--muted)', lineHeight: 1.7,
    maxWidth: 500, margin: '0 auto 36px',
  },
  form: { textAlign: 'left' },
  inputWrap: {
    display: 'flex', gap: 10, alignItems: 'stretch',
  },
  heroInput: {
    flex: 1, fontSize: 15, padding: '13px 16px',
    borderRadius: 12,
  },
  heroBtn: {
    padding: '13px 24px', fontSize: 15, borderRadius: 12,
    flexShrink: 0,
  },
  resultBox: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    gap: 12, flexWrap: 'wrap',
    marginTop: 14, padding: '14px 18px',
    background: 'rgba(34, 211, 238, 0.06)',
    border: '1px solid rgba(34, 211, 238, 0.2)',
    borderRadius: 12,
    animation: 'slideUp 0.2s ease',
  },
  resultLeft: { display: 'flex', flexDirection: 'column', gap: 3 },
  resultUrl: {
    fontFamily: 'var(--font-mono)', fontSize: 15,
    color: 'var(--cyan)', textDecoration: 'none',
    fontWeight: 500,
  },
  loginHint: {
    marginTop: 14, fontSize: 13, color: 'var(--muted2)',
    fontStyle: 'italic',
  },
  features: { padding: '60px 24px 80px', borderTop: '1px solid var(--border)' },
  featuresInner: { maxWidth: 1000, margin: '0 auto', textAlign: 'center' },
  sectionLabel: {
    fontSize: 11, fontFamily: 'var(--font-mono)',
    color: 'var(--primary-h)', textTransform: 'uppercase',
    letterSpacing: '0.1em', marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 'clamp(24px, 4vw, 36px)',
    marginBottom: 40, letterSpacing: '-0.02em',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: 16,
  },
  featureCard: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 16, padding: 24,
    textAlign: 'left',
    transition: 'border-color 0.15s',
  },
  featureIcon: { fontSize: 24, marginBottom: 12 },
  featureTitle: {
    fontFamily: 'var(--font-head)', fontSize: 15,
    marginBottom: 6,
  },
  featureDesc: { fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 },
  footer: {
    borderTop: '1px solid var(--border)',
    padding: '20px 24px', textAlign: 'center',
  },
};
