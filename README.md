# Färgblandaren

Blanda röd, gul, blå, vit och svart tills skålen får samma färg som bilden. 15 uppgifter i tre nivåer: två färger, ljusare och mörkare med vit och svart, sedan tre färger. Förinspelad röst, fungerar utan ljud.

![Färgblandaren](public/kort.png)

**Spela:** https://fargblandaren.skolappar.org · **På Skolappar:** [skolappar.org/app/fargblandaren](https://www.skolappar.org/app/fargblandaren) · öppen källkod (MIT)

## Om appen

Kotten har en bild som saknar färg. Barnet trycker på färgerna i raden under skålen, en och en, och ser blandningen växa fram. När skålen har bildens färg tänds stjärnan och nästa bild kommer.

Nivå 1 blandar två primärfärger till sekundärfärger: röd + gul = orange, gul + blå = grön, röd + blå = lila. Nivå 2 tränar ton genom att göra färgen ljusare med vit och mörkare med svart, till exempel rosa, ljusblå och grå. Nivå 3 blandar tre färger, till exempel röd + gul + svart = brun.

Fel svar straffas inte: skålen töms av sig själv och barnet kan försöka igen, och efter två försök pulserar de färger som behövs. Alla meningar är förinspelade mp3-filer på svenska och all text står också skriven, så appen fungerar med ljudet avstängt. Allt ritas i koden: inga foton, inga figurer från andra appar, inga konton, ingen reklam och inga länkar ut.

Lgr22, bild åk 1–3: ”Olika element som bygger upp form, yta samt för- och bakgrund i en bild, till exempel linjer och färg.” (BL.1-3.2.1)

## Läroplanen

Färgblandaren följer Lgr22 och tränar det här centrala innehållet:

- **Bild, åk 1–3 – Tekniker, verktyg och material:** Olika element som bygger upp form, yta samt för- och bakgrund i en bild, till exempel linjer och färg. (BL.1-3.2.1)

## Om Skolappar

Färgblandaren är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Färgblandaren körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
cd public && python3 -m http.server 8080
```

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).
