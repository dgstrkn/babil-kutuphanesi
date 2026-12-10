import { FormEvent, useState } from 'react';
import {
  PAGES,
  PageAddress,
  SHELVES,
  VOLUMES,
  WALLS,
  getRandomAddress,
  normalizeHexName,
} from '../core/babel';

interface BrowseViewProps {
  onOpenAddress: (addr: PageAddress) => void;
}

export function BrowseView({ onOpenAddress }: BrowseViewProps) {
  const [hex, setHex] = useState('0');
  const [wall, setWall] = useState(1);
  const [shelf, setShelf] = useState(1);
  const [volume, setVolume] = useState(1);
  const [page, setPage] = useState(1);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onOpenAddress({
      hex: normalizeHexName(hex),
      wall,
      shelf,
      volume,
      page,
    });
  };

  const handlePickSpine = (s: number, v: number) => {
    setShelf(s);
    setVolume(v);
    onOpenAddress({
      hex: normalizeHexName(hex),
      wall,
      shelf: s,
      volume: v,
      page: 1,
    });
  };

  const handleRandomHex = () => {
    const rnd = getRandomAddress(16);
    setHex(rnd.hex);
    setWall(rnd.wall);
    setShelf(rnd.shelf);
    setVolume(rnd.volume);
    setPage(rnd.page);
  };

  return (
    <div className="browse-section">
      <h2>Göz At</h2>

      <form onSubmit={handleSubmit} style={{ marginBottom: '16px' }}>
        <div style={{ marginBottom: '10px' }}>
          <label htmlFor="hex-input">Altıgen Adı: </label>
          <input
            id="hex-input"
            type="text"
            className="classic-input"
            size={28}
            value={hex}
            onChange={(e) => setHex(e.target.value)}
            placeholder="0"
          />{' '}
          <button
            type="button"
            className="classic-btn"
            onClick={handleRandomHex}
          >
            Rastgele Altıgen
          </button>
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label htmlFor="wall-select">Duvar: </label>
          <select
            id="wall-select"
            className="classic-select"
            value={wall}
            onChange={(e) => setWall(Number(e.target.value))}
          >
            {[1, 2, 3, 4].map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>{' '}
          <label htmlFor="shelf-select">Raf: </label>
          <select
            id="shelf-select"
            className="classic-select"
            value={shelf}
            onChange={(e) => setShelf(Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>{' '}
          <label htmlFor="vol-select">Cilt: </label>
          <select
            id="vol-select"
            className="classic-select"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
          >
            {Array.from({ length: VOLUMES }, (_, i) => i + 1).map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>{' '}
          <label htmlFor="page-select">Sayfa: </label>
          <select
            id="page-select"
            className="classic-select"
            value={page}
            onChange={(e) => setPage(Number(e.target.value))}
          >
            {Array.from({ length: PAGES }, (_, i) => i + 1).map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>{' '}
          <button type="submit" className="classic-btn">
            Git
          </button>
        </div>
      </form>

      {/* Interactive SVG Hexagon (4 book walls + 2 corridors) */}
      <div className="hex-box">
        <p style={{ margin: '0 0 6px', fontSize: '14px', color: '#444' }}>
          Altıgen Oda — Duvar seçmek için tıklayın (Seçili: Duvar {wall})
        </p>
        <svg
          width="220"
          height="196"
          viewBox="0 0 220 196"
          aria-label="Altıgen Galeri"
        >
          <polygon
            points="60,18 160,18 206,98 160,178 60,178 14,98"
            fill="#fafafa"
            stroke="#555555"
            strokeWidth="2"
          />
          {/* Top & Bottom corridors */}
          <text x="110" y="34" textAnchor="middle" fontSize="11" fill="#777">
            Geçit
          </text>
          <text x="110" y="170" textAnchor="middle" fontSize="11" fill="#777">
            Geçit
          </text>

          {/* Wall 1 (Top-Left) */}
          <g
            onClick={() => setWall(1)}
            style={{ cursor: 'pointer' }}
          >
            <line
              x1="60"
              y1="18"
              x2="14"
              y2="98"
              stroke={wall === 1 ? '#0000ee' : '#222'}
              strokeWidth={wall === 1 ? '6' : '3'}
            />
            <text
              x="48"
              y="66"
              fontSize="12"
              fontWeight={wall === 1 ? 'bold' : 'normal'}
              fill={wall === 1 ? '#0000ee' : '#111'}
            >
              Duvar 1
            </text>
          </g>

          {/* Wall 2 (Top-Right) */}
          <g
            onClick={() => setWall(2)}
            style={{ cursor: 'pointer' }}
          >
            <line
              x1="160"
              y1="18"
              x2="206"
              y2="98"
              stroke={wall === 2 ? '#0000ee' : '#222'}
              strokeWidth={wall === 2 ? '6' : '3'}
            />
            <text
              x="172"
              y="66"
              textAnchor="end"
              fontSize="12"
              fontWeight={wall === 2 ? 'bold' : 'normal'}
              fill={wall === 2 ? '#0000ee' : '#111'}
            >
              Duvar 2
            </text>
          </g>

          {/* Wall 3 (Bottom-Right) */}
          <g
            onClick={() => setWall(3)}
            style={{ cursor: 'pointer' }}
          >
            <line
              x1="206"
              y1="98"
              x2="160"
              y2="178"
              stroke={wall === 3 ? '#0000ee' : '#222'}
              strokeWidth={wall === 3 ? '6' : '3'}
            />
            <text
              x="172"
              y="136"
              textAnchor="end"
              fontSize="12"
              fontWeight={wall === 3 ? 'bold' : 'normal'}
              fill={wall === 3 ? '#0000ee' : '#111'}
            >
              Duvar 3
            </text>
          </g>

          {/* Wall 4 (Bottom-Left) */}
          <g
            onClick={() => setWall(4)}
            style={{ cursor: 'pointer' }}
          >
            <line
              x1="14"
              y1="98"
              x2="60"
              y2="178"
              stroke={wall === 4 ? '#0000ee' : '#222'}
              strokeWidth={wall === 4 ? '6' : '3'}
            />
            <text
              x="48"
              y="136"
              fontSize="12"
              fontWeight={wall === 4 ? 'bold' : 'normal'}
              fill={wall === 4 ? '#0000ee' : '#111'}
            >
              Duvar 4
            </text>
          </g>

          <text x="110" y="102" textAnchor="middle" fontSize="13" fill="#444">
            Altıgen
          </text>
        </svg>
      </div>

      {/* Classic 5-shelf x 32-volume clickable bookshelf */}
      <div>
        <p style={{ margin: '10px 0 4px', fontSize: '14px', color: '#444' }}>
          Duvar {wall} Kitaplığı — Açmak için bir cilt seçin (5 Raf × 32 Cilt):
        </p>
        <div className="shelf-grid">
          {Array.from({ length: SHELVES }, (_, si) => {
            const s = si + 1;
            return (
              <div key={s} className="shelf-row">
                <span className="shelf-label">Raf {s}</span>
                {Array.from({ length: VOLUMES }, (_, vi) => {
                  const v = vi + 1;
                  const isSelected = s === shelf && v === volume;
                  return (
                    <button
                      key={v}
                      type="button"
                      className={`book-spine ${isSelected ? 'selected' : ''}`}
                      title={`Duvar ${wall}, Raf ${s}, Cilt ${v}`}
                      onClick={() => handlePickSpine(s, v)}
                    >
                      {v}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      <p style={{ fontSize: '13px', color: '#555', marginTop: '14px' }}>
        {WALLS} duvar · {SHELVES} raf · {VOLUMES} cilt · {PAGES} sayfa
      </p>
    </div>
  );
}
