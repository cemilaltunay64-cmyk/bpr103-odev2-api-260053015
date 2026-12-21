import express from "express";
import cors from "cors";
import { urunleriOku, urunleriYaz, siparisleriOku, siparisleriYaz } from "./depo.js";
import { KATEGORILER, DURUMLAR, urunDenetle, siparisDenetle } from "./denetim.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(
  cors({
    origin: ["https://cemilaltunay64-cmyk.github.io", "http://localhost:5173"]
  })
);
app.use(express.json());

function idCozumle(deger) {
  if (!/^\d+$/.test(deger)) {
    return null;
  }
  const sayi = Number(deger);
  return sayi >= 1 ? sayi : null;
}

app.get("/", (req, res) => {
  res.json({
    ad: "Kıyı Kafe API",
    yollar: [
      "GET /api/urunler",
      "GET /api/urunler/istatistik",
      "GET /api/urunler/:id",
      "POST /api/urunler",
      "PUT /api/urunler/:id",
      "DELETE /api/urunler/:id",
      "GET /api/siparisler",
      "GET /api/siparisler/:id",
      "POST /api/siparisler",
      "PUT /api/siparisler/:id",
      "DELETE /api/siparisler/:id"
    ]
  });
});

app.get("/api/urunler", async (req, res, next) => {
  try {
    const { kategori, ara, vejetaryen, stokta, enFazlaFiyat, sirala } = req.query;

    if (kategori !== undefined && !KATEGORILER.includes(kategori)) {
      return res.status(400).json({ hata: "Geçersiz kategori parametresi." });
    }

    if (vejetaryen !== undefined && vejetaryen !== "true") {
      return res.status(400).json({ hata: "vejetaryen parametresi yalnızca true olabilir." });
    }

    if (stokta !== undefined && stokta !== "true") {
      return res.status(400).json({ hata: "stokta parametresi yalnızca true olabilir." });
    }

    let ustFiyat = null;
    if (enFazlaFiyat !== undefined) {
      if (enFazlaFiyat.trim() === "" || Number.isNaN(Number(enFazlaFiyat))) {
        return res.status(400).json({ hata: "enFazlaFiyat geçerli bir sayı olmalı." });
      }
      ustFiyat = Number(enFazlaFiyat);
    }

    if (sirala !== undefined && sirala !== "fiyat-artan" && sirala !== "fiyat-azalan") {
      return res.status(400).json({ hata: "sirala parametresi fiyat-artan ya da fiyat-azalan olmalı." });
    }

    const urunler = await urunleriOku();
    let sonuc = [...urunler];

    if (kategori !== undefined) {
      sonuc = sonuc.filter((u) => u.kategori === kategori);
    }

    if (ara !== undefined && ara.trim() !== "") {
      const aranan = ara.toLocaleLowerCase("tr");
      sonuc = sonuc.filter(
        (u) =>
          u.ad.toLocaleLowerCase("tr").includes(aranan) ||
          u.aciklama.toLocaleLowerCase("tr").includes(aranan)
      );
    }

    if (vejetaryen === "true") {
      sonuc = sonuc.filter((u) => u.vejetaryen === true);
    }

    if (stokta === "true") {
      sonuc = sonuc.filter((u) => u.stokta === true);
    }

    if (ustFiyat !== null) {
      sonuc = sonuc.filter((u) => u.fiyat <= ustFiyat);
    }

    if (sirala === "fiyat-artan") {
      sonuc.sort((a, b) => a.fiyat - b.fiyat);
    } else if (sirala === "fiyat-azalan") {
      sonuc.sort((a, b) => b.fiyat - a.fiyat);
    }

    res.json(sonuc);
  } catch (hata) {
    next(hata);
  }
});

app.get("/api/urunler/istatistik", async (req, res, next) => {
  try {
    const urunler = await urunleriOku();
    const urunSayisi = urunler.length;
    const toplamFiyat = urunler.reduce((toplam, u) => toplam + u.fiyat, 0);
    const ortalamaFiyat = urunSayisi === 0 ? 0 : Math.round(toplamFiyat / urunSayisi);
    const stoktaOlmayan = urunler.filter((u) => !u.stokta).length;

    const kategoriler = {};
    for (const kat of KATEGORILER) {
      kategoriler[kat] = 0;
    }
    for (const urun of urunler) {
      if (kategoriler[urun.kategori] !== undefined) {
        kategoriler[urun.kategori] += 1;
      }
    }

    res.json({ urunSayisi, ortalamaFiyat, stoktaOlmayan, kategoriler });
  } catch (hata) {
    next(hata);
  }
});

