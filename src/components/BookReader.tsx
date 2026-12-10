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
    const searchStart = highlightRange ? highlightRange.start : -1;
    const searchEnd = highlightRange
      ? highlightRange.start + highlightRange.length
      : -1;

    const charClass = new Uint8Array(pageText.length);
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

      lines.push(<div key={row}>{segments}</div>);
    }

    return lines;
  }, [pageText, highlightRange, highlightWords, wordSpans]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const shortHex =
    address.hex.length > 32 ? `${address.hex.slice(0, 32)}...` : address.hex;

  return (
    <div className="book-reader">
      <div className="book-vol-title">{title}</div>

      <div className="book-addr-line">
        Altıgen:{' '}
        <button
          type="button"
          className="link-btn hex-inline"
          onClick={() => setShowFullHex((v) => !v)}
          title="Tam altıgen adresini göster/gizle"
        >
          {showFullHex ? address.hex : shortHex}
        </button>{' '}
        | Duvar: {address.wall} | Raf: {address.shelf} | Cilt: {address.volume}
      </div>

      <div className="book-toolbar">
        <button
          type="button"
          className="classic-btn"
          disabled={address.page <= 1}
          onClick={() =>
            onNavigate({ ...address, page: Math.max(1, address.page - 1) })
          }
        >
          &lt; Önceki
        </button>

        <span>
          Sayfa{' '}
          <select
            className="classic-select"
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
          </select>{' '}
          / {PAGES}
        </span>

        <button
          type="button"
          className="classic-btn"
          disabled={address.page >= PAGES}
          onClick={() =>
            onNavigate({ ...address, page: Math.min(PAGES, address.page + 1) })
          }
        >
          Sonraki &gt;
        </button>

        <button
          type="button"
          className="classic-btn"
          onClick={() => setHighlightWords((v) => !v)}
        >
          {highlightWords
            ? `Türkçeleştir (${wordSpans.length})`
            : 'Türkçeleştir'}
        </button>

        <button type="button" className="classic-btn" onClick={handleCopyLink}>
          {copied ? 'Kopyalandı' : 'Yer İmi'}
        </button>
      </div>

      <div className="book-page-box">
        <div className="book-page-mono">{renderedLines}</div>
      </div>
    </div>
  );
}
