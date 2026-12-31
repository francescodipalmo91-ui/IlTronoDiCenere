/* Test nel browser del secondo piano (31/12/2026): muro, camere, nascondigli, marionette, inseguimento.
   Uso: python3 -m http.server 8765 --bind 127.0.0.1, poi node tests/secondo_piano.browser.js */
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
  scelte: ["colpo_poderoso", "colpo_di_mestiere", "spezza_guardia", "assalto_implacabile"], modalita: "facile", idPartita: "test",
  abilita: [{ nome: "Atletica", attributo: "Vigore", valore: 4 }],
  equipaggiamento: { arma: "Spada corta", armaDanno: "1d6", armaTipoDanno: "Tagliente", armaMani: 1, armatura: "Armatura media", armaturaCA: 4, malusAgilita: 0, scudo: null, dotazione: [] }
}, o || {});
const PARTITA = (o) => Object.assign({ usate: { riposo: "sbloccato" }, diario: [], luogo: "cucina", livello: 1, crescita: { salute: 0, mente: 0, risorsa: 0 }, risorsaUsata: 0, ora: Date.now() }, o || {});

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



const SU = (u, l, z) => PARTITA({ luogo: l || "corridoio_primo", diario: [{ tipo: "narra", stanza: l || "corridoio_primo", righe: ["x"] }], ...(z ? { zaino: z } : {}),
  usate: { riposo: "sbloccato", scale: "ok", luce: "ok", ...u } });
const LIBERO = { secondo_piano: "aldo", ettore: "morto", enea: "morto", mast2: 2, q4: "completata", tappe: ["ettore", "enea"] };
const di = async (page, t, ms) => { await page.evaluate(x => { testoComando = x.toLowerCase(); return gestisci(x); }, t); await page.waitForTimeout(ms || 250); return page.evaluate(() => luogo); };
const premi = async (page, re) => { await page.locator("#azioni button").filter({ hasText: re }).first().click(); await page.waitForTimeout(300); };
const niente = (page) => page.evaluate(() => { SP.PROB_PEDINAMENTO = 0; }); /* il pedinamento ha il suo caso */
const usati = (page, ...k) => page.evaluate(k => k.map(x => usate[x]), k);

caso("Muro: chiuso; Guendalina lo apre dal suo menu con cantina e blasone, poi si sale", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), SU({}));
  eq(await di(page, "salgo al secondo piano"), "corridoio_primo", "muro chiuso");
  await page.evaluate(() => { Object.assign(usate, { q1: "completata", q3: "completata", portaCucina: "aperta", dialogo_guendalina: "fine", dialogo_guendalina_tono: "gentile", sgabuzzino_aperto: true }); vai("cucina"); });
  await page.waitForTimeout(1500);
  await page.evaluate(() => { menuGuendalina(); }); await premi(page, /secondo piano/);
  eq(await usati(page, "secondo_piano"), ["guendalina"]);
  await page.evaluate(() => vai("corridoio_primo"));
  eq(await di(page, "salgo al secondo piano", 1200), "ballatoio");
  vero((await diario(page)).includes("Unghie sul marmo"), "chi sale con Guendalina è inseguito");
  eq(errori, [], "errori"); await chiudi();
});

caso("Aldo: dopo Ettore ed Enea toglie il muro, senza inseguimento", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), SU({ ettore: "morto", enea: "risparmiato", q4: "completata", tappe: ["ettore", "enea"], udienze: ["bronzo", "argento"] }, "sala_caccia"));
  await page.evaluate(() => parlaAldo()); await page.waitForTimeout(400);
  eq(await usati(page, "secondo_piano"), ["aldo"]);
  await page.evaluate(() => { usate.mast2 = 2; chiudiScelte(); vai("ballatoio"); }); await page.waitForTimeout(1200);
  vero(!(await diario(page)).includes("Unghie sul marmo"));
  eq(errori, [], "errori"); await chiudi();
});

