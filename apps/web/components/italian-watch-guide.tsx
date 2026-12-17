import Link from "next/link";
import { itFree } from "@/lib/locale/it-home";
import { PlatformLinks, WatchGuideLayout, type WatchGuideProps } from "./localized-watch-guide";

export function ItalianPlatformLinks({ current }: { current?: string }) {
  return <PlatformLinks current={current} locale="it" hulu="Hulu tramite Disney+" />;
}

export function ItalianWatchGuide(guide: WatchGuideProps) {
  const { en, player, troubleshooting } = guide;
  const steps = [
    { name: "Configura Chrome", text: "Ogni partecipante deve installare l’estensione AniDachi in Chrome sul computer e accedere ad AniDachi." },
    { name: "Aprite lo stesso video", text: player },
    { name: "Crea una stanza", text: "Apri la capsula AniDachi nel lettore, fai clic su «Crea stanza» e invia il link o il codice a sei cifre agli amici." },
    { name: "Avvia la visione", text: "Quando tutti sono nella stanza, avvia la riproduzione. Potete chattare, inviare reazioni o attivare microfono e videocamera." },
  ];
  return (
    <WatchGuideLayout guide={guide} locale="it" home="Home" steps={steps}
      headings={[
        { id: "etapes", label: "Passaggi", title: "Come organizzare la visione" },
        { id: "depannage", label: "Risoluzione dei problemi" },
        { id: "plateformes", label: "Altre piattaforme" },
      ]}
      faq={[
        { question: "Quanto costa creare una stanza?", answer: itFree + " Gli ospiti partecipano gratis." },
        { question: "Posso partecipare dal telefono o dalla TV?", answer: "La sincronizzazione richiede Chrome con l’estensione sul computer. I comandi della stanza non sono disponibili nelle app mobili o sulle TV." },
      ]}
    >
      <h2 id="depannage" className="scroll-mt-24">Cosa faccio se il video è fuori sincronia?</h2>
      <p>{troubleshooting}</p>
      <p>Se qualcuno vede una pubblicità, aspettate che finisca. La riproduzione si risincronizza automaticamente. Se Chrome blocca la riproduzione automatica, fai clic su «Riprendi sincronizzazione» nel lettore.</p>
      <p>Se manca la capsula, verifica che l’<Link href="/it/estensione">estensione</Link> sia attiva e ricarica la pagina del video. Hai già un invito? Puoi <Link href="/room-code?lang=it">inserire il codice della stanza</Link>.</p>
      <h2 id="plateformes" className="scroll-mt-24">Altre piattaforme da scoprire con gli amici</h2>
      <ItalianPlatformLinks current={en} />
      <p><Link href="/it/prezzi">Confronta i piani</Link> · <Link href="/it/guide">Tutte le guide</Link></p>
    </WatchGuideLayout>
  );
}
