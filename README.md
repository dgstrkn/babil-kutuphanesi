# Türkçe Babil Kütüphanesi

Jorge Luis Borges'in *Babil Kütüphanesi* öyküsünden ve `libraryofbabel.info` projesinden esinlenilerek geliştirilmiş, **32 karakterlik Türkçe alfabe** ile çalışan tersinir (bijective) kütüphane uygulaması.

## Özellikler

- **32 Karakterlik Türkçe Alfabe ($2^5$):** 29 Türkçe küçük harf (`a–z`, `ç, ğ, ı, i, ö, ş, ü` dahil) + boşluk, virgül ve nokta.
- **Tersinir 16.000-Bit Feistel Ağı:** Herhangi bir `(Altıgen, Duvar, Raf, Cilt, Sayfa)` adresi ile 3.200 karakterlik (40×80) sayfa metni arasında birebir ve sunucusuz dönüşüm.
- **Türkçe Büyük/Küçük Harf Duyarlılığı:** `İ/i` ve `I/ı` dönüşümleri `tr-TR` kurallarına uygun şekilde işlenir.
- **Arama Modları:**
  - *Rastgele Karakterlerle Ara* (metni rastgele karakterlerle çevrili bir sayfada bulur ve vurgular)
  - *Tam Eşleşme* (sadece yazdığınız metni içeren sayfa)
  - *Kitap Başlığı Olarak Ara* (125-bit tersinir başlık şifrelemesi)
- **Türkçe Kelime Vurgulama:** Sayfalardaki rastgele harf yığınları içinde tesadüfen oluşan gerçek Türkçe kelimeleri vurgular.

## Geliştirme ve Test

```bash
npm install
npm test
npm run build
```
