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
    fr: "C’est tout simple. Tu installes l’extension, tu crées un salon et tu envoies le lien. Mon copain et moi, on s’en sert toutes les semaines.",
    es: "Es muy fácil. Instalas la extensión, creas una sala y envías el enlace. Mi novio y yo la usamos todas las semanas.",
    de: "Einfach installieren, einen Raum erstellen und den Link verschicken, schon schaut ihr zusammen. Mein Freund und ich nutzen es jede Woche.",
    date: "2026-09-26",
    dateLabel: "Sep 26, 2026",
    quote:
      "Just install, create a room, send the link and you're watching together. Me and my friend use it every week.",
  },
  {
    author: "Gogi",
    fr: "Ma copine et moi, on s’en sert parce qu’on vit loin l’un de l’autre. J’adore pouvoir modifier la disposition directement à l’écran. Super appli !",
    es: "La uso con mi novia en nuestra relación a distancia. Me encanta poder cambiar el diseño en la propia pantalla. ¡Muy buena aplicación!",
    de: "Ich nutze es mit meiner Freundin in unserer Fernbeziehung. Toll, dass man das Layout direkt auf dem Bildschirm ändern kann. Coole App!",
    date: "2026-09-21",
    dateLabel: "Sep 21, 2026",
    quote:
      "Been using it with my long distance gf. Love the ability to change the layout directly on the screen. Cool app!",
  },
  {
    author: "Vladislav Krivosheev",
    fr: "Bravo pour le travail ! C’est vraiment pratique. Je ne savais même pas que ça existait. 5 étoiles !",
    es: "¡Muy buen trabajo! Es muy práctico. Ni siquiera sabía que existía algo así. ¡5 estrellas!",
    de: "Leute, super Arbeit! Das ist wirklich praktisch. Ich wusste gar nicht, dass es so etwas gibt. 5 Sterne!",
    date: "2026-09-26",
    dateLabel: "Sep 26, 2026",
    quote:
      "Guys, great job! It's really convenient - I didn't even know something like this existed. 5 stars!",
  },
];

export function StoreReviews({ title = "What our users say", locale = "en" }: { title?: string; locale?: SiteLanguage }) {
  const fr = locale === "fr";
  const es = locale === "es";
  const de = locale === "de";
  return (
    <aside id="reviews" className={styles.section} aria-labelledby="store-reviews-title">
      <div className={styles.container}>
        <header className={styles.header}>
          <h2 id="store-reviews-title">{title}</h2>
          <TrackedStoreLink placement="store_reviews" target="_blank" rel="noopener noreferrer">
            {fr ? "Avis du Chrome Web Store (traduits)" : es ? "Reseñas de Chrome Web Store (traducidas)" : de ? "Bewertungen im Chrome Web Store (übersetzt)" : "Chrome Web Store reviews"}
            <ArrowUpRight size={18} aria-hidden="true" />
          </TrackedStoreLink>
        </header>
        <div className={styles.reviews}>
          {reviews.map((review) => (
            <figure key={review.author} className={styles.review}>
              <div className={styles.stars} role="img" aria-label={fr ? "5 étoiles sur 5" : es ? "5 de 5 estrellas" : de ? "5 von 5 Sternen" : "5 out of 5 stars"}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                ))}
              </div>
              <blockquote cite={CHROME_WEB_STORE_URL}>
                <p lang={de || es || fr ? locale : "en"}>{de || es || fr ? review[locale] : review.quote}</p>
              </blockquote>
              <figcaption>
                <span>{review.author}</span>
                <time dateTime={review.date}>{de || es || fr ? new Date(review.date).toLocaleDateString(locale, { dateStyle: "medium", timeZone: "UTC" }) : review.dateLabel}</time>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </aside>
  );
}
