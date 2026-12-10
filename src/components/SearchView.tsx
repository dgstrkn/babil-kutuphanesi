import { useState } from 'react';
import {
  ALPHABET,
  PAGE_LENGTH,
  PageAddress,
  SearchResult,
  TITLE_LENGTH,
  normalizeTurkishText,
  searchPage,
  searchTitle,
} from '../core/babel';

interface SearchViewProps {
  onFoundPage: (result: SearchResult) => void;
  onFoundTitle: (addr: PageAddress) => void;
}

export function SearchView({ onFoundPage, onFoundTitle }: SearchViewProps) {
  const [query, setQuery] = useState('');
  const normalized = normalizeTurkishText(query).slice(0, PAGE_LENGTH);

  const handleExact = () => {
    if (!normalized) return;
    const res = searchPage(normalized, 'exact');
    onFoundPage(res);
  };

  const handleRandomPadded = () => {
    if (!normalized) return;
    const res = searchPage(normalized, 'padded_random');
    onFoundPage(res);
  };

  const handleTitleSearch = () => {
    if (!normalized) return;
    const volAddr = searchTitle(normalized.slice(0, TITLE_LENGTH));
    onFoundTitle({ ...volAddr, page: 1 });
  };

  return (
    <div className="panel">
      <h2>Kütüphanede Ara</h2>
      <p>
        Aklınıza gelen herhangi bir Türkçe cümleyi, şiiri veya kelimeyi yazın.
        Babil algoritması bu metnin kütüphanede <strong>zaten var olduğu</strong>{' '}
        tam altıgen, duvar, raf, cilt ve sayfa adresini hesaplayacaktır.
      </p>

      <div className="form-field" style={{ marginBottom: '0.75rem' }}>
        <label htmlFor="search-textarea">
          Aranacak Metin ({normalized.length} / {PAGE_LENGTH} karakter)
        </label>
        <textarea
          id="search-textarea"
          className="input-textarea"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Örn: evren dedikleri bu kütüphane sonsuz sayıda altıgen galeriden oluşur."
        />
      </div>

      <p className="meta-note">
        Geçerli 32 karakterlik alfabe:{' '}
        <span className="alphabet-pill">{ALPHABET}</span>
        <br />
        Büyük harfler (İ/i ve I/ı dahil) otomatik olarak Türkçe kurallarına göre
        küçük harfe dönüştürülür.
      </p>

      {normalized && (
        <div
          style={{
            background: 'var(--bg-parchment)',
            border: '1px solid var(--border-subtle)',
            padding: '0.65rem 0.85rem',
            marginBottom: '1rem',
            fontFamily: "'Courier Prime', monospace",
            fontSize: '0.88rem',
            wordBreak: 'break-word',
          }}
        >
          <strong style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            Normalize edilmiş sorgu:
          </strong>{' '}
          {normalized}
        </div>
      )}

      <div className="btn-row">
        <button
          type="button"
          className="btn"
          disabled={!normalized}
          onClick={handleRandomPadded}
        >
          Rastgele Karakterlerle Ara
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={!normalized}
          onClick={handleExact}
        >
          Tam Eşleşme (Sadece Bu Metin)
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={!normalized}
          onClick={handleTitleSearch}
        >
          Kitap Başlığı Olarak Ara (İlk 25 Karakter)
        </button>
      </div>
    </div>
  );
}
