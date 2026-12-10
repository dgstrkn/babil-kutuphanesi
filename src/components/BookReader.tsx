import { ReactNode, useMemo, useState } from 'react';
import {
  LINE_LENGTH,
  PAGES,
  PageAddress,
  getPage,
  getVolumeTitle,
} from '../core/babel';
import { findTurkishWordsInPage } from '../core/turkishWords';

interface BookReaderProps {
  address: PageAddress;
  highlightRange?: { start: number; length: number } | null;
  onNavigate: (next: PageAddress) => void;
}

export function BookReader({
  address,
  highlightRange,
  onNavigate,
}: BookReaderProps) {
  const [highlightWords, setHighlightWords] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showFullHex, setShowFullHex] = useState(false);

  const pageText = useMemo(() => getPage(address), [address]);
  const title = useMemo(() => getVolumeTitle(address), [address]);

  const wordSpans = useMemo(() => {
    if (!highlightWords) return [];
    return findTurkishWordsInPage(pageText);
  }, [highlightWords, pageText]);

  const renderedLines = useMemo(() => {
    const lines: ReactNode[] = [];

    // Build character-level annotations for 3200 chars
    const searchStart = highlightRange ? highlightRange.start : -1;
    const searchEnd = highlightRange
      ? highlightRange.start + highlightRange.length
      : -1;

    // Map each char index to highlight class if any
    const charClass = new Uint8Array(pageText.length); // 0 = none, 1 = search, 2 = word
    if (highlightWords) {
      for (const sp of wordSpans) {
        for (let i = sp.start; i < sp.end; i++) {
          charClass[i] = 2;
        }
      }
    }
    if (searchStart >= 0 && searchEnd > searchStart) {
      for (let i = searchStart; i < Math.min(searchEnd, pageText.length); i++) {
        charClass[i] = 1;
      }
    }

    for (let row = 0; row < 40; row++) {
      const rowStart = row * LINE_LENGTH;
      const rowEnd = rowStart + LINE_LENGTH;
      const segments: ReactNode[] = [];

      let cur = rowStart;
      while (cur < rowEnd) {
        const cls = charClass[cur];
        let next = cur + 1;
        while (next < rowEnd && charClass[next] === cls) {
          next++;
        }
        const slice = pageText.slice(cur, next);
        if (cls === 1) {
          segments.push(
            <span key={cur} className="hl-search">
              {slice}
            </span>
          );
        } else if (cls === 2) {
          segments.push(
            <span key={cur} className="hl-word">
              {slice}
            </span>
          );
        } else {
          segments.push(<span key={cur}>{slice}</span>);
        }
        cur = next;
      }

      lines.push(
        <div key={row}>
          {segments}
        </div>
      );
    }

    return lines;
  }, [pageText, highlightRange, highlightWords, wordSpans]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API fallback ignored
    }
  };

  return (
    <div className="panel">
      <div className="book-header">
        <div className="book-title-bar">
          <div className="book-title-label">Cilt Başlığı</div>
          <div className="book-title-text">{title}</div>
        </div>

        <div className="address-bar">
          <div>
            <strong>Altıgen:</strong>{' '}
            <span
              className="hex-badge"
              title={address.hex}
              onClick={() => setShowFullHex((v) => !v)}
              style={{ cursor: 'pointer' }}
            >
              {address.hex}
            </span>
            {' · '}
            <strong>Duvar:</strong> {address.wall}
            {' · '}
            <strong>Raf:</strong> {address.shelf}
            {' · '}
            <strong>Cilt:</strong> {address.volume}
            {' · '}
            <strong>Sayfa:</strong> {address.page} / {PAGES}
          </div>

          <div className="btn-row">
            <button
              type="button"
              className={`btn btn-secondary ${highlightWords ? 'btn-active' : ''}`}
              onClick={() => setHighlightWords((v) => !v)}
            >
              {highlightWords
                ? `Kelimeler Vurgulandı (${wordSpans.length})`
                : 'Türkçe Kelimeleri Vurgula'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleCopyLink}
            >
              {copied ? 'Bağlantı Kopyalandı!' : 'Yer İmi Kopyala'}
            </button>
          </div>
        </div>

        {showFullHex && (
          <div
            style={{
              wordBreak: 'break-all',
              fontFamily: "'Courier Prime', monospace",
              fontSize: '0.78rem',
              background: 'var(--bg-parchment)',
              padding: '0.6rem',
              border: '1px solid var(--border-subtle)',
              maxHeight: '140px',
              overflowY: 'auto',
            }}
          >
            {address.hex}
          </div>
        )}
      </div>

      <div className="page-controls">
        <button
          type="button"
          className="btn btn-secondary"
          disabled={address.page <= 1}
          onClick={() =>
            onNavigate({ ...address, page: Math.max(1, address.page - 1) })
          }
        >
          ← Önceki Sayfa
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label htmlFor="page-jump">Sayfa:</label>
          <select
            id="page-jump"
            className="input-select"
            style={{ width: 'auto' }}
            value={address.page}
            onChange={(e) =>
              onNavigate({ ...address, page: Number(e.target.value) })
            }
          >
            {Array.from({ length: PAGES }, (_, i) => i + 1).map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          disabled={address.page >= PAGES}
          onClick={() =>
            onNavigate({ ...address, page: Math.min(PAGES, address.page + 1) })
          }
        >
          Sonraki Sayfa →
        </button>
      </div>

      <div className="book-page-frame">
        <div className="book-page-pre">{renderedLines}</div>
      </div>

      <p className="meta-note">
        İpucu: Altıgen adına tıklayarak tam altıgen adresini görebilir veya
        &ldquo;Yer İmi Kopyala&rdquo; ile bu sayfanın kalıcı bağlantısını
        paylaşabilirsiniz.
      </p>
    </div>
  );
}
