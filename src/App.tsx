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
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <a
            href="#/"
            className="site-brand"
            onClick={(e) => {
              e.preventDefault();
              navigateHash('#/');
            }}
          >
            ⬡ Babil Kütüphanesi
          </a>

          <nav className="site-nav">
            <button
              type="button"
              className={route.view === 'browse' ? 'active' : ''}
              onClick={() => navigateHash('#/gozat')}
            >
              Göz At
            </button>
            <button
              type="button"
              className={route.view === 'search' ? 'active' : ''}
              onClick={() => navigateHash('#/ara')}
            >
              Ara
            </button>
            <button type="button" onClick={handleRandom}>
              Rastgele
            </button>
            <button
              type="button"
              className={route.view === 'about' ? 'active' : ''}
              onClick={() => navigateHash('#/hakkinda')}
            >
              Kuram
            </button>
          </nav>
        </div>
      </header>

      <main className="main-content">
        {route.view === 'home' && (
          <div>
            <section className="home-hero">
              <div className="hex-emblem">⬡</div>
              <h1>Babil Kütüphanesi</h1>
              <p className="home-epigraph">
                &ldquo;Evren (başkalarının Kütüphane dediği) belirsiz, belki de
                sonsuz sayıda altıgen galeriden oluşur.&rdquo;
                <br />
                — Jorge Luis Borges
              </p>
              <p>
                32 karakterlik Türkçe alfabe ile yazılmış ve yazılabilecek tüm
                3.200 karakterlik sayfalar bu kütüphanede yer alır.
              </p>
            </section>

            <div className="portal-grid">
              <div
                className="portal-card"
                onClick={() => navigateHash('#/gozat')}
              >
                <h2>Göz At</h2>
                <p>
                  Altıgen, duvar, raf ve cilt seçerek kütüphanenin raflarında
                  gezinin.
                </p>
              </div>

              <div
                className="portal-card"
                onClick={() => navigateHash('#/ara')}
              >
                <h2>Ara</h2>
                <p>
                  Yazdığınız herhangi bir Türkçe metnin kütüphanedeki tam
                  adresini bulun.
                </p>
              </div>

              <div className="portal-card" onClick={handleRandom}>
                <h2>Rastgele</h2>
                <p>
                  Rastgele bir altıgene ışınlanın ve gizli Türkçe kelimeleri
                  keşfedin.
                </p>
              </div>

              <div
                className="portal-card"
                onClick={() => navigateHash('#/hakkinda')}
              >
                <h2>Kuram</h2>
                <p>
                  Birebir tersinir Türkçe algoritmanın nasıl çalıştığını
                  inceleyin.
                </p>
              </div>
            </div>
          </div>
        )}

        {route.view === 'browse' && (
          <BrowseView onOpenAddress={(addr) => openAddress(addr, true)} />
        )}

        {route.view === 'search' && (
          <SearchView
            onFoundPage={handleFoundPage}
            onFoundTitle={(addr) => openAddress(addr, true)}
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

      <footer className="site-footer">
        Türkçe Babil Kütüphanesi · 32 Karakterlik Tersinir Feistel Mimarisi
      </footer>
    </div>
  );
}
