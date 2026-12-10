import { FormEvent, ReactNode, useEffect, useMemo, useState } from 'react';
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
  onBackToBrowse: () => void;
  onBackToPortal: () => void;
}

export function BookReader({
  address,
  highlightRange,
  onNavigate,
  onBackToBrowse,
  onBackToPortal,
}: BookReaderProps) {
  const [highlightWords, setHighlightWords] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showFullHex, setShowFullHex] = useState(false);
  const [pageInput, setPageInput] = useState(String(address.page));

  useEffect(() => {
    setPageInput(String(address.page));
  }, [address.page]);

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

  const handlePageSubmit = (e: FormEvent) => {
    e.preventDefault();
    const num = Number(pageInput);
    if (!Number.isNaN(num)) {
      const clamped = Math.max(1, Math.min(PAGES, Math.floor(num)));
      setPageInput(String(clamped));
      onNavigate({ ...address, page: clamped });
    }
  };

  const handleCopyBookmark = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API fallback ignored
    }
  };

  const handleDownload = () => {
    const formattedLines: string[] = [];
    for (let row = 0; row < 40; row++) {
      formattedLines.push(pageText.slice(row * LINE_LENGTH, (row + 1) * LINE_LENGTH));
    }
    const content = [
      `Başlık: ${title}`,
      `Altıgen: ${address.hex}`,
      `Konum: Duvar ${address.wall}, Raf ${address.shelf}, Cilt ${address.volume}, Sayfa ${address.page}`,
      '',
      ...formattedLines,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `babil-d${address.wall}-r${address.shelf}-c${address.volume}-s${address.page}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const shortHex =
    address.hex.length > 10 ? `${address.hex.slice(0, 10)}...` : address.hex;
  const volStr = String(address.volume).padStart(2, '0');
  const coordLabel = `${shortHex}-d${address.wall}-r${address.shelf}-c${volStr}`;

  return (
    <div className="book-container">
      <div className="book-sidebar">
        <ul className="book-sidebar-list">
          <li>
            <button
              type="button"
              className="babel-link"
              onClick={() => setShowFullHex((v) => !v)}
              title="Tam altıgen adresini göster/gizle"
            >
              {coordLabel}
            </button>
          </li>
          <li>
            <button
              type="button"
              className="babel-link"
              onClick={onBackToBrowse}
            >
              Göz At
            </button>
          </li>
          <li>
            <b>Tek Sayfa</b>
          </li>
          <li>
            <button
              type="button"
              className="babel-link"
              onClick={() => setHighlightWords((v) => !v)}
            >
              {highlightWords
                ? `Türkçeleştir (${wordSpans.length})`
                : 'Türkçeleştir'}
            </button>
          </li>
          <li>
            <button
              type="button"
              className="babel-link"
              onClick={handleCopyBookmark}
            >
              {copied ? 'Kopyalandı' : 'Yer İmi'}
            </button>
          </li>
          <li>
            <button
              type="button"
              className="babel-link"
              onClick={handleDownload}
            >
              İndir
            </button>
          </li>
          <li>
            <button
              type="button"
              className="babel-link"
              onClick={onBackToPortal}
            >
              Portala Dön
            </button>
          </li>
        </ul>
      </div>

      <div className="book-main">
        {showFullHex && (
          <div
            style={{
              maxWidth: '640px',
              margin: '0 auto 12px',
              wordBreak: 'break-all',
              fontSize: '11px',
              color: '#444444',
            }}
          >
            Altıgen: {address.hex}
          </div>
        )}

        <form onSubmit={handlePageSubmit}>
          <button
            type="button"
            className="babel-link"
            disabled={address.page <= 1}
            onClick={() =>
              onNavigate({ ...address, page: Math.max(1, address.page - 1) })
            }
            style={{ marginRight: '10px' }}
          >
            &lt;
          </button>
          <span>
            Sayfa{' '}
            <input
              type="text"
              className="book-page-input"
              maxLength={3}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
            />{' '}
            / {PAGES}
          </span>
          <button
            type="button"
            className="babel-link"
            disabled={address.page >= PAGES}
            onClick={() =>
              onNavigate({
                ...address,
                page: Math.min(PAGES, address.page + 1),
              })
            }
            style={{ marginLeft: '10px' }}
          >
            &gt;
          </button>
        </form>

        <h3>{title}</h3>

        <pre id="textblock">{renderedLines}</pre>
      </div>
    </div>
  );
}
