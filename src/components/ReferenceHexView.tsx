import { useMemo } from 'react';
import { PageAddress, SearchResult, searchPage } from '../core/babel';

interface ReferenceHexViewProps {
  onOpenResult: (result: SearchResult) => void;
  onOpenAddress: (addr: PageAddress) => void;
  onBackToPortal: () => void;
}

const CURATED_QUOTES = [
  {
    title: 'Babil Kütüphanesi Açılışı (Borges)',
    text: 'evren başkalarının kütüphane dediği belirsiz, belki de sonsuz sayıda altıgen galeriden oluşur.',
  },
  {
    title: 'İstiklal Marşı İlk Dize',
    text: 'korkma, sönmez bu şafaklarda yüzen al sancak.',
  },
  {
    title: 'Yunus Emre',
    text: 'ilim ilim bilmektir, ilim kendin bilmektir. sen kendini bilmezsin, ya nice okumaktır.',
  },
  {
    title: 'Türkçe Babil Manifestosu',
    text: 'yirmi dokuz harf, boşluk, virgül ve nokta ile yazılmış ve yazılabilecek bütün kitaplar burada saklıdır.',
  },
];

export function ReferenceHexView({
  onOpenResult,
  onOpenAddress,
  onBackToPortal,
}: ReferenceHexViewProps) {
  const located = useMemo(() => {
    return CURATED_QUOTES.map((item) => ({
      ...item,
      result: searchPage(item.text, 'exact'),
    }));
  }, []);

  return (
    <div className="about-container">
      <h2>Referans Altıgeni</h2>
      <hr className="babel-hr" />

      <p>
        Kütüphanenin uçsuz bucaksız galerileri arasında kaybolmamak için,
        önceden adresi hesaplanmış birkaç başlangıç noktası aşağıda
        listelenmiştir. Herhangi bir bağlantıya tıklayarak doğrudan o sayfanın
        gerçek altıgen koordinatına gidebilirsiniz.
      </p>

      {located.map((entry, idx) => (
        <div key={idx} style={{ marginBottom: '20px' }}>
          <p style={{ marginBottom: '4px' }}>
            <strong>{entry.title}:</strong>{' '}
            <button
              type="button"
              className="babel-link intext"
              onClick={() => onOpenResult(entry.result)}
            >
              Sayfayı Aç (Duvar {entry.result.address.wall}, Raf{' '}
              {entry.result.address.shelf}, Cilt {entry.result.address.volume},
              Sayfa {entry.result.address.page})
            </button>
          </p>
          <p
            style={{
              fontFamily: 'Courier, "Courier New", monospace',
              fontSize: '13px',
              color: '#444444',
            }}
          >
            &ldquo;{entry.text}&rdquo;
          </p>
        </div>
      ))}

      <p>
        Ayrıca başlangıç noktası olan{' '}
        <button
          type="button"
          className="babel-link intext"
          onClick={() =>
            onOpenAddress({ hex: '0', wall: 1, shelf: 1, volume: 1, page: 1 })
          }
        >
          Altıgen 0 · Duvar 1 · Raf 1 · Cilt 1 · Sayfa 1
        </button>{' '}
        konumundan da kütüphaneyi keşfetmeye başlayabilirsiniz.
      </p>

      <hr className="babel-hr" />
      <p style={{ textAlign: 'center', fontSize: '18px' }}>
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
