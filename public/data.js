/* Färgblandaren – data och ALL text appen säger, inklusive ihopsatta meningar.
   generate.py läser filen med node och plockar ut exakt samma strängar som appen
   talar, så varje mening får en mp3-fil. Lgr22 BL.1-3.2.1.
   Färgläran är måleriets (subtraktiv): röd + gul = orange, gul + blå = grön,
   röd + blå = lila, vit ljusar upp och svart mörkar ner. */
(function () {
  var G = (typeof window !== 'undefined') ? window : globalThis;

  var FARGER = {
    r: { namn: 'röd', hex: '#D6453D' },
    y: { namn: 'gul', hex: '#F2C230' },
    b: { namn: 'blå', hex: '#2F6FB2' },
    v: { namn: 'vit', hex: '#FFFFFF' },
    s: { namn: 'svart', hex: '#2B2B2B' }
  };

  /* nyckeln är de valda färgernas bokstäver sorterade, se nyckel() i app.js */
  var BLANDNINGAR = {
    'r+y': { namn: 'orange', hex: '#E8873A' },
    'b+y': { namn: 'grön', hex: '#4FA84A' },
    'b+r': { namn: 'lila', hex: '#7B4FA8' },
    'r+v': { namn: 'rosa', hex: '#F4A7B9' },
    'b+v': { namn: 'ljusblå', hex: '#9CC9E8' },
    'v+y': { namn: 'ljusgul', hex: '#FBE79A' },
    'r+s': { namn: 'mörkröd', hex: '#8E2B25' },
    'b+s': { namn: 'mörkblå', hex: '#1F3F63' },
    's+v': { namn: 'grå', hex: '#9A9A9A' },
    'r+v+y': { namn: 'ljusorange', hex: '#F2B57A' },
    'b+v+y': { namn: 'ljusgrön', hex: '#A8D49B' },
    'b+r+v': { namn: 'ljuslila', hex: '#C0A8D8' },
    'r+s+y': { namn: 'brun', hex: '#8A5A33' },
    'b+s+y': { namn: 'mörkgrön', hex: '#2F6B33' }
  };

  var nivaer = [
    {
      namn: 'Två färger',
      palett: ['r', 'y', 'b'],
      intro: 'Nivå 1. Blanda två färger. Tryck på en färg och en till, och se vad som händer i skålen.',
      fel1: 'Inte den färgen. Töm skålen och prova med två andra färger.',
      uppgifter: [
        { mål: 'orange', sak: 'morot', q: 'Blanda orange till moroten.',
          bra: 'Rätt! Röd och gul blir orange.', fel2: 'Röd och gul blir orange.' },
        { mål: 'grön', sak: 'löv', q: 'Blanda grön till lövet.',
          bra: 'Rätt! Gul och blå blir grön.', fel2: 'Gul och blå blir grön.' },
        { mål: 'lila', sak: 'druva', q: 'Blanda lila till druvan.',
          bra: 'Rätt! Röd och blå blir lila.', fel2: 'Röd och blå blir lila.' },
        { mål: 'orange', sak: 'apelsin', q: 'Blanda orange till apelsinen.',
          bra: 'Rätt! Röd och gul blir orange igen.', fel2: 'Röd och gul blir orange.' },
        { mål: 'grön', sak: 'groda', q: 'Blanda grön till grodan.',
          bra: 'Rätt! Gul och blå blir grön igen.', fel2: 'Gul och blå blir grön.' }
      ]
    },
    {
      namn: 'Ljusare och mörkare',
      palett: ['r', 'y', 'b', 'v', 's'],
      intro: 'Nivå 2. Vit gör färgen ljusare och svart gör den mörkare.',
      fel1: 'Inte den färgen. Töm skålen och prova igen.',
      uppgifter: [
        { mål: 'rosa', sak: 'glass', q: 'Blanda rosa till glassen.',
          bra: 'Rätt! Röd och vit blir rosa.', fel2: 'Röd och vit blir rosa.' },
        { mål: 'ljusblå', sak: 'snöflinga', q: 'Blanda ljusblå till snöflingan.',
          bra: 'Rätt! Blå och vit blir ljusblå.', fel2: 'Blå och vit blir ljusblå.' },
        { mål: 'grå', sak: 'sten', q: 'Blanda grå till stenen.',
          bra: 'Rätt! Vit och svart blir grå.', fel2: 'Vit och svart blir grå.' },
        { mål: 'mörkröd', sak: 'körsbär', q: 'Blanda mörkröd till körsbären.',
          bra: 'Rätt! Röd och svart blir mörkröd.', fel2: 'Röd och svart blir mörkröd.' },
        { mål: 'ljusgul', sak: 'citron', q: 'Blanda ljusgul till citronen.',
          bra: 'Rätt! Gul och vit blir ljusgul.', fel2: 'Gul och vit blir ljusgul.' }
      ]
    },
    {
      namn: 'Tre färger',
      palett: ['r', 'y', 'b', 'v', 's'],
      intro: 'Nivå 3. Nu ska det vara tre färger i skålen. Tryck på alla tre.',
      fel1: 'Inte riktigt. Töm skålen och prova igen.',
      uppgifter: [
        { mål: 'ljusorange', sak: 'sol', q: 'Blanda ljusorange till solen.',
          bra: 'Rätt! Röd, gul och vit blir ljusorange.', fel2: 'Röd, gul och vit blir ljusorange.' },
        { mål: 'brun', sak: 'choklad', q: 'Blanda brun till chokladen.',
          bra: 'Rätt! Röd, gul och svart blir brun.', fel2: 'Röd, gul och svart blir brun.' },
        { mål: 'ljusgrön', sak: 'gräs', q: 'Blanda ljusgrön till gräset.',
          bra: 'Rätt! Gul, blå och vit blir ljusgrön.', fel2: 'Gul, blå och vit blir ljusgrön.' },
        { mål: 'mörkgrön', sak: 'gran', q: 'Blanda mörkgrön till granen.',
          bra: 'Rätt! Gul, blå och svart blir mörkgrön.', fel2: 'Gul, blå och svart blir mörkgrön.' },
        { mål: 'ljuslila', sak: 'fjäril', q: 'Blanda ljuslila till fjärilen.',
          bra: 'Rätt! Röd, blå och vit blir ljuslila.', fel2: 'Röd, blå och vit blir ljuslila.' }
      ]
    }
  ];

  var FRASER = {
    start: 'Välkommen till Färgblandaren! Tryck på färgerna och blanda den färg som bilden har.',
    klarniva: 'Snyggt! Nu blir det svårare.',
    klar: 'Alla nivåer är klara! Du kan blanda färger med röd, gul, blå, vit och svart.',
    tom: 'Skålen är tom. Prova en gång till.'
  };

  var ANTAL = nivaer.reduce(function (a, n) { return a + n.uppgifter.length; }, 0);

  G.LF = { FARGER: FARGER, BLANDNINGAR: BLANDNINGAR, nivaer: nivaer, FRASER: FRASER, ANTAL: ANTAL };
})();