app.get("/api/urunler/:id", async (req, res, next) => {
  try {
    const id = idCozumle(req.params.id);
    if (id === null) {
      return res.status(400).json({ hata: "Geçersiz ürün id değeri." });
    }

    const urunler = await urunleriOku();
    const urun = urunler.find((u) => u.id === id);
    if (!urun) {
      return res.status(404).json({ hata: "Ürün bulunamadı." });
    }

    res.json(urun);
  } catch (hata) {
    next(hata);
  }
});

app.post("/api/urunler", async (req, res, next) => {
  try {
    const govde = req.body || {};
    const hatalar = urunDenetle(govde);
    if (hatalar.length > 0) {
      return res.status(400).json({ hata: "Ürün bilgileri geçersiz.", ayrintilar: hatalar });
    }

    const urunler = await urunleriOku();
    const enBuyukId = urunler.reduce((max, u) => (u.id > max ? u.id : max), 0);

    const yeniUrun = {
      id: enBuyukId + 1,
      ad: govde.ad.trim(),
      kategori: govde.kategori,
      fiyat: govde.fiyat,
      aciklama: govde.aciklama,
      vejetaryen: govde.vejetaryen,
      stokta: govde.stokta
    };

    urunler.push(yeniUrun);
    await urunleriYaz(urunler);
    res.status(201).json(yeniUrun);
  } catch (hata) {
    next(hata);
  }
});

app.put("/api/urunler/:id", async (req, res, next) => {
  try {
    const id = idCozumle(req.params.id);
    if (id === null) {
      return res.status(400).json({ hata: "Geçersiz ürün id değeri." });
    }

    const urunler = await urunleriOku();
    const indeks = urunler.findIndex((u) => u.id === id);
    if (indeks === -1) {
      return res.status(404).json({ hata: "Ürün bulunamadı." });
    }

    const govde = req.body || {};
    const hatalar = urunDenetle(govde);
    if (hatalar.length > 0) {
      return res.status(400).json({ hata: "Ürün bilgileri geçersiz.", ayrintilar: hatalar });
    }

    const guncelUrun = {
      id,
      ad: govde.ad.trim(),
      kategori: govde.kategori,
      fiyat: govde.fiyat,
      aciklama: govde.aciklama,
      vejetaryen: govde.vejetaryen,
      stokta: govde.stokta
    };

    urunler[indeks] = guncelUrun;
    await urunleriYaz(urunler);
    res.json(guncelUrun);
  } catch (hata) {
    next(hata);
  }
});

app.delete("/api/urunler/:id", async (req, res, next) => {
  try {
    const id = idCozumle(req.params.id);
    if (id === null) {
      return res.status(400).json({ hata: "Geçersiz ürün id değeri." });
    }

    const urunler = await urunleriOku();
    const indeks = urunler.findIndex((u) => u.id === id);
    if (indeks === -1) {
      return res.status(404).json({ hata: "Ürün bulunamadı." });
    }

    urunler.splice(indeks, 1);
    await urunleriYaz(urunler);
    res.status(204).end();
  } catch (hata) {
    next(hata);
  }
});

app.get("/api/siparisler", async (req, res, next) => {
  try {
    const { durum } = req.query;
    if (durum !== undefined && !DURUMLAR.includes(durum)) {
      return res.status(400).json({ hata: "Geçersiz durum parametresi." });
    }

    const siparisler = await siparisleriOku();
    let kopya = [...siparisler];

    if (durum !== undefined) {
      kopya = kopya.filter((s) => s.durum === durum);
    }

    kopya.sort((a, b) => b.id - a.id);
    res.json(kopya);
  } catch (hata) {
    next(hata);
  }
});

