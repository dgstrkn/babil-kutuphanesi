# Türkçe Babil Kütüphanesi

Jorge Luis Borges'in *Babil Kütüphanesi* öyküsünden ve **Jonathan Basile**'nin [`libraryofbabel.info`](https://libraryofbabel.info) projesinden birebir uyarlanmış, **32 karakterlik Türkçe alfabe** ile çalışan tersinir (bijective) kütüphane uygulaması.

## Atıf ve Kaynaklar

- **Orijinal Proje & Arayüz Tasarımı:** Jonathan Basile — [`libraryofbabel.info`](https://libraryofbabel.info)
- **Edebi Esin Kaynağı:** Jorge Luis Borges — *Babil Kütüphanesi* (*La Biblioteca de Babel*)
- **Altıgen Oda İllüstrasyonu:** Antonio Toca Fernandez

## Özellikler

- **32 Karakterlik Türkçe Alfabe ($2^5$):** 29 Türkçe küçük harf (`a–z`, `ç, ğ, ı, i, ö, ş, ü` dahil) + boşluk, virgül ve nokta.
- **Tersinir 16.000-Bit Feistel Ağı:** Herhangi bir `(Altıgen, Duvar, Raf, Cilt, Sayfa)` adresi ile 3.200 karakterlik (40×80) sayfa metni arasında birebir ve sunucusuz dönüşüm.
- **Türkçe Büyük/Küçük Harf Duyarlılığı:** `İ/i` ve `I/ı` dönüşümleri `tr-TR` kurallarına uygun şekilde işlenir.
- **Birebir Orijinal Arayüz:** İç içe altıgen amblemleri (`hex802.png`), harf permütasyonlu menü, etkileşimli altıgen galeri (`browsehex.gif`), 5 raflı kitaplık (`bookshelf3.gif`) ve 32 ciltlik tek raf (`singleshelfsmaller.gif`).

## Geliştirme ve Test

```bash
npm install
npm test
npm run build
```
