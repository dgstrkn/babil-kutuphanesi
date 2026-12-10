import { FormEvent, KeyboardEvent, useMemo, useState } from 'react';
import {
  PageAddress,
  SHELVES,
  VOLUMES,
  WALLS,
  getVolumeTitle,
  normalizeHexName,
} from '../core/babel';

interface BrowseViewProps {
  onOpenAddress: (addr: PageAddress) => void;
  onBackToPortal: () => void;
}

const SAMPLE_HEXES: string[] = [
  ...'0123456789abcdefghijklmnopqrstuvwxyz'.split(''),
  ...'0123456789abcdefghijklmnopqrstuvwxyz'
    .slice(0, 29)
    .split('')
    .map((c) => `0${c}`),
];

export function BrowseView({ onOpenAddress, onBackToPortal }: BrowseViewProps) {
  const [hexInput, setHexInput] = useState('');
  const [selectedHex, setSelectedHex] = useState<string | null>(null);
  const [selectedWall, setSelectedWall] = useState<number | null>(null);
  const [selectedShelf, setSelectedShelf] = useState<number | null>(null);

  const volumeTitles = useMemo(() => {
    if (!selectedHex || selectedWall === null || selectedShelf === null) {
      return [];
    }
    return Array.from({ length: VOLUMES }, (_, idx) => {
      const volume = idx + 1;
      const title = getVolumeTitle({
        hex: selectedHex,
        wall: selectedWall,
        shelf: selectedShelf,
        volume,
      });
      return { volume, title };
    });
  }, [selectedHex, selectedWall, selectedShelf]);

  const enterHex = (rawHex?: string) => {
    const target = normalizeHexName(rawHex ?? hexInput);
    setSelectedHex(target);
    setSelectedWall(null);
    setSelectedShelf(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    enterHex();
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      enterHex();
    }
  };

  return (
    <div className="browse-container">
      {!selectedHex ? (
        <>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '12px' }}>Altıgen Adı:</div>
            <div style={{ marginBottom: '10px' }}>
              <textarea
                id="hexer"
                className="browse-hex-input"
                maxLength={3360}
                value={hexInput}
                onChange={(e) => setHexInput(e.target.value)}
                onKeyDown={handleKeyPress}
                autoFocus
              />{' '}
              <button type="submit" className="babel-btn">
                Git
              </button>
            </div>
          </form>

          <p>
            Kütüphane altıgen odalara bölünmüştür; her odada 4 kitap duvarı,
            her duvarda 5 raf ve her rafta 32 cilt bulunur.
          </p>
          <p>
            Bir altıgen adı girin ya da aşağıdaki listeden seçin:
          </p>

          <ul className="browse-list">
            {SAMPLE_HEXES.map((h) => (
              <li
                key={h}
                onClick={() => {
                  setHexInput(h);
                  enterHex(h);
                }}
              >
                {h}
              </li>
            ))}
          </ul>
        </>
      ) : selectedWall === null ? (
        <>
          <p>
            Altıgen:{' '}
            <strong style={{ wordBreak: 'break-all' }}>{selectedHex}</strong>
          </p>
          <p>Bir duvar seçin:</p>
          <ul className="browse-list">
            {Array.from({ length: WALLS }, (_, i) => i + 1).map((w) => (
              <li key={w} onClick={() => setSelectedWall(w)}>
                Duvar {w}
              </li>
            ))}
          </ul>
          <p>
            <button
              type="button"
              className="babel-link intext"
              onClick={() => setSelectedHex(null)}
            >
              Başka Altıgen Seç
            </button>
          </p>
        </>
      ) : selectedShelf === null ? (
        <>
          <p>
            Altıgen:{' '}
            <strong style={{ wordBreak: 'break-all' }}>{selectedHex}</strong> ·
            Duvar {selectedWall}
          </p>
          <p>Bir raf seçin:</p>
          <ul className="browse-list">
            {Array.from({ length: SHELVES }, (_, i) => i + 1).map((s) => (
              <li key={s} onClick={() => setSelectedShelf(s)}>
                Raf {s}
              </li>
            ))}
          </ul>
          <p>
            <button
              type="button"
              className="babel-link intext"
              onClick={() => setSelectedWall(null)}
            >
              Duvar Seçimine Dön
            </button>
          </p>
        </>
      ) : (
        <>
          <p>
            Altıgen:{' '}
            <strong style={{ wordBreak: 'break-all' }}>{selectedHex}</strong> ·
            Duvar {selectedWall} · Raf {selectedShelf}
          </p>
          <p>Okumak istediğiniz cildi seçin:</p>
          <ul className="browse-list">
            {volumeTitles.map((item) => (
              <li
                key={item.volume}
                onClick={() =>
                  onOpenAddress({
                    hex: selectedHex,
                    wall: selectedWall,
                    shelf: selectedShelf,
                    volume: item.volume,
                    page: 1,
                  })
                }
              >
                {String(item.volume).padStart(2, '0')} — {item.title}
              </li>
            ))}
          </ul>
          <p>
            <button
              type="button"
              className="babel-link intext"
              onClick={() => setSelectedShelf(null)}
            >
              Raf Seçimine Dön
            </button>
          </p>
        </>
      )}

      <p style={{ marginTop: '24px' }}>
        <button
          type="button"
          className="babel-link intext"
          onClick={onBackToPortal}
        >
          Portala Dön
        </button>
      </p>
    </div>
  );
}
