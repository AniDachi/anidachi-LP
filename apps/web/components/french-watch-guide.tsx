import Link from "next/link";
import { frFree } from "@/lib/locale/fr-home";
import { PlatformLinks, WatchGuideLayout, type WatchGuideProps } from "./localized-watch-guide";

export function FrenchPlatformLinks({ current }: { current?: string }) {
  return <PlatformLinks current={current} locale="fr" hulu="Hulu via Disney+" />;
}

export function FrenchWatchGuide(guide: WatchGuideProps) {
  const { en, player, troubleshooting } = guide;
  const steps = [
    { name: "Configure Chrome", text: "Chaque participant doit installer l’extension AniDachi dans Chrome sur son ordinateur et se connecter à AniDachi." },
    { name: "Ouvrez la même vidéo", text: player },
    { name: "Crée un salon", text: "Ouvre la capsule AniDachi dans le lecteur, clique sur « Créer un salon » et envoie le lien ou le code à six chiffres à tes amis." },
    { name: "Lance la séance", text: "Une fois tout le monde dans le salon, lance la lecture. Vous pouvez discuter par écrit, envoyer des réactions ou activer le micro et la caméra." },
  ];
  return (
    <WatchGuideLayout guide={guide} locale="fr" home="Accueil" steps={steps}
      headings={[
        { id: "etapes", label: "Étapes", title: "Comment organiser la séance" },
        { id: "depannage", label: "Dépannage" },
        { id: "plateformes", label: "Autres plateformes" },
      ]}
      faq={[
        { question: "Combien coûte la création d’un salon ?", answer: frFree + " Les invités te rejoignent gratuitement." },
        { question: "Puis-je participer sur téléphone ou sur téléviseur ?", answer: "La synchronisation nécessite Chrome avec l’extension sur ordinateur. Les commandes du salon sont indisponibles dans les applications mobiles et sur les téléviseurs." },
      ]}
    >
      <h2 id="depannage" className="scroll-mt-24">Que faire en cas de décalage ?</h2>
      <p>{troubleshooting}</p>
      <p>Si une publicité apparaît chez un participant, attendez la fin. La lecture se resynchronise automatiquement. Si Chrome bloque la lecture automatique, clique sur « Reprendre la synchronisation » dans le lecteur.</p>
      <p>Si la capsule est absente, vérifie que l’<Link href="/fr/extension">extension</Link> est activée et recharge la page de la vidéo. Tu as déjà une invitation ? Tu peux <Link href="/room-code?lang=fr">saisir le code du salon</Link>.</p>
      <h2 id="plateformes" className="scroll-mt-24">Autres plateformes à découvrir entre amis</h2>
      <FrenchPlatformLinks current={en} />
      <p><Link href="/fr/tarifs">Comparer les offres</Link> · <Link href="/fr/guides">Tous les guides</Link></p>
    </WatchGuideLayout>
  );
}
