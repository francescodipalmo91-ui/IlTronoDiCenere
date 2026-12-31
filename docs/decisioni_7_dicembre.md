# Decisioni del 07/12/2026

Da codificare domenica 13/12 (in settimana solo documenti). Niente è ancora nel codice.

## 1. Armature: malus alle prove di Agilità (supera il 20/11)
- Il problema: la leggera (CA +1, tetto Agilità +4) non conviene mai alla media (CA +3, tetto +2) perché nessuna delle due ha malus. Con Agilità +1/+2/+3 la media dà 4/5/5, la leggera 2/3/4. Vale per Guerriero, Sciamano e Monaco; l'Arcanista porta solo la leggera.
- **Deciso (Francesco):** malus alle prove di Agilità (Furtività e Acrobazia): **leggera 0, media −1, pesante −2**. I valori di CA e i tetti restano quelli del 20/11.
- Il malus dello **scudo (−1) si somma**: pesante con scudo = −3.
- Da fare domenica: `MALUS_AGILITA` in `js/regole.js` (e il commento a riga 56); creazione e regolamento leggono la stessa tabella. Controllare gli oggetti con `malusAgilita` proprio (`gioco.html`, riga 6266: sostituisce il valore della tabella). Il malus vale anche per i personaggi già creati.

## 2. Sgabuzzino
- **Deciso:** libero solo dopo la conversazione con Guendalina, nello stesso momento del riposo (`sbloccaRiposo`). Con lo sblocco compare la scheda «Nuova capacità sbloccata: Sgabuzzino», come per Riposo e Laboratorio.
- Da fare domenica: `sgabuzzinoLibero` (`gioco.html`, riga 9792) controlla anche `usate.riposo === "sbloccato"`; la sezione resta nascosta prima; scheda di sblocco IT/EN.

## 3. Test a mano del 07/12 (Funghi e Legno, livello 1)
Log scaricati da Firestore con `strumenti/scarica_log.bat`: 2 partite nuove, 8 scontri. Confronto con il bot (400 scontri per caso, anche con una policy che imita il tuo stile):
- Fortuna: Funghi 4 colpi a segno su 15 (bot 59%, probabilità circa 1%); nemici che resistono ai tuoi stati 10 su 11 (bot 55%, circa 1,4%). La meccanica regge, nessun difetto trovato.
- Il bruto Gualtiero (caccia, fascia 1) al livello 1 non si vince: bot 1-4% con il Legno, 19-24% con i Funghi. Da decidere se è voluto.
- Radice inchiodante usata come attacco base costa al Legno contro Ettore (liv. 1) dal 60% al 36% rispetto al Colpo di nodo; contro i mastini non cambia.
- La pozione non bevuta da Vacillante pesa circa 8 punti nei 3 mastini di fila dei Funghi (93% → 85%). A 0 PF il personaggio è morto e non usa consumabili.
- Aperto: Legno troppo forte contro il sovrano (97%).
