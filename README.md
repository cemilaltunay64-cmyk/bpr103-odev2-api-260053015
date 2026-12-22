# BPR 103 Ödev 2 Kafe Sipariş Sistemi
Ders Kodu: BPR 103
Ders Adı: Web Tasarımı ve Kodlama
Dönem: 2026-2027 Güz
Öğretim Elemanı: Öğr. Gör. Hüseyin Umut Yüksel
Ödev No: 2
Ödev Adı: Kafe Sipariş Sistemi
Öğrenci Adı Soyadı: Cemil Altunay
Öğrenci No: 260053015
Program: Bilgisayar Programcılığı
GitHub Kullanıcı Adı: cemilaltunay64-cmyk
GitHub Repo Linki: https://github.com/cemilaltunay64-cmyk/bpr103-odev2-api-260053015, https://github.com/cemilaltunay64-cmyk/bpr103-odev2-web-260053015
Yayın Adresi (Ön Yüz): https://cemilaltunay64-cmyk.github.io/bpr103-odev2-web-260053015/
API Adresi: https://bpr103-odev2-api-260053015.onrender.com

## Projeyi Çalıştırma
Bilgisayarda çalıştırmak için önce npm install sonra npm run dev yazılır.
Normal başlatmak için npm start kullanılır.

## Kullandığım Yollar
- GET / (API adı ve yolları verir)
- GET /api/urunler (kategori, ara, vejetaryen, stokta, enFazlaFiyat, sirala parametreleri var)
- GET /api/urunler/istatistik (özet sayılar)
- GET /api/urunler/:id (tek ürün getirir)
- POST /api/urunler (yeni ürün ekler - 201)
- PUT /api/urunler/:id (ürünü günceller - 200)
- DELETE /api/urunler/:id (ürünü siler - 204)
- GET /api/siparisler (durum filtresi var)
- GET /api/siparisler/:id (tek sipariş getirir)
- POST /api/siparisler (sipariş oluşturur - 201)
- PUT /api/siparisler/:id (durum değiştirir - 200)
- DELETE /api/siparisler/:id (hazırlanıyor durumundaysa iptal eder - 204)

## Örnek Denemeler
Tarayıcı konsolunda fetch ile yaptığım bazı denemeler ekran-goruntuleri klasöründe olacak.