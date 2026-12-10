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

  const handleRandomHex = () => {
    const rnd = getRandomAddress(16);
    setHex(rnd.hex);
    setWall(rnd.wall);
    setShelf(rnd.shelf);
    setVolume(rnd.volume);
    setPage(rnd.page);
  };

  return (
    <div className="panel">
      <h2>Kütüphanede Göz At</h2>
      <p>
        Kütüphane sonsuz sayıda altıgen galeriden oluşur. Her altıgende 4 duvar,
        her duvarda 5 raf, her rafta 32 cilt ve her ciltte 410 sayfa bulunur.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="form-field" style={{ marginBottom: '1rem' }}>
          <label htmlFor="hex-input">Altıgen Adı (0-9, a-z)</label>
          <input
            id="hex-input"
            type="text"
            className="input-text"
            value={hex}
            onChange={(e) => setHex(e.target.value)}
            placeholder="Örn: 0, babil42, 7f9a..."
          />
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="wall-select">Duvar (1–{WALLS})</label>
            <select
              id="wall-select"
              className="input-select"
              value={wall}
              onChange={(e) => setWall(Number(e.target.value))}
            >
              {[1, 2, 3, 4].map((w) => (
                <option key={w} value={w}>
                  Duvar {w}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="shelf-select">Raf (1–{SHELVES})</label>
            <select
              id="shelf-select"
              className="input-select"
              value={shelf}
              onChange={(e) => setShelf(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5].map((s) => (
                <option key={s} value={s}>
                  Raf {s}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="vol-select">Cilt (1–{VOLUMES})</label>
            <select
              id="vol-select"
              className="input-select"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
            >
              {Array.from({ length: VOLUMES }, (_, i) => i + 1).map((v) => (
                <option key={v} value={v}>
                  Cilt {v}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="page-select">Sayfa (1–{PAGES})</label>
            <select
              id="page-select"
              className="input-select"
              value={page}
              onChange={(e) => setPage(Number(e.target.value))}
            >
              {Array.from({ length: PAGES }, (_, i) => i + 1).map((p) => (
                <option key={p} value={p}>
                  Sayfa {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="btn-row">
          <button type="submit" className="btn">
            Kitabı Aç
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleRandomHex}
          >
            Rastgele Koordinat Doldur
          </button>
        </div>
      </form>
    </div>
  );
}
