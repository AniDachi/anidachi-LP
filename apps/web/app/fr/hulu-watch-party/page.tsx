import { FrenchWatchGuide } from "@/components/french-watch-guide";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const en = "/hulu-watch-party";
const title = "Comment regarder Hulu ensemble via Disney+";
const description = "Regarde avec tes amis les films et séries proposés dans la rubrique Hulu de Disney+.";
export const metadata = frenchMetadata(en, title, description);

export default function Page() {
  return (
    <FrenchWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Hulu"
      answer="AniDachi prend en charge Hulu dans le lecteur Disney+. Vérifiez que chacun peut y regarder le même titre avant d’organiser la séance."
      player="Connectez-vous à Disney+, ouvrez la rubrique Hulu et choisissez le même film ou le même épisode. Rejoignez le salon depuis cet onglet."
      troubleshooting="Si la rubrique Hulu est absente, vérifiez la région et les droits du compte Disney+. Si le titre manque, choisissez un autre programme accessible à tout le groupe."
      question="Puis-je ouvrir directement hulu.com ?"
      detail="Pour utiliser les commandes AniDachi, ouvre le titre dans la rubrique Hulu de Disney+ sur Chrome pour ordinateur. Le site hulu.com n’est pas pris en charge directement."
    />
  );
}
