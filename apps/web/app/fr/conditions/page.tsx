import { localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { frenchMetadata } from "@/lib/locale/fr-metadata";
import { frFree } from "@/lib/locale/fr-home";

const title = "Conditions d’utilisation";
export const metadata = frenchMetadata("/terms", title, "Conditions applicables au site et à l’extension Chrome AniDachi, aux comptes, aux abonnements et à l’utilisation des salons.");

export default function Page() {
  return (
    <MarketingArticle path="/fr/conditions" title={title} updated="6 novembre 2026" locale="fr">
      <p><strong>Cette page est une traduction fournie pour ta commodité. Seules les <Link href="/terms" lang="en">conditions en anglais</Link> font foi : en cas de différence entre les deux versions, la version anglaise prévaut.</strong></p>
      <h2>1. Acceptation des conditions</h2>
      <p>En accédant à AniDachi (le « Service ») ou en l’utilisant, y compris notre site <Link href={localizedPath("/", "fr")}>anidachi.app</Link> et l’extension AniDachi pour Chrome, tu acceptes ces conditions. Si tu les refuses, n’utilise pas le Service.</p>
      <h2>2. Description du Service</h2>
      <p>Via une extension Chrome et un site web, AniDachi propose des salons pour synchroniser la lecture sur les <Link href={localizedPath("/watch-party-app", "fr")}>plateformes compatibles</Link>, un chat, des réactions et d’autres fonctions sociales. {frFree}</p>
      <p>Tes minutes sont décomptées tant qu’au moins un invité est présent dans ton salon, même si la vidéo est en pause. Attendre seul ne consomme aucune minute. La limite est commune à tous tes salons et appareils et se réinitialise chaque jour à 00:00 UTC. Les minutes inutilisées ne se cumulent pas. Rejoindre le salon de quelqu’un d’autre ne consomme pas tes minutes. Tes amis te rejoignent gratuitement.</p>
      <p>Pour enregistrer et modifier ta progression personnelle, tu dois disposer de ton propre accès Plus ou Pro. Tu dois également autoriser l’extension à l’enregistrer. YouTube dispose d’un réglage distinct. Avec Free, tu peux consulter ton historique, reprendre la lecture et supprimer des entrées. Nous pouvons annoncer des fonctions à venir sans garantir leur disponibilité avant leur lancement.</p>
      <p>Installe l’extension depuis la fiche officielle du Chrome Web Store accessible sur notre <Link href="/fr/extension">page d’installation</Link>. Télécharge-la uniquement auprès d’AniDachi ou depuis cette fiche.</p>
      <h2>3. Disponibilité de la plateforme</h2>
      <p>AniDachi est un produit en activité. Ses fonctionnalités peuvent changer ou devenir temporairement indisponibles sans préavis. En utilisant la plateforme, tu reconnais ces circonstances et acceptes qu’elle soit fournie en l’état.</p>
      <h2>4. Comptes</h2>
      <p>Tu es responsable de la confidentialité de tes identifiants. Tu dois avoir au moins 13 ans pour utiliser AniDachi. Tu t’engages à ne pas partager ton compte ni à permettre à d’autres personnes d’accéder au Service par son intermédiaire.</p>
      <h2>5. Abonnements et paiements</h2>
      <p>Stripe facture les abonnements Plus et Pro chaque mois ou chaque année, selon ton choix. Ils se renouvellent automatiquement sauf si tu désactives le renouvellement. Les comptes Free sont gratuits. Consulte les montants et les limites de chaque offre sur la <Link href="/fr/tarifs">page des tarifs</Link>.</p>
      <p>Si tu as déjà confirmé un accès, la date de fin et les conditions de paiement convenues restent valables. Un accès sans renouvellement prend fin sans prélèvement automatique. La simple sauvegarde d’une carte n’active pas le renouvellement.</p>
      <p>Avant d’activer le renouvellement, tu vérifies l’offre, la période de facturation, le prix et la date du premier paiement. En confirmant, tu autorises Stripe à te facturer à cette date puis à renouveler l’abonnement, sauf si tu désactives le renouvellement. Changer d’offre ou de période de facturation ne prolonge pas une promotion en cours.</p>
      <p>Tu peux désactiver le renouvellement dans <Link href="/account/billing?lang=fr">Compte → Abonnement</Link>. Tu conserves ton accès jusqu’à la date de fin indiquée dans ton compte. Pour demander un remboursement, écris à <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>.</p>
      <h2>6. Utilisation acceptable</h2>
      <p>Tu t’engages à ne pas effectuer les actions suivantes.</p>
      <ul className="list-disc space-y-2 pl-6">
        <li>Diffuser via le Service des contenus protégés par le droit d’auteur sans autorisation.</li>
        <li>Harceler, insulter ou menacer d’autres utilisateurs dans le chat du salon.</li>
        <li>Tenter de procéder à la rétro-ingénierie du Service, de le pirater ou d’en perturber le fonctionnement.</li>
        <li>Utiliser des robots ou des outils automatisés pour interagir avec le Service.</li>
        <li>Enfreindre les lois ou les règles applicables.</li>
      </ul>
      <h2>7. Propriété intellectuelle</h2>
      <p>Le nom AniDachi, le logo, le site et l’extension nous appartiennent. Tu conserves les droits sur tes contenus, comme les messages du chat. En les publiant, tu nous accordes une licence pour les afficher dans le Service. AniDachi n’est affilié ni à Crunchyroll, Sony, YouTube, Google ou Netflix, ni à d’autres plateformes de streaming.</p>
      <h2>8. Exclusion de garanties</h2>
      <p>Le Service est fourni en l’état et selon sa disponibilité, sans garantie expresse ou implicite, y compris de qualité marchande, d’adéquation à un usage particulier ou d’absence d’atteinte aux droits de tiers.</p>
      <h2>9. Limitation de responsabilité</h2>
      <p>Dans la mesure permise par la loi, AniDachi ne saurait être tenu responsable des dommages indirects, accessoires, spéciaux ou consécutifs découlant de l’utilisation du Service. Notre responsabilité totale est limitée au montant que tu nous as versé au cours des douze mois précédant la réclamation.</p>
      <h2>10. Résiliation</h2>
      <p>Nous pouvons suspendre ou résilier ton accès à tout moment en cas de violation de ces conditions. Tu peux fermer ton compte à tout moment en nous contactant. Ton droit d’utiliser le Service prend fin immédiatement à la résiliation.</p>
      <h2>11. Modification des conditions</h2>
      <p>Nous pouvons mettre à jour ces conditions occasionnellement. Nous informerons les utilisateurs inscrits par e-mail des changements importants. Si tu continues à utiliser le Service après une modification, tu l’acceptes.</p>
      <h2>12. Contact</h2>
      <p>Pour toute question sur ces conditions, écris à <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>.</p>
      <p><Link href="/fr/confidentialite">Confidentialité</Link> · <Link href="/fr/securite">Sécurité</Link> · <Link href="/terms" lang="en">English</Link></p>
    </MarketingArticle>
  );
}
