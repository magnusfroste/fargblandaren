# KONCEPT – Färgblandaren

Katalogidé/nisch: **Kreativt × 3–6** – en av tunnaste cellerna (3 av 200 publicerade rader
på adminytan 2026-12-03). Bild som ämne reds samman som "Kreativt".

## 1. Koncept (mål, målgrupp, mekanik, session, belöning, Lgr22, iPad)
- **Mål (en sak per app):** färg är en byggsten i en bild – man kan blanda fram den färg en bild behöver.
- **Målgrupp/årskurs:** 5–8 år, åk 1–3 (bild). Pre-reader: ingen text krävs för att spela.
- **Kärnmekanik (touch först):** på skärmen står en svartvit bild som saknar sin färg och en skål.
  Barnet trycker på färgplättarna i raden (2–5 plättar beroende på nivå), färgen hälls i skålen och
  blandningen jämförs med bildens färg. Rätt → stjärna, skålen töms av sig själv → nästa bild.
  Fel → skålen töms av sig själv (ingen död ändpunkt, inget att läsa), vid andra felet pulserar de
  färgplättar som behövs och ledtråden läses upp.
- **5-minuterssession:** 3 nivåer × 5 uppgifter = 15 blandningar. Ny nivå = fler plättar.
- **Belöning barnet kan berätta om:** antalet stjärnor (av 15) och att man kan "göra orange", "göra brun".
- **Vad barnet lär:** röd+gul=orange, gul+blå=grön, röd+blå=lila; vit ljusar upp (marsala, ljusorange,
  ljuslila), svart mörkar ner (brun, mörkgrön, grå).
- **1–3 Lgr22-punkter:** BL.1-3.2.1 – ordagrant: ”Olika element som bygger upp form, yta samt
  för- och bakgrund i en bild, till exempel linjer och färg.”
- **Varför det funkar på iPad:** fyra stora plättar (≥84 px) i en rad under själva skålen, en enda
  punktring per tryck, all återkoppling är direkt färgförändring på skärmen – ingen menymatris,
  ingen dra, ingen precision.

Kotten: samma figur som i hela familjen (glad, tänker, firar), alltid vänlig, fel kostar inget.

## 2. TESTPLAN (mätbara krav – köras före publicering)
1. `node verify.cjs` = 0 fel (handskrivet färgfacit, lösbarhet per nivå, rösttäckning, inget
   speechSynthesis, Lgr22-citatet ordagrant).
2. Hela rundan (15/15) spelad i webbläsare med äkta touch (`Input.dispatchTouchEvent`) och
   verifierad mot `window.__game.S` (stjärnor per nivå, `round_done`-räknare).
3. Äkta touch på **driftsatt URL** för minst en hel nivå (5/5) + mp3-anrop räknade i
   `performance.getEntriesByType('resource')`.
4. Felvägen: ett fel (skålen töms, ingen stjärna förloras), två fel → pulserande plätt + ledtråd,
   stjämnarn går förlorad först då.
5. 0 px scroll (`scrollHeight - innerHeight` och `scrollWidth - innerWidth`) i 1024×768,
   768×1024, 390×844, 1440×900 – efter att startskärmen stängts.
6. Minsta tryckyta ≥ 44 px (plättarna 84×84, Töm-knappen ≥84 px) – mätt med `getBoundingClientRect`.
7. Kottens hörn (80×80 uppe till vänster) tomt i start, spel och slut.
8. Kortbild 1200×900 tagen av skärmbild ur spelet (blandning pågår), ingen startskärm, ingen text.
9. Kodd snutt `kotten.js` laddas; appen fungerar med ljud avstängt (synlig feedback varje tryck).

## 3. VALIDERINGSGATE
Ska köras med en andra agent (`delegate_task`: koncept + testplan → hård go/no-go på
(a) 5 minuter frivilligt spel, (b) verkligt kunskapskrav, (c) teknisk risk).
**Denna körning hade inget `delegate_task`-verktyg tillgängligt** (sökningen returnerade 0
verktyg), så gate:et ersattes med en egen hård genomgång här – och rapporterat öppet

Egen granskning:
- (a) Barnet ser direkt färgförändringen som svar, och det finns inget annat att trycka på.
  Risk: nivå 3 (tre färger) kan kännas slumpartad om barnet inte minns kombinationen →
  lösningen är pulserande plättar efter två försök och att skålen töms automatiskt.
  Bedömning: **gå** (leendet är nästan alltid trial-and-error i färgspel, och felet kostar inget).
- (b) BL.1-3.2.1 är ett verkligt examensberört krav för bild åk 1–3 (Lgr22, färg som element).
  Bedömning: **gå**.
- (c) Teknisk risk: låg – ren canvas + DOM, ingen fysikmotor, ingen talsyntes, mp3 lokalt.
  Största risken är att 5-blands-blandningar skulle bli grumliga färgbrus → lösningen var ett
  namngivet blandningstabell istället för RGB-medel (verifierat av verify.cjs).
  Bedömning: **gå**.

Revision efter egen granskning: skålen töms automatiskt efter ett fel (fanns inte i första
utkastet) – annars stoppar en mutad/pre-läsande vid en skål de inte kan tömma.