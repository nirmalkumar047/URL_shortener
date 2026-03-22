// src/components/AnalyticsModal.jsx
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie,
} from 'recharts';
import { getClicksByDay, getBrowserCounts, formatDate, isExpired } from '../utils/helpers';

const BASE_URL = window.location.origin;

const PIE_COLORS = ['#6366F1', '#22D3EE', '#10B981', '#F59E0B', '#F43F5E'];

export default function AnalyticsModal({ link, onClose }) {
  const clicksByDay   = getClicksByDay(link.clicks || []);
  const browserCounts = getBrowserCounts(link.clicks || []);
  const shortUrl      = `${BASE_URL}/${link.shortCode}`;
  const expired       = isExpired(link.expiresAt);

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">Analytics</h2>
            <p style={{ fontSize: 12, color: 'var(--cyan)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
              {shortUrl}
            </p>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Stats row */}
        <div style={styles.statsRow}>
          <div className="stat-box" style={{ flex: 1 }}>
            <span className="stat-value">{link.clickCount ?? 0}</span>
            <span className="stat-label">Total clicks</span>
          </div>
          <div className="stat-box" style={{ flex: 1 }}>
            <span className="stat-value">
              {link.clicks?.length > 0
                ? link.clicks[link.clicks.length - 1].browser || '—'
                : '—'}
            </span>
            <span className="stat-label">Last browser</span>
          </div>
          <div className="stat-box" style={{ flex: 1 }}>
            <span className="stat-value" style={{ fontSize: 18 }}>
              {formatDate(link.expiresAt)}
            </span>
            <span className="stat-label">Expires</span>
          </div>
          <div className="stat-box" style={{ flex: 1 }}>
            <span className="stat-value" style={{ fontSize: 18, color: expired ? 'var(--danger)' : 'var(--success)' }}>
              {expired ? 'Inactive' : 'Active'}
            </span>
            <span className="stat-label">Status</span>
          </div>
        </div>

        {link.clickCount === 0 ? (
          <div className="empty-state" style={{ padding: '40px 0' }}>
            <div className="icon">📊</div>
            <h3>No clicks yet</h3>
            <p>Share your link to start collecting analytics.</p>
          </div>
        ) : (
          <>
            {/* Clicks over time */}
            <div style={styles.chartSection}>
              <p style={styles.chartTitle}>Clicks over time</p>
              {clicksByDay.length > 0 ? (
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={clicksByDay} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <XAxis
                      dataKey="date"
                      tick={{ fill: '#7B87A8', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                      axisLine={false} tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#7B87A8', fontSize: 11 }}
                      axisLine={false} tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: '#0D1426', border: '1px solid rgba(99,120,180,0.25)',
                        borderRadius: 8, fontSize: 12,
                        fontFamily: 'var(--font-mono)', color: '#EEF0F8',
                      }}
                      cursor={{ fill: 'rgba(99,102,241,0.08)' }}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {clicksByDay.map((_, i) => (
                        <Cell key={i} fill={i === clicksByDay.length - 1 ? '#22D3EE' : '#6366F1'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p style={{ color: 'var(--muted)', fontSize: 13 }}>Not enough data.</p>
              )}
            </div>

            {/* Browser breakdown */}
            {browserCounts.length > 0 && (
              <div style={styles.chartSection}>
                <p style={styles.chartTitle}>Browser breakdown</p>
                <div style={styles.browserRow}>
                  <PieChart width={120} height={120}>
                    <Pie
                      data={browserCounts} cx={55} cy={55}
                      innerRadius={30} outerRadius={52}
                      dataKey="value" paddingAngle={2}
                    >
                      {browserCounts.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                  <div style={styles.browserLegend}>
                    {browserCounts.map((b, i) => (
                      <div key={b.name} style={styles.legendRow}>
                        <span style={{ ...styles.legendDot, background: PIE_COLORS[i % PIE_COLORS.length] }} />
                        <span style={{ fontSize: 13, color: 'var(--text)' }}>{b.name}</span>
                        <span style={{ fontSize: 12, color: 'var(--muted)', marginLeft: 'auto' }}>
                          {b.value} ({Math.round(b.value / link.clickCount * 100)}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  statsRow: {
    display: 'flex', gap: 10, marginBottom: 20,
    flexWrap: 'wrap',
  },
  chartSection: {
    background: 'var(--surface2)', border: '1px solid var(--border)',
    borderRadius: 12, padding: 16, marginBottom: 12,
  },
  chartTitle: {
    fontSize: 12, fontWeight: 500, color: 'var(--muted)',
    textTransform: 'uppercase', letterSpacing: '0.05em',
    marginBottom: 12,
  },
  browserRow: {
    display: 'flex', alignItems: 'center', gap: 16,
  },
  browserLegend: {
    flex: 1, display: 'flex', flexDirection: 'column', gap: 8,
  },
  legendRow: {
    display: 'flex', alignItems: 'center', gap: 8,
  },
  legendDot: {
    width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
  },
};
