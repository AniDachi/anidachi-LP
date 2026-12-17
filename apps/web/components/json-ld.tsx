import { localizedPath } from "@/lib/hreflang";
import type { SiteLanguage } from "@/lib/locale/site";
import { getSeoSiteOrigin } from "@/lib/site-url";
import { CHROME_WEB_STORE_URL } from "@/lib/install-cta";
import { homePlatforms } from "@/lib/home-platforms";
import { publishedPricing } from "@/lib/pricing-tiers";
import { PRICING_FREE20_SUMMARY } from "@/lib/pricing-copy";
import { WATCH_PARTY_FEATURES } from "@/lib/product-facts";
import { PUBLIC_SOCIAL_LINKS } from "@/lib/public-social-links";

interface JsonLdProps {
  data: Record<string, unknown> | Record<string, unknown>[];
}

// Plain <script> tag ensures JSON-LD is in the initial HTML payload.
// Next.js <Script strategy="afterInteractive"> defers execution and Googlebot
// may discard structured data before it evaluates — blocking all rich results.
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function OrganizationJsonLd() {
  const siteUrl = getSeoSiteOrigin();
  const organizationId = `${siteUrl}/#organization`;
  const websiteId = `${siteUrl}/#website`;
  const sameAs = PUBLIC_SOCIAL_LINKS.map((link) => link.href);

  const data = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": organizationId,
      name: "AniDachi",
      url: siteUrl,
      logo: `${siteUrl}/Anidachi_logo.png`,
      sameAs,
      contactPoint: {
        "@type": "ContactPoint",
        email: "anidachi.app@gmail.com",
        contactType: "customer support",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": websiteId,
      name: "AniDachi",
      url: siteUrl,
      publisher: { "@id": organizationId },
      // No SearchAction: sitelinks search box is retired, and we have no real
      // site-search endpoint. Do not reintroduce a fake /watch/{term} template.
    },
  ];
  return <JsonLd data={data} />;
}

export function SoftwareApplicationJsonLd({locale = "en"}: {locale?: SiteLanguage} = {}) {
  const {plus, pro} = publishedPricing(locale).monthly;
  const pricingPath = localizedPath("/pricing", locale);
  const siteUrl = getSeoSiteOrigin();
  const data = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "AniDachi",
    applicationCategory: "EntertainmentApplication",
    operatingSystem: "Chrome, Web",
    inLanguage: locale,
    featureList: locale === "fr"
      ? [...homePlatforms.map(name => "Lecture synchronisée sur " + name), "Chat et réactions", "Appels audio et vidéo", "Invitations par lien", "Historique personnel"]
      : locale === "es"
      ? [...homePlatforms.map(name => "Reproducción sincronizada en " + name), "Chat y reacciones", "Llamadas de voz y video", "Invitaciones por enlace", "Historial personal"]
      : [...homePlatforms.map(name => `Synced watch parties on ${name}`), ...WATCH_PARTY_FEATURES],
    installUrl: CHROME_WEB_STORE_URL,
    description: locale === "fr"
      ? "Regarde des films et des séries avec tes amis en synchro, avec chat, réactions et appels. Free inclut 30 minutes par jour pour héberger un salon de 4 personnes maximum. L’enregistrement de l’historique nécessite Plus ou Pro et ton accord dans l’extension."
      : locale === "es"
      ? "Ve películas y series con amigos en sincronía, con chat, reacciones y llamadas. Free incluye 30 minutos al día para organizar salas de hasta 4 personas. Para guardar tu historial necesitas Plus o Pro y activar el guardado en la extensión."
      : `Join friends for free to watch movies, shows and videos together with live sync, chat, reactions, and calls. ${PRICING_FREE20_SUMMARY} Recording personal history requires your own Plus or Pro access and permission in the extension. Async catch-up is coming soon.`,
    url: locale === "en" ? siteUrl : siteUrl + localizedPath("/", locale),
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: plus.currency.toUpperCase(),
      lowPrice: "0",
      highPrice: (pro.unitAmount / 100).toFixed(2),
      offerCount: 3,
      offers: [
        {
          "@type": "Offer",
          name: "AniDachi Free",
          description: locale === "fr" ? "Rejoins tes amis gratuitement. Avec Free, héberge un salon de 4 personnes maximum pendant 30 minutes par jour." : locale === "es" ? "Unirse es gratis. Con Free puedes organizar salas de hasta cuatro personas durante 30 minutos al día." : "Join a Free, Plus, or Pro host for free. Free includes 30 host minutes per UTC day for up to 4 people. Recording personal history requires your own Plus or Pro access.",
          price: "0",
          priceCurrency: plus.currency.toUpperCase(),
          availability: "https://schema.org/InStock",
          url: `${siteUrl}/login`,
        },
        {
          "@type": "Offer",
          name: "AniDachi Plus",
          description: locale === "fr" ? "Abonnement mensuel Plus. La facturation annuelle est également proposée sur la page Tarifs." : locale === "es" ? "Suscripción mensual a Plus. También puedes elegir la facturación anual en Precios." : "Monthly Plus subscription. Yearly billing is also available; see pricing for the yearly total and billing terms.",
          price: (plus.unitAmount / 100).toFixed(2),
          priceCurrency: plus.currency.toUpperCase(),
          availability: "https://schema.org/InStock",
          url: `${siteUrl}${pricingPath}`,
        },
        {
          "@type": "Offer",
          name: "AniDachi Pro",
          description: locale === "fr" ? "Abonnement mensuel Pro. La facturation annuelle est également proposée sur la page Tarifs." : locale === "es" ? "Suscripción mensual a Pro. También puedes elegir la facturación anual en Precios." : "Monthly Pro subscription. Yearly billing is also available; see pricing for the yearly total and billing terms.",
          price: (pro.unitAmount / 100).toFixed(2),
          priceCurrency: plus.currency.toUpperCase(),
          availability: "https://schema.org/InStock",
          url: `${siteUrl}${pricingPath}`,
        },
      ],
    },
  };
  return <JsonLd data={data} />;
}

