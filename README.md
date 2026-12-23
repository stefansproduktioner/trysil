# Trysil 2027 – Till fjälls!

Mobilanpassad statisk webbapp för GitHub Pages.

## Publicera på GitHub Pages
1. Skapa ett GitHub-repo, t.ex. `trysil-2027`.
2. Ladda upp alla filer och mappen `assets` i repots rot.
3. Öppna **Settings → Pages**.
4. Välj **Deploy from a branch**, branch `main`, folder `/ (root)` och spara.
5. När GitHub visar sidans URL kan den delas med resesällskapet.

## Innehåll
- Pistkarta med zoom och panorering.
- YouTube-spelare för Pinne For Landet (startar vid 2:17), med sidans origin angiven och en separat direktlänk som reserv om inbäddningen blockeras.
- Länkar till boende, Skiappen, webbkameror, Stabben och packlista.
- Väder för 4–9 januari 2027 via Open-Meteo. Prognos visas när datumen finns i vädertjänstens prognoshorisont.

Allt innehåll ligger i `index.html`, `styles.css` och `app.js`. Webbplatsen är publik om repot/sidan är publik. Länkar och väder kräver internet.


## Digitalt pist- och liftregister (första etappen)

`assets/trysil-network.json` innehåller ett strukturerat grundregister med 83 pistnummer, 30 liftposter och fem WC-områden som identifierats i 2026/27-kartan. Liftarnas namn, längder och höjdskillnader har lagts in från kartans liftförteckning. Källunderlag: [Trysil piste map 2026/27](https://res.cloudinary.com/ht4mr7djk/image/upload/v1796210382/App%20Assets/WeSki%20guides/trysil-piste-map-2026-27-image.pdf).

**Viktigt:** detta är inventeringsetappen, inte en färdig routbar graf. Pisternas exakta linjer, förgreningspunkter, liftarnas topp-/dalstationer och WC-symbolernas pixelpositioner är ännu inte georefererade/spårade. `graph.routingEnabled` är därför `false`. Appen får inte generera skidvägar förrän dessa relationer har spårats och kontrollerats.


## Digitalisering etapp 2 – GeoJSON-vektorkarta

`assets/trysil-network.geojson` innehåller de 176 pistlinjerna och 39 liftlinjerna från den uppladdade SkiMap/OpenStreetMap-baserade GeoJSON-filen, med koordinater, namn/referenser där källan har dem samt en preliminär endpoint-graf. Appen visar nu en separat vektorkarta av hela det digitaliserade linjeunderlaget.

Kvalitetskontrollen har identifierat möjliga pist-pist-korsningar som behöver granskas. En preliminär graf med ändpunktskopplingar har skapats, men flera komponenter är fortfarande åtskilda. Liftarnas färdriktning och exakta topp-/dalstationer kan inte säkert härledas ur den här GeoJSON-filen ensam. Därför är automatisk ruttberäkning fortfarande avstängd; appen ska inte föreslå osäkra eller omöjliga turer. WC-punkter ingår inte i GeoJSON-underlaget och behöver geokodas separat.

Källdata: SkiMap/OpenSkiMap och OpenStreetMap-bidragsgivare. Licens enligt källfilen: ODbL 1.0. Behåll attribution och licens vid vidarepublicering.


## Version 6
- Restored the two-run ski tour generator controls and the "Hitta hem!" interface.
- Added cabin and nearest-WC destination actions, plus piste number and top/bottom selection.
- These controls clearly indicate that route calculation remains disabled until real piste junctions, lift boarding/alighting points, and WC locations are verified.
- Replaced the train-themed footer with road-trip wording.


## Version 7 – Liftspel
- Removed the unfinished ski-tour generator and Hitta hem route finder.
- Added three offline games: Liftens skratt, Ja eller nej? (with score and explanations), and Vem i liften?
- Game content is bundled in app.js and does not require mobile coverage.
\n\n## Version 8 – Liftspel och textjusteringar\n- Ersatte skämtleken med 12 gåtor i Liftens kluringar.\n- Rättade ja/nej-frågan om vuxna människans 206 ben och uppdaterade två frågor för tydligare facit.\n- Tog bort den efterfrågade kartinstruktionen, SkiStar-länken och ordet FLAIR i huvudrubriken.\n

## Version 14 – Liftspel
- Lade till ett fjärde offline-spel: Norska ord – Vad betyder ordet?
- Innehåller samtliga 16 godkända norska ord med svenska flervalsalternativ, facit och poängräkning.
- Uppdaterade service worker-cacheversionen så att publicerade webbläsare hämtar den nya versionen.
