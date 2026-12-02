# 🏆 Marble Cup – závody kuliček

Souboj kuliček 8 hokejových národů (Kanada, USA, Rusko, Česko, Švédsko, Finsko, Slovensko, Švýcarsko)
na náhodně generované trati se skutečnou 2D fyzikou ([Matter.js](https://brm.io/matter-js/)).

Spustíš závod – a od té chvíle rozhoduje jen náhoda a fyzika.

**Hrát online:** https://depressivepanda.github.io/marble-cup/

## Funkce
- Procedurálně generovaná trať: klikaté rampy, plinko, vrtule, trychtýře, odrážeče, písty, mlýnky, houpačky, rozdvojky
- 5 map (Náhodná, Klikatice, Plinko údolí, Továrna, Chaos)
- Seed – stejný seed = přesně stejný závod (odkaz se dá sdílet, např. `?map=plinko&seed=puk-1234`)
- Živé pořadí, minimapa, kamera (čelo / celé pole / vybraný tým / volná)
- Šampionát s body 10-8-6-5-4-3-2-1 (ukládá se v prohlížeči)
- Zrychlení ½× – 4×

## Vlastní mapy
Mapy se definují v [`src/maps.js`](src/maps.js) jako seznam segmentů. Nové typy překážek se přidávají
v [`src/track.js`](src/track.js) (funkce v objektu `SEGMENTS`). Týmy jsou v [`src/teams.js`](src/teams.js).

## Spuštění lokálně
Stačí jakýkoli statický server, např.:

```
python -m http.server 8765
```

a otevřít http://localhost:8765

## Plány
- 3D varianta
- editor map
- víc týmů a turnajový pavouk
