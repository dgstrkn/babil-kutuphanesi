import { ALPHABET, PAGE_LENGTH, PAGES, SHELVES, VOLUMES, WALLS } from '../core/babel';

interface AboutViewProps {
  onBackToPortal: () => void;
  onOpenReference: () => void;
}

export function AboutView({ onBackToPortal, onOpenReference }: AboutViewProps) {
  return (
    <div className="about-container">
      <h2>Hakkında</h2>
      <hr className="babel-hr" />

      <p>
        Babil Kütüphanesi, Jorge Luis Borges&rsquo;in aynı adlı öyküsünde
        betimlenen evrensel kütüphaneyi dijital ortamda hayata geçiren{' '}
        <strong>Jonathan Basile</strong>&rsquo;nin{' '}
        <a
          className="intext"
          href="https://libraryofbabel.info"
          target="_blank"
          rel="noreferrer"
        >
          libraryofbabel.info
        </a>{' '}
        projesinin ve arayüz tasarımının birebir Türkçe uyarlamasıdır. Göz At
        bölümündeki altıgen galeri çizimleri <strong>Antonio Toca Fernandez</strong>&rsquo;e
        aittir.
      </p>

      <p>
        Bu Türkçe sürüm, 29 Türkçe küçük harf, boşluk, virgül ve noktadan oluşan
        32 karakterlik alfabe ile yazılabilecek her olası {PAGES} sayfalık
        kitabı içerir: <code>{ALPHABET}</code>.
      </p>

      <p>
        Her altıgen galeri {WALLS} kitap duvarından, her duvar {SHELVES} raftan,
        her raf {VOLUMES} ciltten ve her cilt {PAGES} sayfadan oluşur. Her
        sayfada 40 satır ve her satırda 80 karakter (toplam {PAGE_LENGTH}{' '}
        karakter) yer alır.
      </p>

      <h2>Nereden başlamalı?</h2>
      <p>
        Henüz nereye bakacağınızdan emin değilseniz{' '}
        <button
          type="button"
          className="babel-link intext"
          onClick={onOpenReference}
        >
          Referans Altıgeni
        </button>{' '}
        sayfasını ziyaret edebilirsiniz.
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