caso("Camere: ci si muove per nome, e si torna", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), SU(LIBERO, "ballatoio")); await niente(page);
  for (const [t, l] of [["entro nella camera di Tommaso", "camera_tommaso"], ["vado da Lorenzo", "camera_lorenzo"], ["entro nella camera di Agnese", "cameretta"], ["entro nella camera grande", "camera_padroni"], ["vado in biblioteca", "biblioteca"], ["vado in archivio", "archivio"]]) {
    eq(await di(page, t), l, t); eq(await di(page, l === "archivio" ? "torno indietro" : "torno sul ballatoio"), "ballatoio", "ritorno da " + l);
  }
  await di(page, "entro in biblioteca"); eq(await di(page, "vado in archivio"), "biblioteca", "da una camera si passa dal ballatoio");
  await di(page, "esco"); eq(await di(page, "guardo l'atrio"), "ballatoio", "guardare l'atrio non è scendere");
  for (const t of ["sollevo un lenzuolo", "guardo i ritratti", "alzo un altro lenzuolo", "guardo i ritratti", "salgo in sottotetto"]) await di(page, t);
  vero((await diario(page)).includes("quattro cerchi"));
  eq(await di(page, "scendo"), "corridoio_primo");
  eq(errori, [], "errori"); await chiudi();
});

caso("Tommaso: nascondiglio con Indagare, due gessi, un foglio e lo scudo", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), SU(LIBERO, "camera_tommaso", [{ id: "g", nome: "Gesso", tipo: "dotazione", usi: 3 }])); await niente(page);
  await di(page, "guardo la serratura"); await accoda(page, [R(20, 20)]); await premi(page, /d20/);
  eq(await usati(page, "tom_nascondiglio", "scudo_tommaso"), ["ok", true]);
  eq(await page.evaluate(() => [zaino.find(x => x.nome === "Gesso").usi, zaino.find(x => x.nome === "Quaderno e carboncino").usi, zaino.some(x => x.id === "disegno_scudo")]), [5, 1, true]);
  await di(page, "guardo la serratura"); eq(await page.evaluate(() => zaino.find(x => x.nome === "Gesso").usi), 5, "una volta sola");
  eq(errori, [], "errori"); await chiudi();
});

caso("Lorenzo: fallire non costa mente e si riprova dopo il riposo; poi la lettera di Adele", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), SU(LIBERO, "camera_lorenzo")); await niente(page);
  await di(page, "guardo sotto l'asse"); await accoda(page, [R(1, 20)]); await premi(page, /d20/);
  eq(await page.evaluate(() => [usate.lor_nascondiglio, pg.dannoMentale || 0]), ["ko", 0]);
  await page.evaluate(() => { pg.dannoFisico = 3; curaRiposo(true); });
  eq(await usati(page, "lor_nascondiglio"), [null], "il riposo la riapre");
  await di(page, "guardo sotto l'asse"); await accoda(page, [R(20, 20)]); await premi(page, /d20/);
  vero((await diario(page)).includes("Ho sbagliato la forza, non l'amore"));
  await di(page, "guardo il letto"); vero((await diario(page)).includes("scaldaletto"), "la lettera non copre il letto");
  eq(errori, [], "errori"); await chiudi();
});

caso("Adele e Rodolfo: due metà del disegno; l'armatura che suona indispettisce Aldo fino al riposo", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), SU(LIBERO, "camera_padroni")); await niente(page);
  await di(page, "sollevo il vaso"); vero(await page.evaluate(() => zaino.some(x => x.id === "collier_vaso")));
  await di(page, "guardo l'armatura"); await accoda(page, [R(1, 20)]); await premi(page, /d20/);
  eq(await usati(page, "baratto_bloccato"), [true]);
  await page.evaluate(() => { pg.dannoFisico = 3; curaRiposo(true); }); eq(await usati(page, "baratto_bloccato"), [false]);
  await di(page, "guardo l'armatura"); await accoda(page, [R(20, 20)]); await premi(page, /d20/);
  eq(await page.evaluate(() => zaino.filter(x => /collier/.test(x.id)).map(x => x.id)), ["disegno_collier"]);
  vero((await diario(page)).includes("Uno per ciascuno"));
  eq(errori, [], "errori"); await chiudi();
});

