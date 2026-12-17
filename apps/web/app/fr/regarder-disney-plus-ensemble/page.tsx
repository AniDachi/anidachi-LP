import { FrenchWatchGuide } from "@/components/french-watch-guide";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const en = "/disney-plus-watch-party";
const title = "Comment regarder Disney+ ensemble à distance";
const description = "Organise une soirée Disney+ avec tes proches. Retrouve la lecture synchronisée, le chat et les réactions dans le lecteur.";
export const metadata = frenchMetadata(en, title, description);

export default function Page() {
  return (
    <FrenchWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Disney+"
      answer="Ouvre Disney+ dans Chrome sur ordinateur et partage une invitation depuis la vidéo. Chacun regarde sur son compte et garde la main sur le volume et les sous-titres."
      player="Ouvrez le même film ou le même épisode sur disneyplus.com. Si plusieurs versions sont proposées, choisissez la même édition."
      troubleshooting="Vérifiez les limites d’âge des profils et comparez les durées des versions. Pour un titre Hulu, passez tous par la rubrique Hulu de Disney+."
      question="Le salon donne-t-il accès à Disney+ ?"
      detail="Chaque participant doit déjà pouvoir regarder le programme sur Disney+. Le lien d’invitation permet uniquement de rejoindre le salon AniDachi."
    />
  );
}
