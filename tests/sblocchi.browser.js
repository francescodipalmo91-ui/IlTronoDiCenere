/* Test nel browser delle regole del 09/12/2026 (decisioni_9_dicembre.md): scala delle cacce, livello delle cacce comuni,
   sgabuzzino sbloccato da Guendalina, avviso dopo un guardiano, eventi nei log, malus delle armature.
   Uso: python3 -m http.server 8765 --bind 127.0.0.1, poi node tests/sblocchi.browser.js */
const { chromium } = require("playwright");
const BASE = process.env.BASE || "http://127.0.0.1:8765/";
const casi = [];
const caso = (nome, fn) => casi.push({ nome, fn });
const eq = (a, b, msg) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg || "atteso"}: ${JSON.stringify(b)}, ottenuto ${JSON.stringify(a)}`); };
const vero = (x, msg) => { if (!x) throw new Error(msg || "atteso vero"); };

const PG = (o) => Object.assign({
  nome: "Prova", razza: "Umano", classe: "Soldato", livello: 1, immagine: null, motore: 2, spec: "berserker",
  scelte: ["colpo_poderoso", "colpo_di_mestiere", "spezza_guardia", "assalto_implacabile"], modalita: "facile", idPartita: "test",
  statisticheBase: { Vigore: 16, "Agilità": 12, Mente: 10, Spirito: 12 }, statistiche: { Vigore: 16, "Agilità": 12, Mente: 10, Spirito: 12 },
  modificatori: { Vigore: 3, "Agilità": 1, Mente: 0, Spirito: 1 }, tiroDado: { dado: 10, valore: 10 }, puntiVita: 23, saluteMentale: 21,
  classeArmatura: 14, mana: null, risorsa: null, incantesimi: [], tecniche: [],
  abilita: [{ nome: "Atletica", attributo: "Vigore", valore: 4 }],
  equipaggiamento: { arma: "Spada corta", armaDanno: "1d6", armaTipoDanno: "Tagliente", armaMani: 1, armatura: "Armatura media", armaturaCA: 4, malusAgilita: 0, scudo: null, dotazione: [] }
}, o || {});
const PARTITA = (o) => Object.assign({ usate: { riposo: "sbloccato" }, diario: [], luogo: "cucina", livello: 1, crescita: { salute: 0, mente: 0, risorsa: 0 }, risorsaUsata: 0, esperienza: 0, ora: Date.now(), zaino: [] }, o || {});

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



const U0 = (o) => Object.assign({ riposo: "sbloccato", q4: "completata", udienze: ["bronzo"], portone_aperto: true, ettore: "morto" }, o || {});
const sala = (livello, usate) => PARTITA({ livello, luogo: "sala_caccia", diario: [{ tipo: "narra", stanza: "sala_caccia", righe: ["x"] }], usate: U0(usate) });

caso("Scala delle cacce: il guardiano successivo chiede le due cacce della finestra e il livello (2, 3, 4)", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG({ livello: 2 }), sala(2, { fermaglio: "bronzo" }));
  const r = await page.evaluate(() => {
    const out = [statoCaccia(1)];
    usate.cc_fatte_lista = ["bruto"]; out.push(statoCaccia(1));
    usate.cc_fatte_lista = ["bruto", "ladra"]; out.push(statoCaccia(1));
    usate.fermaglio = "argento"; usate.cc_fatte_lista.push("cartografo", "penitente"); out.push(statoCaccia(2));
    pg.livello = 3; out.push(statoCaccia(2));
    usate.fermaglio = "oro"; out.push(statoCaccia(3)); usate.cc_fatte_lista.push("troll", "strega"); out.push(statoCaccia(3));
    pg.livello = 4; out.push(statoCaccia(3));
    return out;
  });
  eq(r, ["cacce", "cacce", "pronta", "livello", "pronta", "cacce", "livello", "pronta"]);
  eq(errori, [], "errori in console"); await chiudi();
});

caso("Cacce comuni: serve il livello applicato della finestra; se è maturato Aldo dice di riposare", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), sala(1, { fermaglio: "bronzo", tappe: ["ettore"] }));
  await page.evaluate(() => accettaCaccia("bruto"));
  eq(await page.evaluate(() => usate.cc_stato || ""), "", "al livello 1 non si accetta");
  await page.waitForFunction(() => document.getElementById("diario").textContent.includes("(livello 2): riposa prima"), null, { timeout: 15000 });
  await page.evaluate(() => { pg.livello = 2; accettaCaccia("bruto"); });
  eq(await page.evaluate(() => usate.cc_stato), "attiva");
  eq(errori, [], "errori in console"); await chiudi();
});

caso("Bacheca: mostra il blocco delle cacce e il livello richiesto, senza bottone per accettare", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), sala(1, { fermaglio: "bronzo" }));
  await page.evaluate(() => bachecaCacce());
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => { const d = document.getElementById("diario"); return { t: d.textContent, bott: [...d.querySelectorAll(".bach-riga button")].length }; });
  vero(r.t.includes("Completa prima le due cacce del fermaglio"), "blocco dell'argento");
  vero(r.t.includes("Aldo non ti ritiene pronto (livello 2)"), "livello delle cacce comuni");
  eq(r.bott, 0, "nessun bottone al livello 1");
  eq(errori, [], "errori in console"); await chiudi();
});

caso("Guardiano risparmiato: l'avviso dice di tornare da Aldo, una volta sola; senza riposo rimanda a Guendalina; il riscatto va nei log", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), sala(1, { riposo: "", ettore: "risparmiato", fermaglio: "" }));
  await page.evaluate(() => { bannerGuardiano("ettore"); bannerGuardiano("ettore"); });
  await page.waitForFunction(() => document.getElementById("diario").textContent.includes("Torna da Aldo: raggiungerai il livello 2"), null, { timeout: 15000 });
  const t = await diario(page);
  vero(t.includes("Per riposare serve prima parlare con Guendalina"), "rimando a Guendalina");
  eq(await page.evaluate(() => diario.filter(e => (e.righe || []).join(" ").includes("raggiungerai il livello")).length), 1, "una volta sola");
  const ev = await page.evaluate(() => { const visti = []; const o = Registro.evento; Registro.evento = (t, d) => { visti.push([t, d.evento]); return o.call(Registro, t, d); }; riscuotiTappe(); return visti; });
  eq(ev, [["livello", "tappa_riscossa"], ["livello", "annuncio_mostrato"]]);
  eq(errori, [], "errori in console"); await chiudi();
});

caso("Sgabuzzino: chiuso all'inizio; dopo il primo premio lo apre una conversazione con Guendalina", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), PARTITA({ diario: [{ tipo: "narra", stanza: "cucina", righe: ["x"] }], usate: { riposo: "sbloccato", dialogo_guendalina: "fine", q1: "completata", portaCucina: "aperta" } }));
  eq(await page.evaluate(() => [sgabuzzinoLibero(), haPremio(), offriSgabuzzino()]), [false, false, false], "senza premio");
  await page.evaluate(() => { aggiungiZaino({ id: "prova_mat", nome: "Erba", tipo: "materiale" }); zaino.splice(zaino.findIndex(x => x.id === "prova_mat"), 1); aggiornaZaino(); parlaGuendalina(); }); /* consumata prima di parlarle: conta lo stesso */
  await page.waitForFunction(() => document.getElementById("diario").textContent.includes("Nuova capacità sbloccata: Sgabuzzino"), null, { timeout: 20000 });
  eq(await page.evaluate(() => [sgabuzzinoLibero(), usate.sgabuzzino_aperto, offriSgabuzzino()]), [true, true, false]);
  eq(errori, [], "errori in console"); await chiudi();
});

caso("Malus delle armature: media -1, pesante -2", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), PARTITA());
  eq(await page.evaluate(() => [Regole.MALUS_AGILITA["Armatura leggera"], Regole.MALUS_AGILITA["Armatura media"], Regole.MALUS_AGILITA["Armatura pesante"], malusArmaturaIndossata()]), [0, 1, 2, 1]);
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
