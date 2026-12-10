import { FormEvent, KeyboardEvent, useState } from 'react';
import {
  PAGE_LENGTH,
  PageAddress,
  SearchResult,
  TITLE_LENGTH,
  VolumeAddress,
  normalizeTurkishText,
  searchPage,
  searchTitle,
} from '../core/babel';

interface SearchViewProps {
  onOpenSearchResult: (result: SearchResult) => void;
  onOpenTitleResult: (addr: PageAddress) => void;
  onBackToPortal: () => void;
}

interface SearchBundle {
  exact: SearchResult;
  randomPadded: SearchResult;
  titleMatch: VolumeAddress;
}

export function SearchView({
  onOpenSearchResult,
  onOpenTitleResult,
  onBackToPortal,
}: SearchViewProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchBundle | null>(null);

  const normalized = normalizeTurkishText(query).slice(0, PAGE_LENGTH);

  const runSearch = () => {
    if (!normalized) return;
    const exact = searchPage(normalized, 'exact');
    const randomPadded = searchPage(normalized, 'padded_random');
    const titleMatch = searchTitle(normalized.slice(0, TITLE_LENGTH));
    setResults({ exact, randomPadded, titleMatch });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runSearch();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      runSearch();
    }
  };

  return (
    <div className="search-container">
      <form onSubmit={handleSubmit}>
        <p style={{ marginBottom: '14px' }}>
          En fazla 3200 karakter girin:
        </p>
        <div>
          <textarea
            id="find"
            className="search-textarea"
            maxLength={3200}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (results) setResults(null);
            }}
            onKeyDown={handleKeyDown}
            autoFocus
          />
        </div>
        <p className="search-advice">
          Kütüphane yalnızca küçük Türkçe harfler, boşluk, virgül ve nokta
          içerir.
        </p>
        <p>
          <button
            type="submit"
            className="babel-btn"
            style={{ width: '100px' }}
            disabled={!normalized}
          >
            Ara
          </button>
        </p>
      </form>

      {results && (
        <div className="search-results">
          <div className="search-result-item">
            <div>
              <button
                type="button"
                className="babel-link intext"
                onClick={() => onOpenSearchResult(results.exact)}
              >
                Tam Eşleşme (yalnızca bu metin, geri kalanı boşluk)
              </button>
            </div>
            <div className="search-result-addr">
              Altıgen {results.exact.address.hex.slice(0, 32)}
              {results.exact.address.hex.length > 32 ? '...' : ''}, Duvar{' '}
              {results.exact.address.wall}, Raf {results.exact.address.shelf},
              Cilt {results.exact.address.volume}, Sayfa{' '}
              {results.exact.address.page}
            </div>
          </div>

          <div className="search-result-item">
            <div>
              <button
                type="button"
                className="babel-link intext"
                onClick={() => onOpenSearchResult(results.randomPadded)}
              >
                Rastgele Karakterlerle (metniniz rastgele harflerin arasında)
              </button>
            </div>
            <div className="search-result-addr">
              Altıgen {results.randomPadded.address.hex.slice(0, 32)}
              {results.randomPadded.address.hex.length > 32 ? '...' : ''},
              Duvar {results.randomPadded.address.wall}, Raf{' '}
              {results.randomPadded.address.shelf}, Cilt{' '}
              {results.randomPadded.address.volume}, Sayfa{' '}
              {results.randomPadded.address.page}
            </div>
          </div>

          <div className="search-result-item">
            <div>
              <button
                type="button"
                className="babel-link intext"
                onClick={() =>
                  onOpenTitleResult({ ...results.titleMatch, page: 1 })
                }
              >
                Kitap Başlığı Eşleşmesi (ilk 25 karakter)
              </button>
            </div>
            <div className="search-result-addr">
              Altıgen {results.titleMatch.hex}, Duvar {results.titleMatch.wall},
              Raf {results.titleMatch.shelf}, Cilt {results.titleMatch.volume}
            </div>
          </div>
        </div>
      )}

      <p style={{ marginTop: '20px', fontSize: '17px' }}>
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
