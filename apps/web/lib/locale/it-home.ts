import { getPlanPolicy } from "@anidachi/protocol";
import { homePlatformList } from "../home-platforms";
import { formatMonthlyPrice } from "../billing-view";
import { publishedPricing } from "../pricing-tiers";
import { translator } from "./messages";

const monthly = publishedPricing("it").monthly;
export const itFree = "Free include 30 minuti al giorno per ospitare fino a " + getPlanPolicy("free").maxParticipants + " persone, te compreso. Con Plus e Pro non ci sono limiti di tempo giornalieri.";
export const itPricingFAQ = [
  { question: "Posso usare AniDachi gratis?", answer: itFree + " Gli amici partecipano gratis e per Free non serve una carta." },
  { question: "Come vengono contati i minuti?", answer: "Il tempo inizia a scorrere quando entra il primo ospite e continua anche durante le pause. Se aspetti da solo non consumi minuti. I minuti sono condivisi tra le tue stanze e si rinnovano alle 00:00 UTC, senza accumularsi." },
  { question: "Quante persone possono partecipare?", answer: "Il limite include chi ospita. Con Free possono partecipare fino a " + getPlanPolicy("free").maxParticipants + " persone, con Plus fino a " + getPlanPolicy("plus").maxParticipants + " e con Pro fino a " + getPlanPolicy("pro").maxParticipants + ". La capienza dipende dal piano di chi ospita." },
  { question: "Quanto costa ogni piano al mese?", answer: "Con l’" + translator("it")("HOLIDAY DEAL") + ", Plus costa " + formatMonthlyPrice(monthly.plus, "it") + " al mese e Pro " + formatMonthlyPrice(monthly.pro, "it") + " al mese. I prezzi sono in dollari statunitensi. Stripe mostra il totale e le imposte prima della conferma." },
  { question: "Cosa succede alla cronologia se torno a Free?", answer: "Puoi consultare i titoli salvati, riprendere la visione o eliminarli. Per salvare o modificare i progressi ti serve un tuo accesso Plus o Pro." },
  { question: "Come disattivo il rinnovo?", answer: "Apri Account → Abbonamento e scegli Disattiva rinnovo. L’accesso resta valido fino alla fine del periodo in corso." },
  { question: "Serve un accesso alla piattaforma?", answer: "Sì. Ognuno avvia lo stesso titolo con il proprio account. AniDachi non include abbonamenti ai servizi di streaming." },
];
export const itScreenQuestion = { question: "AniDachi condivide il mio schermo?", answer: "No. Ogni browser riproduce il video sulla piattaforma di origine. AniDachi sincronizza i lettori e aggiunge chat, reazioni e comandi al video." };
export const itHomeFAQ = [
  { question: "Come guardare un film insieme a distanza?", answer: "Installa AniDachi in Chrome, apri il film e fai clic su Crea stanza nella capsula del lettore. Condividi il link o il codice a sei cifre. Gli amici aprono lo stesso titolo e la riproduzione si sincronizza." },
  { question: "Quali piattaforme sono supportate?", answer: "Puoi guardare video on demand su " + homePlatformList("it") + ". La disponibilità dipende dall’area geografica e dall’account di ciascuno." },
  itPricingFAQ[0], itPricingFAQ[2], itPricingFAQ[6],
  { question: "Cos’è una watch party?", answer: "È guardare lo stesso film o episodio nello stesso momento, ognuno a casa propria. Ognuno usa il proprio schermo e il proprio account. Uno strumento come AniDachi tiene sincronizzati play, pausa e salti, e intanto potete parlare." },
  { question: "Netflix, Prime Video e Disney+ hanno una watch party propria?", answer: "Oggi no. Netflix non l’ha mai avuta. Prime Video ha tolto la sua nel 2024 e Disney+ ha chiuso GroupWatch a settembre 2023. HBO Max ha SharePlay, ma solo sui dispositivi Apple e con un piano senza pubblicità. AniDachi funziona con tutti e quattro in Chrome sul computer." },
  { question: "Che differenza c’è tra AniDachi e Teleparty?", answer: "Teleparty è gratis su Netflix, YouTube e quasi tutti i servizi, con una chat scritta. Crunchyroll e le chiamate audio e video richiedono Teleparty Premium. Con AniDachi chat, reazioni e chiamate sono incluse in ogni stanza, anche con Free." },
  itScreenQuestion,
  { question: "Posso partecipare dal cellulare?", answer: "Per guardare insieme serve l’estensione per Chrome sul computer. Se ricevi un invito sul cellulare, copia il link e aprilo sul computer." },
  { question: "Devo attivare la videocamera o il microfono?", answer: "No. Puoi usare solo chat e reazioni. Se hai un posto audio e video, tieni premuto V per parlare oppure attiva microfono e videocamera." },
  { question: "Cosa succede durante la pubblicità?", answer: "La sincronizzazione riprende dopo la pubblicità. Se il browser blocca la riproduzione, fai clic su «Riprendi sincronizzazione»." },
  itPricingFAQ[1], itPricingFAQ[4], itPricingFAQ[5],
];
