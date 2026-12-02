# 🏆 Marble Cup – závody kuliček

Souboj kuliček 8 hokejových národů (Kanada, USA, Rusko, Česko, Švédsko, Finsko, Slovensko, Švýcarsko)
na náhodně generované trati se skutečnou 2D fyzikou ([Matter.js](https://brm.io/matter-js/)).

Spustíš závod – a od té chvíle rozhoduje jen náhoda a fyzika.

**Hrát online:** https://depressivepanda.github.io/marble-cup/

**Hrát z počítače:** dvojklik na **`Marble Cup.bat`** (nebo přímo na `index.html`). Editor map: **`Editor map.bat`**. Svět kuliček: **`Svet kulicek.bat`**.
Funguje to bez instalace a bez internetu.

## Funkce
- **21 různých překážek**: Klikatice, Plinko, Vrtule, Trychtýř, Pinball, Písty, Mlýnek, Houpačky,
  Rozdvojka (oklika × loterie), Kyvadla, Buben, Děravá patra, Výhybka (dlouhá × krátká), Tři cesty
  (zkratka × past × oklika), Semafory, **Síto** (malé kuličky projedou nízkým tunelem, velké jedou oklikou)
  a **Váha** (plošina se propadne jen pod těžkou kuličkou – do zkratky, nebo do pasti), **Válce** (poháněné válce,
  mezerami propadnou malé kuličky), **Plácačky** (pinballové páky odpalují kuličky zpět), **Větrníky** (boční vítr,
  lehké a velké kuličky odfoukne do kapsy) a **Magnet** (elektromagnet v intervalech přitahuje a drží kuličky)
- **Etapy s frontami**: každá fronta má jiné pravidlo startu – čeká se 3–8 s, na N-tou kuličku, „2. kulička → 3 s“,
  nebo „min. 4 s a 3 kuličky“. Na všechny se nečeká. Pak se brána zvedne a kuličky se vykutálí v pořadí,
  nebo je **dělo** vystřelí jednu po druhé
- **Tajné prvky** (vzácné, ale v každém závodě možné): poklopy s otazníkem na rampách – **tajná chodba**
  (kulička propadne až do další fronty), nebo **past** (kulička stojí v kleci 8–12 s). Plus zrychlovače.
- Grafika: předkreslená trať se stíny a lesky, neonové odrážeče, výstražné pruhy, skleněné kuličky se září,
  jiskry při nárazech, kouř z děla, konfety v cíli
- Zkratky, slepé cesty a pasti – předjíždění a zázraky z posledního místa až do cíle
- Mapy: 🏆 Velká cena (18 překážek, každá jednou), ⚡ Sprint, 🎲 Náhodná, 🔀 Zkratky a pasti, 🏭 Továrna, 🔥 Chaos
- Živé pořadí vlevo, které se v reálném čase přeskupuje (▲▼), komentář a bannery (vedení, fronta, hromadný start, cíl, fotofiniš)
- Zpomalovačka při těsném souboji před cílem, velké kuličky s vlajkou a zkratkou země
- Seed – stejný seed = přesně stejný závod (např. `?map=cup&seed=puk-1234`)
- Minimapa, kamera (čelo / celé pole / vybraný tým / volná), šampionát s body 10-8-6-5-4-3-2-1
- Rychlost ½× – 4×

## 🌍 Svět kuliček
Stránka `world.html` (tlačítko **🌍 Svět kuliček**) – kuličky jako lidé:
- každá má jméno, národnost, vzhled, **velikost, váhu, pružnost**, 6 vlastností (rychlost, zrychlení, výdrž, technika,
  souboje, psychika), povahu a oblíbenou překážku; vlastnosti jsou vyvážené (velká/těžká = rychlejší a silnější v soubojích,
  ale horší zrychlení a technika, a neprojede Sítem),
- kulička žije ~8 let (desetina lidského života), 1 její rok = 3 sezóny po 100 dnech; každý den se rodí a umírají,
  potomci dědí geny i vzhled rodičů,
- v dětství jsou obrovské rozdíly (kdo dřív dozraje, vyhrává), v dospělosti se vlastnosti srovnají; občas se narodí zázračné dítě,
- **43 zemí** s počtem obyvatel a sportovní kulturou: kolik kuliček v zemi závodí, závisí na obou, a kultura navíc
  zlepšuje trénink – velké sportovní země (USA, Německo, Itálie, Británie…) vychovávají nejvíc hvězd, malé sportovní
  země (Česko, Švýcarsko, Island…) překvapují; občas vyroste šampion i v exotické zemi a největší talenty ze slabých
  zemí odcházejí do zahraničních akademií,
- **Žáci → Dorost → profesionální okruh jednotlivců** (jako tenis, žádné týmy): **světový žebříček** (body za poslední
  sezónu, týdenní aktualizace), každý týden **Grand Slam / Masters / Série 500 a 250** + Challengery a Futures pro
  níže postavené, na konci sezóny **Turnaj mistrů** 8 nejlepších; každý velký turnaj má své typické překážky
  a domácí kuličky mají podporu publika,
- **ženy mají vlastní okruh** a vlastní žebříček; jako u lidí jsou v průměru menší, lehčí a ve fyzických vlastnostech
  pomalejší; žáci jezdí společně, od dorostu zvlášť,
- za zemi se jezdí jen **olympiáda** (jednou za rok kuliček, max. 2 za zemi) a **smíšená štafeta národů**
  (2 muži + 2 ženy, předávka ve frontách – i naživo ve fyzice),
- záložka **Země**: obyvatelé, sportovní kultura, profíci, top 100, grandslamy, olympijské medaile, týdny jedničkou,
- zprávy, životní příběh každé kuličky, statistiky po sezónách, historie, rekordy, rodokmen,
- závody se počítají na pozadí; **kterýkoli dnešní závod si pustíš naživo ve fyzice** (s velikostí, váhou a výkonem kuliček)
  a jeho skutečný výsledek se zapíše do světa.

- **Rodiny a genetika:** muži i ženy, svatby (úspěšní si berou úspěšné), děti jen v párech. Dítě dědí od rodičů
  talent, velikost, váhu, povahu i průběh kariéry – vznikají sportovní dynastie (Rekordy → Nejslavnější rodiny).
- **Jména** jsou náhodná podle země, ženy mají ženský tvar příjmení. Velké talenty občas dostanou easter egg:
  příjmení legendy (Messi, Bryant, Brady, Jágr…), jazykový vtípek (Hulmiho Ukolen, Justin Case…) nebo je rodiče
  pojmenují po legendě (LeBron, Serena…). Čím větší potenciál, tím větší šance.
- Při založení se nasimuluje **historie 0–100 let** (výchozí 30 let ≈ 90 sezón, ~5 000 kuliček, desítky tisíc závodů).

Svět se ukládá v prohlížeči (IndexedDB). Svět ze starší verze (s ligami a stájemi) se nenačte – stačí založit nový.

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
