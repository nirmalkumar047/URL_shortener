// src/components/Navbar.jsx
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, signInWithGoogle, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    if (user) {
      await logout();
      navigate('/');
    } else {
      try {
        setLoading(true);
        await signInWithGoogle();
        navigate('/dashboard');
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        {/* Logo */}
        <Link to="/" style={styles.logo}>
          <span style={styles.logoIcon}>⚡</span>
          <span style={styles.logoText}>snip.ly</span>
        </Link>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {user && (
            <Link
              to="/dashboard"
              style={{
                ...styles.navLink,
                ...(location.pathname === '/dashboard' ? styles.navLinkActive : {}),
              }}
            >
              Dashboard
            </Link>
          )}

          {user ? (
            <div style={styles.userRow}>
              <img
                src={user.photoURL}
                alt={user.displayName}
                style={styles.avatar}
              />
              <span style={styles.userName}>
                {user.displayName?.split(' ')[0]}
              </span>
              <button onClick={handleAuth} className="btn btn-ghost btn-sm">
                Sign out
              </button>
            </div>
          ) : (
            <button
              onClick={handleAuth}
              className="btn btn-primary btn-sm"
              disabled={loading}
            >
              {loading ? (
                <><span className="spinner" style={{ width: 14, height: 14 }} /> Signing in…</>
              ) : (
                <>
                  <GoogleIcon />
                  Sign in with Google
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}

const styles = {
  nav: {
    position: 'sticky', top: 0, zIndex: 50,
    background: 'rgba(6, 11, 23, 0.8)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid rgba(99, 120, 180, 0.12)',
  },
  inner: {
    maxWidth: 1100, margin: '0 auto',
    padding: '14px 24px',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
  logo: {
    display: 'flex', alignItems: 'center', gap: 8,
    textDecoration: 'none',
  },
  logoIcon: { fontSize: 20 },
  logoText: {
    fontFamily: 'var(--font-head)', fontSize: 22,
    fontWeight: 800, color: '#EEF0F8',
    letterSpacing: '-0.02em',
  },
  navLink: {
    color: 'var(--muted)', fontSize: 14, textDecoration: 'none',
    padding: '6px 12px', borderRadius: 8,
    transition: 'color 0.15s',
    fontFamily: 'var(--font-body)',
  },
  navLinkActive: { color: 'var(--text)', background: 'var(--surface2)' },
  userRow: {
    display: 'flex', alignItems: 'center', gap: 8,
  },
  avatar: {
    width: 30, height: 30, borderRadius: '50%',
    border: '2px solid rgba(99,102,241,0.4)',
  },
  userName: {
    fontSize: 14, color: 'var(--text)',
    fontFamily: 'var(--font-body)',
  },
};
