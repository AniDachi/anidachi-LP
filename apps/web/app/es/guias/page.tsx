import { GuideDirectory, type GuideDirectoryGroup } from "@/components/guide-directory";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const title = "Guías para ver videos con amigos";
export const metadata = spanishMetadata("/guides", title, "Aprende a crear una sala, unirte por código y resolver problemas de reproducción, audio y video en Chrome.");

const GROUPS: GuideDirectoryGroup[] = [
	{
		heading: "Guías por plataforma",
		items: [
			{ href: "/es/netflix-watch-party", label: "Watch party de Netflix", text: "cómo ver Netflix con amigos a distancia, qué pasó con Netflix Party y qué hacer si no se sincroniza." },
			{ href: "/es/prime-video-watch-party", label: "Prime Video watch party", text: "qué pasó con la Watch Party de Amazon y cómo ver Prime Video juntos hoy, también con alquileres." },
			{ href: "/es/disney-plus-watch-party", label: "Disney Plus watch party", text: "el fin de GroupWatch y cómo ver Disney+ juntos, con o sin anuncios." },
			{ href: "/es/hulu-watch-party", label: "Hulu en Disney+", text: "cómo abrir los títulos de Hulu dentro de Disney+ y verlos en la misma sala." },
			{ href: "/es/hbo-max-watch-party", label: "Watch party de HBO Max", text: "SharePlay frente a AniDachi y cómo ver HBO Max juntos en cualquier plan." },
			{ href: "/es/crunchyroll-watch-party", label: "Crunchyroll party", text: "ver anime juntos, cada uno con su cuenta, incluso con el plan gratis." },
			{ href: "/es/youtube-watch-party", label: "YouTube watch party", text: "ver YouTube juntos y cuándo conviene Watch2Gether, Teleparty o Discord." },
			{ href: "/es/discord-watch-party", label: "Watch party en Discord", text: "usar Discord para hablar y AniDachi para sincronizar el video." },
		],
	},
	{
		heading: "Más guías",
		items: [
			{ href: "/es/como-transmitir-netflix-en-discord", label: "Cómo transmitir Netflix en Discord", text: "por qué la pantalla se ve negra y qué ajustes probar." },
			{ href: "/es/como-transmitir-crunchyroll-en-discord", label: "Cómo transmitir Crunchyroll en Discord", text: "compartir un episodio, qué hacer si se ve negro y qué pasa en el celular." },
			{ href: "/es/alternativas-a-watch2gether", label: "Alternativas a Watch2Gether para anime", text: "qué usar cuando Watch2Gether no abre Crunchyroll ni Netflix." },
			{ href: "/es/app-para-ver-peliculas-juntos", label: "App para ver películas con amigos", text: "en qué servicios funciona AniDachi y dónde abrir cada película o serie." },
		],
	},
	{
		heading: "Herramientas para elegir qué ver",
		items: [
			{ href: "/es/herramientas/calendario-crunchyroll", label: "Calendario Crunchyroll", text: "los episodios nuevos de la semana, con la hora en tu zona horaria." },
			{ href: "/es/herramientas/anime-aleatorio", label: "Ruleta de anime", text: "un anime al azar según el género y la duración que elijan." },
			{ href: "/es/herramientas/pelicula-aleatoria", label: "Ruleta de películas", text: "una película al azar para la noche de cine." },
			{ href: "/es/herramientas/pelicula-aleatoria-netflix", label: "Netflix Roulette", text: "una película original de Netflix al azar." },
			{ href: "/es/herramientas/pelicula-aleatoria-disney", label: "Ruleta de películas de Disney", text: "una película al azar de Disney." },
		],
	},
	{
		heading: "Antes de empezar",
		items: [
			{ href: "/es/extension", label: "Extensión de Chrome", text: "cómo instalar AniDachi y dónde están los controles del reproductor." },
			{ href: "/es/precios", label: "Precios", text: "qué incluye el plan Free y cuándo vale la pena Plus o Pro." },
		],
	},
];

export default function Page() {
  return (
    <MarketingArticle path="/es/guias" title={title} updated="2 de enero de 2027" locale="es">
      <h2>Cómo crear una sala o entrar con una invitación</h2>
      <p>Instalen la <Link href="/es/extension">extensión de Chrome</Link> en sus computadoras. Cada persona debe iniciar sesión en AniDachi y en la plataforma elegida. Abre el video y selecciona «Crear sala». Encontrarás el enlace y el código de invitación en el reproductor o en la pestaña «Sala» de la extensión.</p>
      <p>Abre el enlace de invitación en la computadora. Si te enviaron un código, <Link href="/room-code?lang=es">introdúcelo aquí</Link>. Escribe los seis dígitos, incluidos los ceros iniciales. Comparte la invitación solo con tu grupo.</p>
      <GuideDirectory groups={GROUPS.slice(0, 2)} />
      <h2>Llamadas, sonido y problemas de reproducción</h2>
      <p>Si la pantalla queda negra al compartir Netflix, consulta la <Link href="/es/como-transmitir-netflix-en-discord">guía de Netflix en Discord</Link>. Para anime, está la <Link href="/es/como-transmitir-crunchyroll-en-discord">guía de Crunchyroll en Discord</Link>. Si ya están en un canal de voz, pueden <Link href="/es/discord-watch-party">usar Discord y AniDachi a la vez</Link>.</p>
      <p>Si escuchas el audio dos veces, usa un solo chat de voz y auriculares. Si falta la cámara o el micrófono, revisa los permisos del navegador y del sistema operativo. Consulta los <Link href="/es/extension#using">controles del reproductor</Link> para elegir tus dispositivos.</p>
      <p>Si alguien no encuentra un episodio, comparen temporada, número, versión y acceso de cada cuenta. Abran el video por separado y vuelvan a usar la invitación. Si el problema continúa, <Link href="/contact">escríbenos</Link>. No envíes códigos de inicio de sesión ni enlaces privados de salas.</p>
      <GuideDirectory groups={GROUPS.slice(2)} />
    </MarketingArticle>
  );
}
