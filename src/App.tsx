import { useEffect, useState } from 'react';
import {
  PAGES,
  PageAddress,
  SHELVES,
  SearchResult,
  VOLUMES,
  WALLS,
  getRandomAddress,
  normalizeHexName,
} from './core/babel';
import { PermutableLink } from './components/PermutableLink';
import { BookReader } from './components/BookReader';
import { BrowseView } from './components/BrowseView';
import { SearchView } from './components/SearchView';
import { AboutView } from './components/AboutView';
import { ReferenceHexView } from './components/ReferenceHexView';
import { TheoryView } from './components/TheoryView';

type Route =
  | { view: 'home' }
  | { view: 'browse' }
  | { view: 'search' }
  | { view: 'about' }
  | { view: 'reference' }
  | { view: 'theory' }
  | { view: 'read'; address: PageAddress };

function clamp(n: number, min: number, max: number): number {
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, Math.floor(n)));
}

function parseHash(): Route {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return { view: 'home' };
  const parts = hash.split('/');
  if (parts[0] === 'gozat') return { view: 'browse' };
  if (parts[0] === 'ara') return { view: 'search' };
  if (parts[0] === 'hakkinda') return { view: 'about' };
  if (parts[0] === 'referans') return { view: 'reference' };
  if (parts[0] === 'kuram') return { view: 'theory' };
  if (parts[0] === 'oku' && parts.length >= 6) {
    return {
      view: 'read',
      address: {
        hex: normalizeHexName(parts[1]),
        wall: clamp(Number(parts[2]), 1, WALLS),
        shelf: clamp(Number(parts[3]), 1, SHELVES),
        volume: clamp(Number(parts[4]), 1, VOLUMES),
        page: clamp(Number(parts[5]), 1, PAGES),
      },
    };
  }
  return { view: 'home' };
}

function addressToHash(addr: PageAddress): string {
  return `#/oku/${addr.hex}/${addr.wall}/${addr.shelf}/${addr.volume}/${addr.page}`;
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseHash());
  const [highlightRange, setHighlightRange] = useState<{
    start: number;
    length: number;
  } | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateHash = (hash: string, clearHighlight = true) => {
    if (clearHighlight) setHighlightRange(null);
    window.location.hash = hash;
  };

  const openAddress = (addr: PageAddress, clearHighlight = true) => {
    navigateHash(addressToHash(addr), clearHighlight);
  };

  const handleRandom = () => {
    openAddress(getRandomAddress(24), true);
  };

  const handleFoundPage = (res: SearchResult) => {
    setHighlightRange({ start: res.matchStart, length: res.matchLength });
    openAddress(res.address, false);
  };

  if (route.view === 'home') {
    return (
      <div className="portal-container">
        <img
          src="./img/hex802.png"
          alt="İç İçe Altıgenler"
          width={80}
          height={80}
          style={{
            display: 'block',
            marginLeft: 'auto',
            marginRight: 'auto',
            paddingTop: '16px',
            paddingBottom: '27px',
            boxSizing: 'content-box',
          }}
        />

        <div style={{ position: 'relative', top: '-20px' }}>
          <ul className="portal-menu">
            <li>
              <PermutableLink
                label="Göz At"
                onClick={() => navigateHash('#/gozat')}
              />
            </li>
            <li>
              <PermutableLink
                label="Ara"
                onClick={() => navigateHash('#/ara')}
              />
            </li>
            <li>
              <PermutableLink label="Rastgele" onClick={handleRandom} />
            </li>
            <li>
              <PermutableLink
                label="Hakkında"
                onClick={() => navigateHash('#/hakkinda')}
              />
            </li>
            <li>
              <PermutableLink
                prefix="Referans"
                label="Altıgeni"
                onClick={() => navigateHash('#/referans')}
              />
            </li>
            <li>
              <PermutableLink
                label="Kuram"
                onClick={() => navigateHash('#/kuram')}
              />
            </li>
          </ul>
        </div>

        <img
          src="./img/hex802.png"
          alt="İç İçe Altıgenler"
          width={80}
          height={80}
          style={{
            display: 'block',
            marginLeft: 'auto',
            marginRight: 'auto',
            position: 'relative',
            top: '-11px',
          }}
        />

        <h5
          className="portal-epigraph"
          style={{ position: 'relative', top: '-8px', textAlign: 'center' }}
        >
          Bu sanatla 29 harfin çeşitlemelerini temaşa edebilirsiniz
        </h5>

        <p
          style={{
            fontFamily: 'Georgia, serif',
            fontSize: '12px',
            color: '#666666',
            textAlign: 'center',
            marginTop: '14px',
          }}
        >
          Orijinal proje ve tasarım: Jonathan Basile —{' '}
          <a
            href="https://libraryofbabel.info"
            target="_blank"
            rel="noreferrer"
            className="intext"
          >
            libraryofbabel.info
          </a>
        </p>
      </div>
    );
  }

  if (route.view === 'browse') {
    return (
      <BrowseView
        onOpenAddress={(addr) => openAddress(addr, true)}
        onBackToPortal={() => navigateHash('#/')}
      />
    );
  }

  if (route.view === 'search') {
    return (
      <SearchView
        onOpenSearchResult={handleFoundPage}
        onOpenTitleResult={(addr) => openAddress(addr, true)}
        onBackToPortal={() => navigateHash('#/')}
      />
    );
  }

  if (route.view === 'about') {
    return (
      <AboutView
        onBackToPortal={() => navigateHash('#/')}
        onOpenReference={() => navigateHash('#/referans')}
      />
    );
  }

  if (route.view === 'reference') {
    return (
      <ReferenceHexView
        onOpenResult={handleFoundPage}
        onOpenAddress={(addr) => openAddress(addr, true)}
        onBackToPortal={() => navigateHash('#/')}
      />
    );
  }

  if (route.view === 'theory') {
    return <TheoryView onBackToPortal={() => navigateHash('#/')} />;
  }

  return (
    <BookReader
      address={route.address}
      highlightRange={highlightRange}
      onNavigate={(next) => openAddress(next, true)}
      onBackToBrowse={() => navigateHash('#/gozat')}
      onBackToPortal={() => navigateHash('#/')}
    />
  );
}
