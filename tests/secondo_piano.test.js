/* Regole pure del secondo piano (31/12/2026): node tests/secondo_piano.test.js */
const assert = require("node:assert");
const SP = require("../js/secondo_piano.js"), P = require("../js/poteri.js");
global.Poteri = P; const S = require("../js/scontro.js"), N = require("../js/nemici.js");
let ok = 0, tot = 0;
const caso = (nome, fn) => { tot++; try { fn(); ok++; console.log("OK  " + nome); } catch (e) { console.log("ERRORE  " + nome + "\n        " + e.message); } };

caso("Muro: Guendalina solo con cantina e blasone, anche al livello 1; una volta sola", () => {
  assert(!SP.puoGuendalina({ q1: "completata" })); assert(!SP.puoGuendalina({ q3: "completata" }));
  assert(SP.puoGuendalina({ q1: "completata", q3: "completata" }));
  assert(!SP.puoGuendalina({ q1: "completata", q3: "completata", secondo_piano: "guendalina" }));
});
caso("Inseguimento: parte da 3, solo il fallimento avvicina, a 0 ti prende; i rifugi riportano a 3", () => {
  const u = { secondo_piano: "guendalina" }; SP.sale(u); assert(SP.inseguito(u));
  assert.deepStrictEqual(SP.passo(u, "ballatoio", true), { d: 3, cosa: "silenzio" });
  assert.deepStrictEqual(SP.passo(u, "camera_lorenzo", false), { d: 2, cosa: "vicino" });
  assert.deepStrictEqual(SP.passo(u, "camera_tommaso", false), { d: 3, cosa: "rifugio" });
  SP.passo(u, "biblioteca", false); SP.passo(u, "ballatoio", false);
  assert.deepStrictEqual(SP.passo(u, "archivio", false), { d: 0, cosa: "preso" });
  assert.strictEqual(SP.passo(u, "ballatoio", true).cosa, "preso", "a 0 lo scontro è solo rimandato");
  assert(!SP.RIFUGI.includes("camera_lorenzo"));
});
caso("Inseguimento: finisce con Ettore ed Enea; finché dura niente mastini fissi", () => {
  const u = { secondo_piano: "guendalina", ettore: "risparmiato" };
  assert(SP.inseguito(u)); assert(!SP.mastinoPronto(u, 1));
  u.enea = "morto"; assert(!SP.inseguito(u)); assert(SP.mastinoPronto(u, 1));
  u.mast2 = 1; u.mast2_giorno = 1; assert(!SP.mastinoPronto(u, 1)); assert(SP.mastinoPronto(u, 2));
  u.mast2 = 2; assert(!SP.mastinoPronto(u, 3));
});
caso("Inseguimento: dopo una vittoria tregua fino alla salita successiva", () => {
  const u = { secondo_piano: "guendalina", ins: { d: 3, via: true } }; assert(!SP.inseguito(u)); SP.sale(u); assert(SP.inseguito(u));
});
caso("Testi: italiano e inglese hanno la stessa struttura", () => {
  const f = (o, p) => (o && typeof o === "object" ? Object.keys(o).flatMap(k => f(o[k], p + "." + k)) : [p]);
  assert.deepStrictEqual(f(SP.T.it, ""), f(SP.T.en, ""));
});
caso("Parole: ogni elemento porta a un testo o a un'azione", () => {
  for (const [st, L] of Object.entries(SP.ELEMENTI)) for (const [id] of L) assert(id.startsWith("sp_") || SP.T.it.luoghi[id], st + ": " + id);
});
caso("Crepe del sovrano: 0-2 oggetti nessuna, 3-4 una, 5 due; la Rabbia si gioca sempre", () => {
  assert.deepStrictEqual([0, 2, 3, 4, 5].map(N.crepeDa), [0, 0, 1, 1, 2]);
  for (const [c, pf] of [[0, 70], [1, 62], [2, 54], [9, 54]]) { const s = N.crea("sovrano", { crepe: c }); assert.strictEqual(N.barreSovrano(s).cenere, pf); assert.strictEqual(s.fase, 0); assert.strictEqual(N.barreSovrano(s).carne, 40); }
});
caso("Scudo di Tommaso: assorbe 6 danni in tutto, poi finisce, e non occupa lo scudo di corteccia", () => {
  const sp = require("../js/specializzazioni.js"); void sp;
  const b = { nome: "Tu", pv: 30, pvMax: 30, scudoTommaso: SP.SCUDO_TOMMASO, stati: {}, buff: {}, mod: {}, cariche: {}, usati: { scontro: {}, giorno: {} }, tratti: [] };
  const ctx = { tira: () => 10 };
  if (!S.danneggia) return assert.fail("danneggia non esportata");
  S.danneggia(b, 4, null, null, ctx); assert.deepStrictEqual([b.pv, b.scudoTommaso], [30, 2]);
  assert.strictEqual(P.scudoAttivo(b), null);
  S.danneggia(b, 5, null, null, ctx); assert.deepStrictEqual([b.pv, b.scudoTommaso], [27, 0]);
});
console.log(`${ok}/${tot} superati`); process.exit(ok === tot ? 0 : 1);
