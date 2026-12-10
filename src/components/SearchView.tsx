import { FormEvent, useState } from 'react';
import {
  ALPHABET,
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
}

interface SearchBundle {
  normalized: string;
  exact: SearchResult;
  randomPadded: SearchResult;
  titleMatch: VolumeAddress;
}

export function SearchView({
  onOpenSearchResult,
  onOpenTitleResult,
}: SearchViewProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchBundle | null>(null);

  const normalized = normalizeTurkishText(query).slice(0, PAGE_LENGTH);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!normalized) return;
    const exact = searchPage(normalized, 'exact');
    const randomPadded = searchPage(normalized, 'padded_random');
    const titleMatch = searchTitle(normalized.slice(0, TITLE_LENGTH));
    setResults({
      normalized,
      exact,
      randomPadded,
      titleMatch,
    });
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <h2>Ara</h2>
      <p style={{ maxWidth: '620px', margin: '0 auto 14px' }}>
        3.200 karaktere kadar herhangi bir Türkçe metni arayın. Yalnızca
        29 Türkçe küçük harf, boşluk, virgül ve nokta kullanılabilir
        (büyük harfler otomatik dönüştürülür).
      </p>

      <form onSubmit={handleSubmit}>
        <div>
          <textarea
            className="classic-textarea"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Aramak istediğiniz metni buraya yazın..."
          />
        </div>
        <div style={{ fontSize: '13px', color: '#555', margin: '6px 0 12px' }}>
          {normalized.length} / {PAGE_LENGTH} karakter · Alfabe:{' '}
          <code>{ALPHABET}</code>
        </div>
        <div>
          <button
            type="submit"
            className="classic-btn"
            disabled={!normalized}
          >
            Ara
          </button>
        </div>
      </form>

      {results && (
        <div className="search-results">
          <h3>Arama Sonuçları</h3>

          <div className="search-result-item">
            <div>
              <button
                type="button"
                className="link-btn"
                onClick={() => onOpenSearchResult(results.exact)}
              >
                Tam Eşleşme (yalnızca bu metin, geri kalanı boşluk)
              </button>
            </div>
            <div className="search-result-addr">
              Altıgen: {results.exact.address.hex.slice(0, 36)}
              {results.exact.address.hex.length > 36 ? '...' : ''} · Duvar{' '}
              {results.exact.address.wall} · Raf {results.exact.address.shelf} ·
              Cilt {results.exact.address.volume} · Sayfa{' '}
              {results.exact.address.page}
            </div>
          </div>

          <div className="search-result-item">
            <div>
              <button
                type="button"
                className="link-btn"
                onClick={() => onOpenSearchResult(results.randomPadded)}
              >
                Rastgele Karakterlerle (metniniz rastgele harflerin arasında)
              </button>
            </div>
            <div className="search-result-addr">
              Altıgen: {results.randomPadded.address.hex.slice(0, 36)}
              {results.randomPadded.address.hex.length > 36 ? '...' : ''} ·
              Duvar {results.randomPadded.address.wall} · Raf{' '}
              {results.randomPadded.address.shelf} · Cilt{' '}
              {results.randomPadded.address.volume} · Sayfa{' '}
              {results.randomPadded.address.page}
            </div>
          </div>

          <div className="search-result-item">
            <div>
              <button
                type="button"
                className="link-btn"
                onClick={() =>
                  onOpenTitleResult({ ...results.titleMatch, page: 1 })
                }
              >
                Kitap Başlığı Eşleşmesi (ilk 25 karakter)
              </button>
            </div>
            <div className="search-result-addr">
              Altıgen: {results.titleMatch.hex} · Duvar{' '}
              {results.titleMatch.wall} · Raf {results.titleMatch.shelf} · Cilt{' '}
              {results.titleMatch.volume}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
