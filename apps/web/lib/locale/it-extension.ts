import { homePlatformList } from "../home-platforms";
import { it as settings } from "../../../extension/src/i18n/it/settings";

export const itExtensionUsingSteps = [
  { name: "Apri la capsula", text: "Fai clic sulla capsula in alto a destra nel lettore per vedere i comandi della stanza." },
  { name: "Crea una stanza", text: "Fai clic su Crea stanza. Free include 30 minuti al giorno per un massimo di 4 persone, te compreso." },
  { name: "Invita gli amici", text: "L’icona verde del link permette di condividere il codice a sei cifre o il link. L’icona dei contatti permette di invitare amici e gruppi." },
  { name: "Posti per microfono e videocamera", text: "Nella sezione Partecipanti alla stanza, chi ospita assegna i posti con il pulsante rotondo. Il bianco indica un accesso attivo, il grigio un accesso disattivato. Gli altri possono ascoltare e chattare. Possono essere attive fino a quattro videocamere insieme." },
  { name: "Reazioni", text: "Attiva Reazioni rapide in Impostazioni → Reazioni. Premi un tasto da 1 a 0 per inviare l’emoji associata. Fai clic su un’emoji per cambiarla." },
  { name: "Invia un messaggio", text: "Premi Invio durante il video, scrivi il messaggio e premi di nuovo Invio per inviarlo." },
  { name: "Disposizione", text: "In Impostazioni → Disposizione sposta le videocamere e la chat, regolane le dimensioni e fai clic su Applica." },
  { name: "Microfono e videocamera", text: "Tieni premuto V per parlare. Fai clic sul microfono per lasciarlo aperto e di nuovo per tornare alla modalità precedente. Fai clic sulla videocamera per attivarla o disattivarla. Questi esempi non usano i tuoi dispositivi." },
  { name: "Interfaccia", text: "In Impostazioni → Interfaccia, la modalità « " + settings.autoHide + " » mostra la capsula quando il puntatore si avvicina al bordo del lettore. La modalità « " + settings.smart + " » mostra i partecipanti quando qualcuno parla o quando il puntatore si avvicina al bordo." },
  { name: "Stanza", text: "In Impostazioni → Stanza scegli lo stato iniziale della videocamera e del microfono. L’opzione « " + settings.lastUsed + " » mantiene le ultime scelte." },
];
export const itExtensionInstallFaq = [
  { question: "Quali piattaforme sono supportate?", answer: "AniDachi sincronizza i video on demand su " + homePlatformList("it") + ". Hulu è accessibile tramite Disney+. Tutti devono avere accesso allo stesso contenuto nella propria area geografica." },
  { question: "Serve installare l’estensione?", answer: "Sì. Ogni partecipante installa AniDachi in Chrome sul computer. Dal telefono puoi inviarti il link di installazione." },
  { question: "Come fisso l’icona di AniDachi?", answer: "Apri il menu Estensioni di Chrome e fai clic sulla puntina accanto ad AniDachi." },
  { question: "Come uso un codice?", answer: "Apri Stanza nell’estensione o inserisci le sei cifre sul sito AniDachi. Il codice funziona finché la stanza è aperta." },
  { question: "Posso provare gratis?", answer: "Con Free puoi creare stanze per un massimo di quattro persone per 30 minuti al giorno. Partecipare è gratis." },
  { question: "Il mio schermo viene condiviso?", answer: "No. Ognuno riproduce il video dal proprio account. AniDachi sincronizza i lettori. Microfono e videocamera sono facoltativi." },
  { question: "Perché non vedo la capsula?", answer: "Verifica che l’estensione sia attiva, ricarica la scheda e apri un video supportato. Su YouTube apri la pagina completa del video." },
  { question: "Come disinstallo l’estensione?", answer: "In Chrome apri Estensioni, cerca AniDachi e fai clic su Rimuovi. Se hai un abbonamento, gestisci il rinnovo separatamente in Account → Abbonamento." },
];
export const itExtensionHowToSteps = [
  { name: "Aggiungi l’estensione", text: "Nel Chrome Web Store fai clic su Aggiungi a Chrome e conferma l’installazione." },
  { name: "Fissa AniDachi", text: "Apri il menu Estensioni di Chrome e fai clic sulla puntina accanto ad AniDachi." },
  { name: "Accedi", text: "Apri AniDachi dalla barra degli strumenti di Chrome e accedi." },
];
