# 🏆 Marble Cup – závody kuliček

Souboj kuliček 8 hokejových národů (Kanada, USA, Rusko, Česko, Švédsko, Finsko, Slovensko, Švýcarsko)
na náhodně generované trati se skutečnou 2D fyzikou ([Matter.js](https://brm.io/matter-js/)).

Spustíš závod – a od té chvíle rozhoduje jen náhoda a fyzika.

**Hrát online:** https://depressivepanda.github.io/marble-cup/

**Hrát z počítače:** dvojklik na **`Marble Cup.bat`** (nebo přímo na `index.html`). Editor map: **`Editor map.bat`**. Svět kuliček: **`Svet kulicek.bat`**.
Funguje to bez instalace a bez internetu.

## Funkce
- **5 kouzelných světů** ve stylu pinballových automatů z herny: 🌌 **Vesmír**, 🍄 **Kouzelný les**, 🐚 **Podmořská říše**,
  🌋 **Dračí sopka** a ❄ **Ledové království**. Každý svět má vlastní pozadí (mlhoviny a padající hvězdy, světlušky a
  paprsky světla, ryby a chaluhy, žhavé uhlíky, polární záře a sníh), neonové hrany drah, běžící světla, ozdobné
  odrážeče (planety, muchomůrky, sasanky, dračí vejce, sněhové koule), vlastní výběr překážek i názvy úseků.
  Svět se vybírá mapou nebo volbou **Prostředí** (jinak náhodně podle seedu); i v lize má každá trať svůj svět.
- **Kouzelné prvky**: **Černá díra / vír** (vtáhne kuličku, nechá ji kroužit a vyplivne o kus níž), **Portály**
  (kouzelné brány na rampách se v intervalech otevírají – kulička propadne do skleněného bočního tunelu,
  projede podél kraje dráhy a vypadne z ozdobného chrliče o 2–3 patra níž), **Oběžnice** (planety kroužící
  kolem slunce odpalují kuličky), **Krystalové terče** (rozbitné terče v mezeře podlahy – po pár zásazích se rozbijí,
  pak dorostou) a **Gejzíry** (průduchy vystřelí kuličky vzhůru)
- **Pinballové body**: za odrážeče, planety, portály, gejzíry, rozbité krystaly a černé díry. Na konci **🎯 Cena za styl**
  pro kuličku s nejvíc body (na pořadí závodu nemají vliv)
- **21 klasických překážek**: Klikatice, Plinko, Vrtule, Trychtýř, Pinball, Písty, Mlýnek, Houpačky,
  Rozdvojka (oklika × loterie), Kyvadla, Buben, Děravá patra, Výhybka (dlouhá × krátká), Tři cesty
  (zkratka × past × oklika), Semafory, **Síto** (malé kuličky projedou nízkým tunelem, velké jedou oklikou)
  a **Váha** (plošina se propadne jen pod těžkou kuličkou – do zkratky, nebo do pasti), **Válce** (poháněné válce,
  mezerami propadnou malé kuličky), **Plácačky** (pinballové páky odpalují kuličky zpět), **Větrníky** (boční vítr,
  lehké a velké kuličky odfoukne do kapsy) a **Magnet** (elektromagnet v intervalech přitahuje a drží kuličky)
- **Kvalifikace a startovní rošt**: před každým závodem jede každá kulička po **stejné trati jako v závodě**
  (první etapa, nejvýš 4 úseky, cíl kvalifikace před první frontou; bez tajných chodeb a pastí). Ve výchozím stavu se
  kvalifikace jen rychle **nasimuluje** (všechny kuličky naráz jako „duchové", kteří se nedotknou) a ukáže se startovní
  rošt. Zaškrtnutím **sledovat kvalifikaci** se dají jízdy sledovat jedna po druhé (⏩ zbytek přeskočit)
- **Startovní světla a start**: 5 červených se rozsvítí a po náhodné pauze zhasnou – výstřel startovní pistole.
  Kuličky stojí v řadě **za sebou na dlouhé startovní plošině** přes celou šířku (čísla pozic), z ní se najíždí
  do bludiště. Odvážné riskují: zezadu se po výstřelu pokusí o **🦘 skok přes pole** – obloukem přeletí 3–8 soupeřek
  a přistanou před nimi. Když se skok **ulije** nebo kulička vyrazí **před zhasnutím**, putuje do **🔧 boxu** –
  garáže s markýzou nad začátkem plošiny – a až celé pole odjede, pružinová rampa ji vyhodí na plošinu jako
  poslední. Zkušenost (odjeté závody ve Světě kuliček) chyby výrazně snižuje
- **⭐ Oblíbení jezdci**: hvězdičkou v pořadí si přidáš oblíbené (v pořadí vlevo je celé jméno, pod ním procenta a posun); panel vpravo nahoře (spolu s kamerou) je přepíná jedním klikem. Oblíbení mají zlatý řádek v pořadí i ve výsledcích (s hvězdičkou a souhrnem „Tvoji oblíbení"), na trati zlatou jmenovku a prstenec
- **Bodování ve výsledcích** odpovídá tomu, co se opravdu zapíše: v Marble Cupu šampionát 10-8-6-5-4-3-2-1 (🎯 pinballové body jsou jen Cena za styl), v živém přenosu ze Světa kuliček liga 25-20-16…, žáci a dorost 10-8-6…, v poháru „✅ postup / vypadává" a ve finále medaile
- **🦘 Skoky s boostem**: zhruba jednou za 5 s se kulička valící se po rampě odrazí a vystřelí dopředu (obláček, jiskry a zářivá stopa; silnější zrychlení = silnější a častější boost)
- **Plynulé dráhy bez kapes**: každá rampa, která vychází ze stěny, má u stěny oblouk místo ostrého rohu (kuličky se v něm otočí a nehromadí se); širší vstupy do serpentiny a věže, širší mezery na konci děravých pater, padací terče kuličku po sražení pustí dál bez odrazu, gejzír fouká šikmo dopředu jen do volné výšky. Kulička stojící natlačená v hloučku dostane po ~2 s malé šťouchnutí a šťouchání zaseknuté kuličky postupně sílí – otestováno na desítkách závodů s 16 kuličkami
- **Kuličky sebou neprocházejí**: víc iterací řešení kontaktů a do trubky vjede kulička, až když je ústí volné
- **Vyrovnané velikosti**: velká kulička má menší odpor, silnější tah a vyšší strop rychlosti (setrvačnost), malá zase projede zkratkami – měřeno na desítkách závodů
- **Plynulé výjezdy**: z loopingu a stočené tuby kulička dosedne na výjezdovou lávku (chromové hrdlo / konce kolejnic se šipkami) a kutálí se dál; looping má chromovou nálevku na vjezdu, podsvícenou desku se vzpěrami a tlusté kolejnice s hloubkou
- **Realistická jízda v tubách**: plynulý vjezd i výjezd s hybností, kulička se kutálí po směru, je tónovaná za sklem a při rychlé jízdě za ní zůstávají šmouhy; ve stočené tubě jede vzadu za předními závity (menší a ztlumená), na loopingu jiskří o kolejnice
- **Hezčí klasické překážky**: mlýnky s rozmazáním pohybu, LED na koncích a náboji se šroubem, mlýnské kolo s obručí a loukotěmi, lávky na stojanu s ukazatelem náklonu, kyvadla jako ocelové demoliční koule na řetězu se závěsem a stopou, plácačky jako skutečné pinballové páky (zúžené, červená guma, zlatý čep, při úderu svítí)
  nebo klávesami 1–9 (0 = čelo závodu). Volba **od startu** – kamera sleduje prvního oblíbeného hned od světel
- **🎵 Hudba**: chytlavá generovaná smyčka (Web Audio, žádné soubory) – klidnější v kvalifikaci, napětí na roštu,
  pípání světel, plná kapela v závodě, rychlejší finále a fanfára pro vítěze. Vypíná se tlačítkem v liště
- Výsledky a startovní rošt jsou kompaktní – tlačítko **Pokračovat** je vždy vidět bez scrollování (Enter ho stiskne).
  Poslední kulička v cíli dopadne normálně až dolů do jámy
- **Plynulé úseky** mezi překážkami, aby kuličky déle zůstaly v záběru: **Serpentina** (skleněná trubka jen pro jednu
  kuličku – jede se za sebou jako vláček), **Spirálová věž** (úzká vysoká serpentina, kamera se přiblíží) a
  **Akvárium** (kuličky pomalu klesají vodou s bublinkami, těžké a malé rychleji). Trať je tak různě široká
- Pády mají strop rychlosti (kuličky nepadají střemhlav) a pořadí se počítá z vyhlazené pozice, takže se nemění
  zběsile každou vteřinu
- **Etapy s frontami**: fronty čekají na čím dál méně kuliček – při 16 kuličkách a 3 frontách na 12, pak na 8, pak na 4
  (při 8 kuličkách 6 → 4 → 2), potom ještě 2–4 s odpočet. Fronta je skleněný žlab s běžícími světly, semaforem na bráně
  a cedulí jako ze zadního skla pinballu (žárovky po obvodu, svítící počet kuliček). Kuličky pak pouští **brána**
  (vykutálí se všechny), **po jedné** (rychle jednu za druhou) nebo je **dělo** vystřelí jednu po druhé. Za bránou
  (kromě děla) vjedou do **stočené skleněné tuby** – šroubovice je sveze dolů a vypustí zpátky do trati
- **Pinballové prvky**: **🎢 Looping** (drátěná rampa s chromovými kolejnicemi a smyčkou – z kopce zrychluje,
  do smyčky zpomaluje), **🎯 Pinballové jamky** (kulička zapadne pod svítící kupoli, světla se roztočí a páka ji
  vykopne obloukem dál) a **🎳 Padací terče** (banky tří terčů na rampách – náraz terč srazí do rampy, sražená
  banka zabliká „BANKA!" a po chvíli se zase zvedne)
- **Živější mechanika**: posuvné plošiny mají vozík na kolejnici, hydraulický válec od stěny, výstražné LED
  a skříň s kontrolkou; semafory mají u stěny skutečný semafor (červená / oranžová / zelená) a LED na dvířkách;
  klec pasti padá shora na řetězu s odskokem a prachem, svítí na ni výstražný kužel a na konci se zase zvedne
- **Tajné prvky** (vzácné, ale v každém závodě možné): poklopy s otazníkem na rampách – **tajná chodba**
  (poklop se otevře, kulička propadne do skrytého bočního tunelu a vypadne o kus níž – nikdy přes frontu ani do cíle),
  **pinballová past** (pružina kuličku natáhne a vystřelí skleněnou trubkou zpátky nahoru o pár pater – nikdy před
  předchozí frontu), nebo **past** (kulička stojí v 3D kleci s blikajícím světlem 8–12 s). Plus svítící šipky zrychlovačů.
- **3D vzhled**: všechny rampy, stěny i překážky mají plastický bok, zkosené lesklé hrany a stín na podkladu dráhy.
  Tunely jsou skleněné trubky s kovovými kroužky a proudícími světélky; chrliče, ze kterých kuličky vypadávají,
  se liší podle světa (vesmírný prstenec, dřevěný kmen s houbou, lastura, dračí rohy, rampouchy)
- Grafika: pozadí plynule mění barvu podle úseku, polární záře, chromové trubky, voda s vlnkami a bublinami,
  barevná záře pod kuličkami, předkreslená trať se stíny a lesky, neonové odrážeče, výstražné pruhy, skleněné kuličky se září,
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
- kulička žije ~8 let (desetina lidského života), 1 její rok = 10 sezón po 100 dnech, takže **1 sezóna ≈ 1 lidský rok**; každý den se rodí a umírají,
- talentovaný dorost smí do kvalifikace **už od 14 let** (když má výkonnost aspoň jako lepší polovina kvalifikace) – zázračné dítě může být v 15 v 5. lize a kolem 19–20 v 1. lize; v ligách jsou proto hodně rozházené věky (zhruba 19–42),
- **konce kariér** jsou v ligách vzácné: z jedné ligy za sezónu většinou nikdo nebo jedna kulička, výjimečně dvě; po vrcholu (náhodně zhruba mezi 30 a 38 lety, s výjimkami) forma znatelně klesá, takže stárnoucí hvězdy postupně sestupují,
  potomci dědí geny i vzhled rodičů,
- v dětství jsou obrovské rozdíly (kdo dřív dozraje, vyhrává), v dospělosti se vlastnosti srovnají; občas se narodí zázračné dítě,
- **43 zemí** s počtem obyvatel a sportovní kulturou: kolik kuliček v zemi závodí, závisí na obou, a kultura navíc
  zlepšuje trénink – velké sportovní země (USA, Německo, Itálie, Británie…) vychovávají nejvíc hvězd, malé sportovní
  země (Česko, Švýcarsko, Island…) překvapují; občas vyroste šampion i v exotické zemi a největší talenty ze slabých
  zemí odcházejí do zahraničních akademií,
- **Historie od roku 1915**: svět začíná jedinou ligou o 8 kuličkách a roste jako skutečné soutěže –
  1921 10 míst, 1927 12, 1932 dvě ligy, 1940 po 14, 1948 tři ligy, 1956 po 16, 1964 čtyři a od 1975 **pět lig po 16**.
  Světový pohár se jezdí od 1925, olympiáda od 1928, štafeta národů od 1950. Při založení si vybereš, do kterého roku
  se má historie odsimulovat (žádná / 1930 / 1950 / 1975 / 2000 / 2026),
- **Žáci → Dorost → profesionální ligy jednotlivců** (žádné týmy) a pod nimi amatérská **kvalifikace**: **okresní
  přebory** → **krajské přebory** → **republikové finále**, odkud nejlepší postoupí do nejnižší ligy. Sezóna má 20 kol
  (každý 5. den), body 25-20-16-13-11-10-…-1-0; vítěz 1. ligy je **mistr**. Mezi ligami postupují a sestupují 2–3
  kuličky (podle velikosti lig), z nejnižší ligy padá spodní polovina do kvalifikace. Vždy jen o jednu úroveň – kdo
  spadne, jezdí příští sezónu opravdu níž. Konce kariér se vyhodnotí před postupy,
- **mladí profíci**: výjimečný talent může mezi profesionály už ve 14 letech, úplný zázrak ve 13 (vzácné),
- **rychlá simulace = jako závod**: statistický model je kalibrovaný na fyzikální závod – lepší kulička vyhrává častěji,
  ale ne pořád (kulička o 30 bodů lepší než zbytek pole dojede v průměru kolem 5. místa a vyhraje zhruba každý čtvrtý
  závod), takže mezi „Další kolo“ a sledováním naživo není rozdíl. Ve fyzice má výkonnější kulička o pár procent
  silnější „gravitaci“ a menší odpor vzduchu, únava podle výdrže,
- **📚 Archiv a statistiky**: prohlížeč všech sezón (rok, muži/ženy, liga, poháry, kvalifikace), **tabulka po
  libovolném kole** (posuvník a čísla kol) s pohybem ▲▼, výsledkem kola, průměrným umístěním a ztrátou, **graf vývoje
  pořadí** (zaškrtnuté a oblíbené kuličky) a mřížka umístění po kolech; každé kolo i závod se dá rozkliknout.
  Ligy a poháry zůstávají v archivu napořád, kvalifikace letos a loni. Roky v Historii otevírají archiv,
- **★ oblíbené kuličky**: hvězdičkou v kterékoli tabulce (přehled, ligy, dnes, kuličky, profil); na Přehledu panel
  „Moji oblíbení" s body, pořadím, ztrátou na vedoucího i na kuličku před sebou, odstupem mezi oblíbenými, zónou
  postupu/sestupu, formou a posledním závodem. V živém přenosu jsou zvýraznění i na trati,
- **výsledky odsimulovaných závodů**: v záložce Dnes se po simulaci ukáže výsledek posledního kola (zisk bodů, body
  v tabulce, oblíbení zvýraznění); kliknutím na kterýkoli výsledek se otevře celé pořadí s časy,
- uprostřed sezóny **Světový pohár** – vyřazovací rozjížďky pro všechny ligy + 16 nejlepších z kvalifikace
  (senzace z nižších lig jsou možné),
- **ženy mají vlastní ligy**; jako u lidí jsou v průměru menší, lehčí a ve fyzických vlastnostech
  pomalejší; žáci jezdí společně, od dorostu zvlášť,
- za zemi se jezdí jen **olympiáda** (jednou za 4 sezóny, max. 2 za zemi) a **smíšená štafeta národů**
  (2 muži + 2 ženy, předávka ve frontách – i naživo ve fyzice),
- **sledovat můžeš jen to, co tě zajímá**: záložka Dnešní závody má výběr 1. liga / 2. liga / … / Poháry / Mládež
  a muži / ženy; tlačítko **⏩ Další kolo** přeskočí rovnou na další ligové kolo,
- záložka **Země**: obyvatelé, sportovní kultura, kuličky v 1. lize, mistři 1. ligy, výhry, poháry, olympijské medaile,
- zprávy, životní příběh každé kuličky, statistiky po sezónách, historie, rekordy, rodokmen,
- závody se počítají na pozadí; **kterýkoli dnešní závod si pustíš naživo ve fyzice** (i celé ligové kolo s 16 kuličkami; s velikostí, váhou a výkonem kuliček)
  a jeho skutečný výsledek se zapíše do světa.

- **Rodiny a genetika:** muži i ženy, svatby (úspěšní si berou úspěšné), děti jen v párech. Dítě dědí od rodičů
  talent, velikost, váhu, povahu i průběh kariéry – vznikají sportovní dynastie (Rekordy → Nejslavnější rodiny).
- **Jména sedí k zemi**: skutečná křestní jména a běžná příjmení dané země (Novák, Dvořák, Kim, Rossi…), občas doplněná
  vygenerovaným příjmením. Svatby jsou skoro vždy doma; dítě ze smíšeného páru vyrůstající v zemi matky většinou dostane
  tamní příjmení – cizí jméno v zemi je vzácný přistěhovalec, ne pravidlo.
- **Česká škola**: Česko má málo kuliček, ale skvělou školu – zhruba každých 5 let vychová mimořádný talent, který je
  už ve 14–16 letech na úrovni 1.–3. ligy.
- **Jména** jsou náhodná podle země, ženy mají ženský tvar příjmení. Velké talenty občas dostanou easter egg:
  příjmení legendy (Messi, Bryant, Brady, Jágr…), jazykový vtípek (Hulmiho Ukolen, Justin Case…) nebo je rodiče
  pojmenují po legendě (LeBron, Serena…). Čím větší potenciál, tím větší šance.
- V živém přenosu ligového kola: rychlá volba **Sledovat místo 1.–4.** (kamera drží toho, kdo je právě na daném místě; Shift+1–4) a panel **„tabulka – kdyby teď dojeli“**: body před závodem + aktuální zisk, posun v tabulce, kolik chybí na titul, postup či záchranu a kdy je o mistrovi rozhodnuto.

Svět se ukládá v prohlížeči (IndexedDB). Svět ze starší verze (tenisový okruh) se nenačte – stačí založit nový.

## 🛤 Velký svah (nová trať, ve vývoji)
První trať nové generace **bez omezení šířky**: trať se posouvá do stran (svět má přes 4 000 px), **kamera jede za kuličkami i vodorovně** a stěny se posouvají s tratí. Úseky spojují **dlouhé přejezdy** – mírný svah do strany v kanálu se stropem. Místo padání svisle dolů se jezdí po **dlouhých mírných svazích**, na konci
každého svahu kuličku **obloukem otočí** dolů a zpátky na další svah (jako skutečná kuličková dráha), jeden svah je
„schodovitý" (střídá prudší a mírnější kousky). **Rozcestí** posílá kuličky výhybkou (flip-flop, přehodí se po každé
kuličce) na 2–3 trasy: **ZKRATKA** (prudké rampy a pinballové odrážeče), **VLNOVKA** a **SERPENTINA** (víc otoček).
Pořadí se na trasách počítá podle ujeté dráhy, ne jen podle výšky.

**Dlouhé přejezdy (v2):** přejezdy mají ~4 600 px (svět je široký přes 10 000 px). Na začátku přejezdu je **klapka na pantu**,
která kuličky střídavě posílá na **dvě dráhy nad sebou**: horní **❄ LED** (mírný sklon, klouže a zrychluje jen směrem
z kopce, ale jsou na ní závory) a dolní **⏳ PÍSEK** (prudší, ale brzdí). Obě se slévají do společné rampy s **kladivy**
(kyvadla, která kuličky šťouchnou) a závorou. Svahy mají kromě obyčejných kolejí i ledovou a písečnou kolej a kladiva.
Koleje a oblouky se kreslí jako **jeden plynulý kus** (oblouk navazuje na kolej bez švů, 3D boky, lesk, zrnka písku, odlesky ledu).
Na dlouhých tratích se limit pro dojetí po vítězi prodlužuje (45 % vítězova času, min. 60 s).

**v3 – inteligence, rovinka, pixel art, C64:**
- **Startovní rovinka:** z roštu kuličky sjedou rovnou na dlouhou mírnou rovinku (rozjezd, ⚙ mlýnek, 〰 vlnky,
  kladiva, závora, strop) – nic nepadá svisle dolů ani skrz stěny.
- **Inteligence kuliček:** kulička čte trať před sebou – před zavřenou závorou nebo kladivem přibrzdí (**!**), když je
  volno, vyrazí (**»**), před ostrou otočkou ubere, z protisměru se po reakční době vrátí po směru trati (**↻**),
  pomalejší soupeřku přeskočí (**⤴**) a vedle soupeřky svádí souboje (**⚔**, komentátor je hlásí). V písku drží
  rychlost a na ledu líp využije skluz. Rozhoduje *postřeh* (zrychlení, rychlost), *zkušenost* (odjeté závody)
  a *znalost trati* – každý další stejný typ úseku v závodě zná kulička o kus líp. Odvážné kuličky se víc strkají.
- **Výhybky** se přehazují vahou kuliček i samy (motorek každých ~2,5–7 s).
- **Mlýnek:** pomalu se točící kolo s lopatkami nad kolejí – rychlé kuličky zdrží, nikoho nezasekne (rovinka a svahy).
- **Pixel art:** podklad tratě je pixelový (Bayerův dithering, cihly, pixelové hvězdy/listí/bubliny podle prostředí),
  led a písek mají pixelové krystalky, zrnka a duny.
- **Hudba ve stylu C64 (SID):** pulzní vlny s vibratem, rychlá arpeggia akordů, oktávová basa, šumové bicí a „bitcrush".

### v4 – 50 tratí světa, témata, férové dráhy a klidnější fyzika
- **50 tratí** (Velký svah + 49 nových) ve 13 prostředích: 🏛 Starověký Řím, 🏺 Egypt, 🌴 Prales, 🏜 Poušť, 🌊 Vodní svět,
  ⛏ Zlatý důl, 🌸 Japonská zahrada, 🏰 Středověký hrad, 🌌 Vesmír, 🍄 Kouzelný les, 🐚 Podmořská říše, 🌋 Dračí sopka, ❄ Ledové království.
- Každá trať má **pevnou podobu** (stejná při každém závodě) a délku: sprint (~45 s), střední (~85 s), dlouhá (~2 min), maraton (~2,5 min).
- **Ligy:** každá liga má 4 tratě napevno (jedou se každou sezónu ve stejných kolech), dalších 16 kol se střídá z 30 tratí.
  Kvalifikace jezdí sprinty a střední tratě, mládež sprinty, poháry dlouhé tratě a finále maratony.
- **Znalost trati:** kulička si pamatuje, kolikrát kterou trať jela (1× ≈ 25 %, 3× ≈ 50 %, 9× ≈ 75 %). Kdo trať zná, reaguje dřív
  a líp (fyzika) a ve simulaci je o kus rychlejší – kuličky, které zůstanou v lize, mají na jejích tratích výhodu.
- **Nové prvky na kolejích** podle prostředí: 🚪 lítačky (lehké klapky na čepu, kulička je odstrčí), ▣ vyskakovací kameny,
  ≋ proud (akvadukt, řeka, dopravník – mírně postrkuje), ⚒ kladiva, ⚙ mlýnky, ⛔ závory. Názvy podle prostředí
  (gladiátorský cep, kvádry pyramidy, kmen na liáně, kotva, krumpáč, padací mříž…).
- **Skok přes propast:** horní dráha má mezery s můstkem – rychlé kuličky přeskočí, pomalé spadnou do písku pod ní.
- **Férové přejezdy:** led je čistá rychlejší předjížděcí dráha (bez závor a dveří), písek pomalejší, rozdíl jen pár sekund.
- **Závory** jsou zavřené kratší dobu a nikdy nesjedou na kuličku pod sebou – nikoho nezaseknou.
- **Klidnější fyzika:** zásahy inteligence jsou jen zlomky gravitace (žádná trhnutí), skoky jsou malé (zhruba do poloviny
  průměru kuličky) a méně časté, souboje jen lehké opření, skok přes pole na startu je kratší.
- **Pixel art podle prostředí:** mramorové kvádry, pískovec, listí, duny, vlny, skála, šódži + pixelové motivy (sloupy,
  pyramidy, palmy, kaktusy, ryby, krumpáče, torii, věže) a animované pozadí (prach, okvětní lístky, jiskry, lucerny).

## 🧩 Stavebnice tratí (editor dílků)
Tlačítko **Editor map** v závodě (nebo `editor.html`):
- **Vlevo nabídka dílků s náhledy.** Klik = dílek se připojí na konec trati (nebo za vybraný dílek), nebo ho **přetáhni**
  na trať – vloží se do nejbližšího spoje. Dílky na sebe vždy přesně navazují.
- **Dráhy:** Rovinka, Vlnky, Svah, Otočka, Schody, Skok, Rozdvojení (led / písek), Šachta s kolíky, Prázdný díl.
- **Nahoru:** **Výtah** – páternoster (police jezdí pořád dokola, naberou kuličky ze dna šachty a nahoře je vyklopí), **Tuba** (skleněná
  trubka se sáním), **Katapult** (pružina vystřelí kuličku obloukem na vyšší kolej).
- **Překážky** (přetáhni na kolej nebo klikni = na vybraný dílek): dveře, semafor, závora, lítačky, výhybka,
  bedna, vyskakovací kameny, kladivo, mlýnek, odrážeč, kolík, vrtule, proud, popisek.
- **Oranžové kolečko ⤢** na konci vybraného dílku se táhne myší (délka, sklon, výška výtahu…), vpravo jsou posuvníky
  všech parametrů a povrch (tráva, kámen, led, písek, dřevo). **✎ Upravit tvar** ukáže body kolejí.
- **Start** (klik na rošt s kuličkami) je společný pro všechny tratě: modrý úchyt = délka roštu, zelený = kde začíná první dílek.
- Dole je pásek s pořadím dílků, **▶ Pustit kuličky** = zkušební jízda (1–16 kuliček), Ctrl+Z vrací zpět.
- **Vzhled:** kreslená plošinovka – hroudy z oblých kamenů s tlustým zvlněným travnatým lemem a tmavým obrysem, sníh
  s rampouchy, písek, skála, dřevěné mosty, stromy, keře a kytky, cedule START a CÍL s praporky, obloha s mraky,
  zasněžené hory a jehličnatý les v paralaxe, voda dole, žluté šipky zrychlení (i v závodě).
- **☰ menu:** nastavení trati (prostředí, zarostlost, nahrazení trati ve Světě kuliček), kopie, uložení do souboru
  (`maps/*.json`, start jako `maps/start.json`, pak `python build.py`), načtení, smazání.

## 🛠 Starý editor sekcí
`editor-sekce.html` – původní editor svislých tratí ze sekcí:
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

který je sbalí do `dist/game.js`, `dist/editor.js`, `dist/editor-sekce.js` a `dist/world.js` (a z map ve složce `maps/` vygeneruje `src/map-data.js`) (ty načítají stránky, aby šlo spouštět dvojklikem).
Předdefinované mapy jsou v [`src/maps.js`](src/maps.js), překážky v [`src/track.js`](src/track.js),
týmy v [`src/teams.js`](src/teams.js). Matter.js je přibalený ve `vendor/`.

## Plány
- 3D varianta
- víc týmů a turnajový pavouk