export function FAQPageJsonLd({
  questions,
}: {
  questions: { question: string; answer: string }[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((q) => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: q.answer,
      },
    })),
  };
  return <JsonLd data={data} />;
}

export function HowToJsonLd({
  name,
  description,
  steps,
}: {
  name: string;
  description: string;
  steps: { name: string; text: string }[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name,
    description,
    step: steps.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
  };
  return <JsonLd data={data} />;
}

export function BreadcrumbJsonLd({
  items,
}: {
  items: { name: string; url: string }[];
}) {
  const siteUrl = getSeoSiteOrigin();
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${siteUrl}${item.url}`,
    })),
  };
  return <JsonLd data={data} />;
}

export function ArticleJsonLd({
  title,
  description,
  url,
  datePublished,
  dateModified,
  image,
  inLanguage,
}: {
  title: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified: string;
  /** Absolute URLs preferred (e.g. MAL CDN poster). Helps Article/carousel eligibility in Search. */
  image?: string | string[];
  /** BCP 47 language of the article, set on localized pages (e.g. "de"). */
  inLanguage?: string;
}) {
  const siteUrl = getSeoSiteOrigin();
  const images =
    image == null
      ? undefined
      : Array.isArray(image)
        ? image
        : [image];

  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url: url.startsWith("http") ? url : `${siteUrl}${url}`,
    datePublished,
    dateModified,
    ...(images?.length ? { image: images } : {}),
    ...(inLanguage ? { inLanguage } : {}),
    author: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "AniDachi",
      url: `${siteUrl}/about`,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "AniDachi",
      url: `${siteUrl}/about`,
      logo: { "@type": "ImageObject", url: `${siteUrl}/Anidachi_logo.png` },
    },
  };
  return <JsonLd data={data} />;
}


interface MediaSchemaProps {
  type: "TVSeries" | "Movie";
  name: string;
  alternateName?: string;
  description: string;
  genres: string[];
  numberOfEpisodes?: number | null;
  image?: string | null;
  ratingValue?: number | null;
  ratingCount?: number | null;
  url: string;
  /** MAL URL for sameAs — improves Knowledge Graph entity resolution. */
  sameAs?: string | null;
  /** Language of the original work — "ja" for Japanese-origin anime. */
  inLanguage?: string | null;
}

function MediaJsonLd({
  type,
  name,
  alternateName,
  description,
  genres,
  numberOfEpisodes,
  image,
  ratingValue,
  ratingCount,
  url,
  sameAs,
  inLanguage,
}: MediaSchemaProps) {
  const siteUrl = getSeoSiteOrigin();
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": type,
    name,
    description,
    url: url.startsWith("http") ? url : `${siteUrl}${url}`,
    genre: genres,
  };
  if (alternateName) data.alternateName = alternateName;
  if (numberOfEpisodes != null && numberOfEpisodes > 0) data.numberOfEpisodes = numberOfEpisodes;
  if (image) data.image = image;
  if (sameAs) data.sameAs = sameAs;
  if (inLanguage) data.inLanguage = inLanguage;
  if (ratingValue != null && ratingValue > 0 && ratingCount != null && ratingCount > 0) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Math.round(ratingValue * 10) / 10,
      ratingCount,
      bestRating: 10,
      worstRating: 1,
    };
  }
  return <JsonLd data={data} />;
}

export function TvSeriesJsonLd(props: Omit<MediaSchemaProps, "type">) {
  return <MediaJsonLd type="TVSeries" {...props} />;
}

export function MovieJsonLd(props: Omit<MediaSchemaProps, "type">) {
  return <MediaJsonLd type="Movie" {...props} />;
}

export function ItemListJsonLd({
  name,
  items,
}: {
  name: string;
  items: { name: string; url: string; position: number }[];
}) {
  const siteUrl = getSeoSiteOrigin();
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((it) => ({
      "@type": "ListItem",
      position: it.position,
      name: it.name,
      item: it.url.startsWith("http") ? it.url : `${siteUrl}${it.url}`,
    })),
  };
  return <JsonLd data={data} />;
}
