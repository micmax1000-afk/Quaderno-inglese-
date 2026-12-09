# Quaderno

Quaderno d'inglese per chi studia da A1 a B2. Ripasso delle parole, temi di scrittura, ascolto e dialoghi. Parole, testi e statistiche restano sul dispositivo (IndexedDB). Si possono esportare in JSON o in un file per Anki.

Il tutor, se attivo, corregge dal server. La chiave non arriva nel browser. Senza chiave restano il voto e i suggerimenti calcolati in locale.

Provider AI supportati: **OpenRouter** e **NVIDIA**. xAI/Grok è stato rimosso.

## Avvio

```bash
npm install
cp .env.example .env
npm run dev
```

L'app è su `http://127.0.0.1:8080`.

Per il tutor lato server aggiungi nel file `.env`:

- `OPENROUTER_API_KEY` (da [openrouter.ai/keys](https://openrouter.ai/keys)) e, se vuoi, `OPENROUTER_MODEL` (predefinito: `meta-llama/llama-3.3-70b-instruct`)
- oppure `NVIDIA_API_KEY` (da [build.nvidia.com](https://build.nvidia.com/)) e, se vuoi, `NVIDIA_MODEL` (predefinito: `meta/llama-3.3-70b-instruct`)

## APK

Ogni push su `main` lancia GitHub Actions e produce un APK di prova. Lo scarichi dalla scheda Actions, nell'artefatto **Quaderno**. Non è firmato per il Play Store.

Il tutor non usa un server. In Impostazioni scegli OpenRouter o NVIDIA: la chiamata parte dal telefono con la chiave che hai incollato. La chiave OpenRouter si crea su [openrouter.ai/keys](https://openrouter.ai/keys), quella NVIDIA su [build.nvidia.com](https://build.nvidia.com/). Nessuna delle due entra nel repository.


- **Oggi**: streak, minuti, parole in scadenza, tema e testi recenti
- **Parole**: ripasso a ripetizione dilazionata
- **Scrivi**: voto sul dispositivo, poi correzione del tutor
- **Ascolta**: la frase modello compare solo dopo il confronto
- **Dialoghi**: scene con risposte pronte, oppure testo libero se il tutor è attivo