app.get("/api/siparisler/:id", async (req, res, next) => {
  try {
    const id = idCozumle(req.params.id);
    if (id === null) {
      return res.status(400).json({ hata: "Geçersiz sipariş id değeri." });
    }

    const siparisler = await siparisleriOku();
    const siparis = siparisler.find((s) => s.id === id);
    if (!siparis) {
      return res.status(404).json({ hata: "Sipariş bulunamadı." });
    }

    res.json(siparis);
  } catch (hata) {
    next(hata);
  }
});

app.post("/api/siparisler", async (req, res, next) => {
  try {
    const govde = req.body || {};
    const urunler = await urunleriOku();
    const hatalar = siparisDenetle(govde, urunler);
    if (hatalar.length > 0) {
      return res.status(400).json({ hata: "Sipariş bilgileri geçersiz.", ayrintilar: hatalar });
    }

    const kalemler = govde.kalemler.map((k) => {
      const urun = urunler.find((u) => u.id === k.urunId);
      const araToplam = urun.fiyat * k.adet;
      return {
        urunId: urun.id,
        ad: urun.ad,
        adet: k.adet,
        birimFiyat: urun.fiyat,
        araToplam
      };
    });

    const toplam = kalemler.reduce((t, k) => t + k.araToplam, 0);
    const siparisler = await siparisleriOku();
    const enBuyukId = siparisler.reduce((max, s) => (s.id > max ? s.id : max), 0);

    const yeniSiparis = {
      id: enBuyukId + 1,
      masaNo: govde.masaNo,
      kalemler,
      toplam,
      durum: "hazirlaniyor",
      olusturmaTarihi: new Date().toISOString()
    };

    siparisler.push(yeniSiparis);
    await siparisleriYaz(siparisler);
    res.status(201).json(yeniSiparis);
  } catch (hata) {
    next(hata);
  }
});

app.put("/api/siparisler/:id", async (req, res, next) => {
  try {
    const id = idCozumle(req.params.id);
    if (id === null) {
      return res.status(400).json({ hata: "Geçersiz sipariş id değeri." });
    }

    const siparisler = await siparisleriOku();
    const siparis = siparisler.find((s) => s.id === id);
    if (!siparis) {
      return res.status(404).json({ hata: "Sipariş bulunamadı." });
    }

    const govde = req.body || {};
    if (siparis.durum === "teslim-edildi") {
      return res.status(400).json({ hata: "Teslim edilmiş bir sipariş değiştirilemez." });
    }

    const sonrakiDurum = siparis.durum === "hazirlaniyor" ? "hazir" : "teslim-edildi";
    if (govde.durum !== sonrakiDurum) {
      const mesaj =
        siparis.durum === "hazirlaniyor"
          ? "Hazırlanan bir sipariş önce hazır durumuna geçmeli."
          : "Hazır olan bir sipariş yalnızca teslim edildi durumuna geçebilir.";
      return res.status(400).json({ hata: mesaj });
    }

    siparis.durum = sonrakiDurum;
    await siparisleriYaz(siparisler);
    res.json(siparis);
  } catch (hata) {
    next(hata);
  }
});

app.delete("/api/siparisler/:id", async (req, res, next) => {
  try {
    const id = idCozumle(req.params.id);
    if (id === null) {
      return res.status(400).json({ hata: "Geçersiz sipariş id değeri." });
    }

    const siparisler = await siparisleriOku();
    const indeks = siparisler.findIndex((s) => s.id === id);
    if (indeks === -1) {
      return res.status(404).json({ hata: "Sipariş bulunamadı." });
    }

    if (siparisler[indeks].durum !== "hazirlaniyor") {
      return res.status(400).json({ hata: "Hazırlanmış bir sipariş iptal edilemez." });
    }

    siparisler.splice(indeks, 1);
    await siparisleriYaz(siparisler);
    res.status(204).end();
  } catch (hata) {
    next(hata);
  }
});

app.use((req, res) => {
  res.status(404).json({ hata: "İstenen adres bulunamadı." });
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ hata: "Gönderilen JSON biçimi geçersiz." });
  }
  console.error(err);
  res.status(500).json({ hata: "Sunucuda beklenmeyen bir hata oluştu." });
});

app.listen(PORT, () => {
  console.log(`Kıyı Kafe API http://localhost:${PORT} adresinde çalışıyor.`);
});