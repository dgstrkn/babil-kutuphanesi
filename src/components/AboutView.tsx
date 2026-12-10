import { ALPHABET, PAGE_LENGTH, PAGES, SHELVES, VOLUMES, WALLS } from '../core/babel';

export function AboutView() {
  return (
    <div className="home-prose" style={{ marginTop: '12px' }}>
      <h2 style={{ textAlign: 'center', fontWeight: 'normal' }}>
        Kuram ve Hakkında
      </h2>

      <p>
        Babil Kütüphanesi, Jorge Luis Borges&rsquo;in aynı adlı öyküsünde
        anlatılan evrensel kütüphaneyi ve Jonathan Basile&rsquo;nin{' '}
        <code>libraryofbabel.info</code> projesini temel alır.
      </p>

      <p>
        Bu Türkçe uyarlama, 29 Türkçe küçük harf, boşluk, virgül ve noktadan
        oluşan 32 karakterlik bir alfabe kullanır:{' '}
        <code>{ALPHABET}</code>.
      </p>

      <p>
        Her cilt {PAGES} sayfadan, her sayfa 40 satır ve satır başına 80
        karakterden (toplam {PAGE_LENGTH} karakter) oluşur. Her altıgende{' '}
        {WALLS} duvar, her duvarda {SHELVES} raf ve her rafta {VOLUMES} cilt
        bulunur.
      </p>

      <p>
        Kitaplar bir veritabanında saklanmaz; adres ile sayfa içeriği arasında
        birebir ve tersinir 16.000-bitlik bir Feistel ağı kullanılarak anlık
        olarak üretilir. Böylece 32³²⁰⁰ olası Türkçe sayfanın tamamı deterministik
        olarak adreslenebilir.
      </p>
    </div>
  );
}
