/* Pergamene (13/11-30/12/2026, docs/pergamene.md): le nove generiche e sette esclusive di classe, con le prove (CD 12), gli enigmi a tre scelte,
   la soluzione sorteggiata a ogni partita e il cambio dei poteri. Qui solo dati e regole pure: la pagina è in gioco.html.
   I testi per il giocatore con 📖 sono provvisori. Lo stato vive in usate.perg = { sol, st, tolte, eq, finestra, salito, cambiato }. */
(function (root) {
  const TOTALE = 26;
  const T = (it, en) => ({ it, en });
  /* opzioni e indizi vanno di pari passo: la soluzione sorteggiata è l'indice */
  const PERGAMENE = [
    { id: "passo_del_campanaro", nome: T("Passo del campanaro", "The bell-ringer's step"), uso: "scontro", abilita: "Acrobazia",
      luoghi: ["giardino", "cappella"], re: /campanil|\bcampan[ae]\b|campanaro|bell ?tower|\bbells?\b|belfry/,
      autore: T("Arnaldo, campanaro", "Arnaldo, bell-ringer"), frase: T("Chi sale piano arriva intero.", "Climb slowly, arrive whole."),
      vista: T("📖 Sul fianco del campanile le pietre sporgono quanto basta per arrampicarsi fino alle campane.", "📖 On the side of the bell tower the stones jut out just enough to climb to the bells."),
      azione: T("Ti arrampichi all'esterno del campanile, pietra dopo pietra, fino alla cella campanaria.", "You climb the outside of the bell tower, stone by stone, up to the belfry."),
      successo: T("📖 Arrivi in cima senza un graffio. Sotto una trave è incastrato un biglietto del campanaro.", "📖 You reach the top without a scratch. A note from the bell-ringer is wedged under a beam."),
      fallimento: T("📖 Arrivi in cima col fiato rotto. Sotto una trave c'era un biglietto, ma il vento lo porta via prima che tu lo legga.", "📖 You reach the top out of breath. There was a note under a beam, but the wind takes it before you can read it."),
      domanda: T("📖 Tre campane: «Chiamo alla tavola», «Chiamo alla festa», «Chiamo al riposo». La pergamena è in una sola; nelle altre, infilando la mano, la campana suona.", "📖 Three bells: “I call to the table”, “I call to the feast”, “I call to rest”. The scroll is in only one; reach into the others and the bell rings."),
      opzioni: [T("Chiamo alla tavola", "I call to the table"), T("Chiamo alla festa", "I call to the feast"), T("Chiamo al riposo", "I call to rest")],
      indizi: [T("📖 Il biglietto dice: «Dove si annuncia il pane».", "📖 The note reads: “Where the bread is announced”."),
        T("📖 Il biglietto dice: «Quando il raccolto è al sicuro».", "📖 The note reads: “When the harvest is safe”."),
        T("📖 Il biglietto dice: «Per chi non torna».", "📖 The note reads: “For those who do not return”.")] },
    { id: "colpo_del_cantiniere", nome: T("Colpo del cantiniere", "The cellarman's blow"), uso: "scontro", abilita: "Atletica",
      luoghi: ["cantina"], re: /\bbott[ei]\b|botticell|barril|\bbarrels?\b|\bcasks?\b|march?io sul muro/,
      autore: T("Duccio, cantiniere", "Duccio, cellarman"), frase: T("Prima la botte, poi la testa.", "First the barrel, then the head."),
      vista: T("📖 Contro il muro, una grossa botte non sta allineata con le altre: davanti ci sono tre botticelle.", "📖 Against the wall one great barrel is out of line with the others: three small casks stand before it."),
      azione: T("Punti i piedi e spingi la grossa botte lontano dal muro.", "You brace your feet and shove the great barrel away from the wall."),
      successo: T("📖 La botte cede e scivola di lato. Sul muro dietro c'è un marchio impresso col ferro.", "📖 The barrel gives and slides aside. On the wall behind it there is a brand burnt with an iron."),
      fallimento: T("📖 La botte si sposta appena di un palmo, quanto basta per vedere che dietro c'è qualcosa, non per leggerlo.", "📖 The barrel moves a hand's width: enough to see there is something behind it, not enough to read it."),
      domanda: T("📖 Tre botticelle, ognuna con un'incisione sul tappo: un cervo, una chiave, una luna. Una sola va aperta.", "📖 Three small casks, each with a carving on the bung: a stag, a key, a moon. Only one should be opened."),
      opzioni: [T("La botticella del cervo", "The stag cask"), T("La botticella della chiave", "The key cask"), T("La botticella della luna", "The moon cask")],
      indizi: [T("📖 Il marchio sul muro è un cervo.", "📖 The brand on the wall is a stag."), T("📖 Il marchio sul muro è una chiave.", "📖 The brand on the wall is a key."), T("📖 Il marchio sul muro è una luna.", "📖 The brand on the wall is a moon.")] },
    { id: "decotto_amaro", nome: T("Decotto amaro", "Bitter brew"), uso: "giornaliero", abilita: "Sopravvivenza",
      luoghi: ["dispensa"], re: /\btop[oi]\b|topolin|\bvas[ei]\b|vasett|barattol|\bmouse\b|\bmice\b|\bjars?\b|\bmenta\b|assenzio|alloro|wormwood/,
      autore: T("Ersilia, speziale", "Ersilia, apothecary"), frase: T("Se è amaro, sta lavorando.", "If it's bitter, it's working."),
      vista: T("📖 Sul ripiano basso, nella farina versata, corrono tracce di topi attorno a tre vasi sigillati.", "📖 On the low shelf, mouse tracks run through spilt flour around three sealed jars."),
      azione: T("Ti chini sulle tracce e segui i giri dei topi attorno ai vasi.", "You bend over the tracks and follow the mice's paths around the jars."),
      successo: T("📖 Le tracce girano al largo da un'erba sola.", "📖 The tracks give one herb a wide berth."),
      fallimento: T("📖 Le tracce si accavallano: non capisci da cosa stiano alla larga.", "📖 The tracks cross and tangle: you cannot tell what they avoid."),
      domanda: T("📖 Tre vasi sigillati: menta, assenzio, alloro.", "📖 Three sealed jars: mint, wormwood, bay."),
      opzioni: [T("Il vaso dell'assenzio", "The wormwood jar"), T("Il vaso della menta", "The mint jar"), T("Il vaso dell'alloro", "The bay jar")],
      indizi: [T("📖 Sfiori le foglie cadute dove i topi non vanno: argentate e amare.", "📖 You touch the fallen leaves where the mice will not go: silvery and bitter."),
        T("📖 Sfiori le foglie cadute dove i topi non vanno: fresche e pungenti.", "📖 You touch the fallen leaves where the mice will not go: fresh and sharp."),
        T("📖 Sfiori le foglie cadute dove i topi non vanno: dure e lucide.", "📖 You touch the fallen leaves where the mice will not go: hard and glossy.")] },
    { id: "voce_dell_altare", nome: T("Voce dell'altare", "Voice of the altar"), uso: "giornaliero", abilita: "Sapienza",
      luoghi: ["cappella"], re: /iscrizion|\bbordo\b|cofanett|inscription|caskets?/,
      autore: T("Quirino, chierico", "Quirino, cleric"), frase: T("Ho pregato finché qualcuno ha risposto.", "I prayed until someone answered."),
      vista: T("📖 Lungo il bordo dell'altare corre un'iscrizione consumata; sotto, tre piccoli cofanetti.", "📖 A worn inscription runs along the edge of the altar; beneath it, three small caskets."),
      azione: T("Passi le dita sulle lettere e cerchi di tradurre l'iscrizione.", "You run your fingers over the letters and try to translate the inscription."),
      successo: T("📖 Parola dopo parola, la frase si lascia leggere.", "📖 Word by word, the sentence lets itself be read."),
      fallimento: T("📖 È una lingua che ti sfugge: le lettere restano lettere.", "📖 The tongue escapes you: the letters stay letters."),
      domanda: T("📖 Tre cofanetti, con un albero intarsiato in tre parti: radice, tronco, chioma.", "📖 Three caskets, inlaid with a tree in three parts: root, trunk, crown."),
      opzioni: [T("Il cofanetto della radice", "The root casket"), T("Il cofanetto del tronco", "The trunk casket"), T("Il cofanetto della chioma", "The crown casket")],
      indizi: [T("📖 L'iscrizione dice: «Ciò che regge tutto non si vede».", "📖 The inscription reads: “What holds everything up is not seen”."),
        T("📖 L'iscrizione dice: «Sto ritto perché altri si pieghino».", "📖 The inscription reads: “I stand straight so that others may bend”."),
        T("📖 L'iscrizione dice: «Muoio e ritorno».", "📖 The inscription reads: “I die and I return”.")] },
    { id: "occhio_della_vedetta", nome: T("Occhio della vedetta", "Lookout's eye"), uso: "scontro", abilita: "Percezione",
      luoghi: ["cimitero"], re: /rami minori|tre lapidi|(lapidi|tombe) piccole|piccole (lapidi|tombe)|graffi|small (graves|tombs|headstones)|scratch/,
      autore: T("Petra, vedetta", "Petra, lookout"), frase: T("Guarda due volte, colpisci una.", "Look twice, strike once."),
      vista: T("📖 In un angolo, tra i rovi, stanno tre lapidi piccole dei rami minori della famiglia.", "📖 In a corner, among the brambles, stand three small headstones of the family's lesser branches."),
      azione: T("Scosti i rovi e guardi la pietra da vicino.", "You push the brambles aside and look closely at the stone."),
      successo: T("📖 Sotto i rovi c'è una frase graffiata con un coltello.", "📖 Under the brambles there is a sentence scratched with a knife."),
      fallimento: T("📖 Vedi muschio, crepe e spine. Niente altro.", "📖 You see moss, cracks and thorns. Nothing else."),
      domanda: T("📖 Tre lapidi senza fiori: una di chi visse 9 raccolti, una 40, una 81.", "📖 Three headstones without flowers: one lived 9 harvests, one 40, one 81."),
      opzioni: [T("La lapide dei 9 raccolti", "The headstone of 9 harvests"), T("La lapide dei 40 raccolti", "The headstone of 40 harvests"), T("La lapide degli 81 raccolti", "The headstone of 81 harvests")],
      indizi: [T("📖 Il graffio dice: «Chi non ha fatto in tempo».", "📖 The scratches read: “The one who ran out of time”."),
        T("📖 Il graffio dice: «Chi si è fermato a metà strada».", "📖 The scratches read: “The one who stopped halfway”."),
        T("📖 Il graffio dice: «Chi ha visto più di tutti».", "📖 The scratches read: “The one who saw the most”.")] },
    { id: "mossa_studiata", nome: T("Mossa studiata", "The studied move"), uso: "scontro", abilita: "Indagare",
      luoghi: ["sala_trofei"], re: /\bsolco\b|cassettin|\bpanno\b|\bgroove\b|\bdrawers?\b|\bfelt\b/,
      autore: T("Zeno, giocatore di scacchi", "Zeno, chess player"), frase: T("Il suo errore arriva. Aspettalo.", "Their mistake is coming. Wait for it."),
      vista: T("📖 Il tavolino della partita interrotta ha tre cassettini chiusi sotto il panno.", "📖 The little table with the unfinished game has three shut drawers under the felt."),
      azione: T("Sfiori il panno attorno ai pezzi, cercando il segno dell'ultima mossa.", "You brush the felt around the pieces, looking for the mark of the last move."),
      successo: T("📖 Il panno conserva il solco dell'ultimo pezzo mosso.", "📖 The felt still holds the groove of the last piece moved."),
      fallimento: T("📖 Il panno è liscio sotto le dita: se c'era un segno, l'hai cancellato.", "📖 The felt is smooth under your fingers: if there was a mark, you have wiped it away."),
      domanda: T("📖 Tre cassettini, ognuno con un pezzo intagliato: torre, cavallo, alfiere.", "📖 Three drawers, each carved with a piece: rook, knight, bishop."),
      opzioni: [T("Il cassettino della torre", "The rook drawer"), T("Il cassettino del cavallo", "The knight drawer"), T("Il cassettino dell'alfiere", "The bishop drawer")],
      indizi: [T("📖 Il solco è dritto.", "📖 The groove runs straight."), T("📖 Il solco fa una elle.", "📖 The groove makes an L."), T("📖 Il solco taglia in diagonale.", "📖 The groove cuts across on the diagonal.")] },
    { id: "presagio", nome: T("Presagio", "Omen"), uso: "scontro", abilita: "Intuizione",
      luoghi: ["serra"], re: /tre vasi|three pots|vasi? (nascost|accanto|rivolt|dietro)|vasca di pietra|stone (tub|basin)/,
      autore: T("Celeste, indovina", "Celeste, seer"), frase: T("L'ho visto arrivare. Non mi sono spostata.", "I saw it coming. I did not move."),
      vista: T("📖 Tra i banconi, tre vasi non stanno dove li metterebbe un giardiniere: uno accanto alla porta, uno rivolto verso le finestre della casa, uno dietro la vasca di pietra.", "📖 Among the benches, three pots are not where a gardener would put them: one by the door, one turned toward the windows of the house, one behind the stone basin."),
      azione: T("Ti fermi sulla soglia e provi a capire con che animo qualcuno ha nascosto qualcosa qui.", "You stop on the threshold and try to sense in what state of mind someone hid something here."),
      successo: T("📖 Lo senti quasi come se fosse tuo.", "📖 You feel it almost as if it were your own."),
      fallimento: T("📖 Vasi, terra, vetri anneriti: non ti dicono nulla.", "📖 Pots, soil, blackened panes: they tell you nothing."),
      domanda: T("📖 La pergamena è in uno solo dei tre vasi.", "📖 The scroll is in only one of the three pots."),
      opzioni: [T("Il vaso accanto alla porta", "The pot by the door"), T("Il vaso rivolto alle finestre", "The pot facing the windows"), T("Il vaso dietro la vasca", "The pot behind the basin")],
      indizi: [T("📖 Chi l'ha nascosta aveva fretta.", "📖 Whoever hid it was in a hurry."), T("📖 Chi l'ha nascosta aveva nostalgia.", "📖 Whoever hid it was homesick."), T("📖 Chi l'ha nascosta aveva paura.", "📖 Whoever hid it was afraid.")] },
    { id: "non_gioco_piu", nome: T("Non gioco più!", "I'm not playing!"), uso: "giornaliero", abilita: "Socialità",
      luoghi: ["cameretta"], re: /\bgioc(o|are|hiamo)\b|animalett|\bcervo\b|\bcane\b|\bpesce\b|\bplay|\banimals?\b|\bstag\b|\bdog\b|\bfish\b/,
      autore: T("disegno di un bambino sconosciuto", "drawing by an unknown child"), frase: T("Basta. Non mi piaci.", "Stop. I don't like you."),
      vista: T("📖 Sul tappeto ci sono tre animaletti di legno: un cervo, un cane, un pesce. Agnese aspetta che qualcuno le chieda di giocare.", "📖 On the rug are three little wooden animals: a stag, a dog, a fish. Agnese is waiting for someone to ask her to play."),
      azione: T("Ti siedi sul tappeto e chiedi ad Agnese se puoi giocare anche tu.", "You sit down on the rug and ask Agnese whether you can play too."),
      successo: T("📖 Agnese ci pensa. «Va bene. Però io so dov'è, e tu no.»", "📖 Agnese thinks about it. “All right. But I know where it is, and you don't.”"),
      fallimento: T("📖 Agnese ti guarda le mani. «Non sai giocare» decide. «Scegli da solo.»", "📖 Agnese looks at your hands. “You don't know how to play,” she decides. “Choose by yourself.”"),
      domanda: T("📖 Sotto uno dei tre animaletti c'è un disegno piegato.", "📖 Under one of the three animals there is a folded drawing."),
      opzioni: [T("Il cervo", "The stag"), T("Il cane", "The dog"), T("Il pesce", "The fish")],
      indizi: [T("📖 «Quello che porta la corona», dice Agnese.", "📖 “The one who wears the crown,” says Agnese."),
        T("📖 «Quello che aspetta sempre alla porta», dice Agnese.", "📖 “The one who always waits at the door,” says Agnese."),
        T("📖 «Quello che non chiude mai gli occhi», dice Agnese.", "📖 “The one who never shuts its eyes,” says Agnese.")] },
    { id: "colpo_dall_ombra", nome: T("Colpo dall'ombra", "Strike from the shadow"), uso: "giornaliero", abilita: "Furtività",
      luoghi: ["pineta"], re: /civett|\bgufi?\b|\bowls?\b|pin[oi] cav[oi]|hollow pines?/,
      autore: T("Ombretta, cacciatrice", "Ombretta, huntress"), frase: T("Il primo colpo è l'unico che scelgo.", "The first strike is the only one I choose."),
      vista: T("📖 Poco oltre il sentiero, delle civette vanno e vengono fra tre pini cavi.", "📖 Just off the path, little owls come and go among three hollow pines."),
      azione: T("Ti avvicini un passo alla volta, senza farle volare, e aspetti che si posino.", "You creep closer a step at a time, without startling them, and wait for them to settle."),
      successo: T("📖 Le civette si posano e tu le guardi a lungo.", "📖 The owls settle, and you watch them for a long while."),
      fallimento: T("📖 Un rametto si spezza: le civette volano via tutte insieme.", "📖 A twig snaps: the owls all take off at once."),
      domanda: T("📖 Tre pini cavi: uno spaccato dal fulmine, uno piegato, uno a due tronchi.", "📖 Three hollow pines: one split by lightning, one bent, one with two trunks."),
      opzioni: [T("Il pino spaccato dal fulmine", "The lightning-split pine"), T("Il pino piegato", "The bent pine"), T("Il pino a due tronchi", "The two-trunked pine")],
      indizi: [T("📖 Si posano sul pino piegato e su quello a due tronchi; sul pino spaccato mai.", "📖 They perch on the bent pine and the two-trunked one; never on the split pine."),
        T("📖 Si posano sul pino spaccato e su quello a due tronchi; sul pino piegato mai.", "📖 They perch on the split pine and the two-trunked one; never on the bent pine."),
        T("📖 Si posano sul pino spaccato e su quello piegato; sul pino a due tronchi mai.", "📖 They perch on the split pine and the bent one; never on the two-trunked pine.")] },
    /* ---- le esclusive di classe (poteri e schede del 29/12, docs/pergamene.md sez. 10-11): si prendono con una di due abilità,
       le usa solo la classe scritta. «Mondo capovolto» aspetta l'Archivio, che non è ancora nel gioco. Testi 📖 provvisori ---- */
    { id: "cambio_di_presa", classe: "Soldato", nome: T("Cambio di presa", "Change of grip"), uso: "scontro", abilita: ["Atletica", "Indagare"],
      luoghi: ["cripta"], re: /\bcepp[oi]\b|astucci|\bstump\b|\bsheaths?\b|\bcases\b/,
      autore: T("Severo, maestro d'armi", "Severo, master-at-arms"), frase: T("L'arma è tua. Non il contrario.", "The weapon is yours. Not the other way round."),
      vista: T("📖 In disparte c'è un ceppo da allenamento segnato dai colpi, con tre astucci di cuoio ai piedi. Lascito di un Guerriero.", "📖 To one side stands a training stump scarred by blows, with three leather cases at its foot. A Warrior's legacy."),
      azione: T("Ti avvicini al ceppo e cerchi l'ultimo colpo che ha ricevuto.", "You step up to the stump and look for the last blow it took."),
      successo: T("📖 Tra cento segni ne trovi uno più chiaro degli altri: è l'ultimo.", "📖 Among a hundred marks one is paler than the rest: the last one."),
      fallimento: T("📖 I segni si sovrappongono tutti: non sai quale sia l'ultimo.", "📖 The marks all overlap: you cannot tell which came last."),
      domanda: T("📖 Tre astucci: uno per una lama, uno per una testa di mazza, uno per una punta.", "📖 Three cases: one for a blade, one for a mace head, one for a spike."),
      opzioni: [T("L'astuccio della lama", "The blade case"), T("L'astuccio della testa di mazza", "The mace-head case"), T("L'astuccio della punta", "The spike case")],
      indizi: [T("📖 L'ultimo colpo è un taglio netto.", "📖 The last blow is a clean cut."), T("📖 L'ultimo colpo è un'ammaccatura.", "📖 The last blow is a dent."), T("📖 L'ultimo colpo è un foro.", "📖 The last blow is a hole.")] },
    { id: "tutto_il_peso", classe: "Soldato", nome: T("Tutto il peso", "The whole weight"), uso: "giornaliero", abilita: ["Intuizione", "Sopravvivenza"],
      luoghi: ["serra"], re: /\borm[ae]\b|impront|tre aiuole|\bzappa\b|cartellino rotto|pietra capovolta|footprint|\bhoe\b|broken label|overturned stone/,
      autore: T("Rosmunda, veterana", "Rosmunda, veteran"), frase: T("Ho portato tutto. Ora lo restituisco.", "I carried it all. Now I give it back."),
      vista: T("📖 In tre aiuole la terra conserva vecchie orme. Accanto, un cartellino rotto, una zappa abbandonata e una pietra capovolta. Lascito di un Guerriero.", "📖 In three flowerbeds the soil still holds old footprints. Nearby lie a broken label, an abandoned hoe and an overturned stone. A Warrior's legacy."),
      azione: T("Ti chini sulle orme e provi a capire che strada ha fatto chi le ha lasciate.", "You crouch over the footprints and try to work out where their maker went."),
      successo: T("📖 Qualcuno è arrivato con passo pesante ed è ripartito leggero.", "📖 Someone arrived with a heavy step and left with a light one."),
      fallimento: T("📖 La pioggia e il tempo hanno confuso tutto.", "📖 Rain and time have muddled everything."),
      domanda: T("📖 Dove scavi?", "📖 Where do you dig?"),
      opzioni: [T("Sotto il cartellino rotto", "Under the broken label"), T("Sotto la zappa abbandonata", "Under the abandoned hoe"), T("Sotto la pietra capovolta", "Under the overturned stone")],
      indizi: [T("📖 Le orme pesanti finiscono al cartellino rotto.", "📖 The heavy prints end at the broken label."), T("📖 Le orme pesanti finiscono alla zappa abbandonata.", "📖 The heavy prints end at the abandoned hoe."), T("📖 Le orme pesanti finiscono alla pietra capovolta.", "📖 The heavy prints end at the overturned stone.")] },
    { id: "innesto", classe: "Forestiero", nome: T("Innesto", "Graft"), uso: "scontro", abilita: ["Sopravvivenza", "Sapienza"],
      luoghi: ["pineta_est"], re: /innest|\bcepp[oi]\b|\bgraft|\bstumps?\b/,
      autore: T("Tullia, sciamana dei frutteti", "Tullia, orchard shaman"), frase: T("Ciò che attecchisce non se ne va.", "What takes root does not leave."),
      vista: T("📖 Un pino porta un ramo che non è il suo, innestato e ancora vivo. Lascito di uno Sciamano.", "📖 One pine bears a branch that is not its own, grafted and still alive. A Shaman's legacy."),
      azione: T("Esamini l'innesto: la linfa, il taglio, il legno che si è saldato.", "You examine the graft: the sap, the cut, the wood that has knit together."),
      successo: T("📖 Il legno del ramo ti racconta da dove viene.", "📖 The wood of the branch tells you where it came from."),
      fallimento: T("📖 Per te è solo un ramo storto.", "📖 To you it is only a crooked branch."),
      domanda: T("📖 Tre ceppi: uno presso l'acqua, uno sul crinale, uno sotto la roccia.", "📖 Three stumps: one by the water, one on the ridge, one under the rock."),
      opzioni: [T("Il ceppo presso l'acqua", "The stump by the water"), T("Il ceppo sul crinale", "The stump on the ridge"), T("Il ceppo sotto la roccia", "The stump under the rock")],
      indizi: [T("📖 Il ramo viene da un albero che «beve dal basso».", "📖 The branch comes from a tree that “drinks from below”."), T("📖 Il ramo viene da un albero che «beve dal vento».", "📖 The branch comes from a tree that “drinks from the wind”."), T("📖 Il ramo viene da un albero che «beve dall'ombra».", "📖 The branch comes from a tree that “drinks from the shade”.")] },
    { id: "il_bosco_si_risveglia", classe: "Forestiero", nome: T("Il bosco si risveglia", "The wood wakes"), uso: "giornaliero", abilita: ["Percezione", "Intuizione"],
      luoghi: ["pineta_ovest"], re: /\bfungh|cerchio|mushroom|fairy ring|\bring\b/,
      autore: T("Nando, sciamano", "Nando, shaman"), frase: T("Non chiamarlo. Ascolta finché viene.", "Do not call it. Listen until it comes."),
      vista: T("📖 Tra le radici c'è un cerchio di funghi, largo quanto un uomo disteso. Lascito di uno Sciamano.", "📖 Among the roots lies a ring of mushrooms, as wide as a man lying down. A Shaman's legacy."),
      azione: T("Giri attorno al cerchio guardando l'erba, senza metterci piede.", "You walk round the ring watching the grass, without stepping inside."),
      successo: T("📖 Due lati del cerchio sono calpestati, uno no.", "📖 Two sides of the ring are trodden, one is not."),
      fallimento: T("📖 L'erba è piegata dappertutto, o da nessuna parte: non sai dirlo.", "📖 The grass is bent everywhere, or nowhere: you cannot say."),
      domanda: T("📖 Da che lato del cerchio scavi?", "📖 Which side of the ring do you dig?"),
      opzioni: [T("Il lato a nord", "The north side"), T("Il lato a est", "The east side"), T("Il lato a sud", "The south side")],
      indizi: [T("📖 Il lato a nord è intatto.", "📖 The north side is untouched."), T("📖 Il lato a est è intatto.", "📖 The east side is untouched."), T("📖 Il lato a sud è intatto.", "📖 The south side is untouched.")] },
    { id: "specchio_incrinato", classe: "Sapiente", nome: T("Specchio incrinato", "Cracked mirror"), uso: "scontro", abilita: ["Indagare", "Percezione"],
      luoghi: ["sala_conversazione"], re: /specchi|candelier|orologio|\bmirror|candlestick|\bclock\b/,
      autore: T("Viola, arcanista", "Viola, arcanist"), frase: T("Uno di noi due è vero.", "One of the two of us is real."),
      vista: T("📖 Su una parete c'è uno specchio crepato; davanti, un candeliere, un orologio e un vaso. Lascito di un Arcanista.", "📖 A cracked mirror hangs on one wall; before it stand a candlestick, a clock and a vase. An Arcanist's legacy."),
      azione: T("Confronti lentamente la stanza e il suo riflesso.", "You slowly compare the room with its reflection."),
      successo: T("📖 Qualcosa che hai davanti, di là dal vetro non c'è.", "📖 Something in front of you is missing beyond the glass."),
      fallimento: T("📖 La crepa spezza il riflesso e ti confonde.", "📖 The crack breaks up the reflection and confuses you."),
      domanda: T("📖 Candeliere, orologio, vaso: quale prendi?", "📖 Candlestick, clock, vase: which do you take?"),
      opzioni: [T("Il candeliere", "The candlestick"), T("L'orologio", "The clock"), T("Il vaso", "The vase")],
      indizi: [T("📖 Lo specchio non mostra il candeliere.", "📖 The mirror does not show the candlestick."), T("📖 Lo specchio non mostra l'orologio.", "📖 The mirror does not show the clock."), T("📖 Lo specchio non mostra il vaso.", "📖 The mirror does not show the vase.")] },
    { id: "mano_del_penitente", classe: "Accolito", nome: T("Mano del penitente", "The penitent's hand"), uso: "scontro", abilita: ["Indagare", "Sapienza"],
      luoghi: ["sala_ballo"], re: /ginocch|\bsolch|sotto il palco|porta di servizio|\bknee|\bgrooves?\b|under the stage|service door/,
      autore: T("Livia, monaca", "Livia, nun"), frase: T("Perdono. Poi colpisco.", "I forgive. Then I strike."),
      vista: T("📖 Sul parquet restano i segni di due ginocchia, incisi da anni di penitenza. Lascito di un Monaco.", "📖 The parquet bears the marks of two knees, worn in by years of penance. A Monk's legacy."),
      azione: T("Ti inginocchi nei segni e cerchi il verso di chi pregava.", "You kneel in the marks and look for the way the penitent faced."),
      successo: T("📖 I solchi puntano tutti nella stessa direzione.", "📖 All the grooves point the same way."),
      fallimento: T("📖 I solchi si incrociano: non ne ricavi nulla.", "📖 The grooves cross: you get nothing from them."),
      domanda: T("📖 Sotto il palco, sotto la finestra, accanto alla porta di servizio: dove cerchi?", "📖 Under the stage, under the window, by the service door: where do you look?"),
      opzioni: [T("Sotto il palco", "Under the stage"), T("Sotto la finestra", "Under the window"), T("Accanto alla porta di servizio", "By the service door")],
      indizi: [T("📖 I solchi puntano verso il palco.", "📖 The grooves point to the stage."), T("📖 I solchi puntano verso la finestra.", "📖 The grooves point to the window."), T("📖 I solchi puntano verso la porta di servizio.", "📖 The grooves point to the service door.")] },
    { id: "ultimo_voto", classe: "Accolito", nome: T("Ultimo voto", "The last vow"), uso: "giornaliero", abilita: ["Intuizione", "Sopravvivenza"],
      luoghi: ["giardino"], re: /ciotol|\bvoto\b|spiga|campanella|\bbowls?\b|\bvow\b/,
      autore: T("fratello Anselmo", "brother Anselmo"), frase: T("Do ciò che ho, non ciò che avanza.", "I give what I have, not what is left over."),
      vista: T("📖 Sul bordo della fontana stanno tre ciotole di pietra, sopra un voto inciso. Lascito di un Monaco.", "📖 On the rim of the fountain sit three stone bowls, above a carved vow. A Monk's legacy."),
      azione: T("Leggi il voto inciso e guardi i depositi rimasti nelle ciotole.", "You read the carved vow and study what is left in the bowls."),
      successo: T("📖 Capisci a che cosa aveva rinunciato chi l'ha scritto.", "📖 You understand what its author gave up."),
      fallimento: T("📖 Il calcare copre le parole.", "📖 Limescale covers the words."),
      domanda: T("📖 Tre ciotole: una con una spiga, una con un lume, una con una campanella.", "📖 Three bowls: one with an ear of wheat, one with a small lamp, one with a little bell."),
      opzioni: [T("La ciotola con la spiga", "The bowl with the wheat"), T("La ciotola con il lume", "The bowl with the lamp"), T("La ciotola con la campanella", "The bowl with the bell")],
      indizi: [T("📖 Il voto rinuncia al pane.", "📖 The vow gives up bread."), T("📖 Il voto rinuncia al sonno.", "📖 The vow gives up sleep."), T("📖 Il voto rinuncia alla voce.", "📖 The vow gives up speech.")] }
  ];
  const CD = 12;
  const per = (id) => PERGAMENE.find(p => p.id === id) || null;

  /* lo stato della partita: si crea al bisogno, tollera salvataggi vecchi o rotti */
  function stato(usate) {
    const x = usate.perg && typeof usate.perg === "object" ? usate.perg : (usate.perg = {});
    for (const k of ["sol", "st", "tolte", "eq"]) if (!x[k] || typeof x[k] !== "object") x[k] = {};
    return x;
  }
  /* la soluzione si sorteggia la prima volta e resta: ricaricare non la cambia */
  function soluzione(usate, id, tiro) {
    const s = stato(usate), n = per(id).opzioni.length;
    if (!(s.sol[id] >= 0 && s.sol[id] < n)) s.sol[id] = Math.floor((tiro || Math.random)() * n);
    return s.sol[id];
  }
  const diChe = (usate, id) => stato(usate).st[id] || null; /* null | "presa" | "persa" (difficile) | "recupero" (facile, da Aldo) */
  const prese = (usate) => PERGAMENE.filter(p => diChe(usate, p.id) === "presa").map(p => p.id);
  const aperte = (usate, luogo) => PERGAMENE.filter(p => p.luoghi.includes(luogo) && !diChe(usate, p.id));

  /* La scelta nell'enigma. gesso: ne hai un pezzo (vale per il primo errore: niente punti mentali e si sceglie di nuovo).
     Torna { esito: "presa"|"riprova"|"persa"|"recupero", gesso: consumato, mente: punti persi } */
  function scegli(usate, id, i, o) {
    const s = stato(usate);
    if (s.st[id]) return { esito: s.st[id], gesso: false, mente: 0 };
    if (i === soluzione(usate, id)) { s.st[id] = "presa"; return { esito: "presa", gesso: false, mente: 0 }; }
    if (o && o.gesso && s.tolte[id] == null) { s.tolte[id] = i; return { esito: "riprova", gesso: true, mente: 0 }; }
    s.st[id] = o && o.difficile ? "persa" : "recupero";
    return { esito: s.st[id], gesso: false, mente: 1 };
  }

  /* Il cambio dei poteri. facile: solo al primo riposo dopo un livello; difficile: a un riposo qualunque, una volta sola.
     La finestra è il luogo del riposo: si chiude uscendo dalla stanza (o al riposo dopo). */
  function dopoRiposo(usate, luogo, difficile, livelloSalito) {
    const s = stato(usate);
    s.finestra = (difficile ? !s.cambiato : !!livelloSalito) ? luogo : null;
    return !!s.finestra && prese(usate).length > 0;
  }
  const puoCambiare = (usate, luogo, difficile) => { const s = stato(usate); return s.finestra === luogo && !(difficile && s.cambiato); };
  /* poteri del personaggio con le pergamene al posto di quelli sostituiti (stesso uso) */
  const applica = (usate, poteri) => { const s = stato(usate); return poteri.map(id => (s.eq[id] && s.st[s.eq[id]] === "presa" ? s.eq[id] : id)); };
  /* mette la pergamena al posto di `vecchio` (potere di classe), o con pergamena = null rimette quello di classe */
  function cambia(usate, vecchio, pergamena, difficile) {
    const s = stato(usate);
    if (pergamena && s.st[pergamena] !== "presa") return false;
    for (const k of Object.keys(s.eq)) if (s.eq[k] === pergamena) delete s.eq[k];
    if (pergamena) s.eq[vecchio] = pergamena; else delete s.eq[vecchio];
    if (difficile) { s.cambiato = true; s.finestra = null; } /* un solo cambio in tutto il gioco */
    return true;
  }
  /* la pergamena garantita del platino (Corvino Due Lame): Colpo del cantiniere. Persa in difficile resta persa. */
  function daCorvino(usate) {
    const s = stato(usate), id = "colpo_del_cantiniere";
    if (s.st[id] === "presa" || s.st[id] === "persa") return null;
    s.st[id] = "presa"; return id;
  }

  const API = { TOTALE, CD, PERGAMENE, per, stato, soluzione, diChe, prese, aperte, scegli, dopoRiposo, puoCambiare, applica, cambia, daCorvino };
  root.Pergamene = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
