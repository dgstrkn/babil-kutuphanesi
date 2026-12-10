/**
 * Common Turkish words for the "Kelime Vurgula" (Anglishize equivalent) feature.
 * Highlights accidental real Turkish words appearing in any 3,200-character page.
 */
const RAW_WORDS = `
ve bir bu da de ile için çok var yok ama fakat ancak çünkü veya ya ki mi mı mu mü
ben sen o biz siz onlar benim senin onun bizim sizin onların beni seni onu bizi sizi
her tüm bütün bazı hiçbir birkaç çoğu az fazla daha en pek çokça kadar gibi göre
ne kim nerede nereye nereden nasıl neden niçin ne zaman hangi kaç kaçıncı
evet hayır tamam belki elbette mutlaka kesinlikle sadece yalnızca bile dahi artık
şimdi bugün dün yarın sonra önce hemen erken geç hala henüz artık bazen sıkça
burada şurada orada içeri dışarı yukarı aşağı ileri geri sağ sol orta yan arka ön
insan kişi adam kadın çocuk erkek kız anne baba kardeş aile arkadaş dost komşu
göz kulak burun ağız el kol ayak baş yüz saç kalp can ruh akıl fikir düşünce
gün gece sabah akşam öğle hafta ay yıl saat dakika saniye zaman çağ devir
dünya evren gök yer toprak su ateş hava rüzgar yağmur kar güneş ay yıldız bulut
ev oda kapı pencere duvar masa sandalye yatak kitap defter kalem kağıt silgi
okul sınıf ders öğretmen öğrenci bilgi bilim tarih sanat müzik resim şiir roman
yol sokak cadde şehir ülke köy kasaba mahalle meydan köprü bahçe ağaç çiçek
kuş kedi köpek at balık arı kelebek böcek aslan kurt ayı orman dağ tepe deniz
göl nehir dere ada kıyı gemi tekne tren uçak araba otobüs bisiklet durak
ekmek su çay kahve süt peynir zeytin yumurta elma armut üzüm kiraz çilek
et tavuk pilav çorba salata tatlı şeker tuz biber yağ bal reçel
iş güç para fiyat ucuz pahalı altın gümüş demir taş cam tahta plastik
renk beyaz siyah kırmızı mavi yeşil sarı turuncu mor pembe kahve gri
büyük küçük uzun kısa yüksek alçak geniş dar kalın ince ağır hafif sert yumuşak
yeni eski genç yaşlı güzel çirkin iyi kötü doğru yanlış kolay zor sıcak soğuk
açık kapalı dolu boş temiz kirli hızlı yavaş sessiz gürültülü canlı ölü
mutlu üzgün kızgın korkak cesur akıllı zeki çalışkan tembel dürüst nazik kibar
gel git al ver gör bak duy dinle konuş söyle yaz oku çiz sil aç kapa
otur kalk yürü koş dur bekle başla bitir yap et ol kal bul ara sor bil
anla öğren öğret sev iste sevgi saygı umut hayal rüya gerçek yalan sır
kütüphane altıgen duvar raf cilt sayfa satır harf kelime cümle metin başlık
babil sonsuz evren olasılık rastgele düzen kaos kader tesadüf anlam gizem
`;

export const TURKISH_WORDS: Set<string> = new Set(
  RAW_WORDS.trim()
    .split(/\s+/)
    .map((w) => w.trim().toLocaleLowerCase('tr-TR'))
    .filter((w) => w.length >= 3)
);

export interface HighlightSpan {
  start: number;
  end: number;
  word: string;
}

/**
 * Finds all non-overlapping Turkish words (length >= 3) in a page text,
 * preferring longer matches when words overlap.
 */
export function findTurkishWordsInPage(text: string): HighlightSpan[] {
  const spans: HighlightSpan[] = [];
  const len = text.length;
  let i = 0;

  while (i < len) {
    // Check lengths from 12 down to 3
    let matched = false;
    const maxLen = Math.min(12, len - i);
    for (let l = maxLen; l >= 3; l--) {
      const candidate = text.slice(i, i + l);
      // Skip if contains space/comma/period
      if (candidate.includes(' ') || candidate.includes(',') || candidate.includes('.')) {
        continue;
      }
      if (TURKISH_WORDS.has(candidate)) {
        spans.push({ start: i, end: i + l, word: candidate });
        i += l;
        matched = true;
        break;
      }
    }
    if (!matched) {
      i++;
    }
  }

  return spans;
}
