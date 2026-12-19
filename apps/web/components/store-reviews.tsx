import { UI_STRINGS } from "@/lib/locale/ui-strings";
import type { SiteLanguage } from "@/lib/locale/site";
import { ArrowUpRight, Star } from "lucide-react";
import { TrackedStoreLink } from "@/components/tracked-store-link";
import { CHROME_WEB_STORE_URL } from "@/lib/install-cta";
import styles from "./store-reviews.module.css";

// Transcribed from the owner's Chrome Web Store screenshot supplied Oct 1, 2026.
// Kurish Page's quote is an excerpt; the other two are complete reviews.
// Stars belong to these individual reviews, not an aggregate store rating.
const reviews = [
  {
    author: "Kurish Page",
    "pt-BR": "É só instalar, criar uma sala e enviar o link. Pronto, vocês já estão assistindo juntos. Eu e um amigo usamos toda semana.",
    ko: "정말 간단해요. 확장 프로그램을 설치하고 방을 만든 뒤 링크만 보내면 돼요. 친구랑 매주 쓰고 있어요.",
    it: "È semplicissimo. Installi l’estensione, crei una stanza e mandi il link. Io e un amico la usiamo ogni settimana.",
    fr: "C’est tout simple. Tu installes l’extension, tu crées un salon et tu envoies le lien. Un ami et moi, on s’en sert toutes les semaines.",
    es: "Es muy fácil. Instalas la extensión, creas una sala y envías el enlace. Un amigo y yo la usamos todas las semanas.",
    de: "Einfach installieren, einen Raum erstellen und den Link verschicken, schon schaut ihr zusammen. Ein Freund und ich nutzen es jede Woche.",
    date: "2026-09-26",
    dateLabel: "Sep 26, 2026",
    en:
      "Just install, create a room, send the link and you're watching together. Me and my friend use it every week.",
  },
  {
    author: "Gogi",
    "pt-BR": "Uso com a minha namorada, que mora longe. Adoro poder mudar o layout direto na tela. Muito bom o app!",
    ko: "여자 친구와 멀리 떨어져 살아서 이걸 써요. 화면에서 바로 배치를 바꿀 수 있다는 점이 정말 마음에 들어요. 좋은 앱이에요!",
    it: "Io e la mia ragazza la usiamo perché viviamo lontani. Adoro poter cambiare la disposizione direttamente sullo schermo. Ottima app!",
    fr: "Ma copine et moi, on s’en sert parce qu’on vit loin l’un de l’autre. J’adore pouvoir modifier la disposition directement à l’écran. Super appli !",
    es: "La uso con mi novia en nuestra relación a distancia. Me encanta poder cambiar el diseño en la propia pantalla. ¡Muy buena aplicación!",
    de: "Ich nutze es mit meiner Freundin in unserer Fernbeziehung. Toll, dass man das Layout direkt auf dem Bildschirm ändern kann. Coole App!",
    date: "2026-09-21",
    dateLabel: "Sep 21, 2026",
    en:
      "Been using it with my long distance gf. Love the ability to change the layout directly on the screen. Cool app!",
  },
  {
    author: "Vladislav Krivosheev",
    "pt-BR": "Pessoal, ótimo trabalho! É muito prático. Eu nem sabia que existia algo assim. 5 estrelas!",
    ko: "정말 잘 만드셨어요! 무척 편리해요. 이런 게 있는 줄도 몰랐네요. 별 다섯 개 드려요!",
    it: "Complimenti per il lavoro! È davvero comoda. Non sapevo nemmeno che esistesse. 5 stelle!",
    fr: "Bravo pour le travail ! C’est vraiment pratique. Je ne savais même pas que ça existait. 5 étoiles !",
    es: "¡Muy buen trabajo! Es muy práctico. Ni siquiera sabía que existía algo así. ¡5 estrellas!",
    de: "Leute, super Arbeit! Das ist wirklich praktisch. Ich wusste gar nicht, dass es so etwas gibt. 5 Sterne!",
    date: "2026-09-26",
    dateLabel: "Sep 26, 2026",
    en:
      "Guys, great job! It's really convenient - I didn't even know something like this existed. 5 stars!",
  },
];

export function StoreReviews({ title, locale = "en" }: { title?: string; locale?: SiteLanguage }) {
  const copy = UI_STRINGS[locale];
  return (
    <aside id="reviews" className={styles.section} aria-labelledby="store-reviews-title">
      <div className={styles.container}>
        <header className={styles.header}>
          <h2 id="store-reviews-title">{title ?? copy.reviewsTitle}</h2>
          <TrackedStoreLink placement="store_reviews" target="_blank" rel="noopener noreferrer">
            {copy.reviewsLink}
            <ArrowUpRight size={18} aria-hidden="true" />
          </TrackedStoreLink>
        </header>
        <div className={styles.reviews}>
          {reviews.map((review) => (
            <figure key={review.author} className={styles.review}>
              <div className={styles.stars} role="img" aria-label={copy.fiveStars}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                ))}
              </div>
              <blockquote cite={CHROME_WEB_STORE_URL}>
                <p lang={locale}>{review[locale]}</p>
              </blockquote>
              <figcaption>
                <span>{review.author}</span>
                <time dateTime={review.date}>{locale === "en" ? review.dateLabel : new Date(review.date).toLocaleDateString(copy.intl, { dateStyle: "medium", timeZone: "UTC" })}</time>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </aside>
  );
}