caso("Marionette: le cinque, i ricordi, la fiducia a tre, il diario di Tommaso", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), SU({ ...LIBERO, divani: "ok", giardino_siepi_indaga: "ok" }, "sala_conversazione")); await niente(page);
  await di(page, "prendo la marionetta"); await premi(page, /la prendo/); vero((await diario(page)).includes("nastro è ancora lì"));
  await page.evaluate(() => vai("giardino")); await di(page, "prendo la marionetta dalla siepe"); await premi(page, /la prendo/); vero((await diario(page)).includes("Non arriva niente"));
  await page.evaluate(() => vai("dispensa")); await di(page, "guardo i barattoli di marmellata"); await premi(page, /la prendo/); vero((await diario(page)).includes("Poi la sgrida"));
  await page.evaluate(() => { usate.visto_agnese = false; vai("camera_tommaso"); }); await di(page, "parlo con Tommaso", 600); vero((await diario(page)).length > 0); eq(await usati(page, "diario_aperto"), [null]);
  await page.evaluate(() => { consegnaDiarioFiglio(); vai("cameretta"); }); await di(page, "parlo con Agnese", 600);
  eq(await usati(page, "fiducia_agnese", "mar_date"), [true, ["rodolfo", "lorenzo", "agnese"]]);
  eq(await page.evaluate(() => zaino.filter(x => /giocattol|^mar_/.test(x.id)).length), 0, "le marionette restano ad Agnese");
  await di(page, "guardo il teatrino"); await premi(page, /la prendo/); vero((await diario(page)).includes("Tu sei sotto il letto"));
  await page.evaluate(() => vai("archivio")); await di(page, "cerco tra gli scaffali"); await premi(page, /la prendo/); vero((await diario(page)).includes("Starnutisce sette volte"));
  await page.evaluate(() => vai("camera_tommaso")); await di(page, "parlo con Tommaso", 600); eq(await usati(page, "diario_aperto"), [true]);
  await page.evaluate(() => vai("cameretta")); await di(page, "parlo con Agnese", 600); eq((await usati(page, "mar_date"))[0].length, 5);
  eq(errori, [], "errori"); await chiudi();
});

caso("Agnese: la pergamena «Non gioco più!» si prova con Socialità", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), SU({ ...LIBERO, perg: { sol: { non_gioco_piu: 2 } } }, "cameretta")); await niente(page);
  await di(page, "gioco con Agnese"); await accoda(page, [R(20, 20)]); await premi(page, /d20/);
  vero((await diario(page)).includes("non chiude mai gli occhi")); await premi(page, /Il pesce/);
  eq(await page.evaluate(() => usate.perg.st.non_gioco_piu), "presa");
  eq(errori, [], "errori"); await chiudi();
});

caso("Inseguimento: tre fallimenti, scontro, sconfitta senza morte nella sala della caccia", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), SU({ secondo_piano: "guendalina" })); await niente(page);
  await di(page, "salgo al secondo piano", 1100); eq(await page.evaluate(() => usate.ins.d), 3);
  await accoda(page, [R(1, 20)]); await di(page, "vado in biblioteca", 1100); eq(await page.evaluate(() => usate.ins.d), 2);
  await accoda(page, [R(1, 20)]); await di(page, "esco", 1100); eq(await page.evaluate(() => usate.ins.d), 1);
  await di(page, "entro nella camera di Tommaso", 1100); eq(await page.evaluate(() => usate.ins.d), 3, "rifugio");
  for (const t of ["esco", "vado da Lorenzo", "esco"]) { await accoda(page, [R(1, 20)]); await di(page, t, 1300); }
  eq(await page.evaluate(() => scontro && [scontro.ctx, scontro.pvMax, scontro.N.nem.caBase, scontro.N.nem.modAtt]), ["inseguimento", 13, 10, 2]);
  await page.evaluate(() => { pg.dannoFisico = 23; sconfittaScontro(); }); await page.waitForTimeout(2900);
  eq(await page.evaluate(() => [luogo, finePartita, pvPg() > 0]), ["sala_caccia", false, true]);
  await premi(page, /atrio/); eq(await page.evaluate(() => luogo), "atrio");
  eq(errori, [], "errori"); await chiudi();
});

caso("Inseguimento: la vittoria dà tregua fino alla salita successiva; ricaricare a metà scontro lo riapre", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), SU({ secondo_piano: "guendalina", ins: { d: 0, via: false } }, "biblioteca")); await niente(page);
  eq(await page.evaluate(() => scontro && scontro.ctx), "inseguimento");
  await page.evaluate(() => vittoriaScontro()); await page.waitForTimeout(400);
  vero((await diario(page)).includes("lo avesse richiamato")); eq(await page.evaluate(() => usate.ins.via), true);
  await di(page, "esco", 1100); vero(!(await diario(page)).includes("Furtività"), "niente prove durante la tregua");
  await di(page, "scendo"); await di(page, "salgo al secondo piano", 1100); eq(await page.evaluate(() => [usate.ins.d, usate.ins.via]), [3, false]);
  eq(errori, [], "errori"); await chiudi();
});

