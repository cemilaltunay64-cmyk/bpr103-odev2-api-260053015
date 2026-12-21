export const KATEGORILER = ["kahve", "soguk-icecek", "tatli", "atistirmalik"];
export const DURUMLAR = ["hazirlaniyor", "hazir", "teslim-edildi"];

export function urunDenetle(govde = {}) {
  const hatalar = [];

  if (typeof govde.ad !== "string") {
    hatalar.push("Ürün adı metin olmalı.");
  } else {
    const kirpilmisAd = govde.ad.trim();
    if (kirpilmisAd.length < 2 || kirpilmisAd.length > 40) {
      hatalar.push("Ürün adı 2 ile 40 karakter arasında olmalı.");
    }
  }

  if (typeof govde.kategori !== "string" || !KATEGORILER.includes(govde.kategori)) {
    hatalar.push("Geçerli bir kategori seçilmeli.");
  }

  if (!Number.isInteger(govde.fiyat) || govde.fiyat < 1 || govde.fiyat > 2000) {
    hatalar.push("Fiyat 1 ile 2000 arasında bir tam sayı olmalı.");
  }

  if (typeof govde.aciklama !== "string") {
    hatalar.push("Açıklama metin olarak gönderilmeli.");
  } else if (govde.aciklama.length > 200) {
    hatalar.push("Açıklama en fazla 200 karakter olmalı.");
  }

  if (typeof govde.vejetaryen !== "boolean") {
    hatalar.push("Vejetaryen bilgisi true ya da false olmalı.");
  }

  if (typeof govde.stokta !== "boolean") {
    hatalar.push("Stok durumu true ya da false olmalı.");
  }

  return hatalar;
}

export function siparisDenetle(govde = {}, urunler = []) {
  const hatalar = [];

  if (!Number.isInteger(govde.masaNo) || govde.masaNo < 1 || govde.masaNo > 30) {
    hatalar.push("Masa numarası 1 ile 30 arasında bir tam sayı olmalı.");
  }

  if (!Array.isArray(govde.kalemler) || govde.kalemler.length === 0) {
    hatalar.push("Siparişte en az bir ürün bulunmalı.");
    return hatalar;
  }

  const gorulenUrunler = new Set();

  govde.kalemler.forEach((kalem, indeks) => {
    const sira = `${indeks + 1}. kalem`;

    if (!kalem || typeof kalem !== "object") {
      hatalar.push(`${sira}: Geçerli bir ürün bilgisi gönderilmeli.`);
      return;
    }

    const urun = urunler.find((u) => u.id === kalem.urunId);
    if (!urun) {
      hatalar.push(`${sira}: Böyle bir ürün bulunamadı.`);
    } else {
      if (!urun.stokta) {
        hatalar.push(`${sira}: Bu ürün şu an stokta yok.`);
      }
      if (gorulenUrunler.has(kalem.urunId)) {
        hatalar.push(`${sira}: Aynı ürün siparişte birden fazla kez yer alamaz.`);
      } else {
        gorulenUrunler.add(kalem.urunId);
      }
    }

    if (!Number.isInteger(kalem.adet) || kalem.adet < 1 || kalem.adet > 10) {
      hatalar.push(`${sira}: Adet 1 ile 10 arasında bir tam sayı olmalı.`);
    }
  });

  return hatalar;
}
