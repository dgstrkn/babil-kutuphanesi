import { ALPHABET, PAGE_LENGTH, PAGES, SHELVES, VOLUMES, WALLS } from '../core/babel';

export function AboutView() {
  return (
    <div className="panel">
      <h2>Babil Kütüphanesi Kuramı ve Türkçe Uyarlama</h2>

      <p>
        Jorge Luis Borges&rsquo;in 1941 tarihli ünlü öyküsü{' '}
        <em>Babil Kütüphanesi</em>, birbirine bağlı altıgen galerilerden oluşan
        ve mümkün olan tüm kitapları barındıran hayali bir evreni anlatır.
        Jonathan Basile&rsquo;nin <code>libraryofbabel.info</code> projesi bu
        fikri İngilizce alfabe için gerçeğe dönüştürmüştür.
      </p>

      <h3>Türkçe Kütüphane Nasıl Çalışır?</h3>
      <p>
        Bu uygulama milyarlarca kitabı bir sunucuda veya veritabanında saklamaz.
        Bunun yerine tamamen tarayıcınızda çalışan{' '}
        <strong>çift yönlü (birebir ve tersinir) bir Feistel ağı</strong>{' '}
        kullanır:
      </p>

      <ul>
        <li>
          <strong>32 Karakterlik Türkçe Alfabe:</strong> 29 Türkçe küçük harf (
          <code>ç, ğ, ı, i, ö, ş, ü</code> dahil) + boşluk, virgül ve nokta:{' '}
          <div className="alphabet-pill">{ALPHABET}</div>
        </li>
        <li>
          <strong>Sayfa Boyutu:</strong> Her sayfa 40 satır × 80 karakter ={' '}
          <strong>{PAGE_LENGTH} karakter</strong> içerir. 32 = 2⁵ olduğu için
          her sayfa tam olarak 16.000 bit (2.000 bayt) bilgi taşır.
        </li>
        <li>
          <strong>Kütüphane Yapısı:</strong> Her altıgende {WALLS} duvar,{' '}
          {SHELVES} raf, {VOLUMES} cilt ve her ciltte {PAGES} sayfa (toplam
          262.400 sayfa/altıgen) bulunur.
        </li>
        <li>
          <strong>Toplam Olası Sayfa Sayısı:</strong> 32³²⁰⁰ = 2¹⁶⁰⁰⁰ farklı
          sayfa. Yazdığınız herhangi bir Türkçe cümle, şiir veya düşüncenin
          kütüphanede değişmez bir adresi vardır.
        </li>
      </ul>

      <h3>Türkçe Kelime Vurgulama</h3>
      <p>
        Herhangi bir sayfayı okurken <strong>Türkçe Kelimeleri Vurgula</strong>{' '}
        düğmesine basarak rastgele harf dizilimleri arasında tesadüfen oluşmuş
        gerçek Türkçe kelimeleri tespit edebilirsiniz.
      </p>
    </div>
  );
}
