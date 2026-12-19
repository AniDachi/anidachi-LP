import { localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const title = "Politique éditoriale";
export const metadata = frenchMetadata("/editorial-policy", title, "Comment l’équipe AniDachi vérifie ses sources, met à jour ses guides et corrige les erreurs.");

export default function Page() {
  return (
    <MarketingArticle path="/fr/politique-editoriale" title={title} updated="15 septembre 2026" locale="fr">
      <p>Cette politique couvre les pages publiques de présentation et d’aide d’<Link href={localizedPath("/", "fr")}>anidachi.app</Link>, y compris les guides, comparatifs, définitions du glossaire et explications du produit. Nous voulons fournir des réponses fiables. Nous ne publions pas de pages dans le seul but d’influencer le classement des résultats de recherche.</p>
      <h2>Qui rédige les articles ?</h2>
      <p>L’<Link href="/fr/a-propos">équipe AniDachi</Link> signe les articles. Nous indiquons un lien vers la page de l’équipe et ne créons pas de profils d’experts fictifs.</p>
      <h2>Comment choisissons-nous nos sources ?</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li>Pour AniDachi, nous vérifions d’abord le fonctionnement du produit dans Chrome sur ordinateur.</li>
        <li>Pour les autres services, nous utilisons des sources primaires comme l’aide officielle, les fiches des boutiques et les grilles tarifaires. Nous indiquons la date de consultation.</li>
        <li>Lorsque nous le précisons, les notes, les nombres d’épisodes et les affiches du catalogue d’animés proviennent de MyAnimeList via l’API Jikan.</li>
      </ul>
      <p>Toute affirmation concernant les fonctions, les prix, la disponibilité et l’historique d’autres produits exige une source primaire et une date de vérification. Les expressions comme « le seul », « le meilleur » ou « sans spoiler » doivent être justifiées ou nuancées.</p>
      <h2>Mises à jour et corrections</h2>
      <p>Nous actualisons la date affichée et <code>dateModified</code> lorsque le contenu change, qu’un lien important est modifié ou que de nouvelles informations sur le produit sont disponibles. Une retouche purement visuelle ne justifie pas une nouvelle date.</p>
      <p>Si tu repères une erreur, envoie l’adresse de la page et ta proposition de correction à <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>. Nous corrigeons les erreurs factuelles sur la page concernée et signalons les rectifications importantes lorsqu’elles affectent une recommandation.</p>
      <h2>Intelligence artificielle</h2>
      <p>Nous pouvons utiliser des outils d’IA pour préparer des plans et des brouillons. Avant publication, nous vérifions les textes en fonction du produit actuel, des prix et des limites de chaque plateforme.</p>
      <h2>Intérêts commerciaux</h2>
      <p>AniDachi propose Free et deux offres payantes, Plus et Pro. Les pages du produit peuvent contenir des liens vers l’<Link href="/fr/extension">installation</Link> et les <Link href="/fr/tarifs">tarifs</Link>. Nous refusons les placements payants qui dénaturent la compatibilité ou les fonctions des concurrents. Nous présentons les fonctions en développement, comme le rattrapage en différé, comme des projets.</p>
      <p><Link href="/fr/a-propos">À propos</Link> · <Link href="/contact?lang=fr">Contact</Link> · <Link href="/fr/securite">Sécurité</Link> · <Link href="/fr/confidentialite">Confidentialité</Link></p>
    </MarketingArticle>
  );
}
