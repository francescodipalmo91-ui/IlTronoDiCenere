/* Test del Guerriero sul motore nuovo (js/scontro.js + js/specializzazioni.js). Dadi programmati.
   Uso: node tests/scontro.test.js */
(function (root) {
  const inNode = typeof module !== "undefined" && module.exports && typeof require === "function";
  if (inNode) { root.window = root; require("../js/poteri.js"); require("../js/specializzazioni.js"); require("../js/scontro.js"); }
  const P = root.Poteri, S = root.Scontro, SP = root.SPECIALIZZAZIONI;

  function dadi(seq) {
    const q = [...seq];
    const f = (d) => { if (!q.length) throw new Error(`tiro in più (d${d}) non previsto`); const v = q.shift(); if (v < 1 || v > d) throw new Error(`valore ${v} impossibile su d${d}`); return v; };
    f.resto = () => q.length;
    return f;
  }
  const ctx = (seq) => ({ tira: dadi(seq) });
  const fine = (c) => { if (c.tira.resto()) throw new Error(`dadi avanzati: ${c.tira.resto()}`); };
  /* Guerriero: Vigore +3, spada (taglio d6), CA 16, salute 30 */
  const guerriero = (o) => Object.assign({ nome: "pg", liv: 1, pv: 30, pvMax: 30, modClasse: 3, mod: { Vigore: 3, "Agilità": 1, Mente: 0, Spirito: 0 },
    caBase: 16, arma: { dado: 6, tipo: "taglio" }, tratti: [] }, o || {});
  /* nemico comune: +2 a colpire, 1d6 + 1, CA 12, salute 20, caratteristiche a +0 (TS = d20 + 1 contro CD 12) */
  const nemico = (o) => Object.assign({ nome: "nem", liv: 1, pv: 20, pvMax: 20, modAtt: 2, modDanno: 1, mod: {}, caBase: 12, arma: { dado: 6, tipo: "contundente" } }, o || {});
  const ev = (r, k) => (r.eventi || r).filter(e => e && e.k === k);

  const casi = [];
  const caso = (nome, fn) => casi.push({ nome, fn });
  const eq = (a, b, msg) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg || "atteso"}: ${JSON.stringify(b)}, ottenuto ${JSON.stringify(a)}`); };
  const vero = (x, msg) => { if (!x) throw new Error(msg || "atteso vero"); };

  /* ===== Attacco ===== */
  caso("Attacco: d20 + mod deve superare la CA (uguale non basta)", () => {
    const g = guerriero(), n = nemico(), c = ctx([9]);
    eq(S.attacco(g, n, {}, c).ok, false, "9 + 3 = 12 contro CA 12"); fine(c);
  });
  caso("Colpo poderoso: dado + Vigore; +2 se il bersaglio ha già uno stato", () => {
    const g = guerriero(), n = nemico(), c = ctx([10, 4]);
    S.usa(g, n, "colpo_poderoso", c); eq(n.pv, 13);
    n.stati = { sanguinante: { liv: 1, turni: 2, tipo: "taglio" } };
    const c2 = ctx([10, 4]); S.usa(g, n, "colpo_poderoso", c2); eq(n.pv, 4); fine(c); fine(c2);
  });
  caso("Colpo di mestiere: solo il dado, applica lo stato dell'arma con TS", () => {
    const g = guerriero(), n = nemico(), c = ctx([10, 5, 5]);
    S.usa(g, n, "colpo_di_mestiere", c); eq(n.pv, 15); vero(P.ha(n, "sanguinante")); fine(c);
  });
  caso("L'arma colora lo stato: contundente → Stordito, il nemico perde il turno", () => {
    const g = guerriero({ arma: { dado: 6, tipo: "contundente" } }), n = nemico(), c = ctx([10, 2, 3]);
    S.usa(g, n, "colpo_di_mestiere", c); vero(P.ha(n, "stordito"));
    eq(ev(S.inizioTurno(n, g, c), "perdeAzione").length, 1); fine(c);
  });
  caso("Perforante: critico con 19, il critico raddoppia i dadi", () => {
    const g = guerriero({ arma: { dado: 6, tipo: "perforante" } }), n = nemico(), c = ctx([19, 2, 2]);
    const r = S.attacco(g, n, {}, c); vero(r.crit); eq(n.pv, 13); fine(c);
  });
  caso("Scoperto: critico con 19 anche con il taglio; Indebolito −2 per colpire", () => {
    const g = guerriero(), n = nemico({ stati: { esposto: { liv: 2, turni: 3 } } }), c = ctx([19, 1, 1]);
    vero(S.attacco(g, n, {}, c).crit); fine(c);
    g.stati = { indebolito: { liv: 1, turni: 3 } }; const c2 = ctx([11]);
    eq(S.attacco(g, nemico(), {}, c2).ok, false, "11 + 3 − 2 = 12 contro 12"); fine(c2);
  });

  /* ===== Esecutore ===== */
  caso("Guardia feroce: +2 CA fino al tuo turno; se il nemico ti manca il prossimo attacco ha un dado in più", () => {
    const g = guerriero(), n = nemico(), c = ctx([15]);
    S.usa(g, n, "guardia_feroce", c); eq(S.ca(g), 18); eq(S.attacco(n, g, {}, c).ok, false); eq(g.prossimiDadi, 1); fine(c);
    S.inizioTurno(g, n, ctx([])); eq(S.ca(g), 16, "scaduta al tuo turno");
    const c2 = ctx([10, 3, 3]); S.usa(g, n, "colpo_poderoso", c2); eq(n.pv, 11); fine(c2);
  });
  caso("Spezza-guardia: senza danno, TS di Agilità, Esposto 3 turni; per scontro una volta sola", () => {
    const g = guerriero(), n = nemico(), c = ctx([2]);
    S.usa(g, n, "spezza_guardia", c); eq([n.pv, n.stati.esposto.turni], [20, 3]); fine(c);
    eq(S.usa(g, n, "spezza_guardia", ctx([])).rifiutato, true);
    S.fineScontro(g); eq(S.disponibile(g, "spezza_guardia").ok, true, "torna a fine scontro");
  });
  caso("Colpo crudele: aggrava lo stato dell'arma senza TS", () => {
    const g = guerriero(), n = nemico({ stati: { sanguinante: { liv: 1, turni: 1, tipo: "taglio" } } }), c = ctx([10, 1, 1]);
    S.usa(g, n, "colpo_crudele", c); eq(n.stati.sanguinante.liv, 2); fine(c);
  });
  caso("Caccia al ferito: contro un Vacillante due dadi in più e niente carica", () => {
    const g = guerriero(), n = nemico({ pv: 9 }), c = ctx([10, 1, 1, 1]);
    S.usa(g, n, "caccia_al_ferito", c); eq(n.pv, 3); eq(n.nonCarica, 1); fine(c);
  });
  caso("Colpo del boia: doppio dei dadi; contro un Vacillante critico automatico (senza tiro)", () => {
    const g = guerriero(), n = nemico({ pv: 30, pvMax: 30 }), c = ctx([10, 2, 2]);
    S.usa(g, n, "colpo_del_boia", c); eq(n.pv, 23); fine(c);
    const g2 = guerriero(), n2 = nemico({ pv: 9 }), c2 = ctx([1, 1, 1, 1]);
    S.usa(g2, n2, "colpo_del_boia", c2); eq(n2.pv, 2); fine(c2);
  });
  caso("Assalto implacabile: il primo applica, il secondo aggrava", () => {
    const g = guerriero(), n = nemico({ pv: 40, pvMax: 40 }), c = ctx([10, 1, 2, 10, 1]);
    S.usa(g, n, "assalto_implacabile", c); eq(n.stati.sanguinante.liv, 2); eq(n.pv, 32); fine(c);
  });
  caso("Marchio della preda (per scontro): +1d6 a tutti i tuoi attacchi per 3 turni", () => {
    const g = guerriero(), n = nemico(); eq(SP.POTERI.marchio_della_preda.tipo, "scontro"); S.usa(g, n, "marchio_della_preda", ctx([]));
    const c = ctx([10, 1, 6]); S.usa(g, n, "colpo_poderoso", c); eq(n.pv, 10); fine(c);
    [1, 2, 3].forEach(() => S.inizioTurno(g, n, ctx([]))); vero(!g.buff.preda, "scaduto");
  });
  caso("Ferita riaperta (giornaliero): due dadi per turno rimasto, poi lo stato finisce", () => {
    const g = guerriero(), n = nemico({ stati: { sanguinante: { liv: 1, turni: 2, tipo: "taglio" } } }), c = ctx([10, 1, 1, 1, 1, 1]);
    S.usa(g, n, "ferita_riaperta", c); eq(n.pv, 12); vero(!P.ha(n, "sanguinante")); fine(c);
  });
  caso("Raffica: dopo averla attivata resta un colpo rapido; nei turni dopo due attacchi, poi finisce", () => {
    const g = guerriero(), n = nemico({ pv: 99, pvMax: 99 });
    eq(S.usa(g, n, "raffica", ctx([]), { auto: true }).continua, true);
    eq(S.disponibile(g, "guardia_feroce").motivo, "standardUsata", "l'azione standard è spesa");
    const c = ctx([10, 4]), r = S.usa(g, n, "colpo_poderoso", c, { auto: true }); eq([r.continua, n.pv], [false, 92]); fine(c);
    S.inizioTurno(g, n, ctx([]));
    const c2 = ctx([10, 4, 10, 4]); eq(S.usa(g, n, "colpo_poderoso", c2, { auto: true }).continua, true);
    eq(S.usa(g, n, "colpo_poderoso", c2, { auto: true }).continua, false); eq(n.pv, 78); fine(c2);
    S.inizioTurno(g, n, ctx([])); S.inizioTurno(g, n, ctx([])); eq(S.conRaffica(g, "colpo_poderoso"), false, "dura 3 turni");
  });
  caso("Resa dei conti (era Sentenza): tre attacchi, tutti critici contro un Vacillante", () => {
    const g = guerriero(), n = nemico({ pv: 40, pvMax: 40 }); n.pv = 19;
    const c = ctx([1, 1, 1, 1, 1, 1]); S.usa(g, n, "resa_dei_conti", c); eq(n.pv, 4, "3 × (2 dadi da 1 + 3)"); fine(c);
  });

  /* ===== Sentinella ===== */
  caso("In guardia: +4 CA con lo scudo; se il nemico ti manca il prossimo attacco ha un dado in più, senza contrattacco", () => {
    const g = guerriero({ scudo: true }), n = nemico(), c = ctx([17]);
    S.usa(g, n, "in_guardia", c); eq(S.ca(g), 20);
    S.attacco(n, g, {}, c); eq([n.pv, g.prossimiDadi], [20, 1]); fine(c);
  });
  caso("Mano secondaria: azione rapida, solo il dado, niente caratteristica né stato; una volta per turno", () => {
    const g = guerriero({ secondaria: { dado: 6, tipo: "taglio" }, tratti: ["furia"], pv: 10 }), n = nemico(), c = ctx([10, 4]);
    vero(S.puoSecondaria(g)); vero(S.colpoSecondario(g, n, c).ok); eq(n.pv, 16, "niente Vigore, niente Furia"); vero(!P.ha(n, "sanguinante")); fine(c);
    eq(S.colpoSecondario(g, n, ctx([])).ok, false); eq(g.arma.tipo, "taglio");
    const c2 = ctx([10, 4]); S.usa(g, n, "colpo_poderoso", c2); eq(n.pv, 7, "l'azione standard resta: 4 + 3 + 2 di Furia"); fine(c2);
    S.inizioTurno(g, n, ctx([])); vero(S.puoSecondaria(g), "torna al turno dopo");
  });
  caso("Mano secondaria: non con lo scudo né durante la Raffica; il perforante critica con 19; il dado in più aspetta un potere", () => {
    vero(!S.puoSecondaria(guerriero({ scudo: true, secondaria: { dado: 6, tipo: "taglio" } })));
    vero(!S.puoSecondaria(guerriero()), "una sola arma");
    const r = guerriero({ secondaria: { dado: 6, tipo: "taglio" } }); S.usa(r, nemico(), "raffica", ctx([]), { auto: true }); vero(!S.puoSecondaria(r));
    const g = guerriero({ secondaria: { dado: 6, tipo: "perforante" }, prossimiDadi: 1 }), n = nemico(), c = ctx([19, 2, 2]);
    S.colpoSecondario(g, n, c); eq([n.pv, g.prossimiDadi], [16, 1]); fine(c);
    vero(S.puoSecondaria(guerriero({ arma: { dado: 6, tipo: "taglio", bonus: 2, doppia: true } })), "Due lame");
  });
  caso("Sfida: senza tiro né TS, 1d6, Indebolito 2 turni e un dado in più al prossimo attacco", () => {
    const g = guerriero(), n = nemico(), c = ctx([4]); S.usa(g, n, "sfida", c);
    eq([n.pv, n.stati.indebolito.turni, g.prossimiDadi], [16, 2, 1]); fine(c);
    const s = nemico({ statiCorti: true }), c2 = ctx([4]); S.usa(guerriero(), s, "sfida", c2); eq(s.stati.indebolito.turni, 1); fine(c2);
  });
  caso("Bastione: +3 CA e −2 ai danni dei colpi per 3 turni", () => {
    const g = guerriero(), n = nemico(); S.usa(g, n, "bastione", ctx([])); eq(S.ca(g), 19);
    const c = ctx([19, 5]); S.attacco(n, g, {}, c); eq(g.pv, 26); fine(c);
    [1, 2, 3].forEach(() => S.inizioTurno(g, n, ctx([]))); eq(S.ca(g), 16);
  });
  caso("Colpo di guardia: +2 se il nemico ti ha colpito nel suo ultimo turno", () => {
    const g = guerriero(), n = nemico(), c = ctx([18, 2, 10, 4]);
    S.attacco(n, g, {}, c); eq(g.pv, 27); S.usa(g, n, "colpo_di_guardia", c); eq(n.pv, 11); fine(c);
    S.inizioTurno(n, g, ctx([])); vero(!g.colpitoUltimo, "dimenticato al turno del nemico");
  });
  caso("Parata perfetta: il primo colpo fa 0 e il nemico è Indebolito 2 turni, senza contrattacco", () => {
    const g = guerriero(), n = nemico(), c = ctx([18]);
    S.usa(g, n, "ritorsione", c); const r = S.attacco(n, g, {}, c);
    eq([g.pv, n.pv, n.stati.indebolito.turni], [30, 20, 2]); vero(r.annullato); fine(c);
  });
  caso("Rappresaglia: ogni colpo subito → contrattacco con il dado che applica lo stato", () => {
    const g = guerriero(), n = nemico(), c = ctx([18, 3, 10, 2, 4]);
    S.usa(g, n, "rappresaglia", c); S.attacco(n, g, {}, c);
    eq(g.pv, 26); eq(n.pv, 18); vero(P.ha(n, "sanguinante")); fine(c);
  });
  caso("Rintocco: stato dell'arma + Indebolito, +2 CA anche se manca", () => {
    const g = guerriero(), n = nemico(), c = ctx([10, 1, 2]); /* un TS solo per i due stati */
    S.usa(g, n, "rintocco", c); vero(P.ha(n, "sanguinante") && P.ha(n, "indebolito")); eq(S.ca(g), 18); fine(c);
    const n2 = nemico(), c2 = ctx([10, 1, 15]); S.usa(guerriero(), n2, "rintocco", c2);
    vero(!P.ha(n2, "sanguinante") && !P.ha(n2, "indebolito"), "TS riuscito: nessuno dei due"); fine(c2);
  });
  caso("Veglia di ferro: +3 CA e +4 TS per 3 turni; il nemico è Indebolito, nessun contrattacco", () => {
    const g = guerriero(), n = nemico();
    S.usa(g, n, "veglia_di_ferro", ctx([])); eq([S.ca(g), g.bonusTs, n.stati.indebolito.turni], [19, 4, 3]);
    const c = ctx([19]); eq(S.attacco(n, g, {}, c).ok, false, "19 + 2 − 2 = 19 contro 19"); eq([n.pv, g.pv], [20, 30]); fine(c);
    const v = ctx([]); S.inizioTurno(g, n, v); S.inizioTurno(g, n, v); eq(g.bonusTs, 4); S.inizioTurno(g, n, v); eq([g.bonusTs, S.ca(g)], [0, 16], "scaduta dopo 3 turni del nemico");
  });
  caso("Rivalsa: + metà del danno subito nell'ultimo turno del nemico (tutto da Vacillante)", () => {
    const g = guerriero({ dannoSubitoTurno: 9 }), n = nemico(), c = ctx([10, 1, 2]);
    S.usa(g, n, "rivalsa", c); eq(n.pv, 11, "metà di 9 per eccesso = 5"); fine(c);
    const g2 = guerriero({ pv: 10, dannoSubitoTurno: 9 }), n2 = nemico({ pv: 30, pvMax: 30 }), c2 = ctx([10, 1, 2]);
    S.usa(g2, n2, "rivalsa", c2); eq(n2.pv, 17); fine(c2);
  });
  caso("Ultimo baluardo: il colpo che porterebbe a 0 lascia a 1; ogni colpo +1 dado al prossimo attacco", () => {
    const g = guerriero({ pv: 3 }), n = nemico({ pv: 40, pvMax: 40 }), c = ctx([18, 6]);
    S.usa(g, n, "ultimo_baluardo", ctx([])); S.attacco(n, g, {}, c); eq(g.pv, 1); eq(g.prossimiDadi, 1); fine(c);
    const c2 = ctx([10, 1, 1]); S.usa(g, n, "colpo_poderoso", c2); eq(n.pv, 35); eq(g.prossimiDadi, 0); fine(c2);
  });
  caso("Spezza-carica: il colpo pronto si perde e il nemico è Indebolito", () => {
    const g = guerriero(), n = nemico({ pronto: "colpo caricato" }), c = ctx([10, 1, 1, 2]);
    const r = S.usa(g, n, "spezza_carica", c); eq(ev(r, "caricaSpezzata").length, 1); eq(n.pronto, null); vero(P.ha(n, "indebolito")); fine(c);
  });
  caso("Silenzio della casa: due dadi in più, aggrava, niente cariche per 2 turni, +2 CA per 3", () => {
    const g = guerriero(), n = nemico({ pv: 40, pvMax: 40, stati: { sanguinante: { liv: 1, turni: 2, tipo: "taglio" } } }), c = ctx([10, 1, 1, 1]);
    S.usa(g, n, "silenzio_della_casa", c); eq([n.pv, n.stati.sanguinante.liv, n.nonCarica, S.ca(g)], [34, 2, 2, 18]); fine(c);
  });

  /* ===== Classe, tratti, regole d'uso ===== */
  caso("Secondo vento: 1/4 della salute massima (Mani che curano non lo tocca più: vale per pozioni ed elisir)", () => {
    const g = guerriero({ pv: 10 }); S.usa(g, nemico(), "secondo_vento", ctx([])); eq(g.pv, 17);
    const g2 = guerriero({ pv: 10, liv: 4, via: "guendalina" }); S.usa(g2, nemico(), "secondo_vento", ctx([])); eq(g2.pv, 17);
  });
  caso("Furia (privilegio del livello 1): da Vacillante +2 danni", () => {
    const g = guerriero({ pv: 10, tratti: ["furia"] }), n = nemico(), c = ctx([10, 1]); S.usa(g, n, "colpo_poderoso", c); eq(n.pv, 14); fine(c);
  });
  caso("Impaurito: niente per scontro né giornalieri", () => {
    const g = guerriero({ stati: { impaurito: { liv: 1, turni: 2 } } });
    eq(S.disponibile(g, "colpo_crudele").motivo, "impaurito"); eq(S.disponibile(g, "colpo_poderoso").ok, true);
  });
  caso("Giornalieri: una volta, tornano al riposo (non a fine scontro)", () => {
    const g = guerriero(), n = nemico({ pv: 99, pvMax: 99 }); S.usa(g, n, "colpo_del_boia", ctx([10, 1, 1]));
    S.fineScontro(g); eq(S.disponibile(g, "colpo_del_boia").motivo, "giaUsatoGiorno"); S.riposo(g); eq(S.disponibile(g, "colpo_del_boia").ok, true);
  });
  caso("Poteri preparati: un potere fuori dalla lista è rifiutato", () => {
    const g = guerriero({ poteri: ["colpo_poderoso"] }); eq(S.disponibile(g, "colpo_crudele").motivo, "nonPreparato");
  });
  caso("Scelte: le opzioni a ogni livello (1: 2 a volontà su 3 + 1 su 3 + 1 su 2; 2: nessuna; 3: per scontro e giornaliero; 4: per scontro; 5: nessuna)", () => {
    const o = (sc, l) => SP.opzioniLivello("Soldato", "berserker", sc, l).map(x => [x.tipo, x.opzioni]);
    const V = ["colpo_poderoso", "colpo_di_mestiere", "guardia_feroce"];
    eq(o([], 1), [["volonta", V], ["volonta", V], ["scontro", ["spezza_guardia", "raffica", "marchio_della_preda"]], ["giornaliero", ["assalto_implacabile", "colpo_del_boia"]]]);
    const l1 = ["colpo_poderoso", "guardia_feroce", "spezza_guardia", "colpo_del_boia"];
    eq(o(l1, 2), [], "al livello 2 la scelta è la via");
    eq(o(l1, 3), [["scontro", ["raffica", "marchio_della_preda"]], ["giornaliero", ["assalto_implacabile", "ferita_riaperta"]]]);
    eq(o([...l1, "raffica", "ferita_riaperta"], 4), [["scontro", ["marchio_della_preda", "colpo_crudele"]]]);
    eq(o([...l1, "raffica", "ferita_riaperta", "colpo_crudele"], 5), []);
  });
  caso("Scelte: validazione; niente poteri in anticipo, niente estranei, niente doppioni", () => {
    const v = (x, l) => SP.sceltaValida("Soldato", "berserker", x, l);
    const l1 = ["colpo_poderoso", "guardia_feroce", "spezza_guardia", "colpo_del_boia"];
    eq(v(l1, 1).ok, true);
    eq(v(["colpo_poderoso", "guardia_feroce", "colpo_crudele", "colpo_del_boia"], 1).motivo, "manca", "il quarto per scontro non si prende al livello 1");
    eq(v([...l1, "raffica"], 2).motivo, "inAnticipo", "al livello 2 niente poteri nuovi");
    eq(v([...l1, "raffica", "assalto_implacabile"], 3).ok, true);
    eq(v([...l1, "raffica", "ferita_riaperta", "colpo_crudele"], 4).ok, true);
    eq(v([...l1, "raffica", "ferita_riaperta", "marchio_della_preda"], 4).ok, true);
    eq(v(["colpo_poderoso", "colpo_poderoso", "spezza_guardia", "colpo_del_boia"], 1).motivo, "doppione");
    eq(v(["colpo_poderoso", "guardia_feroce", "spezza_guardia", "rivalsa"], 1).motivo, "estranei");
    eq(v({ 1: { volonta: ["colpo_poderoso", "guardia_feroce"], scontro: "marchio_della_preda", giornaliero: "assalto_implacabile" }, 3: { scontro: "spezza_guardia", giornaliero: "colpo_del_boia" } }, 3).ok, true, "anche come oggetto per livello");
  });
  caso("Scala 2-1-1 / 3-1-1 / 3-2-2 / 3-3-2 / 3-3-3 per tutte le 8 specializzazioni, qualunque strada", () => {
    Object.entries(SP.SPEC).forEach(([classe, cl]) => Object.keys(cl).filter(k => k !== "classe").forEach(spec => {
      [0, 1].forEach(variante => {
        const scelti = [];
        [1, 2, 3, 4, 5].forEach(liv => {
          SP.opzioniLivello(classe, spec, scelti, liv).forEach(o => { const lib = o.opzioni.filter(id => !scelti.includes(id)); scelti.push(variante ? lib[lib.length - 1] : lib[0]); });
          eq(SP.sceltaValida(classe, spec, scelti, liv).ok, true, `${spec} ${liv} v${variante}`);
          const pot = SP.poteriAlLivello(classe, spec, scelti, liv).filter(id => id !== cl.classe.privilegi[5]);
          eq(["volonta", "scontro", "giornaliero"].map(t => pot.filter(id => SP.POTERI[id].tipo === t).length), SP.SCALA[liv], `${spec} livello ${liv} v${variante}`);
          eq(new Set(pot).size, pot.length, `${spec} ${liv}: nessun doppione`);
        });
      });
    }));
  });
  caso("Il terzo a volontà arriva da solo al 2; finale e privilegio attivo al 5; privilegi passivi ai livelli 1 e 3; vie ai livelli 2-4", () => {
    const l1 = ["colpo_di_guardia", "in_guardia", "ritorsione", "rivalsa"];
    vero(!SP.poteriAlLivello("Soldato", "paladino", l1, 1).includes("sfida"));
    vero(SP.poteriAlLivello("Soldato", "paladino", l1, 2).includes("sfida"));
    eq(SP.terzoVolonta("Soldato", "paladino", l1), "sfida");
    const l5 = SP.poteriAlLivello("Soldato", "paladino", [...l1, "rintocco", "veglia_di_ferro", "spezza_carica"], 5);
    vero(l5.includes("silenzio_della_casa") && l5.includes("secondo_vento") && !l5.includes("ultimo_baluardo"));
    vero(!SP.poteriAlLivello("Soldato", "paladino", [...l1, "rintocco", "veglia_di_ferro", "spezza_carica"], 4).includes("secondo_vento"), "Secondo vento solo al 5");
    eq([SP.livelloDi("Soldato", "berserker", "ferita_riaperta"), SP.livelloDi("Soldato", "berserker", "colpo_crudele"), SP.livelloDi("Soldato", "berserker", "resa_dei_conti")], [3, 4, 5]);
    eq(SP.trattiAlLivello("Soldato", 1), ["furia"]); eq(SP.trattiAlLivello("Soldato", 3), ["furia", "mente_incrollabile"]); eq(SP.trattiAlLivello("Soldato", 5), ["furia", "mente_incrollabile"]);
    eq(SP.viaAlLivello("aldo", 1), []); eq(SP.viaAlLivello("aldo", 3), ["occhio_del_cacciatore", "odore_del_sangue"]); eq(SP.viaAlLivello("guendalina", 5).length, 3);
    eq(SP.specDi("Soldato", "esecutore").nome, "Berserker", "i vecchi nomi portano ai nuovi");
  });
  caso("Catalogo: ogni potere di tutte le classi è implementato e nessuno resta senza specializzazione", () => {
    const usati = new Set();
    Object.entries(SP.SPEC).forEach(([classe, cl]) => {
      usati.add(cl.classe.privilegi[5]);
      Object.keys(cl).filter(k => k !== "classe").forEach(k => SP.tuttiDi(cl[k]).forEach(id => usati.add(id)));
    });
    SP.RISERVA.forEach(id => usati.add(id)); /* usciti dal catalogo dello Sciamano il 01/12: riserva per oggetti e pergamene */
    usati.add("ultimo_colpo"); /* potere di pergamena (Lascito di Dafne): non appartiene a una specializzazione */
    Object.keys(SP.POTERI).filter(id => SP.POTERI[id].pergamena).forEach(id => usati.add(id)); /* le nove generiche: di nessuna specializzazione */
    usati.forEach(id => {
      const g = guerriero({ elisir: 1, placche: 1, copie: 1, ...(id === "ultimo_colpo" ? { poteri: undefined } : {}) });
      const r = S.usa(g, nemico({ pv: 99, pvMax: 99 }), id, { tira: (d) => Math.min(d, 10) }); eq(ev(r, "nonImplementato").length, 0, id);
    });
    eq(Object.keys(SP.POTERI).filter(id => !usati.has(id)), [], "poteri orfani");
  });

  function esegui() { return casi.map(({ nome, fn }) => { try { fn(); return { nome, ok: true }; } catch (e) { return { nome, ok: false, errore: e.message }; } }); }
  root.TestScontro = { esegui, casi };
  if (inNode && require.main === module) {
    const esiti = esegui();
    esiti.forEach(e => console.log(`${e.ok ? "OK    " : "ERRORE"} ${e.nome}${e.ok ? "" : "\n       → " + e.errore}`));
    const ko = esiti.filter(e => !e.ok).length;
    console.log(`\n${esiti.length - ko} / ${esiti.length} superati`);
    process.exit(ko ? 1 : 0);
  }
})(typeof window !== "undefined" ? window : globalThis);
