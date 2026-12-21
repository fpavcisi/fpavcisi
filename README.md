# F/P Avcısı (`fpavcisi.com`)

Bilgisayar parçaları, gaming laptoplar ve hazır sistemler için Türkiye mağazalarındaki en ucuz fiyatları karşılaştıran, **GitHub Pages + GitHub Actions** üzerinde sıfır sunucu maliyetiyle çalışan fiyat/performans platformu.

## Özellikler
- **Mağaza Fiyat Karşılaştırma:** Ekran kartı, işlemci, anakart, RAM, SSD, PSU, monitör, gaming laptop ve hazır sistemler.
- **F/P Skoru & Piyasa Altı İndirim Tespiti:** 30 günlük piyasa ortalamasına göre gerçek indirim oranını (`%X Piyasa Altı`) hesaplar.
- **30 Günlük Fiyat Geçmişi Grafiği & Hedef Fiyat Alarmı.**
- **Uyumluluk Kontrollü PC Toplama Sihirbazı (`/pc-topla/`):** Soket (AM5/LGA1700), RAM tipi ve PSU watt kontrolü.
- **SEO Hazır:** Her ürün için statik HTML sayfası, `sitemap.xml`, `robots.txt` ve JSON-LD (`Product` + `AggregateOffer`) yapısal verisi.
- **Otomatik Yayınlama & Fırsat Botu:** GitHub Actions ile otomatik deploy ve opsiyonel Telegram fırsat bildirim botu.

## Yerel Çalıştırma
```bash
npm install
npm run dev
```

## GitHub Pages + `fpavcisi.com` DNS Ayarları
1. Repo ayarlarından **Settings → Pages → Build and deployment → Source: GitHub Actions** seçin.
2. **Custom domain** alanına `fpavcisi.com` yazın ve **Enforce HTTPS** seçeneğini aktif edin.
3. Domain sağlayıcınızda (Cloudflare, Namecheap, Turkticaret vb.) şu DNS kayıtlarını ekleyin:
   - `A` kayıtları (`@` için):
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - `CNAME` kaydı (`www` için):
     - `<github-kullanici-adin>.github.io`

## Telegram Fırsat Botu (Opsiyonel)
Repo ayarlarından **Settings → Secrets and variables → Actions** altına:
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`

eklediğinizde `.github/workflows/update-prices.yml` her 6 saatte bir %10+ indirimli ürünleri otomatik olarak Telegram kanalınıza paylaşır.
