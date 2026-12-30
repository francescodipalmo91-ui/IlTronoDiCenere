/* Le nove pergamene generiche (13/11-29/12): dati, enigmi, cambio dei poteri e poteri nel motore. Uso: node tests/pergamene.test.js */
global.window = global;
require("../js/poteri.js"); require("../js/specializzazioni.js"); require("../js/scontro.js");
const PE = require("../js/pergamene.js");
const P = global.Poteri, S = global.Scontro, SP = global.SPECIALIZZAZIONI;
const assert = require("assert");
const casi = [], caso = (n, f) => casi.push([n, f]);
const dadi = (seq) => { const q = [...seq]; const f = (d) => { if (!q.length) throw new Error(`tiro in più (d${d})`); const v = q.shift(); assert(v >= 1 && v <= d, `valore ${v} su d${d}`); return v; }; f.resto = () => q.length; return f; };
const ctx = (seq) => ({ tira: dadi(seq) });
const pg = (poteri, o) => S.preparaScontro(Object.assign({ nome: "Tu", classe: "Soldato", spec: "berserker", liv: 3, pv: 40, pvMax: 40, modClasse: 3, mod: { Vigore: 3 }, caBase: 15,
  arma: { dado: 8, tipo: "taglio", bonus: 0 }, poteri, tratti: [], stati: {}, usati: { scontro: {}, giorno: {} } }, o || {}));
const nem = (o) => S.preparaScontro(Object.assign({ nome: "nem", liv: 1, pv: 80, pvMax: 80, modAtt: 2, modDanno: 1, mod: {}, caBase: 12, arma: { dado: 6, tipo: "taglio" }, poteri: [] }, o || {}));
const ev = (r, k) => (r.eventi || r).filter(e => e && e.k === k);

