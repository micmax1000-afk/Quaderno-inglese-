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

## Aggiornamenti automatici

Dalla 1.3.0 l'app Android si aggiorna da sola, come Ascolta e web-launcher:

- ogni push su `main` pubblica una GitHub Release `v<versione>-b<1000+run_number>` con l'APK `quaderno-inglese.apk` (note = messaggio del commit); il `versionCode` è `1000+run_number`, calcolato in `android/app/build.gradle`;
- l'app controlla le release ogni 12 ore (WorkManager, solo con rete) e avvisa con una notifica, una volta per build; toccandola si apre il controllo. Bozze e prerelease sono sempre escluse;
- in **Impostazioni → Versione dell'app** ci sono la versione installata, il pulsante **Controlla aggiornamenti** e l'interruttore **Avvisami delle nuove versioni**;
- il dialogo mostra le note della release (**Aggiorna** / **Più tardi**), il download mostra il progresso, la firma viene verificata prima di installare e dopo l'aggiornamento compare una volta il dialogo **Novità**. La prima volta Android chiede il permesso «installa app sconosciute» per Quaderno.

### Passi manuali (una volta sola)

1. **Workflow**: copia tutto [`docs/workflow-apk.yml`](docs/workflow-apk.yml) in `.github/workflows/apk.yml`, sostituendo il contenuto attuale. Serve una volta sola: il connettore GitHub non può scrivere in `.github/workflows`. Senza questo passo le release non vengono pubblicate e l'app non trova aggiornamenti.
2. **Keystore di firma fissa**: carica `resources/signing/quaderno-debug.keystore` nel repository (è un file binario, va caricato a mano dall'interfaccia GitHub: *Add file → Upload files* nella cartella `resources/signing/`). È un normale keystore debug (alias `androiddebugkey`, password `android`): finché manca, la CI compila lo stesso ma con la firma debug casuale del runner e l'APK non si installa sopra le versioni precedenti (in log compare un avviso).

> **Prima installazione con la nuova firma:** le versioni fino alla 1.2.0 erano firmate con chiavi casuali, quindi la prima APK con la firma fissa **non** si installa sopra quella attuale: prima esporta il quaderno (Impostazioni → **Esporta JSON**), disinstalla la vecchia app, installa la nuova e importa il file. Da lì in poi ogni aggiornamento si installa sopra, senza perdere dati.

- **Oggi**: streak, minuti, parole in scadenza, tema e testi recenti
- **Parole**: ripasso a ripetizione dilazionata
- **Scrivi**: voto sul dispositivo, poi correzione del tutor
- **Ascolta**: la frase modello compare solo dopo il confronto
- **Dialoghi**: scene con risposte pronte, oppure testo libero se il tutor è attivo
