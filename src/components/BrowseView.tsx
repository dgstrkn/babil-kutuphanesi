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

const WALL_IMGS: Record<number, string> = {
  1: './img/browsehexnorth3.gif',
  2: './img/browsehexeast.gif',
  3: './img/browsehexsouth.gif',
  4: './img/browsehexwest.gif',
};

const SHELF_IMGS: Record<number, string> = {
  1: './img/bookshelf2s1.gif',
  2: './img/bookshelf2s2.gif',
  3: './img/bookshelf2s3.gif',
  4: './img/bookshelf2s4.gif',
  5: './img/bookshelfs5.gif',
};

export function BrowseView({ onOpenAddress, onBackToPortal }: BrowseViewProps) {
  const [hexInput, setHexInput] = useState('');
  const [selectedHex, setSelectedHex] = useState<string | null>(null);
  const [selectedWall, setSelectedWall] = useState<number | null>(null);
  const [selectedShelf, setSelectedShelf] = useState<number | null>(null);

  const [hoveredWall, setHoveredWall] = useState<number | null>(null);
  const [hoveredShelf, setHoveredShelf] = useState<number | null>(null);
  const [hoveredVolume, setHoveredVolume] = useState<number | null>(null);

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
    setHoveredWall(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    enterHex();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      enterHex();
    }
  };

  const activeWallImg =
    hoveredWall !== null ? WALL_IMGS[hoveredWall] : './img/browsehex.gif';
  const activeShelfImg =
    hoveredShelf !== null ? SHELF_IMGS[hoveredShelf] : './img/bookshelf3.gif';

  return (
    <div className="browse-container">
      {/* Hidden preload for smooth hover image transitions, matching browse.cgi */}
      <div style={{ display: 'none' }} aria-hidden="true">
        <img src="./img/browsehex.gif" alt="" />
        <img src="./img/browsehexnorth3.gif" alt="" />
        <img src="./img/browsehexeast.gif" alt="" />
        <img src="./img/browsehexsouth.gif" alt="" />
        <img src="./img/browsehexwest.gif" alt="" />
        <img src="./img/bookshelf3.gif" alt="" />
        <img src="./img/bookshelf2s1.gif" alt="" />
        <img src="./img/bookshelf2s2.gif" alt="" />
        <img src="./img/bookshelf2s3.gif" alt="" />
        <img src="./img/bookshelf2s4.gif" alt="" />
        <img src="./img/bookshelfs5.gif" alt="" />
        <img src="./img/singleshelfsmaller.gif" alt="" />
      </div>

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
                onKeyDown={handleKeyDown}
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
          <p>Bir altıgen adı girin ya da aşağıdaki listeden seçin:</p>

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

          <div style={{ marginBottom: '12px' }}>
            <label htmlFor="wall-select">Duvar: </label>
            <select
              id="wall-select"
              className="classic-select"
              value=""
              onChange={(e) => {
                if (e.target.value) {
                  setSelectedWall(Number(e.target.value));
                  setSelectedShelf(null);
                  setHoveredShelf(null);
                }
              }}
            >
              <option value="">-</option>
              {Array.from({ length: WALLS }, (_, i) => i + 1).map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div style={{ overflowX: 'auto', textAlign: 'center' }}>
            <img
              id="browsehex"
              src={activeWallImg}
              width={315}
              height={320}
              useMap="#wallmap"
              alt="Babil Kütüphanesi'nin altıgen okuma odalarından birinin Antonio Toca Fernandez tarafından çizilmiş illüstrasyonu."
              style={{ maxWidth: 'none', display: 'inline-block' }}
            />
            <map id="wallmap" name="wallmap">
              <area
                id="west"
                shape="poly"
                coords="0,200,70,200,105,140,105,20"
                href="#/"
                alt="Duvar 4"
                onMouseEnter={() => setHoveredWall(4)}
                onMouseLeave={() => setHoveredWall(null)}
                onClick={(e) => {
                  e.preventDefault();
                  setSelectedWall(4);
                  setSelectedShelf(null);
                }}
              />
              <area
                id="north"
                shape="rect"
                coords="106,40,230,140"
                href="#/"
                alt="Duvar 1"
                onMouseEnter={() => setHoveredWall(1)}
                onMouseLeave={() => setHoveredWall(null)}
                onClick={(e) => {
                  e.preventDefault();
                  setSelectedWall(1);
                  setSelectedShelf(null);
                }}
              />
              <area
                id="east"
                shape="poly"
                coords="270,170,300,170,260,270,220,290"
                href="#/"
                alt="Duvar 2"
                onMouseEnter={() => setHoveredWall(2)}
                onMouseLeave={() => setHoveredWall(null)}
                onClick={(e) => {
                  e.preventDefault();
                  setSelectedWall(2);
                  setSelectedShelf(null);
                }}
              />
              <area
                id="south"
                shape="rect"
                coords="100,275,219,300"
                href="#/"
                alt="Duvar 3"
                onMouseEnter={() => setHoveredWall(3)}
                onMouseLeave={() => setHoveredWall(null)}
                onClick={(e) => {
                  e.preventDefault();
                  setSelectedWall(3);
                  setSelectedShelf(null);
                }}
              />
            </map>
          </div>

          <p style={{ fontSize: '12px', color: '#666666', marginTop: '8px' }}>
            Bir duvar seçmek için görseldeki kitap duvarlarına tıklayın
            {hoveredWall !== null ? ` (Duvar ${hoveredWall})` : ''}.
            <br />
            Altıgen oda illüstrasyonu: Antonio Toca Fernandez
          </p>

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

          <div style={{ marginBottom: '12px' }}>
            <label htmlFor="shelf-select">Raf: </label>
            <select
              id="shelf-select"
              className="classic-select"
              value=""
              onChange={(e) => {
                if (e.target.value) {
                  setSelectedShelf(Number(e.target.value));
                }
              }}
            >
              <option value="">-</option>
              {Array.from({ length: SHELVES }, (_, i) => i + 1).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div style={{ overflowX: 'auto', textAlign: 'center' }}>
            <img
              id="browsewall"
              src={activeShelfImg}
              width={432}
              height={328}
              useMap="#shelfmap"
              alt="Beş raftan oluşan kitaplık illüstrasyonu."
              style={{ maxWidth: 'none', display: 'inline-block' }}
            />
            <map id="shelfmap" name="shelfmap">
              {[
                { s: 1, coords: '25,15,432,75' },
                { s: 2, coords: '25,77,432,137' },
                { s: 3, coords: '25,140,432,200' },
                { s: 4, coords: '25,203,432,263' },
                { s: 5, coords: '25,266,432,326' },
              ].map((item) => (
                <area
                  key={item.s}
                  id={`s${item.s}`}
                  shape="rect"
                  coords={item.coords}
                  href="#/"
                  alt={`Raf ${item.s}`}
                  onMouseEnter={() => setHoveredShelf(item.s)}
                  onMouseLeave={() => setHoveredShelf(null)}
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedShelf(item.s);
                  }}
                />
              ))}
            </map>
          </div>

          <p style={{ fontSize: '12px', color: '#666666', marginTop: '8px' }}>
            Kitaplıktaki 5 raftan birine tıklayın
            {hoveredShelf !== null ? ` (Raf ${hoveredShelf})` : ''}.
          </p>

          <p>
            <button
              type="button"
              className="babel-link intext"
              onClick={() => {
                setSelectedWall(null);
                setHoveredWall(null);
              }}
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

          <div style={{ marginBottom: '12px' }}>
            <label htmlFor="volume-select">Cilt: </label>
            <select
              id="volume-select"
              className="classic-select"
              value=""
              onChange={(e) => {
                if (e.target.value) {
                  onOpenAddress({
                    hex: selectedHex,
                    wall: selectedWall,
                    shelf: selectedShelf,
                    volume: Number(e.target.value),
                    page: 1,
                  });
                }
              }}
            >
              <option value="">-</option>
              {volumeTitles.map((item) => (
                <option key={item.volume} value={item.volume}>
                  {item.volume} — {item.title}
                </option>
              ))}
            </select>
          </div>

          <div
            style={{
              overflowX: 'auto',
              textAlign: 'center',
              margin: '0 auto',
            }}
          >
            <div
              style={{
                position: 'relative',
                width: '1008px',
                height: '258px',
                display: 'inline-block',
              }}
            >
              <img
                id="browseshelf"
                src="./img/singleshelfsmaller.gif"
                width={1008}
                height={258}
                alt="Üzerinde 32 cilt bulunan tek raf."
                style={{ display: 'block', maxWidth: 'none' }}
              />
              {volumeTitles.map((item, idx) => {
                const isHovered = hoveredVolume === item.volume;
                return (
                  <button
                    key={item.volume}
                    type="button"
                    title={`Cilt ${item.volume}: ${item.title}`}
                    onMouseEnter={() => setHoveredVolume(item.volume)}
                    onMouseLeave={() => setHoveredVolume(null)}
                    onClick={() =>
                      onOpenAddress({
                        hex: selectedHex,
                        wall: selectedWall,
                        shelf: selectedShelf,
                        volume: item.volume,
                        page: 1,
                      })
                    }
                    style={{
                      position: 'absolute',
                      left: `${26 + idx * 30.05}px`,
                      top: '44px',
                      width: '29px',
                      height: '206px',
                      background: isHovered
                        ? 'rgba(212, 212, 212, 0.45)'
                        : 'transparent',
                      border: 'none',
                      padding: '4px 0',
                      cursor: 'pointer',
                      writingMode: 'vertical-rl',
                      textOrientation: 'mixed',
                      fontFamily: '"Arial Narrow", Courier, sans-serif',
                      fontSize: '11px',
                      lineHeight: '29px',
                      color: '#000000',
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                      textAlign: 'left',
                    }}
                  >
                    {item.title}
                  </button>
                );
              })}
            </div>
          </div>

          <p style={{ fontSize: '12px', color: '#666666', marginTop: '8px' }}>
            {hoveredVolume !== null
              ? `Cilt ${hoveredVolume}: ${
                  volumeTitles[hoveredVolume - 1]?.title ?? ''
                }`
              : 'Açmak istediğiniz cildin sırtına tıklayın (32 cilt).'}
          </p>

          <p>
            <button
              type="button"
              className="babel-link intext"
              onClick={() => {
                setSelectedShelf(null);
                setHoveredShelf(null);
              }}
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
