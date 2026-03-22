// src/components/QRModal.jsx
import { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useToast } from './Toast';

const BASE_URL = window.location.origin;

export default function QRModal({ link, onClose }) {
  const { show } = useToast();
  const shortUrl = `${BASE_URL}/${link.shortCode}`;
  const svgRef   = useRef(null);

  const downloadQR = () => {
    const svg    = svgRef.current.querySelector('svg');
    const data   = new XMLSerializer().serializeToString(svg);
    const blob   = new Blob([data], { type: 'image/svg+xml' });
    const url    = URL.createObjectURL(blob);
    const a      = document.createElement('a');
    a.href       = url;
    a.download   = `qr-${link.shortCode}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    show('QR code downloaded!', 'success');
  };

  const copyUrl = () => {
    navigator.clipboard.writeText(shortUrl);
    show('Link copied to clipboard!', 'success');
  };

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ textAlign: 'center' }}>
        <div className="modal-header">
          <h2 className="modal-title">QR Code</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* QR */}
        <div ref={svgRef} style={styles.qrWrap}>
          <QRCodeSVG
            value={shortUrl}
            size={200}
            bgColor="transparent"
            fgColor="#EEF0F8"
            level="H"
            includeMargin={false}
          />
        </div>

        {/* Short URL */}
        <p style={styles.shortUrl}>{shortUrl}</p>
        <p style={styles.originalUrl} className="truncate">
          → {link.originalUrl}
        </p>

        <hr className="divider" />

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button className="btn btn-ghost" onClick={copyUrl}>
            📋 Copy link
          </button>
          <button className="btn btn-primary" onClick={downloadQR}>
            ↓ Download SVG
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  qrWrap: {
    display: 'inline-flex', padding: 20,
    background: 'var(--surface2)',
    borderRadius: 16, border: '1px solid var(--border2)',
    marginBottom: 16,
  },
  shortUrl: {
    fontFamily: 'var(--font-mono)', fontSize: 15,
    color: 'var(--cyan)', marginBottom: 6,
  },
  originalUrl: {
    fontSize: 12, color: 'var(--muted)',
    maxWidth: 380, margin: '0 auto',
  },
};