const GENERICHE = PE.PERGAMENE.filter(p => !p.classe), ESCLUSIVE = PE.PERGAMENE.filter(p => p.classe);
caso("Dati: nove generiche (una per abilità) e sette esclusive (due abilità), ognuna con il suo potere dello stesso uso", () => {
  assert.strictEqual(GENERICHE.length, 9);
  assert.strictEqual(new Set(GENERICHE.map(p => p.abilita)).size, 9);
  assert.strictEqual(ESCLUSIVE.length, 7);
  for (const p of ESCLUSIVE) assert.strictEqual(new Set(p.abilita).size, 2, p.id);
  assert.deepStrictEqual(ESCLUSIVE.map(p => p.classe + " " + p.uso).sort(), ["Accolito giornaliero", "Accolito scontro", "Forestiero giornaliero", "Forestiero scontro", "Sapiente scontro", "Soldato giornaliero", "Soldato scontro"]);
  for (const p of PE.PERGAMENE) {
    assert(SP.POTERI[p.id] && SP.POTERI[p.id].pergamena, p.id);
    assert.strictEqual(SP.POTERI[p.id].tipo, p.uso, p.id);
    assert.strictEqual(SP.POTERI[p.id].nome, p.nome.it, p.id);
    if (p.luoghi.length) { assert.strictEqual(p.opzioni.length, 3, p.id); assert.strictEqual(p.indizi.length, 3, p.id); }
  }
});
caso("Soluzione: sorteggiata una volta, resta dopo il salvataggio", () => {
  const u = {}; const a = PE.soluzione(u, "presagio", () => 0.9);
  const u2 = JSON.parse(JSON.stringify(u));
  assert.strictEqual(a, 2); assert.strictEqual(PE.soluzione(u2, "presagio", () => 0), 2);
});
caso("Enigma: giusta = presa; sbagliata = persa (difficile) o da Aldo (facile), un punto mentale; il risultato non cambia", () => {
  for (const [difficile, esito] of [[true, "persa"], [false, "recupero"]]) {
    const u = {}; const sol = PE.soluzione(u, "presagio", () => 0);
    assert.deepStrictEqual(PE.scegli(u, "presagio", (sol + 1) % 3, { difficile }), { esito, gesso: false, mente: 1 });
    assert.strictEqual(PE.scegli(u, "presagio", sol, { difficile }).esito, esito);
  }
  const u = {}; assert.strictEqual(PE.scegli(u, "presagio", PE.soluzione(u, "presagio")).esito, "presa");
  assert(!PE.aperte(u, "serra").some(p => !p.classe));
});
caso("Gesso: il primo errore non costa e si sceglie di nuovo, il secondo sì", () => {
  const u = {}; const sol = PE.soluzione(u, "mossa_studiata", () => 0);
  assert.deepStrictEqual(PE.scegli(u, "mossa_studiata", 1, { gesso: true }), { esito: "riprova", gesso: true, mente: 0 });
  assert.strictEqual(PE.stato(u).tolte.mossa_studiata, 1);
  assert.deepStrictEqual(PE.scegli(u, "mossa_studiata", 2, { gesso: true }), { esito: "recupero", gesso: false, mente: 1 });
  assert.strictEqual(sol, 0);
});
caso("Cambio facile: solo al riposo dopo un livello, nel luogo del riposo", () => {
  const u = {}; PE.scegli(u, "presagio", PE.soluzione(u, "presagio"));
  PE.dopoRiposo(u, "cucina", false, false); assert(!PE.puoCambiare(u, "cucina", false));
  assert(PE.dopoRiposo(u, "cucina", false, true)); assert(PE.puoCambiare(u, "cucina", false)); assert(!PE.puoCambiare(u, "atrio", false));
  assert(PE.cambia(u, "a", "presagio", false)); assert.deepStrictEqual(PE.applica(u, ["x", "a"]), ["x", "presagio"]);
  assert(PE.cambia(u, "x", "presagio", false)); assert.deepStrictEqual(PE.applica(u, ["x", "a"]), ["presagio", "a"]);
  PE.cambia(u, "x", null, false); assert.deepStrictEqual(PE.applica(u, ["x", "a"]), ["x", "a"]);
  assert(!PE.cambia(u, "a", "mossa_studiata", false), "non posseduta");
});
caso("Cambio difficile: a qualunque riposo, una volta sola in tutta la partita", () => {
  const u = {}; PE.scegli(u, "presagio", PE.soluzione(u, "presagio"));
  assert(PE.dopoRiposo(u, "cucina", true, false));
  PE.cambia(u, "a", "presagio", true);
  assert(!PE.puoCambiare(u, "cucina", true)); assert(!PE.dopoRiposo(u, "cucina", true, true));
});
caso("Corvino: dà il Colpo del cantiniere se non l'hai; in difficile se è persa resta persa", () => {
  const u = {}; assert.strictEqual(PE.daCorvino(u), "colpo_del_cantiniere"); assert.strictEqual(PE.daCorvino(u), null);
  assert.strictEqual(PE.daCorvino({ perg: { st: { colpo_del_cantiniere: "persa" } } }), null);
  assert.strictEqual(PE.daCorvino({ perg: { st: { colpo_del_cantiniere: "recupero" } } }), "colpo_del_cantiniere");
});

