// src/utils/helpers.js

export const generateShortCode = (length = 6) => {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return Array.from({ length }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join('');
};

export const isValidUrl = (url) => {
  try {
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};

export const isValidAlias = (alias) =>
  /^[a-zA-Z0-9_-]{3,20}$/.test(alias);

export const formatDate = (timestamp) => {
  if (!timestamp) return 'Never';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
};

export const isExpired = (expiresAt) => {
  if (!expiresAt) return false;
  const date = expiresAt.toDate ? expiresAt.toDate() : new Date(expiresAt);
  return date < new Date();
};

export const timeAgo = (timestamp) => {
  if (!timestamp) return '';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  const diff = (Date.now() - date.getTime()) / 1000;
  if (diff < 60)  return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

export const getClicksByDay = (clicks = []) => {
  const map = {};
  const sorted = [...clicks].sort((a, b) => {
    const da = a.timestamp?.toDate ? a.timestamp.toDate() : new Date(a.timestamp);
    const db = b.timestamp?.toDate ? b.timestamp.toDate() : new Date(b.timestamp);
    return da - db;
  });

  sorted.forEach((click) => {
    const date = click.timestamp?.toDate
      ? click.timestamp.toDate()
      : new Date(click.timestamp);
    const key = date.toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short',
    });
    map[key] = (map[key] || 0) + 1;
  });

  return Object.entries(map).map(([date, count]) => ({ date, count }));
};

export const getBrowserCounts = (clicks = []) => {
  const map = {};
  clicks.forEach((c) => {
    const b = c.browser || 'Unknown';
    map[b] = (map[b] || 0) + 1;
  });
  return Object.entries(map).map(([name, value]) => ({ name, value }));
};

export const getBrowserInfo = () => {
  const ua = navigator.userAgent;
  if (ua.includes('Edg'))     return 'Edge';
  if (ua.includes('Chrome'))  return 'Chrome';
  if (ua.includes('Firefox')) return 'Firefox';
  if (ua.includes('Safari'))  return 'Safari';
  if (ua.includes('Opera'))   return 'Opera';
  return 'Other';
};

export const truncate = (str, max = 40) =>
  str.length > max ? str.slice(0, max) + '…' : str;
