import { localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const title = "Sécurité et autorisations de l’extension";
export const metadata = frenchMetadata("/security", title, "Comprends les autorisations de l’extension Chrome, le fonctionnement des salons et la procédure de signalement d’une faille.");

export default function Page() {
  return (
    <MarketingArticle path="/fr/securite" title={title} updated="17 octobre 2026" locale="fr">
      <h2>Vue d’ensemble</h2>
      <p>La connexion à chaque plateforme de streaming est indépendante de ton compte AniDachi. Tu utilises ton propre compte de streaming dans Chrome. Nous ne te demandons jamais le mot de passe de ces plateformes.</p>
      <h2>Comptes et paiements</h2>
      <p>Pour te connecter à AniDachi, utilise les options par e-mail ou OAuth proposées sur le site. Stripe traite les paiements des abonnements. Nous ne conservons pas les numéros de carte complets. Consulte notre <Link href="/fr/confidentialite">politique de confidentialité</Link> pour en savoir plus.</p>
      <h2>Extension Chrome</h2>
      <p>Notre <Link href="/fr/extension">page d’installation</Link> mène à la fiche officielle du Chrome Web Store. Utilise cette fiche et évite les téléchargements proposés par des tiers.</p>
      <p>Sur les pages compatibles, l’extension affiche les commandes du salon et détecte l’état du lecteur pour synchroniser la lecture. Les versions distribuées par la boutique utilisent des autorisations spécifiques aux <Link href={localizedPath("/watch-party-app", "fr")}>plateformes compatibles</Link>, au site AniDachi et aux domaines de nos Workers.</p>
      <p>L’extension lit les informations sur le titre, l’épisode et la lecture pour maintenir la synchronisation. Si tu actives l’historique personnel avec ton propre accès Plus ou Pro, elle envoie aussi les données de progression prises en charge à ton compte AniDachi, que tu regardes une vidéo en solo ou dans un salon. YouTube dispose d’un réglage distinct. L’extension ne doit jamais recevoir de clés de rôle de service ni de secrets de clients OAuth, de Stripe ou de TURN.</p>
      <h2>Salons en temps réel</h2>
      <p>Le Worker de notre API gère l’état du salon et la signalisation via Durable Objects. Quand c’est possible, nous utilisons WebRTC pour les échanges audio et vidéo entre amis. Nous pouvons fournir un accès à ICE et TURN pour établir la connexion. Les jetons de salon ont une durée de vie courte et ne fonctionnent que pour le salon que tu rejoins.</p>
      <h2>Signaler une faille de sécurité</h2>
      <p>Écris à <a href="mailto:anidachi.app@gmail.com?subject=Security%20report">anidachi.app@gmail.com</a> avec le mot « Security » dans l’objet. Précise les étapes pour reproduire le problème, l’URL ou la version de l’extension concernée et les conséquences. Accorde-nous un délai raisonnable pour répondre avant de rendre ces informations publiques.</p>
      <p>Pour les questions générales sur le produit, utilise le <Link href="/contact?lang=fr">formulaire de contact</Link>.</p>
      <p><Link href="/fr/confidentialite">Confidentialité</Link> · <Link href="/fr/conditions">Conditions d’utilisation</Link> · <Link href="/security" lang="en">English</Link></p>
    </MarketingArticle>
  );
}