/* ---- i poteri nel motore ---- */
caso("Tutti si usano con ogni classe senza eventi mancanti", () => {
  for (const [classe, spec] of [["Soldato", "berserker"], ["Forestiero", "veleno"], ["Sapiente", "realta"], ["Accolito", "sangue"]]) {
    for (const p of PE.PERGAMENE) {
      const a = pg([p.id], { classe, spec, focus: { dado: 6 } }), b = nem();
      const r = S.usa(a, b, p.id, { tira: () => 4 }, {});
      assert(!r.rifiutato && !ev(r, "nonImplementato").length, classe + " " + p.id);
      assert.strictEqual(a.usati[p.uso === "scontro" ? "scontro" : "giorno"][p.id], true);
    }
  }
});
caso("Passo del campanaro: +2 CA e −2 ai danni per 3 turni del nemico", () => {
  const a = pg(["passo_del_campanaro"]), b = nem();
  S.usa(a, b, "passo_del_campanaro", ctx([]));
  assert.strictEqual(a.buff.campanaro.turni, 3);
  const r = S.attacco(b, a, {}, ctx([19, 6])); assert.strictEqual(r.ev.ca, 17); assert.strictEqual(r.ev.campanaro, 2); assert.strictEqual(a.pv, 40 - 5);
  for (let i = 0; i < 3; i++) S.inizioTurno(a, b, ctx([])); assert(!a.buff.campanaro);
});
caso("Decotto amaro: toglie uno stato lieve e cura 1d6 per 3 turni", () => {
  const a = pg(["decotto_amaro"], { pv: 10 }), b = nem();
  P.applica(a, "indebolito", { senzaTs: true });
  S.usa(a, b, "decotto_amaro", ctx([])); assert(!P.ha(a, "indebolito"));
  S.inizioTurno(a, b, ctx([4])); S.inizioTurno(a, b, ctx([4])); S.inizioTurno(a, b, ctx([4])); S.inizioTurno(a, b, ctx([]));
  assert.strictEqual(a.pv, 22);
});
caso("Occhio della vedetta: +1 e critico con 19 solo sul primo attacco di ogni turno", () => {
  const a = pg(["occhio_della_vedetta"]), b = nem();
  S.usa(a, b, "occhio_della_vedetta", ctx([])); S.inizioTurno(a, b, ctx([]));
  const r = S.attacco(a, b, {}, ctx([19, 3, 3])); assert(r.crit); assert.strictEqual(r.ev.tot, 19 + 3 + 1);
  const r2 = S.attacco(a, b, {}, ctx([19, 3])); assert(!r2.crit);
});
caso("Presagio: +3 dadi se ti colpisce, +1 se ti manca", () => {
  for (const [tiro, seq, dadiAttesi] of [["colpito", [19, 2], 3], ["mancato", [2], 1]]) {
    const a = pg(["presagio"]), b = nem();
    S.usa(a, b, "presagio", ctx([])); S.attacco(b, a, {}, ctx(seq));
    assert.strictEqual(a.prossimiDadi, dadiAttesi, tiro); assert(!a.buff.presagio);
  }
});
caso("Colpo dall'ombra: al primo turno +3 dadi e Sanguinante, dopo +1", () => {
  const a = pg(["colpo_dall_ombra"]), b = nem();
  S.inizioTurno(a, b, ctx([]));
  S.usa(a, b, "colpo_dall_ombra", ctx([15, 1, 1, 1, 1, 1])); assert(P.ha(b, "sanguinante")); assert.strictEqual(80 - b.pv, 4 + 3);
  const c = pg(["colpo_dall_ombra"]), d = nem();
  S.inizioTurno(c, d, ctx([])); S.inizioTurno(c, d, ctx([]));
  S.usa(c, d, "colpo_dall_ombra", ctx([15, 1, 1])); assert(!P.ha(d, "sanguinante"));
});

