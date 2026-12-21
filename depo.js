import { readFile, writeFile } from "node:fs/promises";

const URUNLER_DOSYASI = new URL("./urunler.json", import.meta.url);
const SIPARISLER_DOSYASI = new URL("./siparisler.json", import.meta.url);

export async function urunleriOku() {
  const metin = await readFile(URUNLER_DOSYASI, "utf-8");
  return JSON.parse(metin);
}

export async function urunleriYaz(urunler) {
  await writeFile(URUNLER_DOSYASI, JSON.stringify(urunler, null, 2), "utf-8");
}

export async function siparisleriOku() {
  const metin = await readFile(SIPARISLER_DOSYASI, "utf-8");
  return JSON.parse(metin);
}

export async function siparisleriYaz(siparisler) {
  await writeFile(SIPARISLER_DOSYASI, JSON.stringify(siparisler, null, 2), "utf-8");
}
