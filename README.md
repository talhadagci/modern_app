# Cüzdanım

Üniversite öğrencileri ve ilk işine yeni başlamış gençler için **gelir-gider takip** uygulaması.
Burs, harçlık, maaş, kira, fatura ve günlük harcamalar tek bir yerden takip edilir; aylık özet,
grafikler ve kategori bazlı bütçe uyarıları sunar.

> "Modern Software Approach" dersi grup projesi.

## Ekran görüntüleri

| Dashboard (mobil)                      | Dashboard (masaüstü, koyu tema)       | Bütçe                        |
| -------------------------------------- | ------------------------------------- | ---------------------------- |
| _docs/screenshots/dashboard-mobil.png_ | _docs/screenshots/dashboard-koyu.png_ | _docs/screenshots/butce.png_ |

<!-- Görüntüleri docs/screenshots/ klasörüne ekleyip yukarıdaki satırı ![](...) ile değiştirin. -->

## Özellikler

### Must-have (MVP)

- [x] Kayıt ol / giriş yap / çıkış yap (Auth.js, e-posta + şifre, bcrypt). Her kullanıcı yalnızca kendi verisini görür.
- [x] İşlem ekleme, düzenleme, silme: tür, tutar, kategori, tarih, açıklama
- [x] Hazır Türkçe kategoriler + kullanıcının kendi kategorileri (ekle/düzenle/sil, renk seçimi)
- [x] İşlem listesi: tarih aralığı, kategori ve tür filtreleri; açıklamada Türkçe karakter duyarlı arama
- [x] Dashboard: aylık gelir/gider/net bakiye, kategori pasta grafiği, son 6 ay çubuk grafiği
- [x] Aylık bütçe: kategori başına limit, %80'de sarı uyarı, aşımda kırmızı gösterge
- [x] Türkçe ve İngilizce arayüz (üst menüden değiştirilir; tarayıcı dili İngilizceyse varsayılan İngilizce), dile göre sayı/tarih biçimi (`1.250,50 ₺` / `₺1,250.50`)
- [x] Mobil öncelikli tasarım, açık/koyu tema
- [x] Demo verisi (seed), birim + entegrasyon + uçtan uca testler, GitHub Actions CI

### Nice-to-have

- [ ] Tekrarlayan işlemler (kira, abonelik, maaş)
- [ ] Taksit takibi ("3/12 ödendi", kalan borç)
- [ ] Birikim hedefleri
- [ ] CSV dışa/içe aktarma
- [ ] Harcama içgörüleri ("Bu ay yemeğe %25 fazla harcadın")
- [ ] PWA desteği

## Teknoloji yığını

| Alan             | Teknoloji                                                       |
| ---------------- | --------------------------------------------------------------- |
| Framework        | Next.js 16 (App Router, Server Actions) + TypeScript            |
| Arayüz           | Tailwind CSS 4, shadcn/ui (Radix), lucide ikonları, next-themes |
| Grafikler        | Recharts                                                        |
| Veritabanı       | Prisma 7 + SQLite (better-sqlite3 adaptörü)                     |
| Kimlik doğrulama | Auth.js (NextAuth v5) Credentials + JWT oturum                  |
| Doğrulama        | Zod 4 (aynı şemalar hem formda hem sunucuda)                    |
| Test             | Vitest + React Testing Library, Playwright                      |
| Kod kalitesi     | ESLint, Prettier, GitHub Actions                                |

## Kurulum

Gereksinim: Node.js 20+

```bash
npm install                 # bağımlılıklar (+ prisma generate)
cp .env.example .env        # ardından AUTH_SECRET değerini değiştirin: npx auth secret
npx prisma migrate dev      # veritabanını oluşturur
npm run db:seed             # demo kullanıcısı ve 3 aylık örnek veri
npm run dev                 # http://localhost:3000
```

**Demo hesabı:** `demo@cuzdanim.app` / `demo1234`

### Komutlar

| Komut                             | Açıklama                                                                    |
| --------------------------------- | --------------------------------------------------------------------------- |
| `npm run dev`                     | Geliştirme sunucusu                                                         |
| `npm run build` / `npm start`     | Production build ve çalıştırma                                              |
| `npm run lint` / `npm run format` | ESLint / Prettier                                                           |
| `npm run typecheck`               | TypeScript kontrolü                                                         |
| `npm test`                        | Birim ve entegrasyon testleri (Vitest)                                      |
| `npm run test:e2e`                | Uçtan uca testler (Playwright; ilk sefer `npx playwright install chromium`) |
| `npm run db:reset`                | Veritabanını sıfırlar ve demo verisini yeniden yükler                       |

## Mimari

```
prisma/              şema, migration'lar, seed
src/app/(auth)/      /giris, /kayit
src/app/(app)/       / (dashboard), /islemler, /butce, /kategoriler — oturum zorunlu
src/components/      arayüz bileşenleri (ui/ = shadcn)
src/i18n/            dil desteği: sözlükler (tr, en), çevirici, dil çerezi
src/lib/finance/     SAF iş mantığı: para biçimi, tarih, özet, bütçe durumu, arama
src/lib/validations/ Zod şemaları ve URL filtreleri
src/server/          oturum (requireUser), repository'ler (her sorgu userId ile), server action'lar
tests/unit/          iş mantığı testleri
tests/integration/   gerçek SQLite ile veri izolasyonu ve iş kuralı testleri
e2e/                 Playwright senaryoları
```

**Tasarım kararları**

- **Tutarlar kuruş cinsinden tam sayı** olarak saklanır (`1.250,50 ₺ → 125050`); ondalık yuvarlama hatası olmaz.
- **İşlem tarihleri gün hassasiyetinde, UTC gece yarısı** olarak saklanır; ay sınırları sunucu saat diliminden bağımsızdır.
- **Veri izolasyonu:** sayfalar ve server action'lar önce `requireUser()` çağırır; repository fonksiyonları her sorguda `userId` filtresi uygular. `tests/integration/data-isolation.test.ts` bunu doğrular.
- **Kategoriler kullanıcıya kopyalanır:** kayıt sırasında hazır kategoriler kullanıcının hesabına eklenir, böylece herkes kendi kategorilerini düzenleyebilir. İşlemi olan kategori silinemez.
- **Bütçe:** kategori başına tek bir aylık limit, her ay için geçerlidir.
- **Çoklu dil:** `src/i18n/` altında kendi küçük katmanımız var. Metinler `dictionaries/tr.ts` ve `en.ts` içinde; TypeScript iki sözlüğün aynı anahtarlara sahip olmasını zorunlu kılar. Seçilen dil `locale` çerezinde tutulur. Doğrulama ve iş kuralı hataları metin değil çeviri anahtarı döndürür, arayüz bunları seçili dilde gösterir. Hazır kategoriler veritabanında Türkçe saklanır ve İngilizce arayüzde gösterilirken çevrilir; kullanıcının verdiği adlar olduğu gibi kalır. Yeni metin eklerken önce `tr.ts`'e, sonra `en.ts`'e ekleyin.
- **PostgreSQL'e geçiş:** `schema.prisma` içindeki `provider` ile `src/lib/db-client.ts` içindeki adaptörü (`@prisma/adapter-pg`) değiştirmek yeterlidir. Tür alanları bu yüzden enum yerine `String` olarak tutulur ve Zod ile doğrulanır.

## Ekip

- [İsim 1]: [sorumluluk]
- [İsim 2]: [sorumluluk]
- [İsim 3]: [sorumluluk]
# modern_app
# modern_app
