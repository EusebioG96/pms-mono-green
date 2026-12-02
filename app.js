/* Interfaz: captura -> OCR en el navegador -> mano editable -> puntuación explicada. */
(function () {
  'use strict';
  var TESSERACT_URL = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';

  var T = {
    en: {
      eyebrow: 'Mono-Green Landfall · opening hands',
      lead: 'Drop a screenshot of your opening hand. The page reads the card names, scores the hand with the Palhares Mulligan System and shows where every point comes from.',
      shotTitle: 'Your screenshot', dropMain: 'Drop a screenshot here, paste it (Ctrl+V) or click to choose a file',
      dropSub: 'Works best with the seven cards side by side and their names readable.',
      example: 'Try the example hand', clear: 'Clear the hand',
      handTitle: 'The hand', handHint: 'Check what was read and fix it with + and −. Cards the system does not score go under “Other card”; lands not listed go under “Other land”.',
      resTitle: 'Score and why', credit: 'Mulligan system by Professor P. C. Palhares (Palhares Academy). Built by ManaLab.',
      privacy: 'Your screenshot is read in your browser and is not uploaded anywhere. The text reader (Tesseract.js) is downloaded from jsDelivr the first time.',
      gValue1: 'Worth 1 point', gValue05: 'Worth 0.5 points', gLands: 'Lands', gOther: 'Not scored',
      cards: '{n} of 7 cards', empty: 'Add a screenshot or build the hand by hand to see the score.',
      keep: 'KEEP', contextual: 'CONTEXTUAL HAND', mulligan: 'MULLIGAN', points: 'points',
      thStep: 'Step', thPts: 'Points', total: 'Final score',
      whyKeep: '<strong>6 points or more:</strong> the hand can execute the game plan.',
      whyContextual: '<strong>Between 4 and 5.5 points:</strong> the score alone does not decide. Weigh the context below.',
      whyMulligan: '<strong>3.5 points or less:</strong> the hand does not convert its resources into pressure well enough.',
      whyOneLand: '<strong>Hard rule: 1 land = automatic mulligan,</strong> whatever the score says ({pts} points here). The hand depends too much on drawing a second land, and Llanowar Elves does not override the rule.',
      whyNoLands: '<strong>No lands: mulligan.</strong> The system’s text only names the one-land rule; this page treats zero lands the same way.',
      sLands: 'Lands: {n}', sLandsNote3: 'Three lands is the maximum value.', sLandsNoteMore: 'From the fourth land, each extra land takes 0.5 away.', sLandsNoteFew: 'Fewer than three lands is worth less.',
      sCard: '{card}', sCardNote: 'First copy', sUnscored: '{card} ×{n}', sUnscoredNote: 'Not scored by the system',
      sRed: '{card} ×{n}: redundancy', sRedNote2: 'The second copy adds nothing.', sRedNote3: 'Second copy 0; third and fourth copies −0.5 each.',
      sMana: '{card} ×{n}: extra copies', sManaNote: 'Mana creature exception: worth 0, no penalty.',
      sCurve: 'Curve bonus', sCurveYes: 'Llanowar Elves + {card} (a 3- or 4-drop). Applied once.', sCurveNoElves: 'Needs Llanowar Elves plus a 3- or 4-drop.', sCurveNoDrop: 'Llanowar Elves, but no 3- or 4-drop.',
      ctxTitle: 'Context to weigh', ctx: ['Play or draw', 'Matchup', 'Curve', 'Available Landfall triggers', 'Quality of the threats', 'Interaction', 'Dependence on future draws'],
      ctxLand: '{card} is in the hand: its extra value is not in the score, so count it here.',
      warnCount: 'The system is written for seven cards; this hand has {n}.',
      stLoading: 'Loading the text reader…', stReading: 'Reading the cards… {p}%', stFound: 'Read {n} of 7 cards. Check the hand below and add what is missing.', stAll: 'Read 7 cards. Check them below.',
      stNone: 'No card names could be read. Build the hand by hand below, or try a larger screenshot.', stError: 'The text reader could not be loaded. Build the hand by hand below.',
      roles: { 'llanowar-elves': 'Primary acceleration', 'sazhs-chocobo': 'Early Landfall threat', 'icetill-explorer': 'Landfall threat', 'mightform-harmonizer': 'Major payoff', 'earthbender-ascension': 'Central engine', 'keen-eyed-curator': 'Board development', 'surrak-elusive-hunter': 'Top-end threat', 'lumbering-worldwagon': 'High-impact threat', 'esper-origins': 'Selection', 'shared-roots': 'Utility', 'meltstriders-resolve': 'Interaction and protection', 'sapling-nursery': 'Development', 'forest': 'Basic land', 'fabled-passage': 'Extra Landfall trigger', 'escape-tunnel': 'Extra Landfall trigger', 'ba-sing-se': 'Utility land', 'other-land': 'Any land not listed', 'other-card': 'Any other non-land card' },
      names: { 'other-land': 'Other land', 'other-card': 'Other card' }
    },
    pt: {
      eyebrow: 'Mono-Green Landfall · mãos iniciais',
      lead: 'Solte um print da sua mão inicial. A página lê os nomes das cartas, pontua a mão com o Palhares Mulligan System e mostra de onde vem cada ponto.',
      shotTitle: 'Seu print', dropMain: 'Solte um print aqui, cole (Ctrl+V) ou clique para escolher um arquivo',
      dropSub: 'Funciona melhor com as sete cartas lado a lado e os nomes legíveis.',
      example: 'Testar a mão de exemplo', clear: 'Limpar a mão',
      handTitle: 'A mão', handHint: 'Confira o que foi lido e corrija com + e −. As cartas que o sistema não pontua vão em «Outra carta»; os terrenos que não estão na lista, em «Outro terreno».',
      resTitle: 'Pontuação e por quê', credit: 'Sistema de mulligan do Professor P. C. Palhares (Palhares Academy). Feito pelo ManaLab.',
      privacy: 'O print é lido no seu navegador e não é enviado para lugar nenhum. O leitor de texto (Tesseract.js) é baixado do jsDelivr na primeira vez.',
      gValue1: 'Valem 1 ponto', gValue05: 'Valem 0,5 ponto', gLands: 'Terrenos', gOther: 'Não pontuam',
      cards: '{n} de 7 cartas', empty: 'Adicione um print ou monte a mão manualmente para ver a pontuação.',
      keep: 'KEEP', contextual: 'MÃO CONTEXTUAL', mulligan: 'MULLIGAN', points: 'pontos',
      thStep: 'Etapa', thPts: 'Pontos', total: 'Pontuação final',
      whyKeep: '<strong>6 pontos ou mais:</strong> a mão consegue executar o plano de jogo.',
      whyContextual: '<strong>Entre 4 e 5,5 pontos:</strong> só a pontuação não decide. Avalie o contexto abaixo.',
      whyMulligan: '<strong>3,5 pontos ou menos:</strong> a mão não converte bem seus recursos em pressão.',
      whyOneLand: '<strong>Regra fixa: 1 terreno = mulligan automático,</strong> não importa a pontuação (aqui, {pts} pontos). A mão depende demais de comprar um segundo terreno, e Llanowar Elves não anula a regra.',
      whyNoLands: '<strong>Sem terrenos: mulligan.</strong> O texto do sistema só cita a regra de um terreno; esta página trata zero terrenos da mesma forma.',
      sLands: 'Terrenos: {n}', sLandsNote3: 'Três terrenos é o valor máximo.', sLandsNoteMore: 'A partir do quarto, cada terreno a mais tira 0,5.', sLandsNoteFew: 'Menos de três terrenos vale menos.',
      sCard: '{card}', sCardNote: 'Primeira cópia', sUnscored: '{card} ×{n}', sUnscoredNote: 'O sistema não pontua esta carta',
      sRed: '{card} ×{n}: redundância', sRedNote2: 'A segunda cópia não soma.', sRedNote3: 'Segunda cópia, 0; terceira e quarta, −0,5 cada.',
      sMana: '{card} ×{n}: cópias extras', sManaNote: 'Exceção das criaturas de mana: valem 0 e não penalizam.',
      sCurve: 'Bônus de curva', sCurveYes: 'Llanowar Elves + {card} (custo 3 ou 4). Aplicado uma única vez.', sCurveNoElves: 'Precisa de Llanowar Elves e de uma carta de custo 3 ou 4.', sCurveNoDrop: 'Tem Llanowar Elves, mas nenhuma carta de custo 3 ou 4.',
      ctxTitle: 'Contexto a avaliar', ctx: ['Se você joga primeiro ou segundo', 'O matchup', 'A curva', 'Os gatilhos de Landfall disponíveis', 'A qualidade das ameaças', 'A interação', 'Quanto você depende das próximas compras'],
      ctxLand: 'Há {card} na mão: o valor extra dele não está na pontuação, então considere aqui.',
      warnCount: 'O sistema foi escrito para sete cartas; esta mão tem {n}.',
      stLoading: 'Carregando o leitor de texto…', stReading: 'Lendo as cartas… {p}%', stFound: '{n} de 7 cartas lidas. Confira a mão abaixo e adicione o que faltar.', stAll: '7 cartas lidas. Confira abaixo.',
      stNone: 'Não foi possível ler nenhum nome de carta. Monte a mão manualmente abaixo ou tente um print maior.', stError: 'Não foi possível carregar o leitor de texto. Monte a mão manualmente abaixo.',
      roles: { 'llanowar-elves': 'Aceleração principal', 'sazhs-chocobo': 'Ameaça inicial de Landfall', 'icetill-explorer': 'Ameaça de Landfall', 'mightform-harmonizer': 'Grande payoff', 'earthbender-ascension': 'Motor central', 'keen-eyed-curator': 'Desenvolvimento de mesa', 'surrak-elusive-hunter': 'Ameaça do topo da curva', 'lumbering-worldwagon': 'Ameaça de alto impacto', 'esper-origins': 'Seleção', 'shared-roots': 'Utilidade', 'meltstriders-resolve': 'Interação e proteção', 'sapling-nursery': 'Desenvolvimento', 'forest': 'Terreno básico', 'fabled-passage': 'Gatilho extra de Landfall', 'escape-tunnel': 'Gatilho extra de Landfall', 'ba-sing-se': 'Terreno utilitário', 'other-land': 'Qualquer terreno que não esteja na lista', 'other-card': 'Qualquer outra carta que não seja terreno' },
      names: { 'other-land': 'Outro terreno', 'other-card': 'Outra carta' }
    },
    es: {
      eyebrow: 'Mono-Green Landfall · manos iniciales',
      lead: 'Suelta una captura de tu mano inicial. La página lee los nombres de las cartas, puntúa la mano con el Palhares Mulligan System y enseña de dónde sale cada punto.',
      shotTitle: 'Tu captura', dropMain: 'Suelta aquí una captura, pégala (Ctrl+V) o haz clic para elegir un archivo',
      dropSub: 'Va mejor con las siete cartas una al lado de otra y los nombres legibles.',
      example: 'Probar la mano de ejemplo', clear: 'Vaciar la mano',
      handTitle: 'La mano', handHint: 'Revisa lo que se ha leído y corrígelo con + y −. Las cartas que el sistema no puntúa van en «Otra carta»; las tierras que no están en la lista, en «Otra tierra».',
      resTitle: 'Puntuación y por qué', credit: 'Sistema de mulligan del Professor P. C. Palhares (Palhares Academy). Hecho por ManaLab.',
      privacy: 'La captura se lee en tu navegador y no se sube a ningún sitio. El lector de texto (Tesseract.js) se descarga de jsDelivr la primera vez.',
      gValue1: 'Valen 1 punto', gValue05: 'Valen 0,5 puntos', gLands: 'Tierras', gOther: 'No puntúan',
      cards: '{n} de 7 cartas', empty: 'Añade una captura o monta la mano a mano para ver la puntuación.',
      keep: 'TE LA QUEDAS', contextual: 'MANO CONTEXTUAL', mulligan: 'MULLIGAN', points: 'puntos',
      thStep: 'Paso', thPts: 'Puntos', total: 'Puntuación final',
      whyKeep: '<strong>6 puntos o más:</strong> la mano puede ejecutar el plan de juego.',
      whyContextual: '<strong>Entre 4 y 5,5 puntos:</strong> la puntuación sola no decide. Valora el contexto de abajo.',
      whyMulligan: '<strong>3,5 puntos o menos:</strong> la mano no convierte bien sus recursos en presión.',
      whyOneLand: '<strong>Regla dura: 1 tierra = mulligan automático,</strong> diga lo que diga la puntuación (aquí, {pts} puntos). La mano depende demasiado de robar una segunda tierra, y Llanowar Elves no anula la regla.',
      whyNoLands: '<strong>Sin tierras: mulligan.</strong> El texto del sistema solo nombra la regla de una tierra; esta página trata igual las cero tierras.',
      sLands: 'Tierras: {n}', sLandsNote3: 'Tres tierras es el valor máximo.', sLandsNoteMore: 'Desde la cuarta, cada tierra de más resta 0,5.', sLandsNoteFew: 'Menos de tres tierras vale menos.',
      sCard: '{card}', sCardNote: 'Primera copia', sUnscored: '{card} ×{n}', sUnscoredNote: 'El sistema no la puntúa',
      sRed: '{card} ×{n}: redundancia', sRedNote2: 'La segunda copia no suma.', sRedNote3: 'Segunda copia, 0; tercera y cuarta, −0,5 cada una.',
      sMana: '{card} ×{n}: copias de más', sManaNote: 'Excepción de las criaturas de maná: valen 0 y no penalizan.',
      sCurve: 'Bonus de curva', sCurveYes: 'Llanowar Elves + {card} (coste 3 o 4). Se aplica una sola vez.', sCurveNoElves: 'Hace falta Llanowar Elves y una carta de coste 3 o 4.', sCurveNoDrop: 'Hay Llanowar Elves, pero ninguna carta de coste 3 o 4.',
      ctxTitle: 'Contexto que hay que valorar', ctx: ['Si vas primero o segundo', 'El emparejamiento', 'La curva', 'Los disparos de Landfall disponibles', 'La calidad de las amenazas', 'La interacción', 'Cuánto dependes de los próximos robos'],
      ctxLand: 'Hay {card} en la mano: su valor extra no está en la puntuación, así que cuéntalo aquí.',
      warnCount: 'El sistema está escrito para siete cartas; esta mano tiene {n}.',
      stLoading: 'Cargando el lector de texto…', stReading: 'Leyendo las cartas… {p} %', stFound: 'Leídas {n} de 7 cartas. Revisa la mano de abajo y añade lo que falte.', stAll: 'Leídas 7 cartas. Revísalas abajo.',
      stNone: 'No se ha podido leer ningún nombre de carta. Monta la mano a mano abajo o prueba con una captura más grande.', stError: 'No se ha podido cargar el lector de texto. Monta la mano a mano abajo.',
      roles: { 'llanowar-elves': 'Aceleración principal', 'sazhs-chocobo': 'Amenaza temprana de Landfall', 'icetill-explorer': 'Amenaza de Landfall', 'mightform-harmonizer': 'Gran remate', 'earthbender-ascension': 'Motor central', 'keen-eyed-curator': 'Desarrollo de mesa', 'surrak-elusive-hunter': 'Amenaza de la parte alta', 'lumbering-worldwagon': 'Amenaza de gran impacto', 'esper-origins': 'Selección', 'shared-roots': 'Utilidad', 'meltstriders-resolve': 'Interacción y protección', 'sapling-nursery': 'Desarrollo', 'forest': 'Tierra básica', 'fabled-passage': 'Disparo extra de Landfall', 'escape-tunnel': 'Disparo extra de Landfall', 'ba-sing-se': 'Tierra de utilidad', 'other-land': 'Cualquier tierra que no esté en la lista', 'other-card': 'Cualquier otra carta que no sea tierra' },
      names: { 'other-land': 'Otra tierra', 'other-card': 'Otra carta' }
    }
  };

  var lang = (function () {
    try { var s = localStorage.getItem('pms-lang'); if (s && T[s]) return s; } catch (e) {}
    var nav = (navigator.language || 'en').toLowerCase();
    return nav.indexOf('pt') === 0 ? 'pt' : nav.indexOf('es') === 0 ? 'es' : 'en';
  })();
  var hand = {};
  var statusMsg = null;
  var $ = function (id) { return document.getElementById(id); };
  function t(key, vars) {
    var s = T[lang][key];
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cardName(id) { return T[lang].names[id] || PMS.BY_ID[id].name; }
  function num(n) { var s = (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n); return lang !== 'en' ? s.replace('.', ',') : s; }
  function plain(n) { var s = String(n); return lang !== 'en' ? s.replace('.', ',') : s; }

  /* ---------- pintar ---------- */
  function renderStatic() {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    Array.prototype.forEach.call(document.querySelectorAll('.lang button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    if (statusMsg) $('status').textContent = t(statusMsg.key, statusMsg.vars);
  }
  function renderCards() {
    var groups = [
      ['gValue1', PMS.CARDS.filter(function (c) { return c.value === 1; })],
      ['gValue05', PMS.CARDS.filter(function (c) { return c.value === 0.5; })],
      ['gLands', PMS.CARDS.filter(function (c) { return c.land; })],
      ['gOther', PMS.CARDS.filter(function (c) { return c.generic && !c.land; })]
    ];
    var h = '';
    groups.forEach(function (g) {
      h += '<p class="group">' + esc(t(g[0])) + '</p>';
      g[1].forEach(function (c) {
        var n = hand[c.id] || 0, nm = esc(cardName(c.id));
        h += '<div class="card' + (n ? ' on' : '') + '"><div class="nm"><b>' + nm + '</b><small>' + esc(T[lang].roles[c.id]) + '</small></div>' +
          '<button type="button" data-id="' + c.id + '" data-d="-1" aria-label="− ' + nm + '"' + (n ? '' : ' disabled') + '>−</button>' +
          '<span class="q" aria-label="' + nm + ': ' + n + '">' + n + '</span>' +
          '<button type="button" data-id="' + c.id + '" data-d="1" aria-label="+ ' + nm + '">+</button></div>';
      });
    });
    $('cards').innerHTML = h;
  }
  function stepRow(s) {
    var label, note = '';
    if (s.key === 'lands') { label = t('sLands', { n: s.lands }); note = s.lands === 3 ? t('sLandsNote3') : s.lands > 3 ? t('sLandsNoteMore') : t('sLandsNoteFew'); }
    else if (s.key === 'card') { label = t('sCard', { card: cardName(s.card) }); note = t('sCardNote') + ' · ' + T[lang].roles[s.card]; }
    else if (s.key === 'unscored') { label = t('sUnscored', { card: cardName(s.card), n: s.copies }); note = t('sUnscoredNote'); }
    else if (s.key === 'redundancy') { label = t('sRed', { card: cardName(s.card), n: s.copies }); note = s.copies === 2 ? t('sRedNote2') : t('sRedNote3'); }
    else if (s.key === 'mana-extra') { label = t('sMana', { card: cardName(s.card), n: s.copies }); note = t('sManaNote'); }
    else if (s.key === 'curve') { label = t('sCurve'); note = s.points ? t('sCurveYes', { card: cardName(s.card) }) : (s.hasElves ? t('sCurveNoDrop') : t('sCurveNoElves')); }
    var cls = s.points < 0 ? ' neg' : s.points > 0 ? ' pos' : '';
    return '<tr><td>' + esc(label) + '<small>' + esc(note) + '</small></td><td class="p' + cls + '">' + (s.points === 0 ? '0' : num(s.points)) + '</td></tr>';
  }
  function renderResult() {
    var r = PMS.score(hand);
    var c = $('count');
    c.textContent = t('cards', { n: r.cards });
    c.className = 'count' + (r.cards === 7 ? '' : ' bad');
    if (!r.cards) { $('result').innerHTML = '<p class="hint">' + esc(t('empty')) + '</p>'; return; }
    var why = r.hardRule === 'one-land' ? t('whyOneLand', { pts: plain(r.total) }) : r.hardRule === 'no-lands' ? t('whyNoLands')
      : t(r.verdict === 'keep' ? 'whyKeep' : r.verdict === 'contextual' ? 'whyContextual' : 'whyMulligan');
    var h = '<div class="verdict"><span class="badge ' + r.verdict + '">' + esc(t(r.verdict)) + '</span>' +
      '<span class="pts">' + plain(r.total) + ' <small>' + esc(t('points')) + '</small></span></div>' +
      '<p class="why">' + why + '</p>';
    if (r.cards !== 7) h += '<p class="why">' + esc(t('warnCount', { n: r.cards })) + '</p>';
    h += '<div class="scale" aria-hidden="true"><div class="mulligan' + (r.byScore === 'mulligan' ? ' now' : '') + '">≤ ' + plain(3.5) + ' · ' + esc(t('mulligan')) + '</div>' +
      '<div class="contextual' + (r.byScore === 'contextual' ? ' now' : '') + '">4 – ' + plain(5.5) + ' · ' + esc(t('contextual')) + '</div>' +
      '<div class="keep' + (r.byScore === 'keep' ? ' now' : '') + '">6+ · ' + esc(t('keep')) + '</div></div>';
    h += '<table><thead><tr><th>' + esc(t('thStep')) + '</th><th class="p">' + esc(t('thPts')) + '</th></tr></thead><tbody>' +
      r.steps.map(stepRow).join('') +
      '<tr class="sum"><td>' + esc(t('total')) + '</td><td class="p">' + plain(r.total) + '</td></tr></tbody></table>';
    if (r.verdict === 'contextual' || r.landNotes.length) {
      h += '<div class="ctx"><h3>' + esc(t('ctxTitle')) + '</h3><ul>';
      r.landNotes.forEach(function (id) { h += '<li>' + esc(t('ctxLand', { card: cardName(id) })) + '</li>'; });
      if (r.verdict === 'contextual') T[lang].ctx.forEach(function (x) { h += '<li>' + esc(x) + '</li>'; });
      h += '</ul></div>';
    }
    $('result').innerHTML = h;
  }
  function render() { renderStatic(); renderCards(); renderResult(); }
  function setStatus(key, vars) { statusMsg = key ? { key: key, vars: vars } : null; $('status').textContent = key ? t(key, vars) : ''; }

  /* ---------- OCR ---------- */
  var workerP = null;
  function loadScript(src) {
    return new Promise(function (ok, ko) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
  }
  var progress = function () {};
  function getWorker() {
    if (!workerP) {
      workerP = (window.Tesseract ? Promise.resolve() : loadScript(TESSERACT_URL)).then(function () {
        return Tesseract.createWorker('eng', 1, {});
      }).then(function (w) {
        return w.setParameters({ tessedit_pageseg_mode: '11' }).then(function () { return w; }); // texto disperso
      });
      workerP.catch(function () { workerP = null; });
    }
    return workerP;
  }
  // Recorta una zona de la captura (en fracciones 0..1), la amplía k veces, la gira `deg`
  // grados y la pasa a grises. Devuelve el lienzo y cómo volver al marco de la captura.
  function prepare(img, box, k, mode, deg) {
    var W = img.naturalWidth, H = img.naturalHeight;
    var sx = Math.round(box.x0 * W), sy = Math.round(box.y0 * H);
    var sw = Math.max(1, Math.round((box.x1 - box.x0) * W)), sh = Math.max(1, Math.round((box.y1 - box.y0) * H));
    var w = Math.round(sw * k), h = Math.round(sh * k), r = (deg || 0) * Math.PI / 180;
    var cw = Math.ceil(Math.abs(w * Math.cos(r)) + Math.abs(h * Math.sin(r)));
    var ch = Math.ceil(Math.abs(w * Math.sin(r)) + Math.abs(h * Math.cos(r)));
    var cv = document.createElement('canvas');
    cv.width = cw; cv.height = ch;
    var cx = cv.getContext('2d', { willReadFrequently: true });
    cx.fillStyle = '#000'; cx.fillRect(0, 0, cw, ch);
    cx.imageSmoothingQuality = 'high';
    cx.translate(cw / 2, ch / 2); cx.rotate(r);
    cx.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
    cx.setTransform(1, 0, 0, 1, 0, 0);
    var d = cx.getImageData(0, 0, cw, ch), p = d.data;
    for (var i = 0; i < p.length; i += 4) {
      var g = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
      if (mode === 'binary') g = g > 120 ? 255 : 0;
      else if (mode === 'contrast') g = Math.max(0, Math.min(255, (g - 128) * 1.35 + 128));
      p[i] = p[i + 1] = p[i + 2] = g;
    }
    cx.putImageData(d, 0, 0);
    // Punto del lienzo girado -> fracción de la captura entera.
    function back(px, py) {
      var dx = px - cw / 2, dy = py - ch / 2;
      var x = dx * Math.cos(r) + dy * Math.sin(r) + w / 2, y = -dx * Math.sin(r) + dy * Math.cos(r) + h / 2;
      return { x: box.x0 + x / w * (box.x1 - box.x0), y: box.y0 + y / h * (box.y1 - box.y0) };
    }
    return { canvas: cv, back: back };
  }
  // Lee una zona y devuelve las cartas halladas, con coordenadas referidas a la captura entera.
  function readBox(worker, img, box, k, psm, mode, deg) {
    var pr = prepare(img, box, k, mode, deg);
    return worker.setParameters({ tessedit_pageseg_mode: String(psm) }).then(function () {
      return worker.recognize(pr.canvas);
    }).then(function (res) {
      var out = [];
      (res.data.lines || []).forEach(function (line) {
        var words = (line.words || []).map(function (wd) {
          var a = pr.back(wd.bbox.x0, (wd.bbox.y0 + wd.bbox.y1) / 2), b = pr.back(wd.bbox.x1, (wd.bbox.y0 + wd.bbox.y1) / 2);
          var hh = (wd.bbox.y1 - wd.bbox.y0) / pr.canvas.height * (box.y1 - box.y0) / 2;
          var ym = (a.y + b.y) / 2;
          return { text: wd.text, x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), y0: ym - hh, y1: ym + hh };
        });
        out = out.concat(PMS.matchWords(words));
      });
      return out;
    });
  }
  /* Dos fases. 1) Se lee la captura entera para encontrar a qué altura están los títulos.
     2) Se relee solo esa franja, ampliada, entera y por ventanas: ahí el lector acierta mucho más. */
  function readHand(img) {
    var FULL = { x0: 0, y0: 0, x1: 1, y1: 1 };
    var kFull = Math.min(4, Math.max(1, 3400 / img.naturalWidth));
    return getWorker().then(function (worker) {
      var done = 0, total = 13;
      function step(v) { done++; setStatus('stReading', { p: Math.min(99, Math.round(done / total * 100)) }); return v; }
      progress = function () {};
      setStatus('stReading', { p: 0 });
      var found = [];
      return readBox(worker, img, FULL, kFull, 11, 'contrast').then(step).then(function (m) {
        found = m;
        return readBox(worker, img, FULL, Math.min(4, Math.max(1, 2600 / img.naturalWidth)), 11, 'binary');
      }).then(step).then(function (m) {
        // Hasta tres franjas candidatas; gana la que más cartas distintas da al releerla.
        var cands = PMS.rows(found.concat(m)).slice(0, 3);
        total = 2 + cands.length * 13;
        var seen = found.concat(m);
        var best = [];
        return cands.reduce(function (p, row) {
          return p.then(function () { return readRow(worker, img, row, step); }).then(function (hand) {
            if (PMS.rank(hand) > PMS.rank(best)) best = hand;
          });
        }, Promise.resolve()).then(function () {
          if (best.length >= 7) return best;
          // Faltan cartas: puede ser una mano en abanico (Arena), con las cartas giradas.
          return readFan(worker, img, seen, function (v) { total += 1; return step(v); }).then(function (fan) {
            var merged = PMS.capHand(PMS.dedupe(best.concat(fan.hand)), 7);
            seen = seen.concat(fan.seen);
            if (merged.length >= 6) return merged;
            best = merged.length > best.length ? merged : best;
          // Sigue sin salir: se barre la captura por franjas para dar con la fila de títulos.
          return sweep(worker, img, function (v) { total += 1; return step(v); }).then(function (res) {
            seen = seen.concat(res.seen);
            if (!res.row.length) return best;
            return readRow(worker, img, res.row, step).then(function (hand) { return PMS.rank(hand) > PMS.rank(best) ? hand : best; });
          });
          });
        }).then(function (hand) { return PMS.capHand(PMS.rescueLands(hand, seen), 7); });
      });
    });
  }
  /* Mano en abanico: cada carta va girada unos grados y los títulos no están a la misma altura.
     1) La captura entera, girada a varios ángulos, para saber a qué altura caen los títulos.
     2) Solo esa franja, más ampliada, girada de 2 en 2 grados. Se suma lo que sale en cada giro. */
  function readFan(worker, img, seen, step) {
    var kFull = Math.min(3, Math.max(1, 2600 / img.naturalWidth));
    var coarse = [-15, -10, -5, 5, 10, 15], fine = [];
    for (var a = -16; a <= 16; a += 2) fine.push(a);
    var all = [];
    return coarse.reduce(function (p, deg) {
      return p.then(function () { return readBox(worker, img, { x0: 0, x1: 1, y0: 0, y1: 1 }, kFull, 11, 'gray', deg); })
        .then(step).then(function (m) { all = all.concat(m); });
    }, Promise.resolve()).then(function () {
      var zone = PMS.titleZone(seen.concat(all));
      if (!zone) return { hand: PMS.dedupe(all), seen: all };
      var box = { x0: 0, x1: 1, y0: zone.y0, y1: zone.y1 };
      var k = Math.min(4, Math.max(1, 4000 / img.naturalWidth));
      return fine.reduce(function (p, deg) {
        return p.then(function () { return readBox(worker, img, box, k, 11, 'gray', deg); })
          .then(step).then(function (m) { all = all.concat(m); });
      }, Promise.resolve()).then(function () {
        return { hand: PMS.dedupe(PMS.inZone(all, zone)), seen: all };
      });
    });
  }
  function sweep(worker, img, step) {
    var k = Math.min(3, Math.max(1, 3000 / img.naturalWidth)), hb = 0.04, ys = [];
    for (var y = 0.02; y + hb <= 0.98; y += 0.02) ys.push(y);
    var bestRow = [], seen = [];
    return ys.reduce(function (p, y) {
      return p.then(function () { return readBox(worker, img, { x0: 0, x1: 1, y0: y, y1: y + hb }, k, 6, 'gray'); })
        .then(step).then(function (m) {
          seen = seen.concat(m);
          var d = PMS.dedupe(m);
          if (PMS.rank(d) > PMS.rank(bestRow)) bestRow = d;
        });
    }, Promise.resolve()).then(function () { return { row: bestRow, seen: seen }; });
  }
  function readRow(worker, img, row, step) {
    var yc = row.reduce(function (s, o) { return s + (o.y0 + o.y1) / 2; }, 0) / row.length;
    var h = row.reduce(function (s, o) { return s + (o.y1 - o.y0); }, 0) / row.length;
    var k = Math.max(1.5, Math.min(6, 52 / (h * img.naturalHeight)));
    // La franja entera con varios ajustes, y luego por ventanas de dos o tres cartas.
    var jobs = [[0, 1, 6, 1, 1.3], [0, 1, 7, 1, 1.3], [0, 1, 6, 0.7, 1.3], [0, 1, 6, 1.25, 1.05], [0, 1, 7, 1.25, 1.05]];
    for (var x = 0; x <= 0.7001; x += 0.1) jobs.push([x, x + 0.3, 7, 1, 1.3]);
    var all = row.slice();
    return jobs.reduce(function (p, j) {
      return p.then(function () {
        return readBox(worker, img, { x0: j[0], x1: Math.min(1, j[1]), y0: Math.max(0, yc - j[4] * h), y1: Math.min(1, yc + j[4] * h) }, Math.min(6, k * j[3]), j[2], 'gray');
      }).then(step).then(function (m) { all = all.concat(m); });
    }, Promise.resolve()).then(function () { return PMS.dedupe(all); });
  }
  function handleFile(file) {
    if (!file || file.type.indexOf('image/') !== 0) return;
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      var pv = $('preview'); pv.src = url; pv.hidden = false;
      setStatus('stLoading');
      readHand(img).then(function (matches) {
        hand = {};
        matches.forEach(function (m) { hand[m.id] = Math.min(4, (hand[m.id] || 0) + 1); });
        // Forest puede ir repetido más de cuatro veces
        var forests = matches.filter(function (m) { return m.id === 'forest'; }).length; if (forests) hand.forest = forests;
        setStatus(matches.length >= 7 ? 'stAll' : matches.length ? 'stFound' : 'stNone', { n: matches.length });
        render();
      }).catch(function (e) { console.error(e); setStatus('stError'); });
    };
    img.src = url;
  }

  /* ---------- eventos ---------- */
  $('cards').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-id]'); if (!b) return;
    var id = b.getAttribute('data-id'), d = Number(b.getAttribute('data-d'));
    var max = PMS.BY_ID[id].land || PMS.BY_ID[id].generic ? 7 : 4;
    hand[id] = Math.max(0, Math.min(max, (hand[id] || 0) + d));
    renderCards(); renderResult();
    var again = $('cards').querySelector('button[data-id="' + id + '"][data-d="' + d + '"]');
    if (again && !again.disabled) again.focus();
  });
  $('file').addEventListener('change', function (e) { handleFile(e.target.files[0]); e.target.value = ''; });
  var drop = $('drop');
  ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
  ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
  drop.addEventListener('drop', function (e) { handleFile(e.dataTransfer.files[0]); });
  document.addEventListener('paste', function (e) {
    var items = (e.clipboardData || {}).items || [];
    for (var i = 0; i < items.length; i++) if (items[i].type.indexOf('image/') === 0) { handleFile(items[i].getAsFile()); break; }
  });
  $('example').addEventListener('click', function () {
    hand = { forest: 1, 'llanowar-elves': 1, 'sazhs-chocobo': 1, 'earthbender-ascension': 1, 'mightform-harmonizer': 1, 'esper-origins': 1, 'shared-roots': 1 };
    setStatus(null); render();
  });
  $('clear').addEventListener('click', function () { hand = {}; $('preview').hidden = true; setStatus(null); render(); });
  Array.prototype.forEach.call(document.querySelectorAll('.lang button'), function (b) {
    b.addEventListener('click', function () { lang = b.getAttribute('data-lang'); try { localStorage.setItem('pms-lang', lang); } catch (e) {} render(); });
  });

  render();
})();
