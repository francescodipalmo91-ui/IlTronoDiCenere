/* Test nel browser delle pergamene generiche (29/12): frase nella stanza, prova, enigma, gesso, quaderno, cambio al riposo.
   Uso: python3 -m http.server 8765 --bind 127.0.0.1, poi node tests/pergamene.browser.js */
const { chromium } = require("playwright");
const BASE = process.env.BASE || "http://127.0.0.1:8765/";
const casi = [];
const caso = (nome, fn) => casi.push({ nome, fn });
const eq = (a, b, msg) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg || "atteso"}: ${JSON.stringify(b)}, ottenuto ${JSON.stringify(a)}`); };
const vero = (x, msg) => { if (!x) throw new Error(msg || "atteso vero"); };

const PG = (o) => Object.assign({
  nome: "Prova", razza: "Umano", classe: "Soldato", livello: 1, immagine: null, motore: 2, spec: "berserker",
  statisticheBase: { Vigore: 16, "Agilità": 12, Mente: 10, Spirito: 12 }, statistiche: { Vigore: 16, "Agilità": 12, Mente: 10, Spirito: 12 },
  modificatori: { Vigore: 3, "Agilità": 1, Mente: 0, Spirito: 1 }, tiroDado: { dado: 10, valore: 10 }, puntiVita: 23, saluteMentale: 21,
  classeArmatura: 14, mana: null, risorsa: { id: "furia", max: 13 }, incantesimi: [], tecniche: ["polso", "morso_acciaio"],
  abilita: [{ nome: "Atletica", attributo: "Vigore", valore: 4 }],
  equipaggiamento: { arma: "Spada corta", armaDanno: "1d6", armaTipoDanno: "Tagliente", armaMani: 1, armatura: "Armatura media", armaturaCA: 4, malusAgilita: 0, scudo: null, dotazione: [] }
}, o || {});
const PARTITA = (o) => Object.assign({ usate: { riposo: "sbloccato" }, diario: [], luogo: "cucina", livello: 1, crescita: { salute: 0, mente: 0, risorsa: 0 }, risorsaUsata: 0, esperienza: 0, ora: Date.now() }, o || {});

async function apri(browser, url, pg, partita) {
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await ctx.newPage();
  const errori = [];
  page.on("pageerror", e => errori.push(e.message));
  page.on("console", m => { if (m.type() === "error" && !/Failed to load resource|ERR_|net::|firebase|gstatic|googleapis/i.test(m.text())) errori.push(m.text()); });
  await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, r => r.abort());
  page.on("dialog", d => d.accept());
  await page.addInitScript(([pg, partita]) => {
    if (!sessionStorage.getItem("inizializzato")) {
      sessionStorage.setItem("inizializzato", "1"); localStorage.clear(); localStorage.setItem("trono_ritmo", "veloce");
      if (pg) localStorage.setItem("personaggio", JSON.stringify(pg));
      if (partita) localStorage.setItem("partita", JSON.stringify(partita));
    }
    const orig = Math.random, q = [], c = [];
    window.__coda = q; window.__caso = c;
    Math.random = () => {
      const chi = (new Error().stack.split("\n")[2] || "");
      if (/\btira\b/.test(chi)) return q.length ? q.shift() : orig();
      if (/\b(pesca|scegli)\b/.test(chi)) return orig();
      return c.length ? c.shift() : orig();
    };
  }, [pg, partita]);
  await page.goto(BASE + url);
  await page.waitForLoadState("networkidle").catch(() => {});
  return { page, errori, chiudi: () => ctx.close() };
}
const R = (v, d) => (v - 1) / d + 0.5 / d;
const accoda = (page, dadi, caso) => page.evaluate(([d, c]) => { window.__coda.push(...d); window.__caso.push(...(c || [])); }, [dadi, caso]);
const aspettaTurnoPg = (page) => page.waitForFunction(() => typeof scontro !== "undefined" && scontro && scontro.tuoTurno, null, { timeout: 15000 });
const diario = (page) => page.evaluate(() => document.getElementById("diario").textContent);

const zaino = () => [{ id: "g", nome: "Gesso", tipo: "dotazione", usi: 3, alias: [] }, { id: "q", nome: "Quaderno e carboncino", tipo: "dotazione", usi: 2, alias: [] }];
const entra = (b, luogo, usate, pg, extra) => apri(b, "gioco.html", PG(pg), PARTITA({ luogo, usate: Object.assign({ riposo: "sbloccato" }, usate), zaino: zaino(), diario: [{ tipo: "narra", stanza: luogo, righe: ["x"] }], ...(extra || {}) }));
const scrivi = (page, t) => page.evaluate((t) => gestisci(t), t);
const bottoni = (page) => page.locator("#azioni button").allTextContents();
const premi = (page, testo) => page.locator("#azioni button", { hasText: testo }).first().click();
const tiraDado = async (page, v) => { await accoda(page, [R(v, 20)]); await premi(page, "Lancia"); };

caso("Ogni posto apre la sua prova con una frase naturale", async (b) => {
  const giri = [["giardino", "mi arrampico sul campanile", "passo_del_campanaro"], ["cappella", "salgo fino alle campane", "passo_del_campanaro"],
    ["cappella", "leggo l'iscrizione sul bordo dell'altare", "voce_dell_altare"], ["dispensa", "guardo i vasetti e le tracce dei topi", "decotto_amaro"],
    ["cimitero", "scosto i rovi dalle lapidi piccole", "occhio_della_vedetta"], ["sala_trofei", "tasto il panno della scacchiera", "mossa_studiata"],
    ["serra", "esamino i tre vasi", "presagio"], ["pineta", "seguo le civette", "colpo_dall_ombra"], ["cantina", "sposto la grossa botte", "colpo_del_cantiniere"]];
  for (const [luogo, frase, id] of giri) {
    const { page, errori, chiudi } = await entra(b, luogo, { cantina_cane: "sconfitto", cantina_luce: "ok" });
    eq(await page.evaluate((t) => pergamenaDa(norm(t)) && pergamenaDa(norm(t)).id, frase), id, luogo + ": " + frase);
    await scrivi(page, frase);
    vero((await bottoni(page)).some(t => /Lancia/.test(t)), id + ": manca il lancio");
    eq(errori, [], "errori in console"); await chiudi();
  }
});
caso("Cantina: prima del mastino niente; cercare la scaletta tra le botti non apre la pergamena", async (b) => {
  const buio = await entra(b, "cantina", {});
  eq(await buio.page.evaluate(() => peQui().length), 0); await buio.chiudi();
  const luce = await entra(b, "cantina", { cantina_cane: "sconfitto", cantina_luce: "ok" });
  eq(await luce.page.evaluate(() => pergamenaDa("cerco la scaletta tra le botti")), null); await luce.chiudi();
});
caso("Entrando si legge cosa c'è; prova riuscita, indizio, scelta giusta: pergamena in scheda, resta dopo il ricarico", async (b) => {
  const { page, errori, chiudi } = await entra(b, "giardino", {});
  await page.evaluate(() => vai("cimitero"));
  vero((await diario(page)).includes("tre lapidi piccole"), "frase all'ingresso");
  await page.evaluate(() => { PE.stato(usate).sol.occhio_della_vedetta = 2; });
  await scrivi(page, "guardo le lapidi piccole"); await tiraDado(page, 18);
  vero((await diario(page)).includes("visto più di tutti"), "indizio");
  await premi(page, "81 raccolti");
  eq(await page.evaluate(() => PE.prese(usate)), ["occhio_della_vedetta"]);
  vero((await page.locator("#tecniche").textContent()).includes("Occhio della vedetta"), "in scheda");
  await page.evaluate(() => salvaPartita && salvaPartita()).catch(() => {});
  await page.reload(); await page.waitForLoadState("networkidle").catch(() => {});
  eq(await page.evaluate(() => PE.prese(usate)), ["occhio_della_vedetta"], "dopo il ricarico");
  eq(errori, [], "errori in console"); await chiudi();
});
caso("Prova fallita: si sceglie alla cieca; il gesso salva il primo errore, il secondo costa un punto mentale", async (b) => {
  const { page, errori, chiudi } = await entra(b, "serra", {});
  await page.evaluate(() => { PE.stato(usate).sol.presagio = 0; });
  await scrivi(page, "esamino i tre vasi"); await tiraDado(page, 1);
  vero(!(await diario(page)).includes("aveva fretta"), "niente indizio");
  eq(await page.evaluate(() => pg.dannoMentale || 0), 0, "la prova non costa");
  await premi(page, "alle finestre");
  eq(await page.evaluate(() => [pg.dannoMentale || 0, zaino.find(x => x.nome === "Gesso").usi]), [0, 2]);
  eq((await bottoni(page)).filter(t => /vaso/i.test(t)).length, 2, "restano due vasi");
  await premi(page, "dietro la vasca");
  eq(await page.evaluate(() => [pg.dannoMentale, usate.perg.st.presagio]), [1, "recupero"]);
  eq(await page.evaluate(() => peQui().filter(p => !p.classe).length), 0, "non si ritenta");
  eq(errori, [], "errori in console"); await chiudi();
});
caso("Sapienza: col quaderno si tira una seconda volta, una sola", async (b) => {
  const { page, errori, chiudi } = await entra(b, "cappella", {});
  await scrivi(page, "traduco l'iscrizione"); await tiraDado(page, 1);
  eq(await page.evaluate(() => zaino.find(x => x.nome === "Quaderno e carboncino").usi), 1);
  await tiraDado(page, 1);
  eq(await page.evaluate(() => zaino.find(x => x.nome === "Quaderno e carboncino").usi), 1, "niente terzo tiro");
  eq((await bottoni(page)).filter(t => /cofanetto/i.test(t)).length, 3);
  eq(errori, [], "errori in console"); await chiudi();
});
caso("Cambio al riposo dopo un livello: la pergamena entra nello scontro al posto del potere; uscendo si chiude", async (b) => {
  const { page, errori, chiudi } = await entra(b, "cucina", { perg: { st: { occhio_della_vedetta: "presa" }, sol: {}, tolte: {}, eq: {} } }, {}, { livello: 5 });
  await page.evaluate(() => { PE.dopoRiposo(usate, "cucina", false, true); disegnaTecniche(); });
  const primo = await page.evaluate(() => MotSP.poteriAlLivello(pg.classe, pg.spec, pg.scelte || [], livelloPg()).find(k => MotSP.POTERI[k].tipo === "scontro"));
  await page.evaluate(() => { document.getElementById("tecnicheBox").open = true; document.querySelectorAll("#tecniche details").forEach(d => { d.open = true; }); });
  await page.locator("#tecniche button", { hasText: "Al posto di" }).first().click();
  const poteri = await page.evaluate(() => combattentePg().poteri);
  vero(poteri.includes("occhio_della_vedetta") && !poteri.includes(primo), "sostituito: " + poteri);
  await page.evaluate(() => { PE.dopoRiposo(usate, "cucina", false, true); vai("corridoio"); });
  eq(await page.evaluate(() => PE.puoCambiare(usate, "cucina", false)), false);
  eq(errori, [], "errori in console"); await chiudi();
});
caso("Corvino: la caccia lascia il Colpo del cantiniere", async (b) => {
  const { page, errori, chiudi } = await entra(b, "giardino", {});
  await page.evaluate(() => bottinoCacciaVuoto("lama"));
  eq(await page.evaluate(() => PE.prese(usate)), ["colpo_del_cantiniere"]);
  eq(errori, [], "errori in console"); await chiudi();
});
const ESCLUSIVE = [["cripta", "esamino il ceppo", "cambio_di_presa"], ["serra", "guardo le orme nella terra", "tutto_il_peso"], ["pineta_est", "guardo il ramo innestato", "innesto"],
  ["pineta_ovest", "osservo il cerchio di funghi", "il_bosco_si_risveglia"], ["sala_conversazione", "guardo lo specchio crepato", "specchio_incrinato"],
  ["sala_ballo", "guardo i segni delle ginocchia", "mano_del_penitente"], ["giardino", "guardo le ciotole di pietra", "ultimo_voto"]];
caso("Esclusive: etichetta di classe prima della prova, due abilità a scelta, lancio, enigma, pergamena", async (b) => {
  for (const [luogo, frase, id] of ESCLUSIVE) {
    const { page, errori, chiudi } = await entra(b, luogo, { ettore: "risparmiato" });
    await scrivi(page, frase);
    const prove = (await bottoni(page)).filter(t => /Prova/i.test(t));
    eq(prove.length, 2, id + ": due abilità (" + (await bottoni(page)).join(" | ") + ")");
    await premi(page, prove[1]); await tiraDado(page, 18);
    const i = await page.evaluate((id) => PE.stato(usate).sol[id], id);
    await premi(page, await page.evaluate(([id, i]) => peT(PE.per(id).opzioni[i]), [id, i]));
    eq(await page.evaluate(() => PE.prese(usate)), [id], luogo);
    vero(/Lascito di (un|uno) /.test(await page.evaluate((id) => peT(PE.per(id).vista), id)), "etichetta");
    eq(errori, [], "errori in console"); await chiudi();
  }
});
caso("Cripta prima di Ettore: il ceppo non c'è; «prova di atletica» sceglie subito l'abilità", async (b) => {
  const prima = await entra(b, "cripta", {});
  eq(await prima.page.evaluate(() => peQui().length), 0); await prima.chiudi();
  const { page, errori, chiudi } = await entra(b, "serra", {});
  await scrivi(page, "faccio una prova di sopravvivenza");
  vero((await bottoni(page)).some(t => /Lancia/.test(t)), "lancio: " + (await bottoni(page)).join(" | "));
  await tiraDado(page, 1); await premi(page, "Lascia");
  await scrivi(page, "faccio una prova di sopravvivenza");
  vero(!(await bottoni(page)).some(t => /aiuol|zappa|cartellino/i.test(t)), "già tirata: la prova generica non riapre l'enigma");
  eq(errori, [], "errori in console"); await chiudi();
});
caso("Scheda: l'esclusiva di un'altra classe non si equipaggia", async (b) => {
  const { page, errori, chiudi } = await entra(b, "cucina", { perg: { st: { mano_del_penitente: "presa" }, sol: {}, tolte: {}, eq: {} } }, {}, { livello: 5 });
  await page.evaluate(() => { PE.dopoRiposo(usate, "cucina", false, true); disegnaTecniche(); });
  vero((await page.locator("#tecniche").textContent()).includes("un'altra classe"), "avviso");
  eq(await page.locator("#tecniche button", { hasText: "Al posto di" }).count(), 0);
  eq(errori, [], "errori in console"); await chiudi();
});
(async () => {
  const browser = await chromium.launch();
  let ko = 0;
  for (const { nome, fn } of casi) {
    try { await fn(browser); console.log("OK     " + nome); }
    catch (e) { ko++; console.log("ERRORE " + nome + "\n       → " + e.message); }
  }
  await browser.close();
  console.log(`\n${casi.length - ko} / ${casi.length} superati`);
  process.exit(ko ? 1 : 0);
})();
