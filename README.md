# Quaderno

Quaderno d'inglese per chi studia da A1 a B2. Ripasso delle parole, temi di scrittura, ascolto e dialoghi. Parole, testi e statistiche restano sul dispositivo (IndexedDB). Si possono esportare in JSON o in un file per Anki.

Il tutor, se attivo, corregge i tuoi testi e genera parole, frasi e temi. Senza chiave restano il voto e i suggerimenti calcolati in locale.

Provider AI supportati: **OpenRouter** e **NVIDIA**. xAI/Grok è stato rimosso.

## Avvio

```bash
npm install
npm run dev
```

L'app è su `http://127.0.0.1:8080`.

## Tutor

Il tutor non usa un server. In Impostazioni scegli OpenRouter o NVIDIA e incolli la chiave: la chiamata parte direttamente dal telefono o dal browser.

- OpenRouter: chiave su [openrouter.ai/keys](https://openrouter.ai/keys), modello predefinito `google/gemini-2.5-flash-lite`
- NVIDIA: chiave su [build.nvidia.com](https://build.nvidia.com/), modello predefinito `nvidia/nemotron-3-ultra-550b-a55b`

Il modello si sceglie in Impostazioni, da un menù a tendina con i modelli del catalogo live di OpenRouter e NVIDIA: all'apertura la lista viene aggiornata dal catalogo, con i modelli consigliati per primi e in cima anche senza rete. Se un modello salvato in precedenza non è più nella lista, resta selezionabile e si può provare con "Prova connessione". Si può anche scrivere un modello a mano e usarlo. Nessuna chiave entra nel repository.

> **Attenzione:** le chiavi sono salvate in chiaro in `localStorage` sul dispositivo. Chiunque abbia accesso al dispositivo o al browser può leggerle: usa chiavi con limiti di spesa e revocane una se il dispositivo viene condiviso o smarrito.

## APK

Ogni push su `main` lancia GitHub Actions: la CI esegue lint, typecheck, test e build, e produce un APK di prova. Lo scarichi dalla scheda Actions, nell'artefatto **Quaderno**. Non è firmato per il Play Store.

- **Oggi**: streak, minuti, parole in scadenza, tema e testi recenti
- **Parole**: ripasso a ripetizione dilazionata
- **Scrivi**: voto sul dispositivo, poi correzione del tutor
- **Ascolta**: la frase modello compare solo dopo il confronto
- **Dialoghi**: scene con risposte pronte, oppure testo libero se il tutor è attivo
