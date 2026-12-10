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
import { BookReader } from './components/BookReader';
import { BrowseView } from './components/BrowseView';
import { SearchView } from './components/SearchView';
import { AboutView } from './components/AboutView';

type Route =
  | { view: 'home' }
  | { view: 'browse' }
  | { view: 'search' }
  | { view: 'about' }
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

  return (
    <div className="page-wrap">
      {route.view !== 'home' && (
        <nav className="top-nav">
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              navigateHash('#/');
            }}
          >
            Ana Sayfa
          </a>
          <button
            type="button"
            className={`link-btn ${route.view === 'browse' ? 'nav-active' : ''}`}
            onClick={() => navigateHash('#/gozat')}
          >
            Göz At
          </button>
          <button
            type="button"
            className={`link-btn ${route.view === 'search' ? 'nav-active' : ''}`}
            onClick={() => navigateHash('#/ara')}
          >
            Ara
          </button>
          <button type="button" className="link-btn" onClick={handleRandom}>
            Rastgele
          </button>
          <button
            type="button"
            className={`link-btn ${route.view === 'about' ? 'nav-active' : ''}`}
            onClick={() => navigateHash('#/hakkinda')}
          >
            Kuram
          </button>
        </nav>
      )}

      <main>
        {route.view === 'home' && (
          <div className="home-container">
            <h1 className="home-title">Babil Kütüphanesi</h1>
            <p className="home-subtitle">
              &ldquo;Evren (başkalarının Kütüphane dediği) belirsiz, belki de
              sonsuz sayıda altıgen galeriden oluşur.&rdquo;
            </p>

            <div className="home-menu">
              <button
                type="button"
                className="link-btn"
                onClick={() => navigateHash('#/gozat')}
              >
                Göz At
              </button>
              <button
                type="button"
                className="link-btn"
                onClick={() => navigateHash('#/ara')}
              >
                Ara
              </button>
              <button
                type="button"
                className="link-btn"
                onClick={handleRandom}
              >
                Rastgele
              </button>
              <button
                type="button"
                className="link-btn"
                onClick={() => navigateHash('#/hakkinda')}
              >
                Kuram
              </button>
            </div>

            <div className="home-prose">
              <p>
                Babil Kütüphanesi, 32 karakterlik Türkçe alfabe (29 küçük harf,
                boşluk, virgül ve nokta) ile yazılmış ve yazılabilecek 410
                sayfalık her olası kitabı barındıran sanal bir kütüphanedir.
              </p>
              <p>
                Her altıgen galeri dört kitap duvarından oluşur; her duvarda
                beş raf, her rafta otuz iki cilt bulunur. Sayfalar bir
                veritabanında saklanmaz, bulundukları koordinata göre anlık
                olarak hesaplanır.
              </p>
              <p>
                Aklınıza gelen herhangi bir Türkçe cümleyi aratarak onun
                kütüphanedeki değişmez adresini bulabilir veya raflar arasında
                rastgele gezinebilirsiniz.
              </p>
            </div>
          </div>
        )}

        {route.view === 'browse' && (
          <BrowseView onOpenAddress={(addr) => openAddress(addr, true)} />
        )}

        {route.view === 'search' && (
          <SearchView
            onOpenSearchResult={handleFoundPage}
            onOpenTitleResult={(addr) => openAddress(addr, true)}
          />
        )}

        {route.view === 'about' && <AboutView />}

        {route.view === 'read' && (
          <BookReader
            address={route.address}
            highlightRange={highlightRange}
            onNavigate={(next) => openAddress(next, true)}
          />
        )}
      </main>

      <footer className="classic-footer">
        Türkçe Babil Kütüphanesi ·{' '}
        <a
          href="https://github.com/dgstrkn/babil-kutuphanesi"
          target="_blank"
          rel="noreferrer"
        >
          GitHub
        </a>
      </footer>
    </div>
  );
}
