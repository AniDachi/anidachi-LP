import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const title = "Des outils pour choisir quoi regarder";
export const metadata = frenchMetadata("/tools", title, "Trouve un film ou un animé au hasard, filtre les suggestions et consulte les prochaines sorties sur Crunchyroll.");

export default function Page() {
  return (
    <MarketingArticle path="/fr/outils" title={title} updated="26 décembre 2026" locale="fr">
      <p>Personne n’arrive à choisir ? Ces outils sont gratuits et sans inscription. Tire un titre au hasard, envoie le lien au groupe et laisse chacun l’accepter ou l’écarter.</p>
      <h2>Trouver un film</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li><Link href="/fr/outils/film-aleatoire">Un film au hasard</Link> : une roulette de films avec des filtres par genre, durée et classification américaine par âge.</li>
        <li><Link href="/fr/outils/film-netflix-aleatoire">Un film Netflix au hasard</Link> : seulement des films originaux Netflix, par genre et selon le temps dont tu disposes.</li>
        <li><Link href="/fr/outils/film-disney-aleatoire">Un film Disney au hasard</Link> : Disney, Pixar, Marvel et Star Wars, par collection, décennie ou âge.</li>
      </ul>
      <h2>Choisir un animé ou consulter les sorties</h2>
      <p>Le <Link href="/fr/outils/anime-aleatoire">sélecteur d’animés</Link> filtre par genre et par décennie, et te permet de limiter le nombre d’épisodes pour éviter une série trop longue. Le <Link href="/fr/outils/calendrier-crunchyroll">calendrier Crunchyroll</Link> liste les nouveaux épisodes de la semaine, avec le jour et l’heure dans ton fuseau. Nous le vérifions chaque lundi.</p>
      <h2>Partager ton choix</h2>
      <p>Le lien de la suggestion affiche le même titre pour tout le monde. Vérifiez que chacun y a accès et <Link href="/fr/guides">créez un salon pour le regarder ensemble</Link>.</p>
    </MarketingArticle>
  );
}
