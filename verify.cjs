/* verify.cjs – kontrollerar Färgblandarens färgfakta, lösbarhet och rösttäckning.
   Kör: node verify.cjs */
const fs = require('fs');
const path = require('path');
require('./public/data.js');
const D = globalThis.LF;
const fel = [];

/* handskrivet facit för måleriets färgblandning, oberoende av data.js:
   [mål­namn, sorterad nyckel, förväntad hex] */
const FACIT = [
  ['orange', 'r+y', '#E8873A'],
  ['grön',   'b+y', '#4FA84A'],
  ['lila',   'b+r', '#7B4FA8'],
  ['rosa',   'r+v', '#F4A7B9'],
  ['ljusblå', 'b+v', '#9CC9E8'],
  ['grå',    's+v', '#9A9A9A'],
  ['mörkröd', 'r+s', '#8E2B25'],
  ['ljusgul', 'v+y', '#FBE79A'],
  ['ljusorange', 'r+v+y', '#F2B57A'],
  ['brun',   'r+s+y', '#8A5A33'],
  ['ljusgrön', 'b+v+y', '#A8D49B'],
  ['mörkgrön', 'b+s+y', '#2F6B33'],
  ['ljuslila', 'b+r+v', '#C0A8D8']
];
const FACITS = new Map(FACIT.map((r) => [r[0], r]));

const alla = [];
D.nivaer.forEach((nv, ni) => {
  if (nv.uppgifter.length !== 5) fel.push(`nivå ${ni + 1}: ${nv.uppgifter.length} uppgifter, väntat 5`);
  if (!Array.isArray(nv.palett) || nv.palett.length < 3) fel.push(`nivå ${ni + 1}: för liten palett`);
  nv.uppgifter.forEach((u, ui) => {
    alla.push(u);
    const i = ni * 5 + ui;
    const f = FACITS.get(u.mål);
    if (!f) { fel.push(`uppgift ${i + 1}: målet "${u.mål}" saknas i facit`); return; }
    /* appens blandningstabell måste ge exakt facits namn och hex */
    const b = D.BLANDNINGAR[f[1]];
    if (!b) fel.push(`uppgift ${i + 1}: nyckeln ${f[1]} saknas i blandningstabellen`);
    else {
      if (b.namn !== f[0]) fel.push(`uppgift ${i + 1}: ${f[1]} blir "${b.namn}", inte "${f[0]}"`);
      if (b.hex !== f[2]) fel.push(`uppgift ${i + 1}: ${f[0]} har hex ${b.hex}, väntat ${f[2]}`);
    }
    /* lösningen får bara använda färger som finns i nivåns palett */
    f[1].split('+').forEach((p) => {
      if (!nv.palett.includes(p)) fel.push(`uppgift ${i + 1}: färgen ${p} saknas i nivåns palett – går inte att lösa`);
    });
    /* i nivå 1 får lösningen bara innehålla primärfärger */
    if (ni === 0 && f[1].split('+').some((p) => ['v', 's'].includes(p))) {
      fel.push(`uppgift ${i + 1}: nivå 1 lösning använder vitt/svart`);
    }
    if (ni === 1 && f[1].split('+').length !== 2) fel.push(`uppgift ${i + 1}: nivå 2 ska vara två färger`);
    if (ni === 2 && f[1].split('+').length !== 3) fel.push(`uppgift ${i + 1}: nivå 3 ska vara tre färger`);
    /* frågan säger målets färg och namnet på bilden, men aldrig blandningens ingredienser */
    if (!u.q.includes(u.mål)) fel.push(`uppgift ${i + 1}: frågan nämner inte färgen ${u.mål}`);
    if (!u.q.includes(u.sak)) fel.push(`uppgift ${i + 1}: frågan nämner inte bilden (${u.sak})`);
    if (!u.bra || u.bra.length < 20) fel.push(`uppgift ${i + 1}: förklaringen för kort`);
    if (!u.fel2 || u.fel2.length < 16) fel.push(`uppgift ${i + 1}: fel-förklaringen för kort`);
    const okoppling = `${u.bra} ${u.fel2}`.toLowerCase();
    f[1].split('+').forEach((p) => { if (!okoppling.includes(tillSvenska(p))) fel.push(`uppgift ${i + 1}: förklaringen saknar färgen ${tillSvenska(p)}`); });
    if (!okoppling.includes(u.mål.toLowerCase())) fel.push(`uppgift ${i + 1}: förklaringen säger inte vad det blir`);
    /* frågan avslöjer aldrig blandningens ingredienser – bara målet */
    f[1].split('+').forEach((p) => {
      const namn = tillSvenska(p);
      if (u.q.toLowerCase().includes(namn) && !u.mål.toLowerCase().includes(namn)) fel.push(`uppgift ${i + 1}: frågan röjer ingrediensen ${namn}`);
    });
  });
});
function tillSvenska(p) { return D.FARGER[p].namn; }