caso("Mastini fissi: dopo Aldo, uno al giorno, due in tutto; statistiche del secondo piano", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), SU({ ...LIBERO, mast2: 0 })); await niente(page);
  await di(page, "salgo al secondo piano", 1300);
  eq(await page.evaluate(() => scontro && [scontro.ctx, scontro.pvMax, scontro.N.nem.caBase]), ["corridoio", 18, 11]);
  await page.evaluate(() => vittoriaScontro()); await page.waitForTimeout(300);
  await di(page, "vado in biblioteca"); await di(page, "esco", 1300); eq(await page.evaluate(() => [!!scontro, usate.mast2]), [false, 1]);
  await page.evaluate(() => { usate.giorno = 9; }); await di(page, "vado in biblioteca"); await di(page, "esco", 1300); eq(await page.evaluate(() => !!scontro), true);
  eq(errori, [], "errori"); await chiudi();
});

caso("Pedinamento: fallita la prova, 1d4 alla mente per due stanze; nello scontro diventa Impaurito; il riposo la toglie", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), SU(LIBERO)); await page.evaluate(() => { SP.PROB_PEDINAMENTO = 1; });
  await accoda(page, [R(1, 20)]); await di(page, "salgo al secondo piano", 1200); eq(await usati(page, "pedinato"), [2]);
  await accoda(page, [R(3, 4), R(2, 4)]); await di(page, "vado in biblioteca", 1100); await di(page, "esco", 1100);
  eq(await page.evaluate(() => [pg.dannoMentale, usate.pedinato]).then(x => x[0]), 5);
  await page.evaluate(() => { usate.pedinato = 2; mastinoSecondo("corridoio"); }); eq(await page.evaluate(() => [usate.pedinato, MotP.ha(scontro.N.pg, "impaurito")]), [0, true]);
  eq(errori, [], "errori"); await chiudi();
});

caso("Diario di Adele: tre pagine; tomba e sarcofago non ne danno più, i vecchi salvataggi si allineano", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), SU({ ettore: "morto", braciere_fine: Date.now() + 9e6, pagine_adele: [1, 3, 4] }, "cripta"));
  eq(await page.evaluate(() => [PAGINE_ADELE(), pagineTrovate()]), [3, [1]]);
  await page.evaluate(() => tombaLorenzo()); await page.waitForTimeout(200);
  vero((await diario(page)).includes("impronta chiara di un foglio")); eq(await page.evaluate(() => pagineTrovate()), [1]);
  await page.evaluate(() => { trovaPagina(3); }); vero((await diario(page)).includes("Non so più che giorno sia"));
  eq(errori, [], "errori"); await chiudi();
});

caso("Inglese: stanze, oggetti e marionette", async (b) => {
  const { page, errori, chiudi } = await apri(b, "gioco.html", PG(), SU(LIBERO, "ballatoio"));
  await page.evaluate(() => localStorage.setItem("lingua", "en")); await page.reload(); await page.waitForTimeout(500); await niente(page);
  eq(await di(page, "I go to the library"), "biblioteca"); eq(await di(page, "I go back to the gallery"), "ballatoio");
  eq(await di(page, "I enter Agnese's room"), "cameretta"); await di(page, "I look at the theatre"); await premi(page, /take it/);
  eq(await page.evaluate(() => nomeOg(zaino.find(x => x.id === "mar_adele"))), "Adele's puppet");
  eq(errori, [], "errori"); await chiudi();
});

(async () => {
  const browser = await chromium.launch();
  let ok = 0;
  for (const c of casi) {
    try { await c.fn(browser); ok++; console.log("OK     " + c.nome); }
    catch (e) { console.log("ERRORE " + c.nome + "\n       → " + e.message.split("\n")[0]); }
  }
  await browser.close();
  console.log(`\n${ok} / ${casi.length} superati`);
  process.exit(ok === casi.length ? 0 : 1);
})();
