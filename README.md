# Quaderno

Quaderno d'inglese per chi studia da A1 a B2. Ripasso delle parole, temi di scrittura, ascolto e dialoghi. Parole, testi e statistiche restano sul dispositivo (IndexedDB). Si possono esportare in JSON o in un file per Anki.

Il tutor, se attivo, corregge dal server. La chiave non arriva nel browser. Senza chiave restano il voto e i suggerimenti calcolati in locale.

## Avvio

```bash
npm install
cp .env.example .env
npm run dev
```

L'app è su `http://127.0.0.1:8080`.

Per il tutor aggiungi `XAI_API_KEY` nel file `.env`.

## APK

Ogni push su `main` lancia GitHub Actions e produce un APK di prova. Lo scarichi dalla scheda Actions, nell'artefatto **Quaderno**. Non è firmato per il Play Store.

Il tutor non usa un server. In Impostazioni scegli NVIDIA o xAI: la chiamata parte dal telefono con la chiave che hai incollato. La chiave xAI si crea su [console.x.ai](https://console.x.ai/), quella NVIDIA su [build.nvidia.com](https://build.nvidia.com/). Nessuna delle due entra nel repository.


- **Oggi**: streak, minuti, parole in scadenza, tema e testi recenti
- **Parole**: ripasso a ripetizione dilazionata
- **Scrivi**: voto sul dispositivo, poi correzione del tutor
- **Ascolta**: la frase modello compare solo dopo il confronto
- **Dialoghi**: scene con risposte pronte, oppure testo libero se il tutor è attivo
