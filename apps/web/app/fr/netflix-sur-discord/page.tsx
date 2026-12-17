import { FrenchWatchGuide } from "@/components/french-watch-guide";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const en = "/guides/how-to-screen-share-netflix-on-discord";
const title = "Écran noir sur Discord avec Netflix : que faire ?";
const description = "Découvre pourquoi le partage d’écran de Netflix peut afficher une image noire sur Discord et comment regarder le film ensemble dans Chrome.";
export const metadata = frenchMetadata(en, title, description);

export default function Page() {
  return (
    <FrenchWatchGuide
      en={en}
      title={title}
      description={description}
      answer="La protection du contenu peut empêcher Discord de capturer l’image de Netflix. Vous pouvez rester en appel et synchroniser vos lecteurs Netflix avec AniDachi sans partager l’écran."
      player="Ouvrez Netflix sur vos ordinateurs avec vos propres accès et choisissez le même titre. Gardez l’appel Discord si vous souhaitez y discuter."
      troubleshooting="Vérifiez d’abord que chacun voit bien la vidéo dans Netflix. Si l’écran est noir dans le lecteur lui-même, résolvez ce problème de lecture avant de rejoindre le salon."
      question="AniDachi contourne-t-il la protection de Netflix ?"
      detail="Non. Le film reste dans le lecteur Netflix de chaque participant. AniDachi synchronise les commandes de lecture sans capturer ni retransmettre le contenu."
    />
  );
}
