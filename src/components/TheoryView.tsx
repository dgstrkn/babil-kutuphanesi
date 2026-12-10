import { ALPHABET, PAGE_LENGTH, PAGES, SHELVES, VOLUMES, WALLS } from '../core/babel';

interface TheoryViewProps {
  onBackToPortal: () => void;
}

export function TheoryView({ onBackToPortal }: TheoryViewProps) {
  return (
    <div className="about-container">
      <h2>Kuram</h2>
      <hr className="babel-hr" />

      <p>
        Babil Kütüphanesi tüm olası kitapları nasıl saklayabiliyor? Yanıt,
        veritabanı depolaması değil <strong>birebir (bijective) tersinir</strong>{' '}
        bir sözde-rastgele permütasyon algoritması kullanmasıdır.
      </p>

      <p>
        Türkçe sürüm 32 karakterlik bir alfabe kullanır:{' '}
        <code>{ALPHABET}</code>. 32 = 2⁵ olduğu için her karakter tam olarak
        5 bit bilgi taşır. Her sayfada {PAGE_LENGTH} karakter (40 satır × 80
        karakter) bulunduğundan, bir sayfa tam olarak 16.000 bitlik (2.000
        baytlık) bir tamsayıya karşılık gelir.
      </p>

      <p>
        Kütüphane mimarisinde her altıgende {WALLS} duvar, {SHELVES} raf,{' '}
        {VOLUMES} cilt ve {PAGES} sayfa bulunur (altıgen başına 262.400 sayfa).
        Bir sayfanın koordinatı ile içeriği arasında 6 turlu, SHA-256 tabanlı
        bir <strong>Feistel ağı</strong> çalışır:
      </p>

      <p>
        1. <strong>İleri Yön (Göz At):</strong> Koordinat tek bir 16.000-bit
        sayıya dönüştürülür ve Feistel ağından geçirilerek her zaman aynı
        3.200 karakterlik sayfayı üretir.
        <br />
        2. <strong>Ters Yön (Ara):</strong> Yazdığınız herhangi bir metin 3.200
        karaktere tamamlanıp aynı Feistel ağı tersten çalıştırılır; böylece o
        sayfanın kütüphanedeki tek ve değişmez adresi hesaplanır.
      </p>

      <p>
        Aynı şekilde, her cildin 25 karakterlik Türkçe başlığı da 125-bitlik
        tersinir bir Feistel şifrelemesi ile cilt konumuna birebir bağlıdır.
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