/* ---- le esclusive di classe ---- */
/* il primo d20 è il tiro per colpire, i successivi i tiri salvezza del nemico (falliti) */
const colpisce = () => { let primo = true; return (d) => { if (d !== 20) return 1; const v = primo ? 15 : 1; primo = false; return v; }; };
caso("Cambio di presa: +1 dado e lo stato scelto, poi lo aggrava", () => {
  const a = pg(["cambio_di_presa"]), b = nem();
  S.usa(a, b, "cambio_di_presa", { tira: colpisce() }, { stato: "esposto" });
  assert(P.ha(b, "esposto")); assert.strictEqual(80 - b.pv, 1 + 1 + 3);
});
caso("Tutto il peso: 2 dadi più uno per stato, al massimo 4; gli stati restano", () => {
  for (const [stati, dadiTot] of [[[], 3], [["indebolito"], 4], [["indebolito", "esposto", "sanguinante"], 5]]) {
    const a = pg(["tutto_il_peso"]), b = nem();
    stati.forEach(k => P.applica(b, k, { senzaTs: true }));
    let n = 0; const r = S.usa(a, b, "tutto_il_peso", { tira: (d) => (d === 20 ? 15 : (n++, 1)) }, {});
    assert.strictEqual(n, dadiTot, stati.join()); assert(ev(r, "attacco")[0].ok);
    stati.forEach(k => assert(P.ha(b, k), k));
  }
});
caso("Innesto: Intossicato e un turno in più a tutti gli stati", () => {
  const a = pg(["innesto"], { classe: "Forestiero", spec: "veleno" }), b = nem();
  P.applica(b, "indebolito", { senzaTs: true, turni: 2 });
  const r = S.usa(a, b, "innesto", { tira: colpisce() }, {});
  assert(P.ha(b, "intossicato")); assert.strictEqual(b.stati.indebolito.turni, 3); assert.strictEqual(ev(r, "allungato").length, 2);
});
caso("Il bosco si risveglia: le utilità a volontà vanno con la rapida, poi resta l'azione standard; finisce in 3 turni", () => {
  const a = pg(["il_bosco_si_risveglia", "radice_inchiodante", "puntura_di_mandragora"], { classe: "Forestiero", spec: "veleno" }), b = nem();
  S.inizioTurno(a, b, ctx([]));
  assert(S.usa(a, b, "il_bosco_si_risveglia", ctx([]), {}).continua, "come Raffica: resta la rapida anche in questo turno");
  S.inizioTurno(a, b, ctx([]));
  const r = S.usa(a, b, "radice_inchiodante", { tira: () => 1 }, { auto: true });
  assert(r.continua && !a.standardSpesa); assert(P.ha(b, "indebolito"));
  assert(!S.usa(a, b, "puntura_di_mandragora", { tira: () => 4 }, { auto: true }).continua);
  S.inizioTurno(a, b, ctx([])); S.inizioTurno(a, b, ctx([])); assert(!a.buff.bosco);
});
caso("Specchio incrinato: se colpisce, Esposto e una Copia; se manca, niente Copia", () => {
  const a = pg(["specchio_incrinato"], { classe: "Sapiente", spec: "illusione", focus: { dado: 6 } }), b = nem();
  S.usa(a, b, "specchio_incrinato", { tira: colpisce() }, {}); assert(P.ha(b, "esposto")); assert.strictEqual(a.copie, 1);
  const c = pg(["specchio_incrinato"], { classe: "Sapiente", spec: "illusione", focus: { dado: 6 } });
  S.usa(c, nem(), "specchio_incrinato", { tira: (d) => (d === 20 ? 2 : 1) }, {}); assert(!c.copie);
});
caso("Mano del penitente: un dado in più se è già Indebolito", () => {
  const a = pg(["mano_del_penitente"], { classe: "Accolito", spec: "sangue", focus: { dado: 6 } }), b = nem();
  P.applica(b, "indebolito", { senzaTs: true });
  let n = 0; S.usa(a, b, "mano_del_penitente", { tira: (d) => (d === 20 ? 15 : (n++, 1)) }, {}); assert.strictEqual(n, 3);
});
caso("Ultimo voto: offrire salute o placche aggiunge dadi e si paga", () => {
  for (const [voto, o, dadiTot, pv, placche] of [[undefined, {}, 3, 40, 0], ["sangue", {}, 5, 32, 0], ["placche", { placche: 3 }, 6, 40, 0], ["sangue", { pv: 8 }, 3, 8, 0]]) {
    const a = pg(["ultimo_voto"], { classe: "Accolito", spec: "ossa", focus: { dado: 6 }, ...o }), b = nem();
    a.placche = o.placche || 0;
    let n = 0; S.usa(a, b, "ultimo_voto", { tira: (d) => (d === 20 ? 15 : (n++, 1)) }, { voto });
    assert.deepStrictEqual([n, a.pv, a.placche], [dadiTot, pv, placche], String(voto));
  }
});

let ko = 0;
for (const [n, f] of casi) { try { f(); console.log("OK  " + n); } catch (e) { ko++; console.log("KO  " + n + " — " + e.message); } }
console.log(`${casi.length - ko}/${casi.length} superati`);
process.exit(ko ? 1 : 0);
