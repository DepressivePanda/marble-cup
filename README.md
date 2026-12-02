# 🏆 Marble Cup – závody kuliček

Souboj kuliček 8 hokejových národů (Kanada, USA, Rusko, Česko, Švédsko, Finsko, Slovensko, Švýcarsko)
na náhodně generované trati se skutečnou 2D fyzikou ([Matter.js](https://brm.io/matter-js/)).

Spustíš závod – a od té chvíle rozhoduje jen náhoda a fyzika.

**Hrát online:** https://depressivepanda.github.io/marble-cup/

**Hrát z počítače:** dvojklik na **`Marble Cup.bat`** (nebo přímo na `index.html`). Editor map: **`Editor map.bat`**.
Funguje to bez instalace a bez internetu.

## Funkce
- Procedurálně generovaná trať: klikaté rampy, plinko, vrtule, trychtýře, odrážeče, písty, mlýnky, houpačky, rozdvojky
- 5 map (Náhodná, Klikatice, Plinko údolí, Továrna, Chaos)
- Seed – stejný seed = přesně stejný závod (odkaz se dá sdílet, např. `?map=plinko&seed=puk-1234`)
- Živé pořadí, minimapa, kamera (čelo / celé pole / vybraný tým / volná)
- Šampionát s body 10-8-6-5-4-3-2-1 (ukládá se v prohlížeči)
- Zrychlení ½× – 4×

## 🛠 Editor map
Tlačítko **Editor map** v závodě (nebo `editor.html`):
- trať skládáš ze sekcí (Klikatice, Plinko, Vrtule, Trychtýř, … nebo 🎲 Náhodná), které se při každém závodě vylosují znovu,
- do **Vlastní sekce** kreslíš překážky ručně: rampy (táhnutím myší), kolíky, odrážeče, vrtule, křížové vrtule, houpačky,
- nástroj Posun přesouvá překážky i konce ramp, Guma maže, Ctrl+Z vrací zpět,
- mapy se ukládají automaticky v prohlížeči a objeví se v menu závodu jako ★,
- **🔗 Sdílet** zkopíruje odkaz, přes který si mapu zahraje kdokoli; **Export/Import** pracuje se soubory `.json`.

Poznámka: mapy uložené při spuštění z disku a mapy na online verzi jsou oddělené (každá adresa má vlastní úložiště) – přenášej je přes Export/Import nebo Sdílet.

## Pro vývoj
Zdrojáky jsou ES moduly v `src/`. Po každé úpravě spusť:

```
python build.py
```

který je sbalí do `dist/game.js` a `dist/editor.js` (ty načítají stránky, aby šlo spouštět dvojklikem).
Předdefinované mapy jsou v [`src/maps.js`](src/maps.js), překážky v [`src/track.js`](src/track.js),
týmy v [`src/teams.js`](src/teams.js). Matter.js je přibalený ve `vendor/`.

## Plány
- 3D varianta
- víc týmů a turnajový pavouk
