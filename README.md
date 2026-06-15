# SeeRPG Queue Overlay

[![Electron](https://img.shields.io/badge/Electron-42.x-47848F?logo=electron&logoColor=white)](https://www.electronjs.org/)
[![License](https://img.shields.io/badge/license-ISC-blue)](LICENSE)

**SeeRPG Queue Overlay** egy minimalista, mindig felül lévő (Always on Top) asztali overlay alkalmazás, amely élőben mutatja a SeeRPG FiveM szerver várólistájában elfoglalt aktuális helyezésedet. Az alkalmazás OCR (optikai karakterfelismerés) segítségével olvassa le a pozíciót a játék képernyőjéről, így **nem szükséges a logfájlok olvasása** vagy a játék módosítása.

---

## Funkciók

- **Élő queue pozíció** – automatikusan frissülő szám, amely a várólistában elfoglalt helyedet mutatja
- **Állapotjelzés** – az overlay jelzi, ha a FiveM nem fut, ha a queue-ban vagy, vagy ha már csatlakoztál a szerverre
- **Átlátszó, mindig felül lévő ablak** – nem zavarja a játékot, csak a fontos információt mutatja
- **Összecsukható mód** – kis méretre csukható, csak a pozíció számával
- **Pozíció választás** – az overlay a képernyő négy sarkába helyezhető
- **OCR gyakoriság állítása** – beállíthatod, milyen gyakran ellenőrizze a pozíciót (2-30 másodperc)
- **Áttetszőség állítása** – az overlay átlátszósága szabályozható (30-100%)
- **Felbontásfüggetlen** – a crop régió a FiveM ablak méretéhez arányosítva számolódik
- **GTA folyamat detektálás** – automatikusan felismeri, amikor a játék elindul, és "Csatlakozva" állapotra vált

---

## Követelmények

- **Windows** 10 vagy 11 (64 bites)
- **Node.js** 18.x vagy újabb
- **npm** 9.x vagy újabb
- **FiveM** telepítve és konfigurálva a SeeRPG szerverhez

---

## Telepítés

1. **Klónozd a repót:**
   ```bash
   git clone https://github.com/SzebelediZoltan/SeeRPG_Queue_Overlay.git
   cd SeeRPG_Queue_Overlay
   ```

2. **Telepítsd a függőségeket:**
   ```bash
   npm install
   ```

3. **Indítsd el:**
   ```bash
   npm start
   ```

---

## Használat

1. **Indítsd el az alkalmazást** a fenti paranccsal
2. **Indítsd el a FiveM-ot** és csatlakozz a SeeRPG szerverhez
3. Az overlay automatikusan felismeri a FiveM ablakot és elkezdi figyelni a queue pozíciót

### Állapotok

| Állapot | Megjelenés |
|---------|------------|
| FiveM nem fut | `Várakozás...` – halvány keret |
| Queue-ban | `Pozíció` + számod – normál keret |
| Játékban (GTA fut) | `Csatlakozva` – zöld keret, nincs szám |

### Gombok

| Gomb | Funkció |
|------|---------|
| `−` / `⊕` | Összecsuk / kibont |
| `⚙` | Beállítások megnyitása |
| `×` | Alkalmazás bezárása |

### Beállítások

A ⚙ gombra kattintva a következőket állíthatod:

- **Overlay pozíció** – a négy sarok egyike
- **OCR gyakoriság** – milyen gyakran ellenőrizze a pozíciót (2-30 mp)
- **Overlay áttetszőség** – 30-100%

A beállítások automatikusan mentődnek az alkalmazás újraindítása után is.

---

## Hogyan működik?

1. **Ablak detektálás** – a `node-screenshots` csomag segítségével az alkalmazás megkeresi a FiveM ablakot a futó Windows ablakok között
2. **Képernyőkép készítés** – közvetlenül a FiveM ablakról készít képernyőképet (Windows Desktop Duplication API-n keresztül)
3. **OCR feldolgozás** – a `tesseract.js` motor magyar nyelvű betöltéssel kivágja és felismeri a queue pozíciót a kép középső régiójából
4. **Pozíció kijelzés** – a felismert szám megjelenik az overlay ablakban
5. **Folyamat figyelés** – a `tasklist` segítségével ellenőrzi a `GTA5.exe` futását a "Csatlakozva" állapothoz

### Technológiai stack

- **Electron** – asztali alkalmazás keretrendszer
- **node-screenshots** – Windows DDA ablakrögzítés
- **tesseract.js** – OCR motor (magyar nyelvi betöltéssel)
- **CSS** – átlátszó, mindig felül lévő overlay design

---

## Fejlesztés

### Projekt struktúra

```
seerpg_queue_overlay/
├── main.js                # Electron főfolyamat
├── preload.js             # contextBridge – IPC kapcsolat
├── ocr-reader.js          # OCR motor (screenshot + Tesseract)
├── settings-store.js      # Beállítások perzisztálása
├── package.json
├── renderer/
│   ├── index.html         # Overlay UI
│   ├── styles.css         # Overlay design
│   ├── renderer.js        # Overlay logika
│   ├── settings.html      # Beállítások UI
│   ├── settings.js        # Beállítások logika
│   └── settings.css       # Beállítások design
└── README.md
```

---

## Licenc

[ISC](LICENSE)

---

*Készült a SeeRPG közösség számára.*
