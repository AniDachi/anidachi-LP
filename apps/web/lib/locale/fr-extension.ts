import { homePlatformList } from "../home-platforms";
import { fr as settings } from "../../../extension/src/i18n/fr/settings";

export const frExtensionUsingSteps = [
  { name: "Ouvre la capsule", text: "Clique sur la capsule en haut à droite du lecteur pour afficher les commandes du salon." },
  { name: "Crée un salon", text: "Clique sur Créer un salon. Free inclut 30 minutes par jour pour 4 personnes maximum, toi compris." },
  { name: "Invite tes amis", text: "L’icône de lien verte permet de partager le code à six chiffres ou le lien. L’icône des contacts permet d’inviter des amis et des groupes." },
  { name: "Places pour le micro et la caméra", text: "Dans Participants, l’hôte attribue les places à l’aide du bouton rond. Le blanc indique un accès actif, le gris un accès désactivé. Les autres peuvent écouter et discuter par écrit. Jusqu’à quatre caméras peuvent fonctionner en même temps." },
  { name: "Réactions", text: "Active Réactions rapides dans Réglages → Réactions. Appuie sur une touche de 1 à 0 pour envoyer l’emoji associé. Clique sur un emoji pour le modifier." },
  { name: "Envoyer un message", text: "Appuie sur Entrée pendant la vidéo, écris ton message et appuie à nouveau sur Entrée pour l’envoyer." },
  { name: "Disposition", text: "Dans Réglages → Disposition, déplace les caméras et le chat, ajuste leur taille et clique sur Appliquer." },
  { name: "Micro et caméra", text: "Maintiens V pour parler. Clique sur le micro pour le laisser ouvert et clique à nouveau pour revenir au mode précédent. Clique sur la caméra pour l’activer ou la désactiver. Ces exemples n’utilisent pas tes appareils." },
  { name: "Interface", text: "Dans Réglages → Interface, le mode « " + settings.autoHide + " » affiche la capsule quand le curseur approche du bord du lecteur. Le mode « " + settings.smart + " » affiche les participants quand quelqu’un parle ou que le curseur approche du bord." },
  { name: "Salon", text: "Dans Réglages → Salon, choisis l’état initial de la caméra et du micro. L’option « " + settings.lastUsed + " » conserve tes derniers choix." },
];
export const frExtensionInstallFaq = [
  { question: "Quelles plateformes sont compatibles ?", answer: "AniDachi synchronise les vidéos à la demande sur " + homePlatformList("fr") + ". Hulu est accessible via Disney+. Chacun doit avoir accès au même contenu dans sa région." },
  { question: "Faut-il installer l’extension ?", answer: "Oui. Chaque participant installe AniDachi dans Chrome sur son ordinateur. Depuis ton téléphone, tu peux t’envoyer le lien d’installation." },
  { question: "Comment épingler l’icône AniDachi ?", answer: "Ouvre le menu Extensions de Chrome et clique sur l’épingle à côté d’AniDachi." },
  { question: "Comment utiliser un code ?", answer: "Ouvre Salon dans l’extension ou saisis les six chiffres sur le site AniDachi. Le code fonctionne tant que le salon est ouvert." },
  { question: "Puis-je essayer gratuitement ?", answer: "Avec Free, crée des salons de quatre personnes maximum pendant 30 minutes par jour. Rejoindre un salon est gratuit." },
  { question: "Mon écran est-il partagé ?", answer: "Non. Chacun lit la vidéo sur son compte. AniDachi synchronise les lecteurs. Le micro et la caméra sont facultatifs." },
  { question: "Pourquoi la capsule n’apparaît-elle pas ?", answer: "Vérifie que l’extension est active, recharge l’onglet et ouvre une vidéo compatible. Sur YouTube, ouvre la page complète de la vidéo." },
  { question: "Comment désinstaller l’extension ?", answer: "Dans Chrome, ouvre Extensions, trouve AniDachi et clique sur Supprimer. Si tu as un abonnement, gère son renouvellement séparément dans Compte → Abonnement." },
];
export const frExtensionHowToSteps = [
  { name: "Ajoute l’extension", text: "Dans le Chrome Web Store, clique sur Ajouter à Chrome et confirme l’installation." },
  { name: "Épingle AniDachi", text: "Ouvre le menu Extensions de Chrome et clique sur l’épingle à côté d’AniDachi." },
  { name: "Connecte-toi", text: "Ouvre AniDachi dans la barre d’outils de Chrome et connecte-toi." },
];
