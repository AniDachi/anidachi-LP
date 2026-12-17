import { FrenchPlatformLinks } from "@/components/french-watch-guide";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const title = "Guides pour regarder des vidéos entre amis";
export const metadata = frenchMetadata("/guides", title, "Crée un salon dans Chrome, rejoins tes amis avec un code et résous les problèmes de lecture, de son ou de caméra.");

export default function Page() {
  return (
    <MarketingArticle path="/fr/guides" title={title} updated="17 décembre 2026" locale="fr">
      <h2>Créer un salon ou rejoindre tes amis</h2>
      <p>Installez l’<Link href="/fr/extension">extension Chrome</Link> sur vos ordinateurs. Chacun doit se connecter à AniDachi et à la plateforme choisie. Ouvre la vidéo et clique sur « Créer un salon ». Le lien et le code d’invitation se trouvent dans le lecteur ou dans l’onglet « Salon » de l’extension.</p>
      <p>Ouvre le lien sur ton ordinateur. Si tu as reçu un code, <Link href="/room-code?lang=fr">saisis les six chiffres ici</Link>, y compris les zéros au début. Partage l’invitation uniquement avec ton groupe.</p>
      <h2>Guides par plateforme</h2>
      <FrenchPlatformLinks />
      <h2>Appels, son et problèmes de lecture</h2>
      <p>Si l’écran reste noir quand tu partages Netflix, consulte le <Link href="/fr/netflix-sur-discord">guide de Netflix sur Discord</Link>. Si vous êtes déjà dans un salon vocal, vous pouvez <Link href="/fr/regarder-des-videos-sur-discord">utiliser Discord et AniDachi ensemble</Link>.</p>
      <p>Si tu entends un écho, utilise un seul chat vocal et un casque. Si le micro ou la caméra manque, vérifie les autorisations du navigateur et du système. Les <Link href="/fr/extension#using">commandes du lecteur</Link> te permettent de choisir tes appareils.</p>
      <p>Si un ami ne trouve pas un épisode, comparez la saison, le numéro, la version et les droits de chaque compte. Ouvrez la vidéo séparément puis réutilisez l’invitation. Si le problème persiste, <Link href="/contact?lang=fr">écris-nous</Link> sans envoyer de code de connexion ni de lien privé vers un salon.</p>
      <h2>Que regarder ce soir ?</h2>
      <p>Essaie une <Link href="/fr/alternatives-a-watch2gether">alternative à Watch2Gether pour les animés</Link>, consulte le <Link href="/fr/outils/calendrier-crunchyroll">calendrier Crunchyroll</Link> ou <Link href="/fr/outils">choisis un titre au hasard</Link>.</p>
    </MarketingArticle>
  );
}
