/* Regole dei punteggi e calcolo della classifica.
   Usato dalla pagina (index.html) e dai test (npm test). Nessuna dipendenza. */

/* Un set è finito a 6 con almeno due giochi di vantaggio, oppure 7-5 o 7-6. */
function setCompleto(x, y) {
  const hi = Math.max(x, y), lo = Math.min(x, y);
  return (hi === 6 && lo <= 4) || (hi === 7 && (lo === 5 || lo === 6));
}

function controllaSet(s, n) {
  if (!Array.isArray(s) || s.length !== 2) return "Set " + n + ": manca il punteggio";
  for (const v of s) if (!Number.isInteger(v) || v < 0 || v > 7) return "Set " + n + ": i giochi vanno da 0 a 7";
  const hi = Math.max(s[0], s[1]), lo = Math.min(s[0], s[1]);
  if (hi === 7 && (lo < 5 || lo === 7)) return "Set " + n + ": " + s[0] + "-" + s[1] + " non è un punteggio possibile (a 7 si arriva solo da 5-5 o 6-6)";
  return null;
}

/* Esito di una partita. set1 e set2 sono [giochi A, giochi B]; set2 può essere null.
   Restituisce {vincitore: "a" | "b" | "x" (pareggio), motivo, setA, setB} oppure {errore}. */
function esito(set1, set2) {
  let err = controllaSet(set1, 1);
  if (err) return { errore: err };
  if (set1[0] === 0 && set1[1] === 0) return { errore: "Manca il punteggio del primo set" };
  if (set2) {
    err = controllaSet(set2, 2);
    if (err) return { errore: err };
    if (!setCompleto(set1[0], set1[1])) return { errore: "C'è un secondo set, ma il primo non risulta finito" };
  }
  let sa = 0, sb = 0;
  for (const s of [set1, set2]) if (s && setCompleto(s[0], s[1])) { if (s[0] > s[1]) sa++; else sb++; }
  if (sa !== sb) {
    let motivo;
    if (sa + sb === 2) motivo = "2 set a 0";
    else if (set2) motivo = "primo set vinto, secondo non finito";
    else motivo = "un solo set giocato";
    return { vincitore: sa > sb ? "a" : "b", motivo, setA: sa, setB: sb };
  }
  if (sa === 1) return { vincitore: "x", motivo: "un set per parte", setA: 1, setB: 1 };
  const v = set1[0] > set1[1] ? "a" : set1[0] < set1[1] ? "b" : "x";
  return { vincitore: v, motivo: v === "x" ? "set non finito, giochi pari" : "set non finito, vince chi ha più giochi", setA: 0, setB: 0 };
}

/* Più recente prima. */
function confrontaPartite(x, y) {
  if (x.data !== y.data) return x.data < y.data ? 1 : -1;
  return 0;
}

/* Converte una riga di data/partite.json ({data, set1_a, set1_b, set2_a, set2_b})
   nel formato usato dai calcoli ({data, set1: [a, b], set2: [a, b] | null}). */
function leggiPartita(r) {
  const n = (v) => (v === undefined || v === null || v === "" ? null : Number(v));
  const a2 = n(r.set2_a), b2 = n(r.set2_b);
  const haSet2 = a2 !== null && b2 !== null && !(a2 === 0 && b2 === 0);
  return {
    data: String(r.data || "").slice(0, 10),
    set1: [n(r.set1_a), n(r.set1_b)],
    set2: haSet2 ? [a2, b2] : null,
  };
}

function classifica(partite) {
  const t = {};
  for (const k of ["a", "b"]) t[k] = { pt: 0, g: 0, v: 0, n: 0, p: 0, sv: 0, sp: 0, gv: 0, gp: 0, forma: [] };
  const ordinate = [...partite].sort(confrontaPartite).reverse(); // dalla più vecchia
  for (const m of ordinate) {
    const e = esito(m.set1, m.set2);
    if (e.errore) continue;
    const A = t.a, B = t.b;
    A.g++; B.g++;
    A.sv += e.setA; A.sp += e.setB; B.sv += e.setB; B.sp += e.setA;
    for (const s of [m.set1, m.set2]) if (s) { A.gv += s[0]; A.gp += s[1]; B.gv += s[1]; B.gp += s[0]; }
    if (e.vincitore === "a") { A.pt += 10; A.v++; B.p++; A.forma.push("v"); B.forma.push("p"); }
    else if (e.vincitore === "b") { B.pt += 10; B.v++; A.p++; B.forma.push("v"); A.forma.push("p"); }
    else { A.pt += 5; B.pt += 5; A.n++; B.n++; A.forma.push("n"); B.forma.push("n"); }
  }
  return t;
}

/* Slancio: vittorie consecutive. Sconfitta e pareggio lo azzerano.
   forma è l'elenco degli esiti dal più vecchio ("v", "n", "p");
   attuale è la serie in corso, record la più lunga di sempre. */
function slancio(forma) {
  let attuale = 0, record = 0;
  for (const f of forma) {
    attuale = f === "v" ? attuale + 1 : 0;
    record = Math.max(record, attuale);
  }
  return { attuale, record };
}

if (typeof module !== "undefined") module.exports = { setCompleto, controllaSet, esito, leggiPartita, classifica, slancio, confrontaPartite };
