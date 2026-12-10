/* app.js – Färgblandaren. Blanda färger, bild åk 1–3 (Lgr22 BL.1-3.2.1).
   Allt ritas i kod, ingen bildfil och ingen talsyntes – bara förinspelade
   mp3-filer via window.__rost. */
(function () {
'use strict';
const D = window.LF;
const $ = (s) => document.querySelector(s);

const S = { niva: 0, i: 0, stjarnor: [0, 0, 0], fel: 0, klar: false, ljud: true,
            ratt: false, bland: [], hint: false, losning: [], ritas: true };

function tala(text) {
  if (!S.ljud || !text) return;
  if (window.__rost && window.__rost(text)) return;
  console.warn('saknar mp3:', text);
}
function skicka(ev, extra) {
  if (window.skolappar && window.skolappar.event) window.skolappar.event(ev, extra);
}
const stilla = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- Kotten (samma figur som i hela familjen) ---------- */
function kotten(uttryck) {
  const mun = {
    glad: 'M40 62 q20 16 40 0', tanker: 'M44 64 q16 8 32 -2',
    hejar: 'M38 60 q22 22 44 0', firar: 'M36 58 q24 26 48 0',
    nyfiken: 'M46 64 a10 10 0 0 0 20 0'
  }[uttryck] || 'M40 62 q20 16 40 0';
  const blick = uttryck === 'tanker' ? 'translate(-4,-3)' : '';
  return `<svg viewBox="0 0 120 120" role="img" aria-label="Kotten">
    <ellipse cx="60" cy="46" rx="30" ry="34" fill="#8A5A33"/>
    <ellipse cx="60" cy="40" rx="24" ry="26" fill="#A97245"/>
    <path d="M30 30 q6 -18 20 -14 q-2 12 -8 18z" fill="#8A5A33"/>
    <path d="M90 30 q-6 -18 -20 -14 q2 12 8 18z" fill="#8A5A33"/>
    <circle cx="60" cy="86" r="20" fill="#8A5A33"/>
    <circle cx="60" cy="84" r="16" fill="#A97245"/>
    <g transform="${blick}">
      <circle cx="48" cy="44" r="9" fill="#fff"/><circle cx="72" cy="44" r="9" fill="#fff"/>
      <circle cx="48" cy="45" r="4.6" fill="#2C2A26"/><circle cx="72" cy="45" r="4.6" fill="#2C2A26"/>
    </g>
    <circle cx="36" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <circle cx="84" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <path d="${mun}" stroke="#5C3A20" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

/* ---------- färg ---------------------------------------------- */
function nyckel(ids) { return ids.slice().sort().join('+'); }
function blandning(ids) {
  if (!ids.length) return null;
  return D.BLANDNINGAR[nyckel(ids)] || { namn: 'grumlig', hex: '#7A6A5A' };
}
function sokNamn(namn) {
  const k = Object.keys(D.BLANDNINGAR).filter(function (x) { return D.BLANDNINGAR[x].namn === namn; })[0];
  return k || null;
}
function malFarg(namn) { const k = sokNamn(namn); return k ? D.BLANDNINGAR[k].hex : '#888'; }
function losningFur(namn) { const k = sokNamn(namn); return k ? k.split('+') : []; }

/* ---------- canvas -------------------------------------------- */
let duk, ctx, scen;
function layout() {
  if (!scen) return;
  const r = scen.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (duk.width !== Math.round(r.width * dpr) || duk.height !== Math.round(r.height * dpr)) {
    duk.width = Math.round(r.width * dpr);
    duk.height = Math.round(r.height * dpr);
    duk.style.width = r.width + 'px';
    duk.style.height = r.height + 'px';
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  rita(r.width, r.height);
}

function puls() { return stilla() ? 1 : 0.5 + 0.5 * Math.sin(performance.now() / 260); }
function ring(x, y, r, alpha, streckad) {
  ctx.save();
  ctx.strokeStyle = 'rgba(232,185,74,' + alpha.toFixed(3) + ')';
  ctx.lineWidth = 6;
  if (streckad) ctx.setLineDash([15, 11]);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function rita(w, h) {
  ctx.clearRect(0, 0, w, h);
  const t = uppgift();
  if (!t) return;
  const bred = w > h * 1.05;
  const R = bred ? Math.min(w * 0.20, h * 0.28) : Math.min(w * 0.30, h * 0.18);
  const mx = bred ? w * 0.27 : w * 0.5;
  const my = bred ? h * 0.52 : h * 0.27;
  const kx = bred ? w * 0.75 : w * 0.5;
  const ky = bred ? h * 0.52 : h * 0.74;

  ritaMal(mx, my, R, t);
  ritaSkala(kx, ky, R, t);

  if (!stilla()) {
    const a = puls();
    if (S.ratt) ring(mx, my, R * 1.34, 0.35 + 0.55 * a, false);
    else ring(mx, my, R * 1.34, 0.25 + 0.5 * a, true);
  } else if (S.ratt) {
    ring(mx, my, R * 1.34, 1, false);
  } else {
    ring(mx, my, R * 1.34, 0.7, true);
  }
}

/* ---------- bilden som ska få sin färg ------------------------- */
function ritaMal(x, y, R, t) {
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(x, y, R * 1.20, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#E3D9C7'; ctx.lineWidth = 3; ctx.stroke();
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(R / 62, R / 62);
  sak(t.sak, malFarg(t.mål));
  ctx.restore();
}

function sak(namn, f) {
  const ink = '#3A362F';
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  function fill(pathFn, v) {
    ctx.beginPath(); pathFn(); ctx.fillStyle = v || f; ctx.fill();
    ctx.lineWidth = 3.6; ctx.strokeStyle = ink; ctx.stroke();
  }
  function grovStroke(v, b) { ctx.lineWidth = b || 12; ctx.strokeStyle = v; ctx.stroke(); }

  switch (namn) {
    case 'morot':
      fill(function () { ctx.moveTo(-32, -30); ctx.lineTo(32, -30); ctx.lineTo(5, 54); ctx.lineTo(-5, 54); ctx.closePath(); });
      ctx.beginPath(); ctx.moveTo(-14, -30); ctx.quadraticCurveTo(-40, -60, -4, -44);
      ctx.moveTo(14, -30); ctx.quadraticCurveTo(40, -60, 4, -44);
      grovStroke('#4FA84A', 9);
      break;
    case 'löv':
      fill(function () { ctx.moveTo(0, -52); ctx.bezierCurveTo(52, -30, 46, 30, 0, 54); ctx.bezierCurveTo(-46, 30, -52, -30, 0, -52); });
      ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(0, 50);
      ctx.lineWidth = 4; ctx.strokeStyle = ink; ctx.stroke();
      break;
    case 'druva':
      [[0, 30], [-26, 8], [26, 8], [-14, -16], [14, -16], [0, -40]].forEach(function (p) {
        fill(function () { ctx.arc(p[0], p[1], 19, 0, Math.PI * 2); });
      });
      ctx.beginPath(); ctx.moveTo(0, -58); ctx.quadraticCurveTo(8, -76, 22, -78);
      grovStroke('#4FA84A', 7);
      break;
    case 'apelsin':
      fill(function () { ctx.arc(0, 4, 46, 0, Math.PI * 2); });
      ctx.fillStyle = 'rgba(255,255,255,.30)';
      ctx.beginPath(); ctx.arc(0, 4, 30, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 3.6; ctx.strokeStyle = ink;
      for (let k = 0; k < 6; k += 1) {
        const a = k * Math.PI / 3;
        ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(Math.cos(a) * 30, 4 + Math.sin(a) * 30); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, 4, 46, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -42); ctx.quadraticCurveTo(-30, -66, -46, -44);
      grovStroke('#4FA84A', 9);
      break;
    case 'groda':
      fill(function () { ctx.ellipse(0, 8, 46, 34, 0, 0, Math.PI * 2); });
      fill(function () { ctx.arc(-22, -34, 18, 0, Math.PI * 2); });
      fill(function () { ctx.arc(22, -34, 18, 0, Math.PI * 2); });
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(-22, -36, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(22, -36, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.arc(-22, -35, 4.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(22, -35, 4.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 14, 16, 0.25, Math.PI - 0.25);
      ctx.lineWidth = 4; ctx.strokeStyle = ink; ctx.stroke();
      break;
    case 'glass':
      fill(function () { ctx.moveTo(-34, -4); ctx.lineTo(34, -4); ctx.lineTo(0, 58); ctx.closePath(); }, '#D6A56B');
      fill(function () { ctx.arc(0, -18, 34, Math.PI, 0); ctx.closePath(); });
      fill(function () { ctx.arc(0, -48, 17, 0, Math.PI * 2); });
      break;
    case 'snöflinga':
      for (let k = 0; k < 3; k += 1) {
        ctx.save(); ctx.rotate(k * Math.PI / 3);
        ctx.beginPath(); ctx.moveTo(0, -54); ctx.lineTo(0, 54);
        grovStroke(ink, 13); grovStroke(f, 8);
        [-32, 32].forEach(function (d) {
          ctx.beginPath(); ctx.moveTo(0, d); ctx.lineTo(17, d - 17);
          grovStroke(ink, 11); grovStroke(f, 6);
        });
        ctx.restore();
      }
      break;
    case 'sten':
      fill(function () { ctx.moveTo(-48, 24); ctx.lineTo(-28, -32); ctx.lineTo(16, -46); ctx.lineTo(50, -4); ctx.lineTo(34, 42); ctx.lineTo(-20, 48); ctx.closePath(); });
      break;
    case 'körsbär':
      fill(function () { ctx.arc(-24, 26, 26, 0, Math.PI * 2); });
      fill(function () { ctx.arc(26, 32, 24, 0, Math.PI * 2); });
      ctx.beginPath(); ctx.moveTo(-24, 0); ctx.quadraticCurveTo(-4, -54, 26, -70);
      ctx.moveTo(26, 8); ctx.quadraticCurveTo(26, -48, 26, -70);
      grovStroke('#6B4A2A', 7);
      break;
    case 'citron':
      fill(function () { ctx.ellipse(0, 0, 48, 36, 0, 0, Math.PI * 2); });
      fill(function () { ctx.moveTo(44, -4); ctx.lineTo(60, 0); ctx.lineTo(44, 6); ctx.closePath(); });
      fill(function () { ctx.moveTo(-44, -4); ctx.lineTo(-60, 0); ctx.lineTo(-44, 6); ctx.closePath(); });
      break;
    case 'sol':
      for (let k = 0; k < 8; k += 1) {
        ctx.save(); ctx.rotate(k * Math.PI / 4);
        fill(function () { ctx.moveTo(-11, -46); ctx.lineTo(0, -64); ctx.lineTo(11, -46); ctx.closePath(); });
        ctx.restore();
      }
      fill(function () { ctx.arc(0, 0, 44, 0, Math.PI * 2); });
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.arc(-14, -6, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(14, -6, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 8, 15, 0.25, Math.PI - 0.25);
      ctx.lineWidth = 4; ctx.stroke();
      break;
    case 'choklad':
      fill(function () { ctx.roundRect(-52, -38, 104, 76, 9); });
      ctx.lineWidth = 4; ctx.strokeStyle = ink;
      [-52 + 34.7, -52 + 69.3].forEach(function (x) {
        ctx.beginPath(); ctx.moveTo(x, -38); ctx.lineTo(x, 38); ctx.stroke();
      });
      [-38 + 25.3, -38 + 50.6].forEach(function (y) {
        ctx.beginPath(); ctx.moveTo(-52, y); ctx.lineTo(52, y); ctx.stroke();
      });
      break;
    case 'gräs':
      [-42, -16, 10, 36].forEach(function (d, k) {
        const bend = (k % 2 ? -16 : 16);
        ctx.beginPath();
        ctx.moveTo(d, 50);
        ctx.quadraticCurveTo(d + bend, -6, d + bend * 0.4, -52);
        grovStroke(ink, 15);
        grovStroke(f, 9);
      });
      break;
    case 'gran':
      fill(function () { ctx.moveTo(-46, 18); ctx.lineTo(46, 18); ctx.lineTo(0, -22); ctx.closePath(); });
      fill(function () { ctx.moveTo(-36, -6); ctx.lineTo(36, -6); ctx.lineTo(0, -46); ctx.closePath(); });
      fill(function () { ctx.moveTo(-24, -34); ctx.lineTo(24, -34); ctx.lineTo(0, -68); ctx.closePath(); });
      ctx.fillStyle = '#6B4A2A';
      ctx.beginPath(); ctx.roundRect(-11, 14, 22, 44, 4); ctx.fill();
      ctx.lineWidth = 3.6; ctx.strokeStyle = ink; ctx.stroke();
      break;
    case 'fjäril':
      fill(function () { ctx.moveTo(0, -6); ctx.bezierCurveTo(-18, -58, -64, -56, -54, -18); ctx.bezierCurveTo(-58, 14, -22, 18, 0, 6); });
      fill(function () { ctx.moveTo(0, -6); ctx.bezierCurveTo(18, -58, 64, -56, 54, -18); ctx.bezierCurveTo(58, 14, 22, 18, 0, 6); });
      fill(function () { ctx.moveTo(0, 10); ctx.bezierCurveTo(-40, 24, -46, 58, -18, 52); ctx.bezierCurveTo(-6, 48, -2, 30, 0, 14); });
      fill(function () { ctx.moveTo(0, 10); ctx.bezierCurveTo(40, 24, 46, 58, 18, 52); ctx.bezierCurveTo(6, 48, 2, 30, 0, 14); });
      ctx.beginPath(); ctx.ellipse(0, 4, 7, 44, 0, 0, Math.PI * 2);
      ctx.fillStyle = ink; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-3, -38); ctx.quadraticCurveTo(-18, -60, -28, -64);
      ctx.moveTo(3, -38); ctx.quadraticCurveTo(18, -60, 28, -64);
      ctx.lineWidth = 4; ctx.stroke();
      break;
    default:
      fill(function () { ctx.arc(0, 0, 46, 0, Math.PI * 2); });
  }
}

/* ---------- skålen -------------------------------------------- */
function ritaSkala(x, y, R, t) {
  const inneh = S.bland.length;
  const bw = R * 1.7, bh = R * 1.5;
  const top = y - bh * 0.30, botten = y + bh * 0.62;

  /* hällde färgdroppar ovanför skålen */
  S.bland.forEach(function (p, k) {
    const rad = Math.min(R * 0.30, 32);
    const cx = x + (k - (S.bland.length - 1) / 2) * rad * 2.4;
    const cy = top - 42;
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fillStyle = D.FARGER[p].hex; ctx.fill();
    ctx.lineWidth = 3.4; ctx.strokeStyle = '#3A362F'; ctx.stroke();
  });

  ctx.beginPath();
  ctx.moveTo(x - bw / 2, top + 14);
  ctx.lineTo(x - bw * 0.36, botten);
  ctx.quadraticCurveTo(x, botten + 22, x + bw * 0.36, botten);
  ctx.lineTo(x + bw / 2, top + 14);
  ctx.quadraticCurveTo(x, top - 10, x - bw / 2, top + 14);
  ctx.closePath();
  ctx.fillStyle = '#FDFBF6'; ctx.fill();
  if (inneh) {
    ctx.save(); ctx.clip();
    ctx.fillStyle = blandning(S.bland).hex;
    ctx.fillRect(x - bw, top - 4, bw * 2, bh * 0.9);
    ctx.restore();
  }
  ctx.lineWidth = 3.6; ctx.strokeStyle = '#3A362F'; ctx.stroke();

  if (inneh) text(blandning(S.bland).namn, x, botten + 40, Math.min(R * 0.36, 25), '#3A362F');
}

function text(t, x, y, storlek, farg) {
  if (!t) return;
  ctx.fillStyle = farg || '#3A362F';
  ctx.font = '700 ' + Math.round(storlek) + 'px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(t, x, y);
}

/* ---------- spel ---------------------------------------------- */
function niva() { return D.nivaer[S.niva]; }
function uppgift() {
  const n = D.nivaer[S.niva];
  if (!n) return null;
  return n.uppgifter[S.i] || null;
}

function visaPrickar() {
  const box = $('#prickar');
  box.innerHTML = '';
  niva().uppgifter.forEach(function (_, k) {
    const i = document.createElement('i');
    if (k < S.i || (k === S.i && S.klar)) i.className = 'gjord';
    else if (k === S.i) i.className = 'nu';
    box.appendChild(i);
  });
}

function palett() {
  const box = $('#palett');
  box.innerHTML = '';
  niva().palett.forEach(function (p) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'farg';
    b.dataset.pin = p;
    b.setAttribute('aria-label', D.FARGER[p].namn + ' färg');
    const orb = document.createElement('span');
    orb.className = 'klot';
    orb.style.background = D.FARGER[p].hex;
    b.appendChild(orb);
    b.addEventListener('click', function () { tryck(p); });
    box.appendChild(b);
  });
}

function stjarnor() { return S.stjarnor.reduce(function (a, b) { return a + b; }, 0); }
function taBortPulse() {
  document.querySelectorAll('.farg').forEach(function (x) { x.classList.remove('pulse'); });
}
function pinKnapp(p) { return document.querySelector('.farg[data-pin="' + p + '"]'); }

let bildNr = 0; /* räknas upp för varje ny bild, så att en gammal klocka inte går vidare */
function startaBild(tyst) {
  const u = uppgift();
  bildNr += 1;
  S.fel = 0; S.klar = false; S.ratt = false; S.bland = []; S.hint = false;
  S.losning = losningFur(u.mål);
  S.ritas = true;
  $('#fragText').textContent = u.q;
  $('#svarText').textContent = '';
  $('#svarText').className = '';
  const kk = $('#kotte');
  kk.innerHTML = kotten('tanker'); kk.className = '';
  palett();
  taBortPulse();
  visaPrickar();
  layout();
  if (!tyst) tala(u.q);
}

function startaNiva(nr, tyst) {
  S.niva = nr; S.i = 0;
  S.stjarnor[nr] = 0;                 /* en nivås stjärnor hör till det här försöket */
  skicka('level', nr + 1);
  $('#nivaKnapp').textContent = niva().namn;
  $('#ruta').hidden = true;
  $('#stjarnText').textContent = S.stjarnor[nr];
  startaBild(tyst);
  if (!tyst) tala(niva().intro);
}

function tryck(pin) {
  if (S.klar) return;
  const u = uppgift();
  if (S.bland.indexOf(pin) !== -1) return;              /* redan hälld */
  if (S.bland.length >= S.losning.length) return;       /* full skål: töms av stavet */
  S.bland.push(pin);
  layout();

  const b = blandning(S.bland);
  if (b.namn === u.mål) return färdig();

  if (S.bland.length >= S.losning.length) {
    S.fel += 1;
    S.bland = [];
    if (S.fel === 1) {
      $('#svarText').textContent = niva().fel1;
      $('#svarText').className = '';
      tala(niva().fel1);
      layout();
    } else {
      S.hint = true;
      $('#svarText').textContent = u.fel2;
      tala(u.fel2);
      skicka('hint');
      taBortPulse();
      palett();
      S.losning.forEach(function (p) { const k = pinKnapp(p); if (k) k.classList.add('pulse'); });
      layout();
    }
  }
}

function tomt() {
  if (S.klar) return;
  S.bland = [];
  taBortPulse();
  $('#svarText').textContent = '';
  $('#svarText').className = '';
  layout();
}

function färdig() {
  const u = uppgift();
  S.klar = true; S.ratt = true;
  if (!S.hint) {
    S.stjarnor[S.niva] += 1;
    $('#stjarnText').textContent = S.stjarnor[S.niva];
  }
  $('#svarText').textContent = u.bra;
  $('#svarText').className = 'ratt';
  const kk = $('#kotte');
  kk.innerHTML = kotten('firar'); kk.className = 'hopp';
  tala(u.bra);
  skicka('round_done', Math.round(((S.niva * 5 + S.i + 1) / D.ANTAL) * 100));
  visaPrickar();
  layout();
  /* vidare först när rösten har läst klart (minst 2,6 s) */
  const mitt = bildNr;
  setTimeout(function () {
    window.__rostNar(function () { if (S.klar && bildNr === mitt && $('#ruta').hidden) stegaVidare(); });
  }, 2600);
}

function stegaVidare() {
  S.i += 1;
  if (S.i >= niva().uppgifter.length) return klartNiva();
  startaBild();
}

function klartNiva() {
  const sista = S.niva === D.nivaer.length - 1;
  $('#ruta').hidden = false;
  $('#rutaKotte').innerHTML = kotten(sista ? 'firar' : 'hejar');
  $('#rutaText').textContent = sista ? D.FRASER.klar : D.FRASER.klarniva;
  $('#rutaSiffra').textContent = 'Du har ' + stjarnor() + ' av ' + D.ANTAL + ' stjärnor';
  $('#rutaKnapp').textContent = sista ? '↺' : '▶';
  S.ritas = false;
  tala(sista ? D.FRASER.klar : D.FRASER.klarniva);
}

function starta() {
  $('#startskarm').hidden = true;
  $('#hud').hidden = false;
  $('#spel').hidden = false;
  startaNiva(0);
  layout();
  tala(D.FRASER.start);
  skicka('round_start');
}

function init() {
  duk = $('#duk'); ctx = duk.getContext('2d'); scen = $('#scen');
  $('#startkotte').innerHTML = kotten('glad');
  $('#spela').addEventListener('click', starta);
  $('#tom').addEventListener('click', function () { tomt(); tala(D.FRASER.tom); });
  $('#ljud').addEventListener('click', function () {
    S.ljud = !S.ljud;
    this.textContent = S.ljud ? '🔊' : '🔇';
    this.setAttribute('aria-pressed', S.ljud ? 'true' : 'false');
    this.setAttribute('aria-label', S.ljud ? 'Stäng av ljudet' : 'Sätt på ljudet');
    if (!S.ljud) { if (window.__rostStopp) window.__rostStopp(); skicka('sound_off'); }
  });
  $('#rutaKnapp').addEventListener('click', function () {
    const sista = S.niva === D.nivaer.length - 1;
    if (sista) { S.stjarnor = [0, 0, 0]; startaNiva(0); }
    else startaNiva(S.niva + 1);
  });
  $('#nivaKnapp').addEventListener('click', function () {
    startaNiva((S.niva + 1) % D.nivaer.length);
  });
  window.addEventListener('resize', layout);
  document.addEventListener('keydown', function (e) {
    if ($('#startskarm').hidden !== true) return;
    const pin = niva().palett[['1', '2', '3', '4', '5'].indexOf(e.key)];
    if (pin) tryck(pin);
    else if (e.key === 'Backspace') tomt();
  });
  window.__game = { S: S, startaNiva: startaNiva, tryck: tryck, niva: niva, uppgift: uppgift,
                    layout: layout, tomt: tomt, blandning: blandning, nyckel: nyckel,
                    ritaMal: ritaMal, ritaSkala: ritaSkala, färdig: färdig,
                    losningFur: losningFur, malFarg: malFarg, sak: sak };
  /* watchdog: rAF driver pulserna, men om fönstret bakgrunds-läggs tar
     intervallet över så att paus inte fastnar för alltid. */
  slumpa();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout();
}

let senaste = Date.now();
function slumpa() {
  requestAnimationFrame(function () {
    if (S.ritas && $('#startskarm').hidden) layout();
    senaste = Date.now();
    slumpa();
  });
}
setInterval(function () {
  if (S.ritas && $('#startskarm').hidden && Date.now() - senaste > 320 && !document.hidden) {
    layout(); senaste = Date.now();
  }
}, 100);

document.addEventListener('DOMContentLoaded', init);
})();