# 🏆 Marble Cup – závody kuliček

Souboj kuliček 8 hokejových národů (Kanada, USA, Rusko, Česko, Švédsko, Finsko, Slovensko, Švýcarsko)
na náhodně generované trati se skutečnou 2D fyzikou ([Matter.js](https://brm.io/matter-js/)).

Spustíš závod – a od té chvíle rozhoduje jen náhoda a fyzika.

**Hrát online:** https://depressivepanda.github.io/marble-cup/

**Hrát z počítače:** dvojklik na **`Marble Cup.bat`** (nebo přímo na `index.html`). Editor map: **`Editor map.bat`**.
Funguje to bez instalace a bez internetu.

## Funkce
- **15 různých překážek**: Klikatice, Plinko, Vrtule, Trychtýř, Pinball, Písty, Mlýnek, Houpačky,
  Rozdvojka (oklika × loterie), Kyvadla, Buben, Děravá patra, Výhybka (dlouhá × krátká), Tři cesty
  (zkratka × past × oklika) a Semafory
- **Etapy**: po každých 3 překážkách čekací fronta – kuličky se seřadí, otevře se podlaha a všechny vyrazí naráz
- Zkratky, slepé cesty a pasti – předjíždění a zázraky z posledního místa až do cíle
- Mapy: 🏆 Velká cena (všech 15 překážek, každá jednou), ⚡ Sprint, 🎲 Náhodná, 🔀 Zkratky a pasti, 🏭 Továrna, 🔥 Chaos
- Živé pořadí vlevo, které se v reálném čase přeskupuje (▲▼), komentář a bannery (vedení, fronta, hromadný start, cíl, fotofiniš)
- Zpomalovačka při těsném souboji před cílem, velké kuličky s vlajkou a zkratkou země
- Seed – stejný seed = přesně stejný závod (např. `?map=cup&seed=puk-1234`)
- Minimapa, kamera (čelo / celé pole / vybraný tým / volná), šampionát s body 10-8-6-5-4-3-2-1
- Rychlost ½× – 4×

## 🛠 Editor map
Tlačítko **Editor map** v závodě (nebo `editor.html`):
- trať skládáš ze sekcí (všech 15 překážek, ⏸ Fronta, nebo 🎲 Náhodná), které se při každém závodě vylosují znovu,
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
