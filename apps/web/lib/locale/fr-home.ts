import { getPlanPolicy } from "@anidachi/protocol";
import { homePlatformList } from "../home-platforms";
import { formatMonthlyPrice } from "../billing-view";
import { publishedPricing } from "../pricing-tiers";
import { translator } from "./messages";

const monthly = publishedPricing("fr").monthly;
export const frFree = "Free inclut 30 minutes par jour pour héberger un salon de " + getPlanPolicy("free").maxParticipants + " personnes maximum, toi compris. Avec Plus et Pro, la durée quotidienne est illimitée.";
export const frPricingFAQ = [
  { question: "Puis-je utiliser AniDachi gratuitement ?", answer: frFree + " Tes amis te rejoignent gratuitement et Free ne nécessite aucune carte bancaire." },
  { question: "Comment les minutes sont-elles comptées ?", answer: "Le compteur démarre dès qu’un invité te rejoint et continue pendant les pauses. Attendre seul ne consomme rien. Le temps est partagé entre tes salons et renouvelé à 00:00 UTC, sans report." },
  { question: "Combien de personnes peuvent participer ?", answer: "L’hôte est compris dans la limite. Free accueille jusqu’à 4 personnes, Plus jusqu’à " + getPlanPolicy("plus").maxParticipants + " et Pro jusqu’à " + getPlanPolicy("pro").maxParticipants + ". La capacité dépend de la formule de l’hôte." },
  { question: "Combien coûte chaque formule par mois ?", answer: "Avec l’" + translator("fr")("HOLIDAY DEAL") + ", Plus coûte " + formatMonthlyPrice(monthly.plus, "fr") + " par mois et Pro " + formatMonthlyPrice(monthly.pro, "fr") + " par mois. Les prix sont en dollars américains. Stripe affiche le total et les taxes avant confirmation." },
  { question: "Que devient mon historique si je reviens à Free ?", answer: "Tu peux consulter tes titres, les reprendre ou les supprimer. Pour enregistrer ou modifier ta progression, il te faut ton propre accès Plus ou Pro." },
  { question: "Comment annuler le renouvellement ?", answer: "Ouvre Compte → Abonnement et choisis Annuler le renouvellement. Tu conserves ton accès jusqu’à la fin de la période en cours." },
  { question: "Faut-il avoir accès à la plateforme ?", answer: "Oui. Chacun lance le même titre avec son propre compte. AniDachi ne comprend aucun abonnement de streaming." },
  { question: "Quelle est la différence entre Plus et Pro ?", answer: "Plus accepte jusqu’à " + getPlanPolicy("plus").maxParticipants + " personnes et " + getPlanPolicy("plus").maxMicrophones + " micros. Pro accepte jusqu’à " + getPlanPolicy("pro").maxParticipants + " personnes et " + getPlanPolicy("pro").maxMicrophones + " micros, avec une assistance prioritaire. L’hôte est compris. Les deux formules sont sans limite quotidienne et enregistrent ton historique." },
];
export const frScreenQuestion = { question: "AniDachi partage-t-il mon écran ?", answer: "Non. Chaque navigateur lit la vidéo sur la plateforme d’origine. AniDachi synchronise les lecteurs et ajoute le chat, les réactions et les commandes à la vidéo." };
export const frHomeFAQ = [
  { question: "Comment regarder un film ensemble à distance ?", answer: "Installe AniDachi dans Chrome, ouvre le film et clique sur Créer un salon dans la capsule du lecteur. Partage le lien ou le code à six chiffres. Tes amis ouvrent le même titre et la lecture se synchronise." },
  { question: "Quelles plateformes sont compatibles ?", answer: "Tu peux regarder des vidéos à la demande sur " + homePlatformList("fr") + ". La disponibilité dépend de la région et du compte de chacun." },
  frPricingFAQ[0], frPricingFAQ[2], frPricingFAQ[6],
  { question: "C’est quoi, une watch party à distance ?", answer: "C’est regarder le même film ou le même épisode au même moment, chacun chez soi. Chacun utilise son écran et son compte. Un outil comme AniDachi synchronise la lecture et les pauses, et vous discutez pendant la séance." },
  { question: "Netflix, Prime Video et Disney+ ont-ils leur propre watch party ?", answer: "Aujourd’hui, non. Netflix n’en a jamais eu. Prime Video a retiré la sienne en 2024 et Disney+ a mis fin à GroupWatch en septembre 2023. HBO Max propose SharePlay, mais seulement sur les appareils Apple et avec une offre sans publicité. AniDachi fonctionne avec ces quatre services dans Chrome sur ordinateur." },
  { question: "Quelle est la différence entre AniDachi et Teleparty ?", answer: "Teleparty est gratuit sur Netflix, YouTube et la plupart des services, avec un chat écrit. Crunchyroll et les appels audio et vidéo demandent Teleparty Premium. Avec AniDachi, le chat, les réactions et les appels sont inclus dans chaque salon, même avec Free." },
  frScreenQuestion,
  { question: "Puis-je participer sur mobile ?", answer: "La lecture en groupe nécessite l’extension Chrome sur ordinateur. Si tu reçois une invitation sur mobile, copie le lien et ouvre-le sur ton ordinateur." },
  { question: "Dois-je activer la caméra ou le micro ?", answer: "Non. Tu peux te contenter du chat et des réactions. Si tu as une place audio et vidéo, maintiens V pour parler ou active le micro et la caméra." },
  { question: "Que se passe-t-il pendant les publicités ?", answer: "La synchronisation reprend après la publicité. Si ton navigateur bloque la lecture, clique sur « Reprendre la synchronisation »." },
  frPricingFAQ[1], frPricingFAQ[4], frPricingFAQ[5],
];
