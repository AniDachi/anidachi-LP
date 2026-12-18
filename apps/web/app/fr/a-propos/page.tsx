import { localizedPath } from "@/lib/hreflang";
import { PUBLIC_SOCIAL_LINKS } from "@/lib/public-social-links";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const title = "À propos d’AniDachi";
export const metadata = frenchMetadata("/about", title, "Découvre l’équipe d’AniDachi, les plateformes compatibles avec notre extension Chrome et les moyens de nous contacter.");

export default function Page() {
  return (
    <MarketingArticle path="/fr/a-propos" title={title} updated="1er octobre 2026" locale="fr">
      <p>AniDachi (アニ友) associe une extension Chrome à un site pour regarder des films et des séries à plusieurs. Nos <Link href={localizedPath("/guides", "fr")}>guides</Link> expliquent comment créer un salon et synchroniser la lecture avec tes amis. Vous pouvez échanger des messages, réagir et discuter en audio ou en vidéo en temps réel.</p>
      <p>Chacun utilise son propre accès au service de streaming. Les offres Free, Plus et Pro permettent de créer des salons. Tes amis peuvent rejoindre un salon actif avec Free. Pour enregistrer ton historique personnel, tu dois avoir ton propre accès Plus ou Pro et autoriser l’enregistrement. L’historique YouTube s’active séparément. Nous prévoyons des options pour rattraper des épisodes plus tard et suivre la progression du groupe.</p>
      <h2>Qui est derrière AniDachi ?</h2>
      <p>L’équipe AniDachi assure le développement du produit et publie les pages d’aide. Nous signons nos articles au nom de l’équipe avec un lien vers cette page, sans créer de profils fictifs. Notre <Link href="/fr/politique-editoriale">politique éditoriale</Link> décrit comment nous vérifions et corrigeons nos articles.</p>
      <h2>Indépendance</h2>
      <p>AniDachi est indépendant de Crunchyroll, Sony, YouTube, Google, Netflix et des autres plateformes de streaming. Nous citons leurs marques pour décrire la compatibilité.</p>
      <h2>Où fonctionne AniDachi ?</h2>
      <p>Dans Chrome sur ordinateur, tu peux regarder à plusieurs les titres du catalogue Crunchyroll, les films et séries Netflix et les vidéos YouTube classiques sur <code>youtube.com/watch</code>. Les Shorts, les lecteurs intégrés, les fils de vidéos et les applications mobiles sont exclus. Prime Video, HBO Max, Disney+ et Hulu via Disney+ sont aussi compatibles. Chacun doit pouvoir lire le même titre sur le même service. <Link href={localizedPath("/watch-party-app", "fr")}>Voir toutes les plateformes</Link></p>
      <h2>Contact et communauté</h2>
      <p>Pose tes questions via le <Link href="/contact?lang=fr">formulaire de contact</Link> ou écris à <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>.</p>
      <ul>{PUBLIC_SOCIAL_LINKS.map((link) => <li key={link.href}><a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a></li>)}</ul>
      <h2>Informations légales</h2>
      <p><Link href="/fr/confidentialite">Confidentialité</Link> · <Link href="/fr/conditions">Conditions d’utilisation</Link> · <Link href="/fr/securite">Sécurité et autorisations de l’extension</Link></p>
    </MarketingArticle>
  );
}