if (alla.length !== 15) fel.push(`antal uppgifter ${alla.length}, väntat 15`);
/* varje nivå ska ha fem olika bild-objekt */
D.nivaer.forEach((nv, ni) => {
  const saker = nv.uppgifter.map((u) => u.sak);
  if (new Set(saker).size !== saker.length) fel.push(`nivå ${ni + 1}: dubblerade bilder`);
});

/* faktapåståenden om färgteorin som appen gör */
const alltext = Object.values(D.FRASER).join(' ') + ' ' +
  D.nivaer.map((nv) => nv.intro + ' ' + nv.fel1 + ' ' + nv.uppgifter.map((u) => u.q + ' ' + u.bra + ' ' + u.fel2).join(' ')).join(' ');
[['Röd och gul blir orange'], ['Gul och blå blir grön'], ['Röd och blå blir lila'],
 ['Röd och vit blir rosa'], ['Vit och svart blir grå'], ['Röd, gul och svart blir brun'],
 ['Vit gör färgen ljusare'], ['svart gör den mörkare']]
  .forEach(([t]) => { if (!alltext.includes(t)) fel.push(`påståendet "${t}" saknas i appens texter`); });

/* varje ritat objekt finns i appens ritspråk */
const appkod = fs.readFileSync(path.join(__dirname, 'public/app.js'), 'utf8');
alla.forEach((u) => { if (!appkod.includes(`case '${u.sak}'`)) fel.push(`objektet "${u.sak}" ritas inte i app.js`); });

/* rösttäckning: varje mening appen säger ska ha en mp3-fil */
const stemmer = JSON.parse(fs.readFileSync(path.join(__dirname, 'stemmer.json'), 'utf8'));
const lines = fs.readFileSync(path.join(__dirname, 'public/ljud/lines.js'), 'utf8');
const ROST = JSON.parse(lines.replace(/^window\.__ROST = /, '').replace(/;\s*$/, ''));
const sag = new Set(Object.values(D.FRASER));
D.nivaer.forEach((nv) => {
  sag.add(nv.intro); sag.add(nv.fel1);
  nv.uppgift = nv.uppgifter;
  nv.uppgifter.forEach((u) => { sag.add(u.q); sag.add(u.bra); sag.add(u.fel2); });
});
sag.forEach((t) => { if (!ROST[t]) fel.push(`saknar mp3: ${t}`);

});
Object.keys(ROST).forEach((t) => { if (!sag.has(t)) fel.push(`mp3 utan mening: ${t.slice(0, 70)}`); });
if (stemmer.length !== Object.keys(ROST).length) fel.push('stemmer.json och lines.js är olika stora');
const mp3 = fs.readdirSync(path.join(__dirname, 'public/ljud')).filter((f) => f.endsWith('.mp3'));
Object.values(ROST).forEach((id) => { if (!mp3.includes(id + '.mp3')) fel.push(`fil saknas: ${id}.mp3`); });

['public/app.js', 'public/index.html', 'public/data.js'].forEach((f) => {
  const txt = fs.readFileSync(path.join(__dirname, f), 'utf8');
  if (txt.includes('speechSynthesis')) fel.push(`${f} innehåller speechSynthesis`);
});

const html = fs.readFileSync(path.join(__dirname, 'public/index.html'), 'utf8');
const citat = 'Olika element som bygger upp form, yta samt för- och bakgrund i en bild, till exempel linjer och färg.';
if (!html.includes(citat)) fel.push('Lgr22-citatet står inte ordagrant i index.html');
if (!html.includes('BL.1-3.2.1')) fel.push('Lgr22-koden saknas i index.html');
if (!html.includes('kotten.js')) fel.push('kotten.js saknas');
if (!html.includes('ljud/lines.js')) fel.push('lines.js laddas före rosten saknas');

console.log(fel.length ? 'FEL:\n' + fel.join('\n') :
  `0 fel – ${alla.length} uppgifter, ${FACIT.length} färgblandningar, ${Object.keys(ROST).length} röster`);
process.exit(fel.length ? 1 : 0);