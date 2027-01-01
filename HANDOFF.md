# MI-games · Handoff

- **Datums:** 2027-01-01
- **Izpildītājs:** Antigravity
- **Projekta mape:** `D:\Projects\MI-games`
- **GitHub repo:** `https://github.com/magnificolv/MI-games`
- **GitHub Pages URL:** `https://magnificolv.github.io/MI-games/`
- **Avota projekts (lokālā pults):** `D:\Projects\ai-spelu-pults`

## Arhitektūra un funkcijas

- 100% statiska GitHub Pages vietne (`index.html`, `style.css`, `app.js`, `.nojekyll`, `data/catalog.json`, `covers/`, `icons/`).
- **⭐ Mag Favorites** — ielādējas no `data/catalog.json` ar visiem Magnifico ekrānuzņēmumiem, kolekcijām/plauktiem un piezīmēm.
- **❤️ Mani favorīti** — atsevišķs apmeklētāja personīgais saraksts pārlūka `localStorage` (var sirsniņot Mag spēles, pievienot savas spēles ar ekrānuzņēmumiem, eksportēt/importēt JSON). Magnifico atjauninājumi to nepārraksta.
- **⚡ Optimizēt PC** — interaktīvs čeklists ar 1-klikšķa kopēšanas rindām Chrome flagiem (`chrome://settings/system`, `#use-angle`, `#enable-gpu-rasterization`, `#ignore-gpu-blocklist`, `ms-settings:display-advancedgraphics`), pārlūku salīdzinājumu, NVIDIA Control Panel padomiem un tīrā Chrome profila komandu.
- **Sinhronizācija:** `node sync-from-pults.cjs` lasa `D:\Projects\ai-spelu-pults\data\library.json`, iztīra izsekošanas parametrus (`utm_*`, `twclid`, `ad_id`), pārkopē aktīvos WebP ekrānuzņēmumus un ikonas, un atjauno `data/catalog.json`. `publish.ps1` / `Publicet-MI-games.bat` sinhronizē un `git push` uz `main`.
