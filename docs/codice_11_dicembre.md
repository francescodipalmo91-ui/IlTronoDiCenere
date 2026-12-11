# Codice dell'11/12/2026 e misure ai livelli veri

Le decisioni dal 07 all'11/12 sono ora nel codice (commit locali, **non ancora su GitHub**). Questo documento supera le righe «non è nel codice» dei documenti precedenti.

## 1. Fatto
- Poteri nuovi delle 8 specializzazioni; sovrano senza vulnerabilità al contundente; due difetti sulle durate corretti; Raffica anche in gioco.
- Due armi per Guerriero e Sciamano (colpo con la mano secondaria), **solo in gioco**: alla creazione si sceglie una sola arma (deciso l'11/12, supera la scelta «due armi» del 09/12).
- Malus armature: media −1, pesante −2 (lo scudo si somma).
- Cacce: livelli dei guardiani 1/2/3/4; entrambe le cacce comuni prima del guardiano successivo; cacce comuni dal livello 2/3/4/5.
- Avviso dopo un guardiano; eventi `tappa_riscossa` e `annuncio_mostrato` (dentro il tipo di log `livello`, per non toccare `firestore.rules`).
- Sgabuzzino sbloccato da Guendalina dopo il primo premio. **Confermato l'11/12:** le razioni di Adele non contano; il premio si segna quando arriva, anche se poi viene consumato.

## 2. Scelte di Claude da confermare
- Chi aveva già oggetti nello sgabuzzino continua ad averlo.
- **Confermato l'11/12:** il d6 di Sfida è danno neutro.
- **Confermato l'11/12:** Furia, Radici profonde e preda non valgono per la mano secondaria (testi a video corretti).
- 📖 Battute di Guendalina sullo sgabuzzino provvisorie.

## 3. Errore nelle misure
`strumenti/misure_prova.js` usava il livello del boss (2/3/4/5). Dal 23/11 il giocatore è un livello sotto (1/2/3/4, sovrano 5). Le percentuali dei guardiani misurate finora erano troppo alte. Lo strumento è corretto.

| % vittorie | Ettore | Enea | Dafne | Atena | Sovrano |
|---|---|---|---|---|---|
| Berserker | 86 | 8 | 81 | 6 | 60 |
| Paladino | 93 | 56 | 93 | 29 | 78 |
| Funghi | 87 | 29 | 38 | 50 | 33 |
| Legno | 65 | 71 | 27 | 61 | 82 |
| Realtà | 47 | 20 | 30 | 25 | 66 |
| Illusione | 89 | 15 | 83 | 32 | 58 |
| Sangue | 74 | 55 | 75 | 73 | 58 |
| Ossa | 43 | 5 | 70 | 56 | 62 |
| **media** | **73** | **32** | **62** | **42** | **62** |
| obiettivo | quasi sempre | 80 | 70 | 60 | 50 |

Condizioni: 400 scontri, via di Guendalina dal livello 2, arma +0/+1/+2/+3/+3, set della storia, giocatore automatico. **Aperto:** le statistiche dei boss (congelate il 15/11 con il giocatore al loro livello) vanno ritarate, oppure cambiano gli obiettivi.

## 4. Mano libera del set di carne (1000 scontri)
Indossarla contro tenere la propria mano con un pezzo in meno. Indossarla vince sempre: Atena da +20 a +44 punti (Berserker solo +5), sovrano da +8 a +21. Anche con un focus +2 conviene la mano del set. La scelta decisa il 10/11 (opzione B) oggi non è una vera scelta.

## 5. Due armi (1000 scontri, livelli veri)
- Guerriero: meglio dello scudo contro Ettore, Enea, Dafne (fino a +10); pari contro Atena e sovrano.
- Sciamano: meglio contro Ettore, Enea e Dafne (fino a +26), peggio contro Atena e sovrano (fino a −16). Non è sempre meglio: il correttivo d4 per ora non serve.

## 6. Cacce comuni al livello 2 (media delle 8)
Gualtiero 72% (minimo Ossa 35, massimo 90), Fiammetta 73% (minimo Ossa 46, massimo 92).
