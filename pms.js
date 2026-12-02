/* Palhares Mulligan System (PMS) · Mono-Green Landfall
   Motor de puntuación. Sin dependencias: sirve en el navegador y en Node (tests).
   Datos de cartas (coste y nombres por idioma) tomados de Scryfall el 2/12/2026. */
(function (root) {
  'use strict';

  // value: puntos de la primera copia. mv: coste de maná (para el bonus de curva).
  var CARDS = [
    { id: 'llanowar-elves', name: 'Llanowar Elves', value: 1, mv: 1, mana: true,
      aliases: ['Elfos de Llanowar', 'Elfes de Llanowar', 'Llanowarelfen', 'Elfi di Llanowar'] },
    { id: 'sazhs-chocobo', name: "Sazh's Chocobo", value: 1, mv: 1,
      aliases: ['Chocobo de Sazh', 'Sazhs Chocobo', 'Chocobo di Sazh'] },
    { id: 'icetill-explorer', name: 'Icetill Explorer', value: 1, mv: 4,
      aliases: ['Escultista de arrastres glaciares', 'Explorateur laboureur de glace', 'Eispflug-Entdecker', 'Esploratore Scioglighiaccio'] },
    { id: 'mightform-harmonizer', name: 'Mightform Harmonizer', value: 1, mv: 4,
      aliases: ['Armonizante vigorforme', 'Harmonisateur puissaforme', 'Machtgestalt-Harmonisierer', 'Armonizzatore Forzamorfo'] },
    { id: 'earthbender-ascension', name: 'Earthbender Ascension', value: 1, mv: 3,
      aliases: ['Ascenso de la maestra de la tierra', 'Ascension du maître de la Terre', 'Aufstieg der Erdbändigerin', 'Ascensione della Dominatrice della Terra'] },
    { id: 'keen-eyed-curator', name: 'Keen-Eyed Curator', value: 1, mv: 2,
      aliases: ['Conservador con buen ojo', "Conservateur à l'œil perçant", 'Scharfäugiger Konservator', 'Curatore dallo Sguardo Acuto'] },
    { id: 'surrak-elusive-hunter', name: 'Surrak, Elusive Hunter', value: 1, mv: 3,
      aliases: ['Surrak, cazador esquivo', 'Surrak, chasseur insaisissable', 'Surrak, subtiler Jäger', 'Surrak, Cacciatore Elusivo'] },
    { id: 'lumbering-worldwagon', name: 'Lumbering Worldwagon', value: 1, mv: 3,
      aliases: ['Travesamundos pesado', 'Char-monde mugissant', 'Behäbiger Weltenwagen', 'Carro Giramondo dal Passo Pesante'] },
    { id: 'esper-origins', name: 'Esper Origins', value: 0.5, mv: 2,
      aliases: ['Linaje de los espers', 'Un lien entre humain et chimère', 'Ursprünge der Esper', "Origine dell'Esper"] },
    { id: 'shared-roots', name: 'Shared Roots', value: 0.5, mv: 2,
      aliases: ['Raíces compartidas', 'Racines partagées', 'Gemeinsame Wurzeln', 'Radici Condivise'] },
    { id: 'meltstriders-resolve', name: "Meltstrider's Resolve", value: 0.5, mv: 1,
      aliases: ['Valor de derretidante', "Résolution de l'enjambeur de fusion", 'Entschlossenheit der Schmelzschreiter', 'Determinazione dello Scioglitore'] },
    { id: 'sapling-nursery', name: 'Sapling Nursery', value: 0.5, mv: 8,
      aliases: ['Vivero de retoños', "Pépinière d'arbrisseaux", 'Baumschule', 'Vivaio di Alberelli'] },
    { id: 'forest', name: 'Forest', land: true,
      aliases: ['Bosque', 'Floresta', 'Forêt', 'Wald', 'Foresta'] },
    { id: 'fabled-passage', name: 'Fabled Passage', land: true, landfall: true,
      aliases: ['Pasaje de leyenda', 'Passagem Fabulosa', 'Passage merveilleux', 'Sagenumwobener Durchgang', 'Passaggio Leggendario'] },
    { id: 'escape-tunnel', name: 'Escape Tunnel', land: true, landfall: true,
      aliases: ['Túnel de escape', 'Túnel de Fuga', "Tunnel d'évasion", 'Fluchttunnel', 'Galleria di Fuga'] },
    { id: 'ba-sing-se', name: 'Ba Sing Se', land: true, utility: true, aliases: [] },
    // Comodines para lo que el sistema no puntúa o la lectura no reconoce.
    { id: 'other-land', name: 'Other land', land: true, generic: true, aliases: [] },
    { id: 'other-card', name: 'Other card', value: 0, generic: true, aliases: [] }
  ];
  var BY_ID = {};
  CARDS.forEach(function (c) { BY_ID[c.id] = c; });

  var LAND_SCORE = { 0: 0, 1: 0.5, 2: 2, 3: 3, 4: 2.5, 5: 2, 6: 1.5, 7: 1 };

  /* hand: { idDeCarta: copias }. Devuelve la puntuación y cada paso que la explica.
     steps[].key identifica la regla; la interfaz la traduce. */
  function score(hand) {
    var steps = [];
    var lands = 0, total = 0;
    CARDS.forEach(function (c) {
      var n = Math.max(0, Math.floor(hand[c.id] || 0));
      total += n;
      if (c.land) lands += n;
    });

    // Paso 1 · regla dura
    var hard = null;
    if (lands === 1) hard = 'one-land';
    // Extensión: el texto del sistema no habla de 0 tierras; se trata igual que 1.
    if (lands === 0) hard = 'no-lands';

    // Paso 2 · tierras
    var landPts = LAND_SCORE[Math.min(lands, 7)];
    steps.push({ key: 'lands', lands: lands, points: landPts });

    // Pasos 3 y 4 · valor de las cartas y redundancia
    var cardPts = 0, redundancyPts = 0;
    CARDS.forEach(function (c) {
      if (c.land) return;
      var n = Math.max(0, Math.floor(hand[c.id] || 0));
      if (!n) return;
      if (c.generic) { steps.push({ key: 'unscored', card: c.id, copies: n, points: 0 }); return; }
      cardPts += c.value;
      steps.push({ key: 'card', card: c.id, copies: n, points: c.value });
      if (n > 1) {
        if (c.mana) {
          steps.push({ key: 'mana-extra', card: c.id, copies: n, points: 0 });
        } else {
          var pen = -0.5 * Math.max(0, Math.min(n, 4) - 2);
          redundancyPts += pen;
          steps.push({ key: 'redundancy', card: c.id, copies: n, points: pen });
        }
      }
    });

    // Paso 5 · bonus de curva (una sola vez)
    var curve = 0, curveWith = null;
    if ((hand['llanowar-elves'] || 0) > 0) {
      CARDS.some(function (c) {
        if (!c.land && !c.generic && (c.mv === 3 || c.mv === 4) && (hand[c.id] || 0) > 0) { curveWith = c.id; return true; }
        return false;
      });
      if (curveWith) curve = 0.5;
    }
    steps.push({ key: 'curve', points: curve, card: curveWith, hasElves: (hand['llanowar-elves'] || 0) > 0 });

    // Paso 6 · clasificación
    var totalPts = landPts + cardPts + redundancyPts + curve;
    var byScore = totalPts >= 6 ? 'keep' : (totalPts >= 4 ? 'contextual' : 'mulligan');
    var verdict = hard ? 'mulligan' : byScore;

    var landNotes = CARDS.filter(function (c) { return c.land && (c.landfall || c.utility) && (hand[c.id] || 0) > 0; })
      .map(function (c) { return c.id; });

    return {
      total: totalPts, verdict: verdict, byScore: byScore, hardRule: hard,
      lands: lands, cards: total, landPoints: landPts, cardPoints: cardPts,
      redundancyPoints: redundancyPts, curvePoints: curve, steps: steps, landNotes: landNotes
    };
  }

  /* ---------- Reconocer nombres de carta en texto leído por OCR ---------- */
  function norm(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/œ/g, 'oe').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '');
  }
  function lev(a, b) {
    var m = a.length, n = b.length, i, j;
    if (!m) return n; if (!n) return m;
    var prev = [], cur = [];
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur = [i];
      for (j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }
  var ALIASES = [];
  CARDS.forEach(function (c) {
    if (c.generic) return;
    [c.name].concat(c.aliases).forEach(function (a) {
      ALIASES.push({ id: c.id, text: norm(a), words: a.trim().split(/[\s-]+/).length });
    });
  });
  function similarity(alias, s) {
    if (!s) return 0;
    var d = lev(alias, s), L = Math.max(alias.length, s.length);
    if (alias.length < 5) return d === 0 ? 1 : 0;      // nombres muy cortos: solo exactos
    if (alias.length <= 7 && d > 1) return 0;           // cortos: un error como mucho
    return 1 - d / L;
  }
  /* words: [{text, x0, x1, y0, y1}] de una misma línea. Devuelve las cartas halladas. */
  function matchWords(words, minSim) {
    minSim = minSim || 0.8;
    var cands = [], i, k, a;
    for (i = 0; i < words.length; i++) {
      for (a = 0; a < ALIASES.length; a++) {
        var al = ALIASES[a];
        for (k = Math.max(1, al.words - 1); k <= al.words + 2 && i + k <= words.length; k++) {
          var s = '';
          for (var w = i; w < i + k; w++) s += norm(words[w].text);
          if (Math.abs(s.length - al.text.length) > 3) continue;
          var sim = similarity(al.text, s);
          if (sim >= (al.text.length >= 12 ? Math.min(minSim, 0.78) : minSim)) cands.push({ id: al.id, sim: sim, from: i, to: i + k });
        }
      }
    }
    cands.sort(function (p, q) { return q.sim - p.sim || (q.to - q.from) - (p.to - p.from); });
    var used = [], out = [];
    cands.forEach(function (c) {
      for (var w = c.from; w < c.to; w++) if (used[w]) return;
      for (w = c.from; w < c.to; w++) used[w] = true;
      var ws = words.slice(c.from, c.to);
      out.push({
        id: c.id, sim: c.sim,
        x0: Math.min.apply(null, ws.map(function (o) { return o.x0; })),
        x1: Math.max.apply(null, ws.map(function (o) { return o.x1; })),
        y0: Math.min.apply(null, ws.map(function (o) { return o.y0; })),
        y1: Math.max.apply(null, ws.map(function (o) { return o.y1; }))
      });
    });
    return out;
  }
  /* matches con coordenadas relativas (0..1). Dos lecturas de la misma carta física
     (título y línea de tipo, o dos pasadas) comparten columna: se cuentan una vez. */
  function dedupe(matches, dx) {
    dx = dx || 0.055;
    var kept = [];
    matches.slice().sort(function (p, q) { return q.sim - p.sim; }).forEach(function (m) {
      var xc = (m.x0 + m.x1) / 2;
      var dup = kept.some(function (o) {
        return o.id === m.id && (Math.abs((o.x0 + o.x1) / 2 - xc) < dx || (m.x0 < o.x1 && o.x0 < m.x1));
      });
      if (!dup) kept.push(m);
    });
    return kept;
  }

  /* Agrupa las lecturas por altura. En una mano en fila, los títulos comparten altura, y las
     líneas de tipo («Basic Land — Forest») o un nombre citado en el texto de otra carta caen
     en otra franja. Devuelve las franjas, de la que más nombres reúne a la que menos. */
  function rows(matches, tol) {
    tol = tol || 0.035;
    var left = matches.slice().sort(function (p, q) { return (p.y0 + p.y1) - (q.y0 + q.y1); });
    var out = [];
    while (left.length) {
      var best = null;
      left.forEach(function (m) {
        var y = (m.y0 + m.y1) / 2;
        var inside = left.filter(function (o) { var v = (o.y0 + o.y1) / 2; return v >= y - 0.004 && v <= y + tol; });
        if (!best || inside.length > best.length) best = inside;
      });
      out.push(best);
      left = left.filter(function (m) { return best.indexOf(m) < 0; });
    }
    // Las franjas con algo más que tierras básicas van primero: una fila de líneas de tipo
    // («Basic Land — Forest» tres veces) no debe ganarle a la fila de títulos.
    function rank(r) { return r.filter(function (m) { return m.id !== 'forest'; }).length * 100 + r.length; }
    return out.sort(function (p, q) { return rank(q) - rank(p); });
  }

  /* Rescate de tierras básicas: si el título «Forest» no se leyó pero su línea de tipo
     («Basic Land — Forest») sí, la carta está ahí. Se añade solo si cae en una columna
     donde no se ha leído ningún título, para no contar un nombre citado en otra carta. */
  function rescueLands(hand, others) {
    var xs = hand.map(function (m) { return m.x0; }).sort(function (p, q) { return p - q; });
    var pitch = 0.12;
    for (var i = 1; i < xs.length; i++) { var g = xs[i] - xs[i - 1]; if (g > 0.05 && g < pitch) pitch = g; }
    var out = hand.slice();
    others.slice().sort(function (p, q) { return q.sim - p.sim; }).forEach(function (m) {
      if (!BY_ID[m.id].land) return;
      var xc = (m.x0 + m.x1) / 2;
      var taken = out.some(function (o) { return xc > o.x0 - 0.01 && xc < o.x0 + pitch * 0.92; });
      if (!taken) out.push({ id: m.id, sim: m.sim, x0: xc - pitch * 0.5, x1: xc + pitch * 0.1, y0: m.y0, y1: m.y1, rescued: true });
    });
    return out;
  }

  /* Franja de los títulos: de la lectura más alta a la más baja de los nombres que no son
     tierras básicas (un «Forest» suelto puede salir de una línea de tipo), con margen. */
  function titleZone(matches) {
    var ts = matches.filter(function (m) { return m.id !== 'forest' && m.sim >= 0.85; });
    if (!ts.length) return null;
    var ys = ts.map(function (m) { return (m.y0 + m.y1) / 2; }).sort(function (p, q) { return p - q; });
    // Sin valores sueltos: se descarta un nombre a más de 0,25 de la mediana.
    var med = ys[Math.floor(ys.length / 2)];
    ys = ys.filter(function (y) { return Math.abs(y - med) <= 0.25; });
    return { y0: Math.max(0, ys[0] - 0.08), y1: Math.min(1, ys[ys.length - 1] + 0.08) };
  }
  function inZone(matches, zone) {
    return matches.filter(function (m) { var y = (m.y0 + m.y1) / 2; return y >= zone.y0 && y <= zone.y1; });
  }
  // Una mano inicial tiene 7 cartas como mucho: si sale alguna más, sobran las lecturas más dudosas.
  function capHand(matches, n) {
    if (matches.length <= n) return matches;
    return matches.slice().sort(function (p, q) { return q.sim - p.sim; }).slice(0, n);
  }

  var api = { CARDS: CARDS, BY_ID: BY_ID, LAND_SCORE: LAND_SCORE, score: score, norm: norm, matchWords: matchWords, dedupe: dedupe, rows: rows, rank: function (r) { return r.filter(function (m) { return m.id !== 'forest'; }).length * 100 + r.length; }, rescueLands: rescueLands, titleZone: titleZone, inZone: inZone, capHand: capHand };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PMS = api;
})(typeof window !== 'undefined' ? window : globalThis);
