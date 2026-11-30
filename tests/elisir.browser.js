/* Test nel browser: elisir di stato nello scontro (30/11/2026). Gli elisir agiscono sugli stati del motore nuovo:
   azione rapida, il comune cura il lieve, il raro cura tutto e dà 3 turni di immunità; fuori dallo scontro non servono.
   Si usa la sala d'allenamento (scontro vero col Mastino).
   Uso: python3 -m http.server 8765 --bind 127.0.0.1, poi node tests/elisir.browser.js */
const { chromium } = require("playwright");
const BASE = process.env.BASE || "http://127.0.0.1:8765/";
const casi = [];
const caso = (nome, fn) => casi.push({ nome, fn });
const eq = (a, b, msg) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg || "atteso"}: ${JSON.stringify(b)}, ottenuto ${JSON.stringify(a)}`); };
const vero = (x, msg) => { if (!x) throw new Error(msg || "atteso vero"); };

async function apri(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await ctx.newPage();
  const errori = [];
  page.on("pageerror", e => errori.push(e.message));
  page.on("console", m => { if (m.type() === "error" && !/Failed to load resource|ERR_|net::|firebase|gstatic|googleapis/i.test(m.text())) errori.push(m.text()); });
  await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, r => r.abort());
  await page.addInitScript(() => { if (!sessionStorage.getItem("inizializzato")) { sessionStorage.setItem("inizializzato", "1"); localStorage.clear(); localStorage.setItem("trono_ritmo", "veloce"); } });
  await page.goto(BASE + "gioco.html?allenamento");
  await page.waitForFunction(() => typeof scontro !== "undefined" && scontro && scontro.N && scontro.tuoTurno, null, { timeout: 15000 });
  return { page, errori, chiudi: () => ctx.close() };
}
/* mette in borsa un elisir e (se serve) lo stato sul personaggio nel motore */
const prepara = (page, ef, stato, liv) => page.evaluate(([ef, stato, liv]) => {
  zaino.push({ id: "e_" + ef, nome: "Elisir " + ef, tipo: "consumabile", usi: 1, effetto: ef });
  const M = scontro.N; M.pg.rapidaUsata = false;
  if (stato) { Poteri.applica(M.pg, stato, { fonte: "test", tira: () => 1, senzaTs: true, turni: 3 }); if (liv === 2) Poteri.aggrava(M.pg, stato, { fonte: "test", tira: () => 1, senzaTs: true, turni: 3 }); }
  return { ha: !!stato && Poteri.ha(M.pg, stato) };
}, [ef, stato, liv]);
const usa = (page, ef) => page.evaluate((ef) => { const n0 = zaino.length; usa("e_" + ef); return { rimasti: zaino.filter(x => x.id === "e_" + ef).length, turno: scontro.tuoTurno }; }, ef);

caso("Elisir comune: cura lo stato lieve, è azione rapida (il turno continua) e si consuma", async (b) => {
  const { page, errori, chiudi } = await apri(b);
  eq((await prepara(page, "cura_sangue", "sanguinante")).ha, true, "stato messo");
  const r = await usa(page, "cura_sangue");
  eq(await page.evaluate(() => Poteri.ha(scontro.N.pg, "sanguinante")), false, "stato curato");
  eq(r.rimasti, 0, "elisir consumato"); eq(r.turno, true, "il turno continua");
  eq(await page.evaluate(() => !!scontro.N.pg.rapidaUsata), true, "azione rapida spesa");
  eq(errori, [], "errori"); await chiudi();
});
caso("Elisir comune: senza lo stato non si consuma", async (b) => {
  const { page, errori, chiudi } = await apri(b);
  await prepara(page, "cura_paura", null);
  const r = await usa(page, "cura_paura");
  eq(r.rimasti, 1, "elisir intatto"); eq(await page.evaluate(() => !!scontro.N.pg.rapidaUsata), false, "rapida non spesa");
  vero((await page.textContent("body")).includes("Non sei impaurito"), "messaggio");
  eq(errori, [], "errori"); await chiudi();
});
caso("Elisir comune: contro lo stato grave non basta e non si consuma", async (b) => {
  const { page, errori, chiudi } = await apri(b);
  await prepara(page, "cura_sangue", "sanguinante", 2);
  eq(await page.evaluate(() => Poteri.grave(scontro.N.pg, "sanguinante")), true, "emorragia");
  const r = await usa(page, "cura_sangue");
  eq(r.rimasti, 1, "elisir intatto"); eq(await page.evaluate(() => Poteri.ha(scontro.N.pg, "sanguinante")), true, "stato ancora lì");
  eq(errori, [], "errori"); await chiudi();
});
caso("Elisir raro: cura anche il grave e dà 3 turni di immunità alla famiglia", async (b) => {
  const { page, errori, chiudi } = await apri(b);
  await prepara(page, "conc_ustione", "scottato", 2);
  const r = await usa(page, "conc_ustione");
  eq(r.rimasti, 0, "consumato");
  eq(await page.evaluate(() => Poteri.ha(scontro.N.pg, "scottato")), false, "curato");
  eq(await page.evaluate(() => scontro.N.pg.immuni.includes("scottato")), true, "immune");
  eq(await page.evaluate(() => scontro.N.pg.immuniTemp.scottato), 3, "per 3 turni");
  eq(errori, [], "errori"); await chiudi();
});
caso("Elisir raro bevuto senza lo stato: protegge in anticipo", async (b) => {
  const { page, errori, chiudi } = await apri(b);
  await prepara(page, "conc_veleno", null);
  await usa(page, "conc_veleno");
  eq(await page.evaluate(() => scontro.N.pg.immuni.includes("intossicato")), true, "immune a Intossicato");
  eq(errori, [], "errori"); await chiudi();
});
caso("Seconda azione rapida nello stesso turno: rifiutata, elisir intatto", async (b) => {
  const { page, errori, chiudi } = await apri(b);
  await prepara(page, "cura_debole", "indebolito");
  await page.evaluate(() => { scontro.N.pg.rapidaUsata = true; });
  const r = await usa(page, "cura_debole");
  eq(r.rimasti, 1, "intatto"); eq(await page.evaluate(() => Poteri.ha(scontro.N.pg, "indebolito")), true, "ancora indebolito");
  eq(errori, [], "errori"); await chiudi();
});
caso("Fuori dallo scontro l'elisir non si beve e non si consuma", async (b) => {
  const { page, errori, chiudi } = await apri(b);
  await prepara(page, "cura_ustione", null);
  await page.evaluate(() => { const s = scontro; window.__s = s; scontro = null; });
  const r = await page.evaluate(() => { usa("e_cura_ustione"); return zaino.filter(x => x.id === "e_cura_ustione").length; });
  eq(r, 1, "intatto");
  vero((await page.textContent("body")).includes("durante lo scontro"), "messaggio");
  eq(errori, [], "errori"); await chiudi();
});

(async () => {
  const b = await chromium.launch();
  let ok = 0;
  for (const c of casi) {
    try { await c.fn(b); ok++; console.log("OK    ", c.nome); } catch (e) { console.log("FALLITO", c.nome, "\n      ", e.message); }
  }
  await b.close();
  console.log(`\n${ok} / ${casi.length} superati`);
  process.exit(ok === casi.length ? 0 : 1);
})();
