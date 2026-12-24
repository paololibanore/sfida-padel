const test = require("node:test");
const assert = require("node:assert/strict");
const { esito, leggiPartita, classifica, slancio } = require("../public/punteggi.js");

const v = (s1, s2) => esito(s1, s2 || null).vincitore;

test("due set vinti dalla stessa squadra", () => {
  assert.equal(v([6, 4], [6, 3]), "a");
  assert.equal(v([4, 6], [6, 7]), "b");
});

test("secondo set non finito: vale il primo", () => {
  assert.equal(v([6, 4], [4, 3]), "a");
  assert.equal(v([6, 4], [3, 4]), "a");
});

test("un set per parte: pareggio", () => {
  assert.equal(v([6, 4], [4, 6]), "x");
  assert.equal(v([7, 6], [6, 7]), "x");
});

test("primo set non finito: vince chi ha più giochi", () => {
  assert.equal(v([4, 3]), "a");
  assert.equal(v([3, 4]), "b");
  assert.equal(v([3, 3]), "x");
});

test("punteggi impossibili", () => {
  assert.ok(esito([7, 3], null).errore);
  assert.ok(esito([8, 6], null).errore);
  assert.ok(esito([5, 4], [2, 1]).errore);
  assert.ok(esito([0, 0], null).errore);
});

test("lettura del file: secondo set vuoto o 0-0 vale come non giocato", () => {
  assert.deepEqual(leggiPartita({ data: "2026-11-24", set1_a: 6, set1_b: 4 }).set2, null);
  assert.deepEqual(leggiPartita({ data: "2026-11-24", set1_a: 6, set1_b: 4, set2_a: 0, set2_b: 0 }).set2, null);
  assert.deepEqual(leggiPartita({ data: "2026-11-24T00:00", set1_a: 6, set1_b: 4, set2_a: 4, set2_b: 3 }), { data: "2026-11-24", set1: [6, 4], set2: [4, 3] });
});

test("classifica: 10 punti alla vittoria, 5 al pareggio", () => {
  const t = classifica([
    { data: "2026-11-03", set1: [6, 4], set2: [4, 3] },
    { data: "2026-11-10", set1: [4, 3], set2: null },
    { data: "2026-11-17", set1: [6, 4], set2: [4, 6] },
    { data: "2026-11-24", set1: [7, 3], set2: null }, // non valida, ignorata
  ]);
  assert.equal(t.a.pt, 25);
  assert.equal(t.b.pt, 5);
  assert.equal(t.a.g, 3);
  assert.deepEqual(t.a.forma, ["v", "v", "n"]);
});

test("slancio: vittorie di fila, azzerate da sconfitta e pareggio", () => {
  assert.deepEqual(slancio([]), { attuale: 0, record: 0 });
  assert.deepEqual(slancio(["v", "v", "v", "v"]), { attuale: 4, record: 4 });
  assert.deepEqual(slancio(["v", "v", "v", "v", "p"]), { attuale: 0, record: 4 });
  assert.deepEqual(slancio(["v", "v", "n", "v"]), { attuale: 1, record: 2 });
});

test("slancio: conta in ordine di data, non di inserimento", () => {
  const t = classifica([
    { data: "2026-11-17", set1: [2, 4], set2: null },
    { data: "2026-11-03", set1: [4, 2], set2: null },
    { data: "2026-11-10", set1: [5, 2], set2: null },
  ]);
  assert.deepEqual(slancio(t.a.forma), { attuale: 0, record: 2 });
  assert.deepEqual(slancio(t.b.forma), { attuale: 1, record: 1 });
});
