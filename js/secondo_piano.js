/* Secondo piano (31/12/2026, docs/camere.md e docs/piantina.md): stanze, nascondigli, marionette di Agnese e inseguimento.
   Qui solo dati e regole pure: la pagina è in gioco.html. Il 📖 (testi provvisori) lo aggiunge bozza() nella pagina.
   Stato in usate: secondo_piano ("guendalina" | "aldo"), ins = { d, via }, pedinato, mast2, mast2_giorno, mast2_ora,
   scudo_tommaso, collier_vaso, collier_armatura, marionette in MARIONETTE[k].stato, mar_date (consegnate ad Agnese). */
(function (root) {
  const PIANO = ["ballatoio", "camera_tommaso", "camera_lorenzo", "cameretta", "camera_padroni", "biblioteca", "archivio"];
  const RIFUGI = ["camera_tommaso", "cameretta", "camera_padroni"]; /* non quella di Lorenzo */
  const DISTANZA = 3, CD_INSEGUIMENTO = 10, CD_PEDINAMENTO = 8, PROB_PEDINAMENTO = 0.2, STANZE_PEDINATO = 2, MASTINI_FISSI = 2;
  const SCUDO_TOMMASO = 6, FIDUCIA_AGNESE = 3;

  /* ---------- muro di forza e inseguimento ---------- */
  const caduto = (x) => ["morto", "morta", "risparmiato", "risparmiata"].includes(x);
  const guardianiGiu = (u) => caduto(u.ettore) && caduto(u.enea);
  const aperto = (u) => !!u.secondo_piano;
  const puoGuendalina = (u) => !aperto(u) && u.q1 === "completata" && u.q3 === "completata";
  /* finché Ettore ed Enea non sono sconfitti, chi sale è inseguito; se ha vinto, tregua fino alla salita successiva */
  const inseguito = (u) => aperto(u) && !guardianiGiu(u) && !(u.ins && u.ins.via);
  const sale = (u) => { u.ins = { d: DISTANZA, via: false }; };
  /* un passo nella stanza: ok = esito della prova di Furtività (non serve nei rifugi). Torna { d, cosa: "rifugio" | "silenzio" | "vicino" | "preso" } */
  function passo(u, stanza, ok) {
    if (!u.ins) sale(u);
    if (RIFUGI.includes(stanza)) { u.ins.d = DISTANZA; return { d: DISTANZA, cosa: "rifugio" }; }
    if (u.ins.d <= 0) return { d: 0, cosa: "preso" }; /* scontro lasciato in sospeso */
    if (ok) return { d: u.ins.d, cosa: "silenzio" };
    u.ins.d = Math.max(0, u.ins.d - 1);
    return { d: u.ins.d, cosa: u.ins.d > 0 ? "vicino" : "preso" };
  }
  /* mastini fissi: spenti durante l'inseguimento, uno per giorno, ognuno si affronta una volta */
  const mastinoPronto = (u, giorno) => aperto(u) && guardianiGiu(u) && (Number(u.mast2) || 0) < MASTINI_FISSI && Number(u.mast2_giorno) !== giorno;

  /* ---------- marionette ---------- */
  const MARIONETTE = {
    rodolfo: { stato: "giocattoli", preso: "presi", oggetto: "giocattoli" },
    lorenzo: { stato: "giocattolo_siepe", preso: "preso", oggetto: "giocattolo_siepe" },
    tommaso: { stato: "mar_tommaso", preso: "presa", oggetto: "mar_tommaso" },
    agnese: { stato: "mar_agnese", preso: "presa", oggetto: "mar_agnese" },
    adele: { stato: "mar_adele", preso: "presa", oggetto: "mar_adele" }
  };
  const presa = (u, k) => u[MARIONETTE[k].stato] === MARIONETTE[k].preso;
  const trovate = (u) => Object.keys(MARIONETTE).filter(k => presa(u, k));
  const mancanti = (u) => Object.keys(MARIONETTE).filter(k => !presa(u, k));

  const T = {
    it: {
      stanze: {
        ballatoio: { titolo: "Ballatoio", alt: "Un ballatoio affacciato sull'atrio, con le pareti piene di ritratti coperti da lenzuola.",
          intro: ["La rampa sbuca su un ballatoio stretto, affacciato sull'atrio. Da quassù il tappeto cremisi è un nastro, e le fiaccole azzurre sembrano candele sul fondo di un pozzo.",
            "Le pareti sono piene di ritratti, e ogni ritratto è coperto da un lenzuolo. La cenere si è posata nelle pieghe e nessuno l'ha mai scossa.",
            "Sul fondo si aprono quattro porte. Tre hanno una targhetta d'ottone: Tommaso, Lorenzo, Agnese. La quarta, la più grande, non ne ha bisogno. Di fronte ci sono la biblioteca e l'archivio; in un angolo, una scala stretta sale verso il sottotetto."],
          nota: "Scrivi, ad esempio, «entro nella camera di Tommaso», «vado in biblioteca», «entro nella camera grande» oppure «scendo».",
          libera: ["Ritratti coperti, sei porte, la scala del sottotetto. Sotto di te, l'atrio."],
          ritorno: ["Torni sul ballatoio. Le lenzuola si muovono appena al tuo passaggio, poi tornano ferme."],
          fatti: "Ballatoio del secondo piano, affacciato sull'atrio: ritratti coperti da lenzuola sporche di cenere; porte delle camere di Tommaso, Lorenzo, Agnese e dei padroni di casa; biblioteca, archivio, scala chiusa per il sottotetto. Si scende al corridoio finestrato." },
        camera_tommaso: { titolo: "Camera di Tommaso", alt: "Una camera sommersa di libri, con mappe e serrature smontate alle pareti.",
          intro: ["Libri ovunque: sul letto, sotto il letto, in pile che arrivano alla finestra. Tra una pila e l'altra corre un sentiero largo quanto un piede.",
            "Un ragazzo siede alla scrivania, di spalle. La candela accanto a lui si accende da sola. «Attento alla terza pila» dice, senza voltarsi. «Cade sempre verso chi entra.»",
            "Alle pareti ci sono mappe, serrature smontate e il dipinto di un grande albero."],
          nota: "Puoi parlare con Tommaso, guardare il dipinto, i libri o le serrature. Per uscire scrivi «torno sul ballatoio».",
          libera: ["Libri, mappe, serrature. Tommaso volta pagina e non alza la testa."],
          ritorno: ["Scavalchi la terza pila. «Vedo che impari» dice Tommaso."],
          fatti: "Camera di Tommaso, il figlio maggiore: libri e mappe ovunque, serrature costruite da lui, dipinto dell'albero dei Vespera. Tommaso, un ragazzo studioso, siede alla scrivania." },
        camera_lorenzo: { titolo: "Camera di Lorenzo", alt: "Una cameretta in perfetto ordine, senza un filo di cenere.",
          intro: ["Qui non c'è cenere. Il letto è rifatto, le lenzuola tese, e ai piedi c'è una coperta in più, piegata, per quando fa freddo.",
            "Alla parete un ritratto è coperto da un telo: è l'unico pulito di tutta la casa.",
            "Accanto al letto un'asse del pavimento è sollevata. Chi ha rimesso in ordine tutto il resto l'ha lasciata così."],
          nota: "Puoi guardare il letto, il ritratto o l'asse sollevata. Per uscire scrivi «torno sul ballatoio».",
          libera: ["La stanza aspetta qualcuno. Non sei tu."],
          ritorno: ["Torni nella camera di Lorenzo. La piega del lenzuolo che avevi sfiorato è già stata lisciata."],
          fatti: "Camera di Lorenzo, il figlio morto: intatta, letto rifatto, nessuna cenere, ritratto coperto da un telo pulito, un'asse del pavimento sollevata accanto al letto con un nascondiglio." },
        cameretta: { titolo: "Cameretta di Agnese", alt: "Una cameretta con un piccolo teatro di marionette dal sipario rosso.",
          intro: ["La stanza è piccola e i mobili lo sono ancora di più. Contro il muro c'è un teatrino di legno dal sipario rosso, e davanti, in fila, cinque seggioline vuote.",
            "Una bambina siede per terra con la schiena contro il palco. «Lo spettacolo non si può fare» ti spiega. «Sono andati via tutti.»"],
          nota: "Puoi parlare con Agnese o guardare il teatrino. Per uscire scrivi «torno sul ballatoio».",
          libera: ["Agnese ti guarda fare. Poi guarda le seggioline."],
          ritorno: ["Agnese alza una mano. «Hai bussato?» Non hai bussato. «Va bene lo stesso.»"],
          fatti: "Cameretta di Agnese, la figlia più piccola: teatrino di marionette dal sipario rosso, cinque seggioline vuote. Agnese è seduta per terra." },
        camera_padroni: { titolo: "Camera di Adele e Rodolfo", alt: "Una grande camera divisa in due, con due letti separati e un'armatura da parata in un angolo.",
          intro: ["La camera è grande e tagliata a metà. Due letti, due comodini, due tappeti che non si toccano.",
            "Alla parete c'è un dipinto della Signora seduta sul bordo della fontana. Sotto, un vaso di porcellana senza fiori.",
            "Nell'angolo opposto un'armatura da parata brilla come uno specchio. Lo scudo è troppo sottile e la lancia non ha punta. In tutta la stanza è l'unica cosa che sembra scelta da lui."],
          nota: "Puoi guardare i letti, il dipinto, il vaso o l'armatura. Per uscire scrivi «torno sul ballatoio».",
          libera: ["Due metà di una stanza, e tu nel mezzo."],
          ritorno: ["Torni nella camera grande. L'armatura riflette la porta, e te che entri."],
          fatti: "Camera dei padroni di casa, Adele e Rodolfo: divisa in due, letti separati, dipinto di Adele alla fontana, vaso di porcellana vuoto, armatura da parata lucidissima in un angolo." },
        biblioteca: { titolo: "Biblioteca", alt: "Una biblioteca con scaffali fino al soffitto e bruciature rotonde sui tavoli.",
          intro: ["Gli scaffali salgono fino al soffitto. Prendi un volume, lo lasci sul tavolo, e quando ti volti è già tornato al suo posto.",
            "Il legno dei tavoli è segnato da bruciature rotonde, tutte della stessa misura, in file ordinate. Qualcuno si è esercitato a lungo e ha tenuto il conto.",
            "In fondo, una libreria non ha polvere lungo il bordo."],
          nota: "Puoi guardare i libri, le bruciature o la libreria in fondo. Per uscire scrivi «torno sul ballatoio».",
          libera: ["Un libro si infila tra due altri con un sospiro di carta."],
          ritorno: ["Torni in biblioteca. Un libro rimasto fuori posto si affretta a rientrare."],
          fatti: "Biblioteca del secondo piano, regno di Tommaso: scaffali fino al soffitto, libri che tornano al loro posto da soli, bruciature rotonde sui tavoli, in fondo una libreria che nasconde un passaggio chiuso." },
        archivio: { titolo: "Archivio", alt: "Un archivio di registri e mappe appese al contrario.",
          intro: ["L'archivio sa di colla e di carta vecchia. Registri di raccolti, nascite e debiti si piegano sugli scaffali sotto il loro stesso peso.",
            "Le mappe della tenuta sono appese a testa in giù: il cimitero in basso, la foresta che cresce verso il pavimento."],
          nota: "Puoi guardare i registri, le mappe o cercare tra gli scaffali. Per uscire scrivi «torno sul ballatoio».",
          libera: ["Carta, polvere, e una tenuta capovolta."],
          ritorno: ["Torni nell'archivio. Le mappe sono ancora a testa in giù."],
          fatti: "Archivio del secondo piano: scaffali di registri, mappe della tenuta appese al contrario, polvere." }
      },
      luoghi: {
        bal_affaccio: { fisso: ["Ti sporgi dalla ringhiera. Lo scalone scende a spirale quadrata fino al marmo bianco. Se qualcuno attraversasse l'atrio adesso, lo vedresti prima di sentirlo."] },
        bal_scala: { fisso: ["La scala del sottotetto è stretta e ripida, e finisce contro una porta chiusa. Sul legno sono incisi quattro cerchi, uno dentro l'altro. Il terzo ha la forma di un fermaglio."] },
        tom_albero: { fisso: ["L'albero dei Vespera, dipinto ramo per ramo. Accanto a ogni nome c'erano delle note, e qualcuno le ha raschiate via con cura. Sotto «Lorenzo» il raschietto ha bucato la tela."] },
        tom_libri: { fisso: ["Medicina, serrature, geometria, il fuoco. Nei libri sul fuoco ogni margine è pieno di appunti. L'ultimo dice: «Ancora troppo.»"] },
        tom_nascondiglio: {
          fisso: ["Sotto la mensola c'è uno sportello senza maniglia. La serratura ha cinque denti e nessun buco per la chiave. In un angolo del legno è intagliata una foglia di achillea.",
            "Tommaso ha smesso di scrivere. «Se riesci ad aprirla, è tuo. Finora ci è riuscita solo mia madre.»"],
          azione: "Sfiori i cinque denti uno alla volta e ascolti quale risponde.",
          successo: ["Il quarto dente cede, poi il primo. Lo sportello si apre con un clic soddisfatto. Dentro ci sono due gessi, un foglio bianco e un disegno di quando Tommaso era piccolo: un bambino regge uno scudo enorme davanti a un bambino più basso.",
            "Sotto lo scudo c'è scritto, con lettere incerte: «Lo proteggo io.»", "Il foglio è tiepido. Quando lo tocchi, il calore ti passa nella mano e resta lì."],
          fallimento: ["I denti tornano tutti al loro posto. «Il secondo no» dice Tommaso. «Mai cominciare dal secondo.»"],
          gia: { ok: "Lo sportello è aperto e vuoto. La foglia di achillea è ancora lì, intagliata nell'angolo.", ko: "La serratura non si è mossa." }, lascia: "Lasci stare la serratura." },
        lor_letto: { fisso: ["Il cuscino è gonfio, senza un'impronta. Sotto la coperta in più c'è uno scaldaletto di rame. È freddo, e lucidissimo."] },
        lor_ritratto: { fisso: ["Il telo è pulito e stirato. Lo prendi per un angolo, poi lo lasci andare. Chi lo lava ogni volta non lo ha mai tolto."] },
        lor_nascondiglio: {
          fisso: ["Sotto l'asse c'è un vano vuoto, foderato di stoffa azzurra. Nella polvere resta la sagoma di un foglio piegato in quattro. Sul bordo è intagliata una foglia di achillea."],
          azione: "Infili la mano nel vano e tasti la stoffa, lungo i bordi.",
          successo: ["La stoffa si solleva: sotto c'è un altro fondo, sottile come un'unghia. E una lettera, mai aperta."],
          fallimento: ["Stoffa, legno, polvere. Il vano sembra soltanto vuoto."],
          gia: { ok: "Il doppio fondo è vuoto, adesso. L'asse è rimasta sollevata.", ko: "Hai già tastato il vano: sembra vuoto." }, lascia: "Lasci l'asse com'era: sollevata." },
        pad_letti: { fisso: ["Uno dei letti è consunto da un lato solo, quello verso la porta. L'altro da quello verso la finestra. Si davano le spalle."] },
        pad_dipinto: { fisso: ["Il pittore l'ha colta mentre ascoltava qualcuno fuori dalla tela. Ha una mano nell'acqua. Il vaso, sotto, sta un dito più avanti di come dovrebbe."] },
        pad_armatura: {
          fisso: ["È un'armatura da cerimonia, sottile come una scatola. Qualcuno la lucida ogni giorno: sul metallo non c'è un'impronta. Dentro la gorgiera, però, spunta un angolo di carta, e accanto è graffiata una foglia di achillea."],
          azione: "Infili due dita nella gorgiera e tiri il foglio, piano, tenendo ferme le piastre con l'altra mano.",
          successo: ["Le piastre non fanno un suono. Il foglio esce tutto intero: è metà di un disegno."],
          fallimento: ["Un gambale scivola e tutta l'armatura suona come una credenza rovesciata. Al piano di sotto, dei passi si fermano. Aldo ha sentito, e non sembra il tipo che dimentica prima di domani."],
          gia: { ok: "L'armatura è vuota, e ancora più lucida di prima.", ko: "Le piastre tremano ancora. Meglio aspettare che Aldo smetta di ascoltare." }, lascia: "Lasci in pace l'armatura." },
        bib_libri: { fisso: ["Storie di famiglia, erbari, trattati. Apri un volume a caso e lui si richiude, offeso."] },
        bib_bruciature: { fisso: ["Le conti finché puoi: undici file da cento, poi il legno finisce. Le prime sono larghe e slabbrate. Le ultime sono precise come monete."] },
        bib_libreria: { fisso: ["Spingi, tiri, sposti i libri. La libreria non si muove. A mezza altezza trovi un solco sottile, curvo, della misura di una catenina.", "Tutto attorno il legno è graffiato: qualcuno ha provato ad aprirla per anni, con gli attrezzi giusti, e non ci è riuscito."] },
        arc_registri: { fisso: ["Raccolti, nascite, debiti. L'ultimo registro si ferma all'anno 15, a metà di una riga."] },
        arc_mappe: { fisso: ["Giri la testa per leggerle. La grafia è ordinata, da studioso: chi le ha appese così l'ha fatto apposta."] }
      },
      ritratti: ["Sollevi un lenzuolo. Un uomo giovane, in armatura, tiene in braccio un neonato come si tiene un vaso di qualcun altro.",
        "Sollevi un altro lenzuolo. Guendalina, più giovane, in piedi dietro una sedia vuota. Il pittore ha curato più le mani del viso.",
        "Sotto il terzo lenzuolo c'è un giardino in piena estate, con la fontana ancora a metà e un muratore che si riposa all'ombra.",
        "Ne resterebbero decine. Lasci ricadere la stoffa: la cenere che si alza ti basta."],
      persone: {
        tommaso: { nome: "Tommaso",
          prima: ["Si volta appena. Ha il viso di un ragazzo e gli occhi di chi ha letto tutto due volte. «Non ti manda Aldo. Aldo bussa.»", "«Se cerchi la mia fiducia, comincia da mia sorella. È più severa di me.»"],
          poi: ["«Agnese ride ancora?» chiede. Poi torna al suo libro."],
          senza_diario: ["«L'ho sentita ridere» dice. Posa la penna. «Avevo affidato un quaderno a un uomo, tanto tempo fa. Se lo trovi, portalo a me. È chiuso, e so aprirlo solo io.»"],
          apre: ["«L'ho sentita ridere» dice, e tende la mano prima che tu apra lo zaino. Riconosce la rilegatura al tatto.", "Appoggia due dita sulla runa. Per un istante la stanza è troppo calda. Poi il quaderno si apre, docile, alla pagina che voleva lui: un disegno del sarcofago più antico della cripta, e sotto una sola riga: «Il Primo dei Vespera non è solo.»",
            "Te lo restituisce. «Aldo non deve vederlo.»"],
          sblocco: "Il diario di Tommaso è aperto. Nella cripta, il sarcofago del Primo dei Vespera merita un secondo sguardo.",
          dopo: ["«Sei già sceso in cripta?» chiede Tommaso. «Il Primo non scappa. Ma neanche aspetta volentieri.»"] },
        agnese: { nome: "Agnese",
          prima: ["«Erano cinque» dice, e ti mostra la mano aperta. «Mamma, papà, Tommaso, io. E lui.» Si ferma sul mignolo. «Giocavamo a nascondino e hanno vinto loro.»", "«Se li trovi, li fai tornare?»"],
          indizi: { rodolfo: "«Papà sta sempre dove c'è il fuoco buono, vicino ai divani.»", lorenzo: "«Lui è fuori, tra le siepi. Dovrebbe avere freddo.»", tommaso: "«Tommaso è dove ci sono le mappe storte.»", agnese: "«Io sono dietro la marmellata.»", adele: "«La mamma si nasconde benissimo. Qui dentro, credo.»" },
          riceve: { rodolfo: "«Papà!» Gli raddrizza la giacca. «Hai ancora il nastro?»", lorenzo: "Questa la prende con due mani e la siede davanti a tutte. «Lui vede da qui.»", tommaso: "«Tommaso, salute» dice alla marionetta, e ride da sola.", agnese: "«Io!» Se la guarda con attenzione. «Sono cresciuta poco.»", adele: "Non dice niente. Se la tiene contro la guancia finché le basta." },
          fiducia: ["Conta le seggioline occupate e batte le mani. «Adesso si può cominciare. Tu puoi restare. Dillo anche a Tommaso, che puoi restare.»"],
          tutte: ["Le cinque seggioline sono piene. Agnese tira il sipario, e per un po' il teatrino fa più luce delle fiaccole."],
          sblocco: "Agnese si fida di te. Anche Tommaso lo saprà." }
      },
      teatrino: ["Tiri il sipario. Sul fondale è dipinta una cantina: una rastrelliera di bottiglie e, dietro, una porta che nessuno dovrebbe vedere. La vernice della porta è più spessa del resto.", "Il pavimento del palco suona vuoto. In un angolo è intagliata una foglia di achillea."],
      teatrinoGia: ["Dietro il sipario c'è sempre lo stesso fondale: la cantina, la rastrelliera, la porta. Il doppio fondo è vuoto."],
      marionette: {
        ui: { prendi: "Sì, la prendo", lascia: "No, la lascio lì", domanda: "Vuoi prendere la marionetta?", lasciata: ["La lasci dov'è. Sembra abituata ad aspettare."] },
        rodolfo: { nome: "Marionetta di Rodolfo", testo: "Un signore di legno con la giacca blu. Tra i capelli dipinti è annodato un filo rosso.",
          trova: [], ricordo: ["Papà dorme in poltrona con la bocca aperta. Gli annodi il nastro rosso nei capelli, piano, con la lingua tra i denti. Bussano. Papà si alza, si raddrizza la giacca e riceve Aldo, serissimo. Parlano a lungo di confini. Aldo non dice niente. Il nastro è ancora lì."] },
        lorenzo: { nome: "Marionetta senza nome", testo: "Un bambino di legno, più consumato degli altri. Sotto i piedi non c'è scritto nessun nome.",
          trova: [], ricordo: ["La copri con il fazzoletto, perché non prenda freddo. Provi a ricordare come si chiama.", "Non arriva niente."] },
        tommaso: { nome: "Marionetta di Tommaso", testo: "Un ragazzo di legno con un libro incollato alle mani. Qualcuno ha provato a staccarlo, senza riuscirci.",
          trova: ["Tra due registri, seduta come se leggesse, c'è una marionetta con un libro in mano."],
          ricordo: ["Tommaso legge con la voce da grande. Tu soffi sulla polvere della mappa, tutta insieme. Starnutisce sette volte. Le conti a voce alta, una per una, e alla settima lui non sa più a che riga era."] },
        agnese: { nome: "Marionetta di Agnese", testo: "Una bambina di legno con le trecce storte. Ha una macchia di marmellata sul vestito, vecchia di secoli.",
          trova: ["Dietro l'ultima fila di barattoli di marmellata, seduta sullo scaffale, c'è una piccola marionetta con le trecce."],
          ricordo: ["Hai la marmellata fino al gomito. Guendalina, dalla porta, chiede chi è stato. Alzi un dito appiccicoso e indichi la marionetta sullo scaffale. Guendalina la guarda a lungo. Poi la sgrida."] },
        adele: { nome: "Marionetta di Adele", testo: "Una signora di legno con l'abito azzurro. Una manina deve averla stretta sempre nello stesso punto.",
          trova: ["Nel doppio fondo, sdraiata su un fazzoletto, c'è una marionetta con l'abito azzurro."],
          ricordo: ["Mamma conta fino a dieci, forte, perché tu senta. Poi ti cerca ovunque: dietro la tenda, nel cassetto, perfino in una scarpa. «Qui non c'è» dice alla scarpa. Tu sei sotto il letto, con i piedi fuori, e ti tappi la bocca per non ridere."] }
      },
      oggetti: {
        disegno_scudo: { nome: "Disegno tiepido", testo: "Un bambino con uno scudo enorme davanti a un bambino più basso. «Lo proteggo io.» Il foglio è sempre tiepido." },
        lettera_adele: { nome: "Busta mai aperta", testo: "«Lorenzo, piccolo mio. A tuo padre ho giurato di dimenticare quelle parole, e ho mentito. La febbre ti consumava e io non sapevo restare seduta ad aspettare. Non gliel'ho detto perché mi avrebbe fermata. Volevo solo vederti correre ancora tra le siepi. Ho sbagliato la forza, non l'amore. La mamma.»" },
        collier_vaso: { nome: "Mezzo disegno (la catena)", testo: "Metà di un disegno strappato: una catena sottile, posata accanto a una libreria. Sul bordo dello strappo comincia una gemma." },
        collier_armatura: { nome: "Mezzo disegno (le gemme)", testo: "Metà di un disegno strappato: tre gemme a goccia, una accanto all'altra. Manca ciò che le tiene insieme." },
        disegno_collier: { nome: "Disegno del collier", testo: "Le due metà combaciano: una catena sottile e tre gocce. In basso, la grafia di Rodolfo: «Ad Adele. Il gioielliere dice tre. Gli ho detto di lasciare spazio.» Sotto, quella di lei: «Uno per ciascuno.»" }
      },
      ui: {
        scudo: "Lo scudo di Tommaso ti accompagna: una volta sola, davanti al Signore di questa casa, assorbirà fino a 6 danni.",
        gessi: "Trovi due gessi e un foglio per il quaderno.",
        vaso: ["Sollevi il vaso. Sotto, nel legno, è intagliata una foglia di achillea, e nell'incavo è piegato un foglio: metà di un disegno."],
        vasoGia: ["Il vaso è vuoto, e sotto non c'è più niente."],
        riunito: ["Accosti le due metà. Lo strappo sparisce, come se il foglio avesse solo aspettato."],
        collierSist: "Hai ricomposto il disegno del collier: lo trovi nello zaino.",
        muroG: { voce: "Le scale del secondo piano sono sbarrate.",
          righe: ["Guendalina si asciuga le mani, un dito alla volta. «Il Signore ha chiuso le scale. Le chiavi di casa, però, le porto ancora io.»", "Chiude gli occhi. Da qualche parte, sopra di voi, l'aria si scioglie come ghiaccio nell'acqua. «Andate piano» dice. «Lassù si sente tutto.»"] },
        muroA: ["«Il muro sulle scale, sì. Serviva a tenere fuori chi non era pronto.» Aldo schiocca le dita, senza guardare in alto. «Il secondo piano vi è aperto, {nome}. Non toccate le lenzuola.»"],
        muroAgia: ["«Il secondo piano, da oggi, è aperto anche per me» dice Aldo. Non aggiunge altro."],
        muroSist: "Il muro di forza è caduto: dal corridoio finestrato si sale al secondo piano.",
        nemico: "Mastino infernale", sottoIns: "Belva infernale · secondo piano", nemico2: "Mastino del secondo piano",
        arrivo: ["Unghie sul marmo, lontano. Poi più niente."],
        segnali: { 2: ["Un respiro pesante, due stanze indietro."], 1: ["Una luce azzurra scivola sotto la porta, alle tue spalle."], 0: ["La luce azzurra entra prima di lui."] },
        silenzio: ["Posi i piedi dove il pavimento non parla.", "Trattieni il respiro finché la soglia è alle tue spalle.", "Nessun rumore. Nemmeno il tuo."],
        rifugio: ["Chiudi la porta. Qualcosa annusa la soglia, dall'altra parte. Poi torna indietro."],
        prova: "Un passo dopo l'altro",
        vinto: ["Il mastino crolla sulle zampe e si disfa in cenere. Un filo di fumo azzurro scivola tra le assi e scende, come se qualcuno lo avesse richiamato."],
        vinto2: ["Il mastino crolla e la cenere si posa sulle lenzuola, insieme all'altra."],
        perso: ["Riapri gli occhi tra teste imbalsamate e lance appese. È la sala della caccia. Non sai chi ti abbia portato qui.", "Un mastino è seduto accanto al camino spento. Ti guarda finché non ti alzi, poi si scioglie in fumo."],
        persoEsci: "Torno nell'atrio",
        fisso: ["Uno dei lenzuoli si solleva da terra. Sotto non c'è un ritratto: c'è un mastino, e si è appena svegliato."],
        fissoAncora: ["Il mastino è ancora sul ballatoio, e non ha smesso di guardarti."],
        pedina: ["I tuoi passi hanno un'eco di troppo. Ti fermi. L'eco fa ancora un passo."],
        pedinaOk: ["Ti schiacci contro il muro, tra due lenzuola. L'eco ti passa accanto e si allontana."],
        pedinaKo: ["Ti volti, e non c'è nessuno. È questo che ti spaventa: d'ora in poi continuerai a voltarti."],
        pedinaMente: (da, a) => `Ti volti ancora. La paura ti segue di stanza in stanza: salute mentale ${da} → ${a}.`,
        pedinaCura: "Il sale ti brucia la lingua e il ringhio smette. Non sei più seguito.",
        missione: (n) => `Missione aggiornata: hai già trovato ${n === 1 ? "una marionetta" : n + " marionette"} di Agnese.`,
        diarioAperto: "Adesso è aperto: un disegno del sarcofago più antico della cripta, e una riga: «Il Primo dei Vespera non è solo.»",
        ritrattiScale: ["Anche lungo lo scalone i ritratti sono coperti da lenzuola sporche di cenere. Qualcuno ha avuto l'ordine di coprirli, e nessuno quello di spolverarli."]
      }
    },
    en: {
      stanze: {
        ballatoio: { titolo: "Gallery", alt: "A gallery overlooking the hall, its walls full of portraits covered with sheets.",
          intro: ["The flight comes out on a narrow gallery overlooking the hall. From up here the crimson carpet is a ribbon, and the blue torches look like candles at the bottom of a well.",
            "The walls are full of portraits, and every portrait is covered by a sheet. Ash has settled in the folds and no one has ever shaken it out.",
            "At the back there are four doors. Three bear a brass plate: Tommaso, Lorenzo, Agnese. The fourth, the largest, does not need one. Opposite are the library and the archive; in a corner, a narrow stair climbs to the attic."],
          nota: "Write, for example, “I enter Tommaso's room”, “I go to the library”, “I enter the master bedroom” or “I go down”.",
          libera: ["Covered portraits, six doors, the attic stair. Below you, the hall."],
          ritorno: ["You return to the gallery. The sheets barely stir as you pass, then hang still."],
          fatti: "Second-floor gallery overlooking the hall: portraits under ash-stained sheets; doors to the rooms of Tommaso, Lorenzo, Agnese and the master bedroom; library, archive, closed stair to the attic. The way down leads to the windowed corridor." },
        camera_tommaso: { titolo: "Tommaso's room", alt: "A room drowned in books, with maps and dismantled locks on the walls.",
          intro: ["Books everywhere: on the bed, under the bed, in piles that reach the window. Between them runs a path one foot wide.",
            "A boy sits at the desk with his back to you. The candle beside him lights itself. “Mind the third pile,” he says, without turning. “It always falls towards whoever comes in.”",
            "On the walls hang maps, dismantled locks and the painting of a great tree."],
          nota: "You can talk to Tommaso, look at the painting, the books or the locks. To leave write “I go back to the gallery”.",
          libera: ["Books, maps, locks. Tommaso turns a page and does not look up."],
          ritorno: ["You step over the third pile. “You're learning,” says Tommaso."],
          fatti: "Room of Tommaso, the elder son: books and maps everywhere, locks he built himself, a painting of the Vespera family tree. Tommaso, a studious boy, sits at the desk." },
        camera_lorenzo: { titolo: "Lorenzo's room", alt: "A child's room in perfect order, without a speck of ash.",
          intro: ["There is no ash here. The bed is made, the sheets are tight, and at its foot lies an extra blanket, folded, for when it gets cold.",
            "On the wall a portrait is covered by a cloth: the only clean one in the whole house.",
            "Beside the bed a floorboard is raised. Whoever tidied everything else left it like that."],
          nota: "You can look at the bed, the portrait or the raised board. To leave write “I go back to the gallery”.",
          libera: ["The room is waiting for someone. It is not you."],
          ritorno: ["You return to Lorenzo's room. The crease you left in the sheet has already been smoothed."],
          fatti: "Room of Lorenzo, the son who died: untouched, bed made, no ash, a portrait under a clean cloth, a raised floorboard by the bed with a hiding place." },
        cameretta: { titolo: "Agnese's room", alt: "A small room with a puppet theatre and its red curtain.",
          intro: ["The room is small and the furniture smaller still. Against the wall stands a wooden puppet theatre with a red curtain, and before it, in a row, five empty little chairs.",
            "A girl sits on the floor with her back against the stage. “There can't be a show,” she explains. “They've all gone.”"],
          nota: "You can talk to Agnese or look at the theatre. To leave write “I go back to the gallery”.",
          libera: ["Agnese watches you. Then she watches the chairs."],
          ritorno: ["Agnese raises a hand. “Did you knock?” You did not. “That's all right.”"],
          fatti: "Room of Agnese, the youngest daughter: puppet theatre with a red curtain, five empty little chairs. Agnese is sitting on the floor." },
        camera_padroni: { titolo: "Adele and Rodolfo's room", alt: "A large bedroom split in two, with separate beds and a parade armour in a corner.",
          intro: ["The room is large and cut in half. Two beds, two bedside tables, two rugs that do not touch.",
            "On the wall hangs a painting of the Lady sitting on the rim of the fountain. Below it, a porcelain vase without flowers.",
            "In the opposite corner a parade armour shines like a mirror. The shield is too thin and the lance has no point. In the whole room it is the only thing that looks chosen by him."],
          nota: "You can look at the beds, the painting, the vase or the armour. To leave write “I go back to the gallery”.",
          libera: ["Two halves of a room, and you in the middle."],
          ritorno: ["You return to the large bedroom. The armour reflects the door, and you coming in."],
          fatti: "Bedroom of the masters of the house, Adele and Rodolfo: split in two, separate beds, painting of Adele at the fountain, empty porcelain vase, gleaming parade armour in a corner." },
        biblioteca: { titolo: "Library", alt: "A library with shelves up to the ceiling and round scorch marks on the tables.",
          intro: ["The shelves climb to the ceiling. You take a volume, leave it on the table, and when you turn round it is already back in its place.",
            "The tables are marked with round burns, all the same size, in neat rows. Someone practised for a long time and kept count.",
            "At the far end, one bookcase has no dust along its edge."],
          nota: "You can look at the books, the burns or the bookcase at the end. To leave write “I go back to the gallery”.",
          libera: ["A book slips in between two others with a papery sigh."],
          ritorno: ["You return to the library. A book left out of place hurries back in."],
          fatti: "Second-floor library, Tommaso's realm: shelves to the ceiling, books that return to their place by themselves, round burns on the tables, at the end a bookcase hiding a closed passage." },
        archivio: { titolo: "Archive", alt: "An archive of ledgers and maps hung upside down.",
          intro: ["The archive smells of glue and old paper. Ledgers of harvests, births and debts bend the shelves under their own weight.",
            "The maps of the estate hang upside down: the graveyard at the bottom, the forest growing towards the floor."],
          nota: "You can look at the ledgers, the maps or search the shelves. To leave write “I go back to the gallery”.",
          libera: ["Paper, dust, and an estate turned over."],
          ritorno: ["You return to the archive. The maps are still upside down."],
          fatti: "Second-floor archive: shelves of ledgers, maps of the estate hung upside down, dust." }
      },
      luoghi: {
        bal_affaccio: { fisso: ["You lean over the rail. The staircase goes down in a square spiral to the white marble. If someone crossed the hall now, you would see them before you heard them."] },
        bal_scala: { fisso: ["The attic stair is narrow and steep, and ends at a closed door. Four circles are carved in the wood, one inside the other. The third has the shape of a clasp."] },
        tom_albero: { fisso: ["The tree of the Vespera, painted branch by branch. There were notes beside every name, and someone has carefully scraped them off. Under “Lorenzo” the scraper went through the canvas."] },
        tom_libri: { fisso: ["Medicine, locks, geometry, fire. In the books on fire every margin is full of notes. The last one reads: “Still too much.”"] },
        tom_nascondiglio: {
          fisso: ["Under the shelf there is a small door without a handle. Its lock has five teeth and no keyhole. In a corner of the wood a yarrow leaf is carved.",
            "Tommaso has stopped writing. “If you can open it, it's yours. So far only my mother has.”"],
          azione: "You touch the five teeth one at a time and listen for the one that answers.",
          successo: ["The fourth tooth gives, then the first. The little door opens with a satisfied click. Inside are two pieces of chalk, a blank sheet and a drawing from when Tommaso was small: a boy holding a huge shield in front of a shorter boy.",
            "Under the shield, in shaky letters: “I'll protect him.”", "The paper is warm. When you touch it, the warmth passes into your hand and stays there."],
          fallimento: ["The teeth all spring back. “Not the second,” says Tommaso. “Never start with the second.”"],
          gia: { ok: "The little door is open and empty. The yarrow leaf is still there, carved in the corner.", ko: "The lock has not moved." }, lascia: "You leave the lock alone." },
        lor_letto: { fisso: ["The pillow is plump, without a dent. Under the extra blanket there is a copper bed warmer. It is cold, and very shiny."] },
        lor_ritratto: { fisso: ["The cloth is clean and ironed. You take it by a corner, then let it go. Whoever washes it each time has never taken it away."] },
        lor_nascondiglio: {
          fisso: ["Under the board is an empty space lined with blue cloth. In the dust remains the outline of a sheet folded in four. A yarrow leaf is carved on the edge."],
          azione: "You slip your hand into the space and feel the cloth along its edges.",
          successo: ["The cloth lifts: beneath it is another bottom, thin as a fingernail. And a letter, never opened."],
          fallimento: ["Cloth, wood, dust. The space simply seems empty."],
          gia: { ok: "The false bottom is empty now. The board has stayed raised.", ko: "You have already searched the space: it seems empty." }, lascia: "You leave the board as it was: raised." },
        pad_letti: { fisso: ["One bed is worn on one side only, the one towards the door. The other on the side towards the window. They slept back to back."] },
        pad_dipinto: { fisso: ["The painter caught her listening to someone outside the canvas. She has one hand in the water. The vase below stands a finger further forward than it should."] },
        pad_armatura: {
          fisso: ["It is a ceremonial armour, thin as a tin box. Someone polishes it every day: there is not a fingerprint on the metal. Inside the gorget, though, a corner of paper shows, and beside it a yarrow leaf has been scratched."],
          azione: "You slip two fingers into the gorget and draw out the sheet, slowly, steadying the plates with your other hand.",
          successo: ["The plates make no sound. The sheet comes out whole: it is half of a drawing."],
          fallimento: ["A greave slips and the whole armour rings like an overturned dresser. On the floor below, footsteps stop. Aldo has heard, and does not look like the kind who forgets before tomorrow."],
          gia: { ok: "The armour is empty, and even shinier than before.", ko: "The plates are still trembling. Better wait until Aldo stops listening." }, lascia: "You leave the armour in peace." },
        bib_libri: { fisso: ["Family histories, herbals, treatises. You open a volume at random and it shuts itself, offended."] },
        bib_bruciature: { fisso: ["You count as long as you can: eleven rows of a hundred, then the wood runs out. The first are wide and ragged. The last are as precise as coins."] },
        bib_libreria: { fisso: ["You push, you pull, you move the books. The bookcase does not budge. Halfway up you find a thin curved groove, the size of a little chain.", "All around it the wood is scratched: someone tried to open it for years, with the right tools, and failed."] },
        arc_registri: { fisso: ["Harvests, births, debts. The last ledger stops at the year 15, halfway through a line."] },
        arc_mappe: { fisso: ["You tilt your head to read them. The handwriting is neat, a scholar's: whoever hung them like this did it on purpose."] }
      },
      ritratti: ["You lift a sheet. A young man in armour holds a newborn the way one holds someone else's vase.",
        "You lift another sheet. Guendalina, younger, standing behind an empty chair. The painter took more care over the hands than the face.",
        "Under the third sheet is a garden in high summer, the fountain still half built and a mason resting in the shade.",
        "There are dozens left. You let the cloth fall: the ash that rises is enough for you."],
      persone: {
        tommaso: { nome: "Tommaso",
          prima: ["He barely turns. He has the face of a boy and the eyes of someone who has read everything twice. “Aldo didn't send you. Aldo knocks.”", "“If you want my trust, start with my sister. She's stricter than I am.”"],
          poi: ["“Is Agnese still laughing?” he asks. Then he goes back to his book."],
          senza_diario: ["“I heard her laugh,” he says. He puts down his pen. “I entrusted a notebook to a man, a long time ago. If you find it, bring it to me. It's sealed, and only I can open it.”"],
          apre: ["“I heard her laugh,” he says, and holds out his hand before you open your pack. He knows the binding by touch.", "He rests two fingers on the rune. For an instant the room is too warm. Then the notebook opens, meekly, at the page he wanted: a drawing of the oldest sarcophagus in the crypt, and beneath it a single line: “The First of the Vespera is not alone.”",
            "He gives it back. “Aldo must not see it.”"],
          sblocco: "Tommaso's diary is open. In the crypt, the sarcophagus of the First of the Vespera deserves a second look.",
          dopo: ["“Have you been down to the crypt yet?” asks Tommaso. “The First isn't going anywhere. But he doesn't like waiting either.”"] },
        agnese: { nome: "Agnese",
          prima: ["“There were five,” she says, and shows you her open hand. “Mama, Papa, Tommaso, me. And him.” She stops at her little finger. “We were playing hide and seek and they won.”", "“If you find them, will you make them come back?”"],
          indizi: { rodolfo: "“Papa is always where the good fire is, near the sofas.”", lorenzo: "“He's outside, in the hedges. He must be cold.”", tommaso: "“Tommaso is where the crooked maps are.”", agnese: "“I'm behind the jam.”", adele: "“Mama is very good at hiding. In here, I think.”" },
          riceve: { rodolfo: "“Papa!” She straightens his jacket. “Have you still got the ribbon?”", lorenzo: "She takes this one with both hands and sits him in front of all the others. “He can see from here.”", tommaso: "“Bless you, Tommaso,” she tells the puppet, and laughs to herself.", agnese: "“Me!” She studies it carefully. “I haven't grown much.”", adele: "She says nothing. She holds it to her cheek until that is enough." },
          fiducia: ["She counts the occupied chairs and claps her hands. “Now we can start. You can stay. Tell Tommaso too, that you can stay.”"],
          tutte: ["The five little chairs are full. Agnese draws the curtain, and for a while the theatre gives more light than the torches."],
          sblocco: "Agnese trusts you. Tommaso will know it too." }
      },
      teatrino: ["You draw the curtain. The backdrop shows a cellar: a rack of bottles and, behind it, a door no one is supposed to see. The paint on the door is thicker than the rest.", "The floor of the stage sounds hollow. A yarrow leaf is carved in one corner."],
      teatrinoGia: ["Behind the curtain is the same backdrop as before: the cellar, the rack, the door. The false bottom is empty."],
      marionette: {
        ui: { prendi: "Yes, I take it", lascia: "No, I leave it there", domanda: "Do you want to take the puppet?", lasciata: ["You leave it where it is. It seems used to waiting."] },
        rodolfo: { nome: "Rodolfo's puppet", testo: "A wooden gentleman in a blue jacket. A red thread is tied in his painted hair.",
          trova: [], ricordo: ["Papa is asleep in the armchair with his mouth open. You tie the red ribbon in his hair, slowly, tongue between your teeth. A knock. Papa stands up, straightens his jacket and receives Aldo, very serious. They talk for a long time about borders. Aldo says nothing. The ribbon is still there."] },
        lorenzo: { nome: "Nameless puppet", testo: "A wooden boy, more worn than the others. No name is written under his feet.",
          trova: [], ricordo: ["You cover him with your handkerchief, so he won't catch cold. You try to remember his name.", "Nothing comes."] },
        tommaso: { nome: "Tommaso's puppet", testo: "A wooden boy with a book glued to his hands. Someone tried to pull it off, without success.",
          trova: ["Between two ledgers, sitting as if it were reading, there is a puppet with a book in its hands."],
          ricordo: ["Tommaso reads in his grown-up voice. You blow on the dust of the map, all of it at once. He sneezes seven times. You count them aloud, one by one, and by the seventh he no longer knows which line he was on."] },
        agnese: { nome: "Agnese's puppet", testo: "A wooden girl with crooked braids. There is a jam stain on her dress, centuries old.",
          trova: ["Behind the last row of jam jars, sitting on the shelf, there is a little puppet with braids."],
          ricordo: ["You have jam up to your elbow. Guendalina, at the door, asks who did it. You raise a sticky finger and point at the puppet on the shelf. Guendalina looks at it for a long time. Then she scolds it."] },
        adele: { nome: "Adele's puppet", testo: "A wooden lady in a blue dress. A small hand must always have held her in the same place.",
          trova: ["In the false bottom, lying on a handkerchief, there is a puppet in a blue dress."],
          ricordo: ["Mama counts to ten, loudly, so you can hear. Then she looks for you everywhere: behind the curtain, in the drawer, even in a shoe. “Not in here,” she tells the shoe. You are under the bed, with your feet sticking out, and you cover your mouth so as not to laugh."] }
      },
      oggetti: {
        disegno_scudo: { nome: "Warm drawing", testo: "A boy with a huge shield in front of a shorter boy. “I'll protect him.” The paper is always warm." },
        lettera_adele: { nome: "Unopened envelope", testo: "“Lorenzo, my little one. I swore to your father that I would forget those words, and I lied. The fever was consuming you and I could not sit and wait. I did not tell him because he would have stopped me. I only wanted to see you run among the hedges again. I got the strength wrong, not the love. Mama.”" },
        collier_vaso: { nome: "Half a drawing (the chain)", testo: "Half of a torn drawing: a thin chain, lying beside a bookcase. A gem begins at the torn edge." },
        collier_armatura: { nome: "Half a drawing (the gems)", testo: "Half of a torn drawing: three drop-shaped gems, side by side. What holds them together is missing." },
        disegno_collier: { nome: "Drawing of the necklace", testo: "The two halves match: a thin chain and three drops. At the bottom, Rodolfo's handwriting: “To Adele. The jeweller says three. I told him to leave room.” Beneath it, hers: “One for each of them.”" }
      },
      ui: {
        scudo: "Tommaso's shield goes with you: once only, before the Lord of this house, it will absorb up to 6 damage.",
        gessi: "You find two pieces of chalk and a sheet for your notebook.",
        vaso: ["You lift the vase. Beneath it a yarrow leaf is carved in the wood, and in the hollow lies a folded sheet: half of a drawing."],
        vasoGia: ["The vase is empty, and there is nothing under it any more."],
        riunito: ["You bring the two halves together. The tear disappears, as if the sheet had only been waiting."],
        collierSist: "You have pieced the drawing of the necklace together: it is in your pack.",
        muroG: { voce: "The stairs to the second floor are barred.",
          righe: ["Guendalina dries her hands, one finger at a time. “The Master closed the stairs. But I still carry the keys of the house.”", "She closes her eyes. Somewhere above you the air melts like ice in water. “Go softly,” she says. “Everything can be heard up there.”"] },
        muroA: ["“The wall on the stairs, yes. It was there to keep out those who were not ready.” Aldo snaps his fingers without looking up. “The second floor is open to you, {nome}. Do not touch the sheets.”"],
        muroAgia: ["“From today the second floor is open as far as I am concerned, too,” says Aldo. He adds nothing."],
        muroSist: "The wall of force has fallen: from the windowed corridor you can climb to the second floor.",
        nemico: "Infernal Mastiff", sottoIns: "Infernal beast · second floor", nemico2: "Second-floor Mastiff",
        arrivo: ["Claws on marble, far away. Then nothing."],
        segnali: { 2: ["Heavy breathing, two rooms back."], 1: ["A blue light slides under the door behind you."], 0: ["The blue light comes in before it does."] },
        silenzio: ["You set your feet where the floor does not talk.", "You hold your breath until the threshold is behind you.", "No sound. Not even yours."],
        rifugio: ["You close the door. Something sniffs at the threshold, on the other side. Then it goes back."],
        prova: "One step after another",
        vinto: ["The mastiff collapses on its paws and falls apart into ash. A thread of blue smoke slips between the boards and sinks, as if someone had called it back."],
        vinto2: ["The mastiff collapses and its ash settles on the sheets with the rest."],
        perso: ["You open your eyes among stuffed heads and hanging lances. It is the hunting hall. You do not know who brought you here.", "A mastiff sits by the cold fireplace. It watches until you stand up, then melts into smoke."],
        persoEsci: "I go back to the hall",
        fisso: ["One of the sheets rises from the floor. There is no portrait under it: there is a mastiff, and it has just woken."],
        fissoAncora: ["The mastiff is still on the gallery, and has not stopped looking at you."],
        pedina: ["Your steps have one echo too many. You stop. The echo takes one more step."],
        pedinaOk: ["You press yourself to the wall, between two sheets. The echo passes beside you and fades."],
        pedinaKo: ["You turn, and there is no one. That is what frightens you: from now on you will keep turning."],
        pedinaMente: (da, a) => `You turn round again. Fear follows you from room to room: mental health ${da} → ${a}.`,
        pedinaCura: "The salt burns your tongue and the growl stops. You are no longer followed.",
        missione: (n) => `Quest updated: you have already found ${n === 1 ? "one" : n} of Agnese's puppets.`,
        diarioAperto: "Now it is open: a drawing of the oldest sarcophagus in the crypt, and one line: “The First of the Vespera is not alone.”",
        ritrattiScale: ["Along the staircase, too, the portraits are covered with ash-stained sheets. Someone was ordered to cover them, and no one to dust them."]
      }
    }
  };

  /* ---------- ciò che scrive il giocatore: elementi di ogni stanza, dal più specifico; «torna» lo decide la pagina ---------- */
  const ELEMENTI = {
    ballatoio: [["bal_scala", /sottotett|soffitt|\battic\b|scala stretta|narrow stair|\bsal[igo]\w*|\bclimb\w*/], ["sp_ritratti", /ritratt|lenzuol|\btel[oi]\b|quadr|portrait|sheets?|painting/], ["bal_affaccio", /ringhier|affacc|sporg|\batrio\b|\brail|balustr|lean/]],
    camera_tommaso: [["sp_tommaso", /\bparl|chied|domand|\bdiar|quadern|ragazz|\btalk|\bspeak|\bask|notebook|\bboy\b|tommas/], ["tom_albero", /alber|dipint|quadr|\btree\b|painting/],
      ["tom_nascondiglio", /serratur|sportell|mensol|nascondigl|foglia|achille|lucchett|\blocks?\b|little door|shelf|hiding|leaf|yarrow/], ["tom_libri", /libr|mapp|\bpil[ae]\b|appunt|books?|maps?|piles?|notes/]],
    camera_lorenzo: [["lor_nascondiglio", /\bass[ei]\b|paviment|vano|nascondigl|foglia|achille|\bbuco\b|board|\bfloor|hiding|leaf|yarrow/], ["lor_ritratto", /ritratt|\btelo\b|quadr|portrait|cloth|painting/], ["lor_letto", /lett[oi]\b|copert|cuscin|lenzuol|\bbeds?\b|blanket|pillow|sheets?/]],
    cameretta: [["sp_teatrino", /teatr|sipari|fondal|\bpalco\b|marionett|theat|curtain|backdrop|\bstage\b|puppet/], ["sp_agnese", /\bparl|chied|domand|agnes|bambin|bimb|seggiolin|\btalk|\bspeak|\bask|\bgirl\b|\bchild|chairs?/]],
    camera_padroni: [["pad_armatura", /armatur|gorgier|scudo|lanci[ae]\b|armou?r|gorget|shield|lance/], ["sp_vaso", /\bvas[oi]\b|porcellan|\bvase\b|porcelain/], ["pad_dipinto", /dipint|quadr|ritratt|painting|portrait/], ["pad_letti", /lett[oi]\b|comodin|tappet|\bbeds?\b|rugs?/]],
    biblioteca: [["bib_libreria", /librer|in fondo|passagg|solco|catenin|bookcase|far end|passage|groove/], ["bib_bruciature", /bruciat|tavol|burns?|scorch|tables?/], ["bib_libri", /libr|scaffal|volum|books?|shel(f|ves)/]],
    archivio: [["arc_mappe", /mapp|\bmaps?\b/], ["sp_scaffali", /registr|scaffal|cerc|frug|rovist|marionett|ledger|shel(f|ves)|search|rummag|puppet/]]
  };
  const elemento = (stanza, t) => { const e = (ELEMENTI[stanza] || []).find(([, re]) => re.test(t)); return e ? e[0] : null; };
  /* nomi delle stanze, riconosciuti solo quando si è già al secondo piano */
  const NOMI = [["archivio", /archivi|archive/], ["biblioteca", /bibliotec|library/], ["camera_tommaso", /tommas|figlio maggiore|elder son/], ["camera_lorenzo", /lorenz/],
    ["cameretta", /agnes|cameretta|bambina/], ["camera_padroni", /adele|rodolfo|padron|genitor|camera grande|quarta porta|master|large bedroom|fourth door/], ["ballatoio", /ballatoi|corridoi|gallery|corridor/]];

  const API = { PIANO, RIFUGI, DISTANZA, CD_INSEGUIMENTO, CD_PEDINAMENTO, PROB_PEDINAMENTO, STANZE_PEDINATO, MASTINI_FISSI, SCUDO_TOMMASO, FIDUCIA_AGNESE, MARIONETTE, T, ELEMENTI, NOMI,
    aperto, puoGuendalina, guardianiGiu, inseguito, sale, passo, mastinoPronto, presa, trovate, mancanti, elemento };
  root.SecondoPiano = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
