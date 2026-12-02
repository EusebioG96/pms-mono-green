// node tests/pms.test.js
const assert = require('assert');
const PMS = require('../pms.js');
const t = (name, fn) => { fn(); console.log('ok  ' + name); };
const s = (h) => PMS.score(h);

t('tabla de tierras: 1..7', () => {
  [[1, 0.5], [2, 2], [3, 3], [4, 2.5], [5, 2], [6, 1.5], [7, 1]].forEach(([n, p]) =>
    assert.strictEqual(s({ forest: n }).landPoints, p));
});
t('ejemplo del sistema: 1 tierra = mulligan aunque puntúe 6', () => {
  const r = s({ forest: 1, 'llanowar-elves': 1, 'sazhs-chocobo': 1, 'earthbender-ascension': 1, 'mightform-harmonizer': 1, 'esper-origins': 1, 'shared-roots': 1 });
  assert.strictEqual(r.total, 6);            // 0,5 + 5 + 0,5 de curva
  assert.strictEqual(r.byScore, 'keep');
  assert.strictEqual(r.hardRule, 'one-land');
  assert.strictEqual(r.verdict, 'mulligan');
  assert.strictEqual(r.cards, 7);
});
t('redundancia: tres Earthbender Ascension suman +0,5', () => {
  const r = s({ forest: 3, 'earthbender-ascension': 3 });
  assert.strictEqual(r.cardPoints + r.redundancyPoints, 0.5);
});
t('redundancia: 2ª copia 0, 4ª copia -1 en total', () => {
  assert.strictEqual(s({ forest: 3, 'sazhs-chocobo': 2 }).redundancyPoints, 0);
  assert.strictEqual(s({ forest: 3, 'sazhs-chocobo': 4 }).redundancyPoints, -1);
});
t('excepción: Llanowar Elves extra valen 0 y no penalizan', () => {
  const r = s({ forest: 3, 'llanowar-elves': 4 });
  assert.strictEqual(r.cardPoints, 1);
  assert.strictEqual(r.redundancyPoints, 0);
});
t('bonus de curva: Elves + coste 3 o 4, una sola vez', () => {
  assert.strictEqual(s({ forest: 2, 'llanowar-elves': 1, 'surrak-elusive-hunter': 1 }).curvePoints, 0.5);
  assert.strictEqual(s({ forest: 2, 'llanowar-elves': 1, 'icetill-explorer': 1, 'lumbering-worldwagon': 1 }).curvePoints, 0.5);
  assert.strictEqual(s({ forest: 2, 'llanowar-elves': 1, 'keen-eyed-curator': 1 }).curvePoints, 0); // coste 2
  assert.strictEqual(s({ forest: 2, 'surrak-elusive-hunter': 1 }).curvePoints, 0);                 // sin Elves
});
t('clasificación: 6+ keep, 4 a 5,5 contextual, 3,5 o menos mulligan', () => {
  // 3 tierras (3) + Elves (1) + Chocobo (1) + Harmonizer (1) + curva (0,5) = 6,5
  assert.strictEqual(s({ forest: 3, 'llanowar-elves': 1, 'sazhs-chocobo': 1, 'mightform-harmonizer': 1, 'other-card': 1 }).verdict, 'keep');
  // 3 tierras (3) + Chocobo (1) + Origins (0,5) = 4,5
  const c = s({ forest: 3, 'sazhs-chocobo': 1, 'esper-origins': 1, 'other-card': 2 });
  assert.strictEqual(c.total, 4.5); assert.strictEqual(c.verdict, 'contextual');
  // 5 tierras (2) + Chocobo (1) + Roots (0,5) = 3,5
  const m = s({ forest: 5, 'sazhs-chocobo': 1, 'shared-roots': 1 });
  assert.strictEqual(m.total, 3.5); assert.strictEqual(m.verdict, 'mulligan');
});
t('las tierras con nombre y las genéricas cuentan como tierras; sin bonus de sinergia', () => {
  const r = s({ 'fabled-passage': 1, 'escape-tunnel': 1, 'other-land': 1, 'sazhs-chocobo': 1 });
  assert.strictEqual(r.lands, 3); assert.strictEqual(r.total, 4);
  assert.deepStrictEqual(r.landNotes, ['fabled-passage', 'escape-tunnel']);
});
t('0 tierras: mulligan (extensión, no está en el texto)', () => {
  assert.strictEqual(s({ 'llanowar-elves': 1, 'sazhs-chocobo': 1 }).verdict, 'mulligan');
});
t('OCR: reconoce nombres con errores, en inglés y en español', () => {
  const W = (txt) => txt.split(' ').map((w, i) => ({ text: w, x0: i * 10, x1: i * 10 + 9, y0: 0, y1: 5 }));
  const ids = (txt) => PMS.matchWords(W(txt)).map((m) => m.id).sort();
  assert.deepStrictEqual(ids('Llanowar Elves'), ['llanowar-elves']);
  assert.deepStrictEqual(ids("Sazh’s Chocobo Forest"), ['forest', 'sazhs-chocobo']);
  assert.deepStrictEqual(ids('Earthbender Ascensi0n ; Mightform Harmonjzer'), ['earthbender-ascension', 'mightform-harmonizer']);
  assert.deepStrictEqual(ids('Elfos de Llanowar Bosque'), ['forest', 'llanowar-elves']);
  assert.deepStrictEqual(ids('Surrak, Elusive Hunter Keen-Eyed Curator'), ['keen-eyed-curator', 'surrak-elusive-hunter']);
  assert.deepStrictEqual(ids('Creature Elf Druid whenever a land enters'), []);
  assert.deepStrictEqual(ids('Basic Land Forest'), ['forest']);
});
t('OCR: título y línea de tipo de la misma carta cuentan una vez; dos Forest separados, dos', () => {
  const a = { id: 'forest', sim: 1, x0: 0.10, x1: 0.14, y0: 0.3, y1: 0.32 };
  const b = { id: 'forest', sim: 1, x0: 0.11, x1: 0.19, y0: 0.5, y1: 0.52 };
  const c = { id: 'forest', sim: 1, x0: 0.24, x1: 0.28, y0: 0.3, y1: 0.32 };
  assert.strictEqual(PMS.dedupe([a, b]).length, 1);
  assert.strictEqual(PMS.dedupe([a, b, c]).length, 2);
});
t('OCR: la franja con más nombres es la de los títulos', () => {
  const m = (id, x, y) => ({ id, sim: 1, x0: x, x1: x + 0.04, y0: y, y1: y + 0.012 });
  const all = [m('forest', 0.05, 0.36), m('llanowar-elves', 0.45, 0.362), m('surrak-elusive-hunter', 0.58, 0.358),
    m('forest', 0.06, 0.61) /* línea de tipo */, m('forest', 0.47, 0.57) /* «bosque» en el texto de los Elfos */];
  assert.deepStrictEqual(PMS.dedupe(PMS.rows(all)[0]).map((o) => o.id).sort(), ['forest', 'llanowar-elves', 'surrak-elusive-hunter']);
});
t('OCR: la misma carta leída dos veces con cajas que se solapan cuenta una vez', () => {
  const a = { id: 'fabled-passage', sim: 1, x0: 0.30, x1: 0.38, y0: 0.36, y1: 0.37 };
  const b = { id: 'fabled-passage', sim: 0.9, x0: 0.25, x1: 0.31, y0: 0.36, y1: 0.37 };
  assert.strictEqual(PMS.dedupe([a, b]).length, 1);
});
t('OCR: rescata un Forest por su línea de tipo, pero no un nombre citado en otra carta', () => {
  const title = (id, x) => ({ id, sim: 1, x0: x, x1: x + 0.05, y0: 0.36, y1: 0.372 });
  const hand = [title('llanowar-elves', 0.31), title('surrak-elusive-hunter', 0.44), title('escape-tunnel', 0.18)];
  const others = [
    { id: 'forest', sim: 1, x0: 0.105, x1: 0.125, y0: 0.61, y1: 0.62 },  // línea de tipo de un Forest sin título leído
    { id: 'forest', sim: 1, x0: 0.345, x1: 0.365, y0: 0.57, y1: 0.58 },  // «bosque» en el texto de los Elfos
    { id: 'sazhs-chocobo', sim: 1, x0: 0.60, x1: 0.66, y0: 0.6, y1: 0.61 } // no es tierra: no se rescata
  ];
  const r = PMS.rescueLands(hand, others).map((o) => o.id).sort();
  assert.deepStrictEqual(r, ['escape-tunnel', 'forest', 'llanowar-elves', 'surrak-elusive-hunter']);
});
t('abanico: la franja de títulos ignora un Forest suelto lejos de los títulos', () => {
  const m = (id, y, sim) => ({ id, sim: sim || 1, x0: 0.1, x1: 0.2, y0: y - 0.01, y1: y + 0.01 });
  const all = [m('escape-tunnel', 0.24), m('llanowar-elves', 0.10), m('icetill-explorer', 0.19), m('forest', 0.75, 0.8)];
  const z = PMS.titleZone(all);
  assert.ok(z.y0 <= 0.10 && z.y1 >= 0.24 && z.y1 < 0.75);
  assert.deepStrictEqual(PMS.inZone(all, z).map((o) => o.id), ['escape-tunnel', 'llanowar-elves', 'icetill-explorer']);
});
t('abanico: como mucho 7 cartas, se quitan las lecturas más dudosas', () => {
  const xs = [0.05, 0.18, 0.31, 0.44, 0.57, 0.7, 0.83, 0.96].map((x, i) => ({ id: 'forest', sim: i === 3 ? 0.8 : 1, x0: x, x1: x + 0.02, y0: 0.1, y1: 0.12 }));
  const c = PMS.capHand(xs, 7);
  assert.strictEqual(c.length, 7); assert.ok(c.every((o) => o.sim === 1));
});
console.log('todo bien');
