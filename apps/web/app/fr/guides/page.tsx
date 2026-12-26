import { GuideDirectory, type GuideDirectoryGroup } from "@/components/guide-directory";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const title = "Guides pour regarder des vidéos entre amis";
export const metadata = frenchMetadata("/guides", title, "Crée un salon dans Chrome, rejoins tes amis avec un code et résous les problèmes de lecture, de son ou de caméra.");

const GROUPS: GuideDirectoryGroup[] = [
	{
		heading: "Guides par plateforme",
		items: [
			{ href: "/fr/netflix-watch-party", label: "Watch party Netflix", text: "regarder Netflix entre amis à distance, ce qu’est devenu Netflix Party et que faire si ça ne se synchronise pas." },
			{ href: "/fr/prime-video-watch-party", label: "Watch party Prime Video", text: "la fin de la Watch Party d’Amazon et comment regarder Prime Video ensemble aujourd’hui, locations comprises." },
			{ href: "/fr/disney-plus-watch-party", label: "Watch party Disney Plus", text: "la fin de GroupWatch et comment regarder Disney+ ensemble, avec ou sans publicités." },
			{ href: "/fr/hulu-watch-party", label: "Hulu sur Disney+", text: "ouvrir les titres Hulu dans Disney+ et les regarder dans le même salon." },
			{ href: "/fr/hbo-max-watch-party", label: "Watch party HBO Max", text: "SharePlay ou AniDachi, et comment regarder HBO Max ensemble avec n’importe quelle offre." },
			{ href: "/fr/crunchyroll-watch-party", label: "Crunchyroll watch party", text: "regarder des animés ensemble, chacun sur son compte, dès la formule Free d’AniDachi." },
			{ href: "/fr/youtube-watch-party", label: "YouTube together", text: "regarder YouTube à plusieurs et quand choisir Watch2Gether, Teleparty ou Discord." },
			{ href: "/fr/discord-watch-party", label: "Watch party sur Discord", text: "garder Discord pour parler et synchroniser la vidéo avec AniDachi." },
		],
	},
	{
		heading: "Autres guides",
		items: [
			{ href: "/fr/netflix-sur-discord", label: "Comment stream Netflix sur Discord", text: "pourquoi l’écran devient noir et quels réglages essayer." },
			{ href: "/fr/alternatives-a-watch2gether", label: "Alternatives à Watch2Gether", text: "que choisir quand Watch2Gether n’ouvre ni Crunchyroll ni Netflix." },
			{ href: "/fr/regarder-des-films-ensemble", label: "Regarder un film ensemble à distance", text: "sur quels services AniDachi fonctionne et où ouvrir chaque film ou série." },
		],
	},
	{
		heading: "Outils pour choisir quoi regarder",
		items: [
			{ href: "/fr/outils/calendrier-crunchyroll", label: "Calendrier Crunchyroll", text: "les nouveaux épisodes de la semaine, à l’heure de ton fuseau." },
			{ href: "/fr/outils/anime-aleatoire", label: "Anime aléatoire", text: "un animé tiré au sort selon le genre et la durée." },
			{ href: "/fr/outils/film-aleatoire", label: "Film aléatoire", text: "un film tiré au sort pour la soirée." },
			{ href: "/fr/outils/film-netflix-aleatoire", label: "Film Netflix aléatoire", text: "un film original Netflix tiré au sort." },
			{ href: "/fr/outils/film-disney-aleatoire", label: "Film Disney aléatoire", text: "un film Disney tiré au sort." },
		],
	},
	{
		heading: "Avant de commencer",
		items: [
			{ href: "/fr/extension", label: "Extension Chrome", text: "installer AniDachi et trouver les commandes du lecteur." },
			{ href: "/fr/tarifs", label: "Tarifs", text: "ce que comprend l’offre Free et quand Plus ou Pro vaut le coup." },
		],
	},
];

export default function Page() {
  return (
    <MarketingArticle path="/fr/guides" title={title} updated="26 décembre 2026" locale="fr">
      <h2>Créer un salon ou rejoindre tes amis</h2>
      <p>Installez l’<Link href="/fr/extension">extension Chrome</Link> sur vos ordinateurs. Chacun doit se connecter à AniDachi et à la plateforme choisie. Ouvre la vidéo et clique sur « Créer un salon ». Le lien et le code d’invitation se trouvent dans le lecteur ou dans l’onglet « Salon » de l’extension.</p>
      <p>Ouvre le lien sur ton ordinateur. Si tu as reçu un code, <Link href="/room-code?lang=fr">saisis les six chiffres ici</Link>, y compris les zéros au début. Partage l’invitation uniquement avec ton groupe.</p>
      <GuideDirectory groups={GROUPS.slice(0, 2)} />
      <h2>Appels, son et problèmes de lecture</h2>
      <p>Si l’écran reste noir quand tu partages Netflix, consulte le <Link href="/fr/netflix-sur-discord">guide de Netflix sur Discord</Link>. Si vous êtes déjà dans un salon vocal, vous pouvez <Link href="/fr/discord-watch-party">utiliser Discord et AniDachi ensemble</Link>.</p>
      <p>Si tu entends un écho, utilise un seul chat vocal et un casque. Si le micro ou la caméra manque, vérifie les autorisations du navigateur et du système. Les <Link href="/fr/extension#using">commandes du lecteur</Link> te permettent de choisir tes appareils.</p>
      <p>Si un ami ne trouve pas un épisode, comparez la saison, le numéro, la version et les droits de chaque compte. Ouvrez la vidéo séparément puis réutilisez l’invitation. Si le problème persiste, <Link href="/contact?lang=fr">écris-nous</Link> sans envoyer de code de connexion ni de lien privé vers un salon.</p>
      <GuideDirectory groups={GROUPS.slice(2)} />
    </MarketingArticle>
  );
}
