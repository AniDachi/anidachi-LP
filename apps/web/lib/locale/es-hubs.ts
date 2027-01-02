import { getPlanPolicy } from "@anidachi/protocol";
import { esScreenQuestion } from "./es-home";
import type { LandingBlock, LandingLocale, LandingPage } from "./landing";

/**
 * Spanish platform hubs, the Netflix on Discord guide and the app directory, on the same blocks as
 * the Brazilian pages. Targets: lib/seo-onpage/targets.ts. Keyword Planner exact, Spanish, Spain +
 * Mexico, Argentina, Chile, Colombia and Peru, 17 Dec 2026. Facts come from the English partner of
 * each page (checked 30 Nov and 1 Dec 2026); the Teleparty price was checked again on 17 Dec 2026.
 * "netflix party" stays out of titles and H1s (ANI-37).
 */
const FREE_ROOM = getPlanPolicy("free").maxParticipants;
const PLUS_ROOM = getPlanPolicy("plus").maxParticipants;
const PRO_ROOM = getPlanPolicy("pro").maxParticipants;

const install = {
	name: "Instala AniDachi",
	text: "Añade la extensión a Chrome en tu computadora e inicia sesión en AniDachi. Tus amigos hacen lo mismo.",
};
const createRoom = {
	name: "Crea la sala",
	text: "Haz clic en la cápsula de AniDachi, arriba a la derecha del reproductor, y elige Crear sala.",
};
const invite = (title: string) => ({
	name: "Envía la invitación",
	text: `Comparte el enlace o el código de seis dígitos. Tus amigos entran gratis, abren ${title} en su propia cuenta y lo ven sincronizado contigo.`,
});

const TELEPARTY_SUPPORT = { href: "https://www.teleparty.com/support", label: "preguntas frecuentes de Teleparty" };
const DISCORD_GUIDE = "/es/como-transmitir-netflix-en-discord";
const CRUNCHYROLL_DISCORD_GUIDE = "/es/como-transmitir-crunchyroll-en-discord";
const CHECKED = "entre el 30 de noviembre y el 17 de diciembre de 2026";

const discordScreen = "Suele verse negra (video con DRM)";
const hostQuestion = {
	question: "¿Quién controla la reproducción?",
	answer:
		"El anfitrión. Cuando reproduce, pausa o adelanta, el video hace lo mismo para toda la sala. Los invitados pueden pedir una pausa por el chat o la llamada.",
};
const roomGrid = [
	{ title: "Cada uno en su cuenta", body: "Nadie recibe una copia de la pantalla de otra persona. Cada reproductor muestra el video original." },
	{ title: "Llamadas incluidas", body: "El chat, las reacciones, la voz y el video están junto al reproductor, sin pagar un plan extra." },
	{ title: "Tus amigos entran gratis", body: "El plan del anfitrión decide cuántas personas caben en la sala." },
];

export const esLanding: LandingLocale = {
	locale: "es",
	home: "Inicio",
	faqLabel: "Preguntas frecuentes",
	date: "2026-12-17",
	modified: "2026-12-26",
	rooms: `Hasta ${FREE_ROOM} (Free), ${PLUS_ROOM} (Plus) o ${PRO_ROOM} (Pro)`,
	free: `Free: 30 minutos al día para hasta ${FREE_ROOM} personas; Plus y Pro sin límite diario`,
	price: {
		id: "price",
		heading: "¿AniDachi es gratis?",
		toc: "¿Es gratis?",
		paras: [
			"Sí, para empezar. Con el plan Free puedes crear salas para hasta {FREE_ROOM} personas, contándote a ti, y ver videos en grupo 30 minutos al día. Tus invitados entran gratis. Con Plus o Pro no hay límite diario. [Comparar los planes](/es/precios).",
		],
	},
	phone: {
		id: "phone",
		heading: "¿Funciona en el celular o en la TV?",
		toc: "Celular o TV",
		paras: [
			"Con AniDachi, no. Funciona en Chrome para computadora y no tiene app para celulares ni televisores. Si alguien recibe la invitación en el móvil, puede abrir el mismo enlace en su computadora.",
		],
	},
	// Each page answers its own questions, as the English hubs do.
	faq: [],
	more: {
		heading: "Más formas de ver juntos",
		intro:
			"AniDachi también funciona con Prime Video, Disney+, HBO Max y YouTube. Si es tu primera vez, empieza por cómo [hacer una watch party a distancia](/es).",
	},
	links: [
		{ href: "/es/netflix-watch-party", label: "Watch party de Netflix" },
		{ href: "/es/crunchyroll-watch-party", label: "Crunchyroll party" },
		{ href: "/es/youtube-watch-party", label: "YouTube watch party" },
		{ href: "/es/prime-video-watch-party", label: "Prime Video watch party" },
		{ href: "/es/disney-plus-watch-party", label: "Disney Plus watch party" },
		{ href: "/es/hbo-max-watch-party", label: "HBO Max party" },
		{ href: "/es/hulu-watch-party", label: "Hulu watch party" },
		{ href: DISCORD_GUIDE, label: "Cómo transmitir Netflix en Discord" },
		{ href: CRUNCHYROLL_DISCORD_GUIDE, label: "Cómo transmitir Crunchyroll en Discord" },
		{ href: "/es/app-para-ver-peliculas-juntos", label: "App para ver películas con amigos" },
		{ href: "/es/discord-watch-party", label: "Ver películas en Discord" },
		{ href: "/es/alternativas-a-watch2gether", label: "Watch2Gether y sus alternativas" },
		{ href: "/es/herramientas/calendario-crunchyroll", label: "Calendario Crunchyroll" },
	],
	huluLabel: "Hulu en Disney+",
	sources: (checked) => `Fuentes, consultadas ${checked}:`,
	disclaimer: (names) => `AniDachi no está afiliado a ${names}.`,
	affiliates: (name) => `${name} ni a Teleparty`,
};

const discordBlock = (service: string, guide = `[cómo transmitir Netflix en Discord](${DISCORD_GUIDE})`): LandingBlock => ({
	id: "discord",
	heading: `${service} en Discord`,
	toc: `${service} en Discord`,
	paras: [
		`Si compartes ${service} en una llamada de Discord, tus amigos suelen ver una pantalla negra aunque oigan el sonido. La causa es el DRM que protege el video. Pueden seguir en Discord para hablar y reproducir el título cada uno en su cuenta, sincronizado con AniDachi.`,
		`Los pasos y las posibles soluciones están en ${guide}.`,
	],
});

export const esPages = {
	netflix: {
		en: "/netflix-watch-party",
		name: "Netflix",
		title: "Watch Party de Netflix: ver Netflix con amigos a distancia",
		description:
			"Haz una watch party para ver Netflix con amigos en Chrome: cada uno en su cuenta, en sincronía, con chat y llamadas. Tus amigos entran gratis.",
		h1: "Watch Party de Netflix",
		heroLead: "Netflix no tiene botón de watch party. AniDachi lo añade, para ver Netflix con amigos a distancia.",
		cta: "Crear una watch party de Netflix",
		answer: {
			strong:
				"Netflix no tiene una watch party propia. Para ver Netflix con amigos a distancia, AniDachi sincroniza la película o el episodio en Chrome para computadora: cada persona lo ve en su propia cuenta de Netflix.",
			rest: "La sala tiene chat, reacciones y llamadas de voz y video. Tus amigos entran gratis.",
		},
		howto: {
			heading: "Cómo ver Netflix con amigos: paso a paso",
			toc: "Paso a paso",
			steps: [
				install,
				{
					name: "Abre el título en Netflix",
					text: "Entra en tu cuenta de Netflix y empieza la película o el episodio. En la barra de direcciones debe aparecer netflix.com/watch/ y un número.",
				},
				createRoom,
				invite("el mismo título"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "¿Netflix tiene watch party?",
				toc: "¿Netflix tiene watch party?",
				paras: [
					"No. El 30 de noviembre de 2026 revisamos el Centro de ayuda de Netflix y no mencionaba ninguna función para ver en grupo ni para sincronizar la reproducción. Hace falta una herramienta aparte, como AniDachi o Teleparty, o compartir la pantalla en una llamada.",
				],
			},
			{
				id: "with-friends",
				heading: "Ver Netflix a distancia con amigos",
				toc: "A distancia",
				paras: [
					"Cada persona abre el mismo título en su cuenta de Netflix, en Chrome para computadora. Una persona crea la sala y envía la invitación. A partir de ahí, todos los reproductores van por el mismo minuto.",
					"Pueden hablar en la llamada de la sala o seguir en la de Discord. Una sala Free admite hasta {FREE_ROOM} personas, contando al anfitrión. Si viven en husos horarios distintos, acuerden la hora y abran el título unos minutos antes.",
				],
			},
			{
				id: "account",
				heading: "¿Cada persona necesita una cuenta de Netflix?",
				toc: "¿Hace falta una cuenta?",
				paras: [
					"Sí. Las extensiones que sincronizan Netflix funcionan igual: el navegador de cada persona reproduce el título directamente desde Netflix. Esto vale tanto para AniDachi como para Teleparty.",
					"¿Y prestar la contraseña? El Centro de ayuda de Netflix dice que una cuenta es para las personas que viven en el mismo hogar. Los amigos que viven en otra casa necesitan la suya. La cuenta de AniDachi es otra cosa: tus invitados entran en la sala con una cuenta Free.",
				],
				grid: roomGrid,
			},
			{
				id: "not-working",
				heading: "¿La watch party de Netflix no funciona?",
				toc: "¿No funciona?",
				paras: ["Casi siempre alguien está en una página o un episodio diferente. Revisen esta lista antes de reinstalar nada."],
				bullets: [
					{ title: "Página equivocada", body: "AniDachi funciona en el reproductor, netflix.com/watch/. Si alguien está en la página de inicio o en la ficha del título, primero tiene que pulsar reproducir." },
					{ title: "Otro episodio", body: "Digan en voz alta la temporada y el episodio. El episodio 3 no se puede sincronizar con el 4." },
					{ title: "Catálogo de otro país", body: "Los títulos de Netflix cambian según el país. Si alguien no encuentra la película, elijan otra que todos puedan abrir." },
					{ title: "Perfil", body: "Un perfil infantil o con límite de edad puede ocultar el título. Cambien a un perfil que lo muestre." },
					{ title: "Navegador", body: "Usen Chrome en una computadora. AniDachi no funciona en Safari, en Firefox ni en las apps de Netflix." },
					{ title: "La cápsula no aparece", body: "Comprueba que la extensión esté activada en Chrome y vuelve a cargar la pestaña de Netflix." },
				],
			},
			{
				id: "netflix-party",
				heading: "¿Qué pasó con Netflix Party?",
				toc: "Netflix Party",
				paras: [
					"Netflix Party se llama Teleparty desde octubre de 2020, cuando empezó a funcionar con otros servicios. Nunca fue de Netflix: era una extensión de Chrome de otra empresa, con un chat al lado del reproductor. Su página en la Chrome Web Store todavía se titula \"Netflix Party is now Teleparty\".",
					"Hoy puedes hacer una Netflix party con Teleparty o con AniDachi. En las dos, cada persona ve Netflix en su cuenta y el video va sincronizado.",
				],
			},
			{
				id: "compare",
				heading: "¿AniDachi, Teleparty o Discord para Netflix?",
				toc: "Comparación",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "discord", label: "Pantalla en Discord" },
					],
					rows: [
						{ feature: "Dónde funciona", values: { anidachi: "Chrome en computadora", teleparty: "Navegador; apps para móvil", discord: "Llamada en computadora" } },
						{ feature: "Imagen de Netflix", values: { anidachi: "Reproductor de cada persona", teleparty: "Reproductor de cada persona", discord: discordScreen } },
						{ feature: "Llamadas de voz y video", values: { anidachi: "Incluidas en la sala", teleparty: "Solo con Premium", discord: "Sí, en la llamada" } },
						{ feature: "Personas por sesión", values: { anidachi: "{ROOMS}", teleparty: "Más de 1.000", discord: "Hasta 50 por transmisión Go Live" } },
						{ feature: "Precio para el anfitrión", values: { anidachi: "{FREE}", teleparty: "Gratis; Premium US$ 6.59 al mes", discord: "Gratis; Nitro para más calidad" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty para Netflix",
				toc: "Teleparty",
				paras: [
					"La versión gratis de Teleparty sincroniza Netflix y añade un chat de texto. Las llamadas de voz y video requieren Teleparty Premium: US$ 6.59 al mes o US$ 47.88 al año, según sus preguntas frecuentes del 17 de diciembre de 2026. Elige Teleparty si alguien va a usar el móvil o si son un grupo muy grande. Elige AniDachi si quieren verse y oírse sin pagar por las llamadas. Más detalles en [¿Teleparty es gratis y seguro? (en inglés)](/guides/is-teleparty-free).",
				],
			},
		],
		after: [discordBlock("Netflix")],
		ctaBand: {
			heading: "Vean juntos la próxima película de Netflix",
			body: "Abre la sala en la película o el episodio que eligieron y envía la invitación.",
		},
		faq: [
			{
				question: "¿Netflix Party todavía existe?",
				answer:
					"Con ese nombre, no. Netflix Party era una extensión de Chrome de otra empresa y se llama Teleparty desde 2020. Para hacer una Netflix party puedes usar Teleparty o AniDachi: cada persona ve el título en su cuenta de Netflix y la reproducción va sincronizada.",
			},
			{
				question: "¿Se puede hacer una watch party de Netflix en el celular?",
				answer:
					"Con AniDachi, no: funciona en Chrome para computadora. Teleparty tiene apps para Android y iOS, según su página de ayuda, si tu grupo necesita usar el móvil.",
			},
			{
				question: "¿Cuántas personas pueden entrar en una watch party de Netflix?",
				answer:
					`Hasta ${FREE_ROOM} personas con el anfitrión en el plan Free, ${PLUS_ROOM} en Plus y ${PRO_ROOM} en Pro. Tus amigos entran gratis. Pueden tener hasta cuatro cámaras encendidas a la vez.`,
			},
			{
				question: "¿Se puede ver Netflix juntos con videollamada?",
				answer:
					"Sí. Las salas de AniDachi incluyen llamadas de voz y video junto al reproductor sincronizado, así que se ven y se oyen mientras corre la película.",
			},
			{
				question: "¿Mis amigos pueden pausar la película?",
				answer:
					"En AniDachi, el anfitrión controla reproducir, pausar y adelantar para toda la sala. Tus amigos pueden pedir una pausa por el chat o la llamada, y el anfitrión pausa para todos.",
			},
			{
				question: "¿Todos necesitan Netflix para usar Teleparty?",
				answer:
					"Sí. Las preguntas frecuentes de Teleparty dicen que cada participante necesita acceso a una cuenta del servicio que usan en la fiesta, además de la extensión o la app de Teleparty. Con AniDachi pasa lo mismo.",
			},
			{
				question: "¿Por qué Netflix se ve negro al compartir pantalla?",
				answer:
					"Netflix protege su video contra la captura. Por eso, al compartir pantalla en Discord, Zoom o apps parecidas, los demás suelen ver un recuadro negro. Si cada persona usa su propio reproductor de Netflix, sincronizado, el problema no aparece.",
			},
			{
				question: "¿Dónde encuentro la extensión de Netflix Party?",
				answer:
					"Busca Teleparty en la Chrome Web Store: su ficha se titula «Netflix Party is now Teleparty». Hay extensiones con nombres parecidos de otros desarrolladores, así que comprueba que la ficha enlace a teleparty.com. AniDachi es una extensión distinta.",
			},
		],
		sources: [
			TELEPARTY_SUPPORT,
			{ href: "https://chromewebstore.google.com/detail/netflix-party-is-now-tele/oocalimimngaihdkbihfgmpkcpnmlaoa", label: "Teleparty en la Chrome Web Store" },
			{ href: "https://help.netflix.com/es/node/123277", label: "Centro de ayuda de Netflix: compartir la cuenta" },
		],
		checked: CHECKED,
		anchor: "Watch party de Netflix",
	},

	crunchyroll: {
		en: "/watch-crunchyroll-together",
		name: "Crunchyroll",
		title: "Crunchyroll Party: ver anime con amigos a distancia",
		description:
			"Haz una Crunchyroll party para ver anime con amigos en Chrome: en sincronía, cada uno en su cuenta, con chat y llamadas. Funciona con Free.",
		h1: "Crunchyroll Party",
		heroLead: "Ve anime con amigos en Chrome para computadora. AniDachi sincroniza el episodio y les da un lugar para comentarlo.",
		cta: "Crear una Crunchyroll party",
		answer: {
			strong:
				"Para hacer una Crunchyroll party en la computadora, usen AniDachi en Chrome: cada persona ve el episodio en su propia cuenta de Crunchyroll, en sincronía, con chat, reacciones y llamadas.",
			rest: "La opción propia de Crunchyroll es SharePlay, que solo funciona en iPhone, iPad y Apple TV durante una llamada de FaceTime.",
		},
		howto: {
			heading: "Cómo ver Crunchyroll con amigos: paso a paso",
			toc: "Paso a paso",
			steps: [
				install,
				{ name: "Abre el episodio en Crunchyroll", text: "Entra en tu cuenta y empieza el episodio. Acuerden antes la temporada y el número." },
				createRoom,
				invite("el mismo episodio"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "¿Crunchyroll tiene watch party?",
				toc: "¿Crunchyroll tiene watch party?",
				paras: [
					"En el navegador, no. Las apps de Crunchyroll para iPhone, iPad y Apple TV son compatibles con SharePlay en una llamada de FaceTime, así que todos necesitan un dispositivo de Apple y su propia suscripción. En la computadora hace falta una extensión de Chrome, como AniDachi.",
				],
			},
			{
				id: "crunchyroll-party",
				heading: "¿Qué pasó con la extensión Crunchyroll Party?",
				toc: "La extensión Crunchyroll Party",
				paras: [
					"Crunchyroll Party nunca fue un producto de Crunchyroll. Es el nombre que usaron varias extensiones no oficiales. La más conocida, con unos 10.000 usuarios, salió de la Chrome Web Store el 29 de marzo de 2025, y Chrome-Stats indica malware como motivo. Aún quedan extensiones más pequeñas con nombres parecidos, así que revisa quién las publica antes de instalarlas.",
					"AniDachi también sincroniza Crunchyroll y tiene chat. Además, las llamadas de voz y video están incluidas.",
				],
			},
			{
				id: "with-friends",
				heading: "Ver anime con amigos a distancia",
				toc: "Con amigos a distancia",
				paras: [
					"Todos abren el mismo episodio en su cuenta de Crunchyroll, en Chrome para computadora. Una persona crea la sala y envía la invitación. Si el anfitrión pausa para comentar una escena, se pausa para todos.",
					"Cada persona elige el audio y los subtítulos disponibles en su región. Si unos ven el anime doblado y otros con subtítulos, comparen la duración del episodio antes de empezar. Para saber qué sale esta semana, miren el [calendario Crunchyroll](/es/herramientas/calendario-crunchyroll).",
				],
			},
			{
				id: "compare",
				heading: "¿AniDachi, Teleparty, SharePlay o Discord para Crunchyroll?",
				toc: "Comparación",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "shareplay", label: "SharePlay" },
						{ id: "discord", label: "Pantalla en Discord" },
					],
					rows: [
						{ feature: "Dónde funciona", values: { anidachi: "Chrome en computadora", teleparty: "Extensión, solo con Premium", shareplay: "iPhone, iPad y Apple TV en FaceTime", discord: "Llamada en computadora" } },
						{ feature: "Imagen de Crunchyroll", values: { anidachi: "Reproductor de cada persona", teleparty: "Reproductor de cada persona", shareplay: "Reproductor de cada persona", discord: discordScreen } },
						{ feature: "Llamadas de voz y video", values: { anidachi: "Incluidas en la sala", teleparty: "Solo con Premium", shareplay: "En FaceTime", discord: "Sí, en la llamada" } },
						{ feature: "Precio para el anfitrión", values: { anidachi: "{FREE}", teleparty: "Premium US$ 6.59 al mes", shareplay: "La suscripción a Crunchyroll de cada uno", discord: "Gratis; Nitro para más calidad" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty para Crunchyroll",
				toc: "Teleparty",
				paras: [
					"Teleparty solo funciona con Crunchyroll si el anfitrión paga Teleparty Premium: US$ 6.59 al mes o US$ 47.88 al año, según sus preguntas frecuentes del 17 de diciembre de 2026. Los invitados entran gratis. AniDachi funciona con Crunchyroll en el plan Free y las llamadas están incluidas.",
				],
			},
			{
				id: "account",
				heading: "¿Cada persona necesita una suscripción a Crunchyroll?",
				toc: "¿Hace falta suscripción?",
				paras: [
					"Sí. AniDachi sincroniza reproductores separados y nadie recibe el video de otra persona. Cada amigo necesita su propio plan de Crunchyroll y que el episodio esté disponible en su país. El plan Fan, el más barato, es suficiente.",
				],
				grid: [{ title: "El plan Fan es suficiente", body: "No necesitan un plan superior de Crunchyroll para usar la sala." }, ...roomGrid.slice(1)],
			},
			{
				id: "not-working",
				heading: "¿La Crunchyroll party no se sincroniza?",
				toc: "Si no funciona",
				bullets: [
					{ title: "Otro episodio", body: "Comparen la temporada y el número. Una misma serie puede tener varias versiones en el catálogo." },
					{ title: "Doblaje y subtítulos", body: "Las versiones no siempre duran lo mismo. Si la escena no coincide, elijan todos la misma." },
					{ title: "Otro país", body: "El episodio puede faltar en el país de un amigo. Elijan uno que todos puedan abrir." },
					{ title: "Otra extensión", body: "Si tienen otra extensión de watch party, desactiven una y recarguen la pestaña de Crunchyroll." },
					{ title: "No aparece la cápsula", body: "Comprueba que AniDachi esté activada en Chrome y recarga la pestaña de Crunchyroll. AniDachi no funciona en las apps de Crunchyroll." },
				],
			},
		],
		after: [discordBlock("Crunchyroll", `[cómo transmitir Crunchyroll en Discord](${CRUNCHYROLL_DISCORD_GUIDE})`)],
		ctaBand: {
			heading: "Vean juntos el próximo episodio",
			body: "Abre la sala en el episodio que eligieron y envía la invitación.",
		},
		faq: [
			{
				question: "¿Necesito Teleparty Premium para ver Crunchyroll con amigos?",
				answer: "Solo si usas Teleparty, que pide el plan Premium para Crunchyroll. Con AniDachi puedes crear la sala en el plan Free y tus invitados entran gratis.",
			},
			{
				question: "¿Podemos ver el anime doblado o con subtítulos?",
				answer: "Sí. Cada persona elige el audio y los subtítulos que Crunchyroll ofrece en su región. Comprueben que todas las versiones duren lo mismo.",
			},
			{
				question: "¿Se puede usar SharePlay con Crunchyroll?",
				answer: "Sí, en dispositivos Apple. Inicia una llamada de FaceTime, abre la app de Crunchyroll en el iPhone, el iPad o el Apple TV y elige el episodio. Cada persona necesita su suscripción. SharePlay no funciona en Windows, en Android ni en el navegador.",
			},
			{
				question: "¿Pueden dos personas ver Crunchyroll con una sola cuenta?",
				answer: "Mejor no contar con eso para una watch party. La cuenta es para un solo hogar y Crunchyroll limita las pantallas simultáneas según el plan. Cada amigo abre el episodio en su propia cuenta.",
			},
			{
				question: "¿Se puede ver Crunchyroll con amigos gratis?",
				answer: "La parte de AniDachi, sí: Free incluye 30 minutos al día y tus invitados entran gratis. Pero cada persona necesita su suscripción a Crunchyroll para abrir el episodio.",
			},
			{
				question: "¿Por qué Teleparty no se sincroniza en Crunchyroll?",
				answer: "Primero comprueba que el anfitrión tenga Teleparty Premium, obligatorio para Crunchyroll. Después comparen el episodio que abrió cada uno, desactiven otras extensiones de streaming y recarguen la pestaña.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://www.crunchyroll.com/news/latest/2022/2/28/crunchyroll-ios-app-lets-you-watch-together-with-shareplay-support", label: "Crunchyroll News: compatibilidad con SharePlay" },
			TELEPARTY_SUPPORT,
			{ href: "https://chrome-stats.com/d/doiccohjdlfcjejcpoddcolekfgipkna", label: "Chrome-Stats: la extensión Crunchyroll Party retirada" },
		],
		checked: CHECKED,
		anchor: "Crunchyroll party",
	},

	youtube: {
		en: "/watch-youtube-together",
		name: "YouTube",
		title: "YouTube Watch Party: ver YouTube juntos con amigos",
		description:
			"Haz una YouTube watch party en Chrome: ver YouTube juntos con amigos, en sincronía, con chat y llamadas. Compara AniDachi, Watch2Gether y Teleparty.",
		h1: "YouTube Watch Party",
		heroLead: "Cada persona ve el video en su propia pestaña de YouTube. AniDachi sincroniza la reproducción, las pausas y los saltos, y les da chat y llamadas.",
		cta: "Crear una YouTube party",
		answer: {
			strong:
				"Para hacer una YouTube watch party, instala AniDachi en Chrome para computadora, abre un video en youtube.com/watch, haz clic en Crear sala y envía la invitación. Tus amigos entran gratis y ven el video en su propio reproductor, sincronizado contigo.",
			rest: "Si nadie quiere instalar nada, una web como Watch2Gether también sirve para ver YouTube juntos (YouTube together) desde el navegador.",
		},
		howto: {
			heading: "Cómo ver YouTube juntos: paso a paso",
			toc: "Paso a paso",
			steps: [
				install,
				{ name: "Abre el video en YouTube", text: "Usa la página completa del video, con youtube.com/watch en la dirección. Los Shorts, los videos insertados en otras webs y la página de inicio no funcionan." },
				createRoom,
				invite("el mismo video"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "¿YouTube tiene watch party?",
				toc: "¿YouTube tiene watch party?",
				paras: [
					"Solo en dispositivos de Apple. En iPhone y iPad, YouTube es compatible con SharePlay durante una llamada de FaceTime, y quien la inicia necesita YouTube Premium. En la computadora no hay un botón para ver videos normales en grupo, así que se usa una extensión como AniDachi o Teleparty, o una web como Watch2Gether.",
				],
			},
			{
				id: "with-friends",
				heading: "Ver YouTube con amigos online",
				toc: "Con amigos online",
				paras: [
					"Todos abren el mismo video en youtube.com/watch, en Chrome para computadora. Una persona crea la sala y envía el enlace o el código de seis dígitos; los demás entran gratis. El anfitrión controla la reproducción: si pausa para comentar algo, se pausa para todos. Mientras tanto pueden escribir en el chat, mandar reacciones o hablar con voz y video.",
					"Funciona para un videoclip, un documental largo, una clase o una lista de videos que quieren comentar. Cuando cambien de video, el anfitrión abre el siguiente y el resto lo sigue en la misma sala.",
				],
			},
			{
				id: "watch2gether",
				heading: "Watch2Gether o AniDachi para ver YouTube juntos",
				toc: "Watch2Gether o AniDachi",
				paras: [
					"Los dos sincronizan videos de YouTube. Watch2Gether es más cómodo si alguien no quiere instalar nada: la sala se abre en el navegador, sin cuenta, y trae webcam y voz. La versión gratis muestra anuncios de Watch2Gether, y su web avisa de que con el plan de pago pueden seguir saliendo los anuncios de YouTube. Revisamos sus páginas el 19 de noviembre de 2026.",
					"AniDachi es mejor si todos usan Chrome en la computadora. Cada persona ve YouTube en su propia pestaña y con su cuenta, así que conserva sus ajustes y su YouTube Premium. Con la misma extensión pueden hacer una [watch party de Netflix](/es/netflix-watch-party) o una [Crunchyroll party](/es/crunchyroll-watch-party).",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Watch2Gether y Teleparty para YouTube",
				toc: "Comparación",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "w2g", label: "Watch2Gether" },
						{ id: "teleparty", label: "Teleparty" },
					],
					rows: [
						{ feature: "Dónde funciona", values: { anidachi: "Chrome en computadora", w2g: "Navegador, sin instalar nada", teleparty: "Extensión para computadora" } },
						{ feature: "Cuenta y YouTube Premium", values: { anidachi: "La de cada persona", w2g: "Reproductor dentro de la sala", teleparty: "La de cada persona" } },
						{ feature: "Llamadas de voz y video", values: { anidachi: "Incluidas en la sala", w2g: "Webcam y voz incluidas", teleparty: "Solo con Premium" } },
						{ feature: "Precio para el anfitrión", values: { anidachi: "{FREE}", w2g: "Gratis con anuncios; planes de pago", teleparty: "Gratis; Premium US$ 6.59 al mes" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty en YouTube",
				toc: "Teleparty",
				paras: [
					"Teleparty, que empezó como Netflix Party, funciona con YouTube también en su versión gratis: sincroniza el video y tiene chat de texto. Las llamadas de voz y video piden Teleparty Premium, que cuesta US$ 6.59 al mes o US$ 47.88 al año según sus preguntas frecuentes del 17 de diciembre de 2026. Elige Teleparty para grupos muy grandes que solo escriben. Elige AniDachi si quieren verse y oírse sin pagar por las llamadas.",
				],
			},
			{
				id: "extension",
				heading: "¿Hay una extensión para hacer watch party en YouTube?",
				toc: "Extensión para YouTube",
				paras: [
					"Sí. AniDachi es una extensión de la Chrome Web Store que sincroniza las páginas completas de YouTube y también Netflix, Crunchyroll, Prime Video, Disney+, Hulu en Disney+ y HBO Max. Teleparty es otra extensión conocida. En la tienda también hay extensiones pequeñas con nombres como «YouTube Watch Party»; antes de instalar una, mira quién la publica, cuántos usuarios tiene y qué permisos pide.",
				],
			},
			{
				id: "account",
				heading: "¿Hace falta una cuenta de YouTube o YouTube Premium?",
				toc: "¿Hace falta cuenta?",
				paras: [
					"No es obligatorio. La mayoría de los videos públicos se reproducen sin iniciar sesión. AniDachi no retransmite el video, así que cada persona abre la página del video en su propia pestaña. Si inician sesión, cada uno conserva sus ajustes, y quien tiene YouTube Premium sigue viendo sin anuncios.",
				],
				grid: [{ title: "Tu cuenta, tus ajustes", body: "Cada persona ve YouTube con su cuenta, sus subtítulos y su calidad. YouTube Premium sigue funcionando." }, ...roomGrid.slice(1)],
			},
			{
				id: "not-working",
				heading: "Si la YouTube party no se sincroniza",
				toc: "Si no funciona",
				bullets: [
					{ title: "La página", body: "Comprueba que la dirección empiece por youtube.com/watch. Los Shorts y los videos insertados en otras webs no se sincronizan." },
					{ title: "El video", body: "Compara el identificador del video en la dirección. Puede ser otro video con un título parecido." },
					{ title: "Restricciones", body: "Mira si el video tiene restricción de edad, es privado o solo se puede ver en algunos países." },
					{ title: "Anuncios", body: "Si a alguien le sale un anuncio, esperen a que termine. Después la reproducción vuelve a sincronizarse." },
					{ title: "El navegador", body: "Usa Chrome en la computadora, con la extensión activada y la sesión de AniDachi iniciada." },
				],
			},
		],
		after: [
			{
				id: "discord",
				heading: "Ver YouTube juntos en Discord",
				toc: "YouTube en Discord",
				paras: [
					"Discord tiene la actividad Watch Together para ver YouTube en grupo dentro de una llamada. Es la forma más rápida si solo van a ver videos de YouTube, pero no usa tu cuenta de YouTube, así que salen anuncios aunque tengas Premium.",
					"Si prefieren que cada uno vea con su cuenta, usen Discord solo para hablar y sincronicen el video con AniDachi. Si al compartir Netflix tus amigos ven negro, mira [cómo transmitir Netflix en Discord](/es/como-transmitir-netflix-en-discord).",
				],
			},
		],
		ctaBand: {
			heading: "Vean juntos su próximo video de YouTube",
			body: "Abre el video, crea la sala y envía la invitación.",
		},
		faq: [
			{
				question: "¿Qué videos de YouTube puedo ver con mis amigos?",
				answer: "Los videos normales que se abren en una página youtube.com/watch. AniDachi no funciona con Shorts, con videos insertados en otras webs ni con la página de inicio.",
			},
			{
				question: "¿Se puede ver YouTube juntos sin instalar nada?",
				answer: "Sí, con una web como Watch2Gether, que funciona en el navegador. AniDachi necesita la extensión en Chrome para computadora, pero cada persona ve YouTube con su propia cuenta.",
			},
			{
				question: "¿Necesito YouTube Premium?",
				answer: "No. Los videos normales se ven sin Premium, cada uno en su reproductor. Si alguien tiene Premium, sigue viendo sin anuncios.",
			},
			{
				question: "¿Se guarda mi historial de YouTube al unirme?",
				answer: "Unirte a una sala no activa el historial de YouTube. Para guardar tu progreso en AniDachi necesitas Plus o Pro, el guardado de historial y la opción de YouTube.",
			},
			{
				question: "¿Cuál es la mejor app para ver YouTube con amigos?",
				answer: "Depende del grupo. En Chrome para computadora, AniDachi sincroniza el video en la cuenta de cada persona, con llamadas incluidas. Para no instalar nada, Watch2Gether se abre en el navegador. En iPhone y iPad, YouTube admite SharePlay, y quien inicia la sesión necesita YouTube Premium.",
			},
			{
				question: "¿Teleparty funciona con YouTube?",
				answer: "Sí. La versión gratis sincroniza el video y añade un chat de texto. Las llamadas de voz y video piden Teleparty Premium. En AniDachi vienen incluidas en todas las salas.",
			},
			hostQuestion,
		],
		sources: [
			TELEPARTY_SUPPORT,
			{ href: "https://w2g.tv", label: "Watch2Gether" },
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ", label: "Discord: preguntas frecuentes de Watch Together (en inglés)" },
		],
		checked: "entre el 19 de noviembre y el 17 de diciembre de 2026",
		anchor: "YouTube watch party",
		worksOn: ["YouTube", "Netflix", "Crunchyroll", "Prime Video", "Disney+"],
		notAffiliated: "YouTube, Watch2Gether ni Teleparty",
	},

	"prime-video": {
		en: "/prime-video-watch-party",
		name: "Prime Video",
		title: "Prime Video Watch Party: ver Amazon Prime con amigos",
		description:
			"La Amazon Prime Watch Party ya no existe. Así se hace hoy una Prime Video watch party en Chrome, cada uno con su cuenta, con chat y llamadas.",
		h1: "Prime Video Watch Party",
		heroLead: "Amazon quitó la Watch Party de Prime Video en 2024. Con AniDachi pueden volver a ver Prime Video juntos, en Chrome.",
		cta: "Crear una Prime Video watch party",
		answer: {
			strong:
				"Amazon quitó su Watch Party de Prime Video en 2024. Para hacer hoy una Prime Video watch party se usa una extensión como AniDachi: cada persona reproduce la película en su propia cuenta y la reproducción se mantiene sincronizada.",
			rest: "En la sala tienen chat, reacciones y llamadas de voz y video. Tus amigos entran gratis.",
		},
		howto: {
			heading: "Cómo ver Prime Video con amigos: paso a paso",
			toc: "Paso a paso",
			steps: [
				install,
				{ name: "Abre el título en primevideo.com", text: "Inicia sesión en Prime Video desde primevideo.com en Chrome y empieza la película o el episodio. En las series, comprueben la temporada y el episodio; en las películas, la duración." },
				createRoom,
				invite("el mismo título"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "¿Todavía existe la Watch Party de Amazon Prime?",
				toc: "La Watch Party de Amazon",
				paras: [
					"No. Con la Watch Party, quien tenía Prime podía empezar un título con sus amigos y chatear al mismo tiempo. Amazon la cerró en 2024 sin anunciarlo: según la prensa de entonces, desapareció el 2 de abril de 2024, junto con sus páginas de ayuda. No ha vuelto.",
					"Unos meses antes, Disney+ también había quitado su GroupWatch. Por eso hoy hace falta una herramienta de otra empresa.",
				],
			},
			{
				id: "compare",
				heading: "¿AniDachi, Teleparty o Discord para Prime Video?",
				toc: "Comparación",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "own", label: "Watch Party de Amazon" },
						{ id: "discord", label: "Pantalla en Discord" },
					],
					rows: [
						{ feature: "Disponible hoy", values: { anidachi: "yes", teleparty: "yes", own: "No (se quitó en 2024)", discord: "yes" } },
						{ feature: "Imagen de Prime Video", values: { anidachi: "El reproductor de cada uno", teleparty: "El reproductor de cada uno", own: "El reproductor de cada uno, hasta el cierre", discord: discordScreen } },
						{ feature: "Llamadas de voz y video", values: { anidachi: "Incluidas en la sala", teleparty: "Solo con Premium", own: "no", discord: "Sí, en la llamada" } },
						{ feature: "Personas", values: { anidachi: "{ROOMS}", teleparty: "Más de 1.000", own: "Hasta 100, hasta el cierre", discord: "Hasta 50 por transmisión Go Live" } },
						{ feature: "Precio para el anfitrión", values: { anidachi: "{FREE}", teleparty: "Gratis; Premium US$ 6.59 al mes", own: "Venía con Prime", discord: "Gratis; Nitro para más calidad" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty en Prime Video",
				toc: "Teleparty",
				paras: [
					"Teleparty, que antes se llamaba Netflix Party, también sincroniza Prime Video en su versión gratis y tiene chat de texto. Las llamadas de voz y video piden Teleparty Premium: US$ 6.59 al mes o US$ 47.88 al año, según sus preguntas frecuentes del 17 de diciembre de 2026.",
					"Teleparty va mejor si alguien mira desde el celular o si son muchísimas personas. AniDachi va mejor si quieren verse y oírse sin pagar más. Configuración y problemas comunes: [Teleparty en Prime Video (en inglés)](/guides/teleparty-prime-video).",
				],
			},
			{
				id: "options",
				heading: "Qué pueden usar hoy",
				toc: "Las opciones",
				grid: [
					{ title: "Una extensión", body: "AniDachi mantiene sincronizados los reproductores de todos y suma chat y llamadas." },
					{ title: "Cuenta regresiva", body: "Todos abren el mismo título y le dan a reproducir a la de tres. Es gratis y sirve en la tele, pero en cada pausa hay que volver a contar." },
					{ title: "Compartir pantalla", body: "Una persona comparte su pantalla en una llamada. Con Prime Video la imagen suele verse negra por el DRM." },
				],
			},
			{
				id: "account",
				heading: "¿Cada persona necesita su cuenta de Prime?",
				toc: "¿Hace falta cuenta?",
				paras: [
					"Cada persona tiene que poder abrir el mismo título en Prime Video. AniDachi conecta reproductores separados y no le envía el video a nadie.",
					"Compartir una cuenta de Amazon ayuda solo en parte. Según las reglas de uso de Prime Video, se pueden ver hasta tres transmisiones a la vez, pero el mismo video solo en dos dispositivos. Dos personas pueden usar una cuenta; la tercera necesita la suya.",
				],
			},
			{
				id: "rentals",
				heading: "Alquileres, canales y anuncios",
				toc: "Alquileres y canales",
				paras: [
					"AniDachi funciona en primevideo.com, también con películas alquiladas o compradas, canales y eventos en directo. Un alquiler solo vale para la cuenta que lo pagó, así que cada persona alquila la película para sí. Para un canal hace falta la suscripción a ese canal.",
					"Los anuncios no los separan: cuando terminan, la sala vuelve a quedar sincronizada.",
				],
			},
			{
				id: "not-working",
				heading: "¿La Prime Video watch party no funciona?",
				toc: "Si no funciona",
				bullets: [
					{ title: "Página equivocada", body: "Abre Prime Video en primevideo.com, no en la tienda de Amazon. Inicia sesión y vuelve a hacer clic en el enlace de invitación." },
					{ title: "Otra versión", body: "Algunas películas aparecen varias veces. Comparen el año, la duración y el idioma con el anfitrión." },
					{ title: "Otro país", body: "El catálogo cambia según el país. Antes de la noche de cine, comprueben que todos pueden abrir el título." },
					{ title: "No aparece la cápsula", body: "Revisa que AniDachi esté activado en Chrome y recarga la pestaña. AniDachi no funciona en Firefox, Safari ni en las apps de Prime Video." },
				],
			},
		],
		after: [discordBlock("Prime Video")],
		ctaBand: {
			heading: "Vean juntos su próxima película de Prime Video",
			body: "Abre la película, crea la sala y envía el enlace a tus amigos.",
		},
		faq: [
			{
				question: "¿Sigue existiendo la Watch Party de Amazon Prime?",
				answer: "No. Amazon la quitó de Prime Video en 2024 sin un anuncio oficial. Hoy, para una watch party de Prime Video se usa una extensión como AniDachi o Teleparty.",
			},
			{
				question: "¿Funciona con películas alquiladas?",
				answer: "Sí, y también con las compradas. Pero cada persona tiene que alquilar o comprar la película en su propia cuenta.",
			},
			{
				question: "¿Funciona con anuncios?",
				answer: "Sí. Los anuncios pueden empezar en momentos distintos para cada persona. Cuando terminan, AniDachi vuelve a sincronizar la película o el episodio.",
			},
			{
				question: "¿Puede un grupo compartir una sola cuenta de Amazon?",
				answer: "Entre dos personas, sí. Prime Video permite hasta tres reproducciones a la vez por cuenta, pero el mismo título solo en dos dispositivos. La tercera persona necesita su propia cuenta.",
			},
			{
				question: "¿Se puede transmitir Prime Video en Discord?",
				answer: "Puedes compartir la pantalla, pero tus amigos suelen verla negra porque el video está protegido con DRM. Usen Discord para hablar y abran el título cada uno en su cuenta.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://www.howtogeek.com/prime-video-watch-party-shutdown/", label: "How-To Geek: Prime Video quita la Watch Party (en inglés)" },
			{ href: "https://www.primevideo.com/help?nodeId=G202095500", label: "Reglas de uso de Prime Video" },
			TELEPARTY_SUPPORT,
		],
		checked: CHECKED,
		anchor: "Prime Video watch party",
	},

	"disney-plus": {
		en: "/disney-plus-watch-party",
		name: "Disney+",
		title: "Disney Plus Watch Party: ver Disney+ con amigos",
		description:
			"El GroupWatch de Disney+ terminó en 2023. Haz hoy una Disney Plus watch party en Chrome: cada uno en su cuenta, en sincronía, con chat y llamadas.",
		h1: "Disney Plus Watch Party",
		heroLead: "Disney+ quitó GroupWatch en 2023. Con AniDachi pueden volver a ver Disney+ juntos, en Chrome para computadora.",
		cta: "Crear una Disney Plus watch party",
		answer: {
			strong:
				"Disney+ quitó GroupWatch en 2023. Para hacer hoy una Disney Plus watch party, AniDachi sincroniza la película o el episodio en Chrome para computadora, y cada persona lo ve en su propia cuenta.",
			rest: "La sala sigue sincronizada durante los anuncios y tiene chat, reacciones y llamadas de voz y video.",
		},
		howto: {
			heading: "Cómo ver Disney+ con amigos: paso a paso",
			toc: "Paso a paso",
			steps: [
				install,
				{ name: "Abre el título en Disney+", text: "Inicia sesión en disneyplus.com y elige una película o un episodio que todos puedan ver." },
				createRoom,
				invite("el mismo título"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "¿Qué pasó con GroupWatch de Disney+?",
				toc: "GroupWatch",
				paras: [
					"Disney+ quitó GroupWatch el 18 de septiembre de 2023, en todos los países. La función llegó en 2020 y dejaba que hasta siete personas empezaran un título juntas y mandaran reacciones. Disney no dio un motivo público y GroupWatch no ha vuelto.",
					"AniDachi sincroniza los reproductores como lo hacía GroupWatch. Las salas además tienen chat de texto y llamadas de voz y video, y pueden entrar amigos con planes con anuncios.",
				],
			},
			{
				id: "with-friends",
				heading: "Cómo ver Disney+ con amigos online",
				toc: "Con amigos online",
				paras: [
					"Cada persona abre Disney+ en su propia pestaña de Chrome, con su cuenta, y AniDachi mantiene los reproductores en el mismo punto. Nadie ve una copia comprimida de la pantalla de otro. Cuando el anfitrión pausa o retrocede, el reproductor de todos lo sigue.",
				],
			},
			{
				id: "compare",
				heading: "¿AniDachi, Teleparty o Discord para Disney+?",
				toc: "Comparación",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "own", label: "GroupWatch de Disney+" },
						{ id: "discord", label: "Pantalla en Discord" },
					],
					rows: [
						{ feature: "Disponible hoy", values: { anidachi: "yes", teleparty: "yes", own: "No (se quitó el 18/9/2023)", discord: "yes" } },
						{ feature: "Imagen de Disney+", values: { anidachi: "El reproductor de cada uno", teleparty: "El reproductor de cada uno", own: "El reproductor de cada uno, hasta el cierre", discord: discordScreen } },
						{ feature: "Llamadas de voz y video", values: { anidachi: "Incluidas en la sala", teleparty: "Solo con Premium", own: "no", discord: "Sí, en la llamada" } },
						{ feature: "Personas", values: { anidachi: "{ROOMS}", teleparty: "Más de 1.000", own: "Hasta 7, hasta el cierre", discord: "Hasta 50 por transmisión Go Live" } },
						{ feature: "Precio para el anfitrión", values: { anidachi: "{FREE}", teleparty: "Gratis; Premium US$ 6.59 al mes", own: "Venía con Disney+", discord: "Gratis; Nitro para más calidad" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty en Disney+",
				toc: "Teleparty",
				paras: [
					"Teleparty también sincroniza Disney+ en su versión gratis, con chat de texto. Las llamadas de voz y video piden Teleparty Premium: US$ 6.59 al mes o US$ 47.88 al año, según sus preguntas frecuentes del 17 de diciembre de 2026. Si solo van a escribir, Teleparty alcanza. Si quieren hablar y verse, AniDachi lo incluye sin pagar más. Configuración y problemas comunes: [Teleparty en Disney+ (en inglés)](/guides/teleparty-disney-plus).",
				],
			},
			{
				id: "account",
				heading: "¿Cada persona necesita una cuenta de Disney+?",
				toc: "¿Hace falta cuenta?",
				paras: [
					"Sí. La extensión reproduce el título en el reproductor de cada persona, así que todos necesitan Disney+ y que el título esté disponible en su país. Los planes con anuncios funcionan: AniDachi mantiene la sala unida durante las pausas.",
				],
				grid: [
					{ title: "Con anuncios", body: "Los amigos con planes con anuncios ven en la misma sala que los amigos sin anuncios." },
					{ title: "Llamadas incluidas", body: "El chat, las reacciones, la voz y el video están junto al reproductor, sin plan extra." },
					{ title: "Tus amigos entran gratis", body: "El plan del anfitrión decide el tamaño de la sala. Cada amigo necesita su propio Disney+." },
				],
			},
			{
				id: "hulu",
				heading: "Títulos de Hulu dentro de Disney+",
				toc: "Hulu en Disney+",
				paras: [
					"AniDachi funciona con los títulos de Hulu que aparecen dentro de Disney+. Si tu plan incluye contenido de Hulu, ábrelo en Disney+ y crea la sala como siempre. El catálogo depende del país y de la suscripción.",
				],
			},
			{
				id: "not-working",
				heading: "¿La Disney Plus watch party no funciona?",
				toc: "Si no funciona",
				bullets: [
					{ title: "Perfil", body: "Revisen si el perfil infantil o el control parental bloquea el título." },
					{ title: "Otra versión", body: "Los extras, avances y versiones alternativas tienen duraciones distintas. Comparen la duración con el anfitrión." },
					{ title: "Otro país", body: "El catálogo de Disney+ cambia según el país. Comprueben antes que todos pueden abrir el título." },
					{ title: "No aparece la cápsula", body: "Revisa que AniDachi esté activado en Chrome y recarga la pestaña de Disney+. AniDachi no funciona en las apps de Disney+." },
				],
			},
		],
		after: [discordBlock("Disney+")],
		ctaBand: {
			heading: "Vean juntos su próxima película de Disney+",
			body: "Abre la sala en la película o el episodio y envía la invitación a tus amigos.",
		},
		faq: [
			{
				question: "¿Todavía existe GroupWatch en Disney+?",
				answer: "No. Disney+ quitó GroupWatch el 18 de septiembre de 2023, en todos los países, y no ha vuelto. Para ver Disney+ juntos hoy se usa una extensión como AniDachi o Teleparty.",
			},
			{
				question: "¿Funciona con el plan con anuncios?",
				answer: "Sí. AniDachi mantiene la sala sincronizada durante los anuncios.",
			},
			{
				question: "¿Se puede ver Hulu en una watch party de Disney+?",
				answer: "Sí. Los títulos de Hulu se ven dentro de Disney+ y AniDachi los sincroniza como los demás. Cada persona debe tener el título disponible en su propia cuenta de Disney+.",
			},
			{
				question: "¿Teleparty funciona con Disney+?",
				answer: "Sí. La versión gratis sincroniza Disney+ y añade un chat de texto. Las llamadas de voz y video piden Teleparty Premium. En AniDachi vienen incluidas en todas las salas.",
			},
			{
				question: "¿Se puede transmitir Disney+ en Discord?",
				answer: "Puedes compartir la pantalla, pero tus amigos suelen verla negra, con sonido, porque el video está protegido con DRM. Usen Discord para hablar y abran el título cada uno en su cuenta.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://www.techradar.com/streaming/disney-plus-just-removed-one-of-its-best-friends-and-family-focused-features", label: "TechRadar: Disney+ quita GroupWatch (en inglés)" },
			{ href: "https://thestreamable.com/disney-plus-discontinues-groupwatch-feature-is-move-intended-to-get-more-customers-on-disney-plus-basic", label: "The Streamable: el fin de GroupWatch (en inglés)" },
			TELEPARTY_SUPPORT,
		],
		checked: CHECKED,
		anchor: "Disney Plus watch party",
	},

	"discord-party": {
		en: "/discord-watch-party",
		name: "Discord",
		title: "Discord Watch Party: cómo ver películas en Discord",
		description:
			"Discord Watch Together, Go Live o AniDachi: cuál usar para ver películas en Discord con amigos, cada uno en su cuenta y en sincronía.",
		h1: "Discord Watch Party: ver películas en Discord",
		heroLead: "Discord para hablar. AniDachi sincroniza el video, y cada persona lo ve en su propia cuenta.",
		cta: "Sincronizar mi watch party de Discord",
		answer: {
			strong:
				"Para ver películas en Discord con amigos hay tres formas de hacer una Discord watch party: la actividad Watch Together, que solo reproduce YouTube; compartir la pantalla con Go Live; o hablar en Discord mientras AniDachi sincroniza el reproductor de cada persona en Chrome.",
			rest: "Con Netflix, Crunchyroll y otros servicios de pago, Go Live suele mostrar una pantalla negra. Para una película entera, lo más fiable es que cada uno la vea en su cuenta y que Discord se quede con la voz.",
		},
		howto: {
			heading: "Discord watch party con el video sincronizado: paso a paso",
			toc: "Paso a paso",
			steps: [
				install,
				{
					name: "Entren en la llamada de Discord",
					text: "Entren en un canal de voz o inicien una llamada en un mensaje directo o un grupo. Dejen apagado el micrófono de AniDachi para no oír las voces dos veces.",
				},
				{
					name: "Abran el mismo título",
					text: "Cada persona abre el mismo episodio o la misma película, en el mismo servicio y en su propia cuenta, en Chrome para computadora.",
				},
				{
					name: "Crea la sala y pega la invitación en Discord",
					text: "Haz clic en la cápsula de AniDachi en el reproductor, elige Crear sala y pega el enlace en el chat de Discord. Tus amigos entran gratis.",
				},
			],
		},
		before: [
			{
				id: "three-ways",
				heading: "Watch Together, Go Live o AniDachi: comparación",
				toc: "Las tres formas",
				paras: [
					"Casi todos los grupos ya están en Discord, así que la pregunta es qué lleva el video. Discord tiene dos formas propias, y las dos tienen límites para un episodio entero o una película. La tabla las compara con la tercera opción: Discord para hablar y la cuenta de cada persona para la imagen.",
					"Watch Together y Go Live funcionan en la app de Discord para computadora, en el navegador y en el celular. AniDachi solo funciona en Chrome para computadora, pero cada persona usa su propia cuenta.",
				],
				compare: {
					columns: [
						{ id: "activity", label: "Actividad Watch Together" },
						{ id: "golive", label: "Go Live" },
						{ id: "anidachi", label: "Voz en Discord + AniDachi", highlight: true },
					],
					rows: [
						{ feature: "Qué se puede ver", values: { activity: "Solo YouTube", golive: "Cualquier ventana o pantalla", anidachi: "Netflix, Prime Video, Disney+, HBO Max, YouTube y Crunchyroll" } },
						{ feature: "Netflix y Crunchyroll", values: { activity: "no", golive: discordScreen, anidachi: "yes" } },
						{ feature: "De dónde sale el video", values: { activity: "Reproductor de YouTube insertado", golive: "Lo que sube quien transmite", anidachi: "La cuenta de cada persona" } },
						{ feature: "Calidad", values: { activity: "La del reproductor insertado", golive: "Hasta 720p y 30 fps; con Nitro, hasta 4K y 60 fps", anidachi: "La de cada persona" } },
						{ feature: "Límite de tiempo", values: { activity: "180 min por persona en grupo (30 a solas) y luego 10 min de pausa", golive: "Discord no indica ninguno", anidachi: "Free: 30 minutos al día; Plus y Pro sin límite" } },
						{ feature: "Personas", values: { activity: "Discord no lo indica", golive: "50 espectadores más quien transmite", anidachi: "{ROOMS}" } },
						{ feature: "Precio", values: { activity: "Discord no menciona ningún pago", golive: "Gratis; Nitro para más calidad", anidachi: "{FREE}" } },
					],
				},
			},
			{
				id: "which",
				heading: "¿Cuál usar para tu watch party en Discord?",
				toc: "Cuál usar",
				bullets: [
					{
						title: "Videos cortos y música de YouTube: Watch Together",
						body: "Viene dentro de Discord, funciona en el celular y en la computadora, y cualquiera puede añadir videos a la lista. No abre otras webs, y en las sesiones largas llega el límite de 180 minutos.",
					},
					{
						title: "Enseñar algo rápido: Go Live",
						body: "Sirve para un juego, una web o un clip corto sin DRM. Todos ven lo que sube una sola persona, así que la calidad y el retraso dependen de su conexión.",
					},
					{
						title: "Anime, películas y videos largos de YouTube: Discord + AniDachi",
						body: "Cada persona pone el mismo título en su cuenta, en Chrome para computadora, y AniDachi mantiene los reproductores juntos. La conversación sigue en Discord. De las tres, es la única que funciona con Netflix y Crunchyroll. AniDachi también es una [app para ver películas juntos](/es/app-para-ver-peliculas-juntos), así que la misma sala sirve sin Discord.",
					},
				],
			},
			{
				id: "watch-together",
				heading: "Discord Watch Together: cómo funciona la actividad",
				toc: "Watch Together",
				paras: [
					"Watch Together es una de las actividades de Discord, pequeñas apps que se abren dentro de una llamada. Todos arman una lista de videos de YouTube, y Discord mantiene juntos el play y la pausa, en la computadora y en el celular. Para empezar:",
				],
				steps: [
					{
						name: "Entra en una llamada de voz",
						text: "Entra en un canal de voz de tu servidor o inicia una llamada en un mensaje directo o un grupo. En la computadora, activa antes la aceleración por hardware en Ajustes de usuario > Avanzado. Discord la pide para cualquier actividad.",
					},
					{
						name: "Abre el lanzador de apps",
						text: "Pulsa el botón del lanzador de apps, abajo en la llamada, y elige Watch Together. La primera vez, Discord te pide que la autorices.",
					},
					{
						name: "Añade videos a la lista",
						text: "Busca en YouTube desde la barra de la actividad, o pega un enlace de YouTube, y pulsa + para añadirlo. Los videos se reproducen en el orden de la lista.",
					},
					{
						name: "Trae a tus amigos",
						text: "Quien esté en la misma llamada entra en la actividad que abriste y la autoriza la primera vez.",
					},
				],
				note: "Hay dos modos. En Hosting, quien abre Watch Together es el anfitrión y controla el play, la pausa, los saltos y el orden de la lista; los demás pueden añadir videos. En Sharing, todos controlan la lista y el video, y lo que hace una persona vale para todos. Discord recomienda Hosting para grupos grandes y Sharing para grupos pequeños.",
			},
			{
				id: "watch-together-problems",
				heading: "Si Discord Watch Together no funciona",
				toc: "Problemas de Watch Together",
				paras: [
					"Estos son los problemas más comunes. Si quieren ver un video completo de YouTube con su propia cuenta y sin el límite de 180 minutos, usen Discord para hablar y una sala de AniDachi para el video. Funciona en las páginas youtube.com/watch, no con Shorts, videos insertados ni la app del celular. Más en [YouTube watch party](/es/youtube-watch-party).",
				],
				bullets: [
					{
						title: "Se detiene después de un rato",
						body: "Discord limita la reproducción a 180 minutos por persona en grupo, o 30 minutos a solas, y luego pone una pausa de 10 minutos. Si el anfitrión se queda sin tiempo, Discord pasa el control a otra persona y el primero no lo recupera. La sesión también se pausa tras 30 minutos sin tocar la actividad.",
					},
					{
						title: "Anuncios aunque tengas YouTube Premium",
						body: "Watch Together usa el reproductor insertado de YouTube y no deja iniciar sesión en tu cuenta, así que Premium no sirve dentro de la actividad.",
					},
					{
						title: "Oyes a tus amigos, pero no el video",
						body: "La actividad suena por la salida de audio del sistema. Si la voz de Discord usa otro dispositivo, cambia la salida del sistema, no la de Discord.",
					},
					{
						title: "No aparece el botón",
						body: "Puede que un administrador del servidor haya quitado el permiso Usar actividades a tu rol, al canal o a su categoría. En la computadora, Discord también necesita la aceleración por hardware activada.",
					},
				],
			},
			{
				id: "movies",
				heading: "Ver películas en Discord con amigos",
				toc: "Películas en Discord",
				paras: [
					"En la noche de película, las opciones de Discord se quedan cortas. Watch Together solo reproduce YouTube. Y si compartes Netflix o Crunchyroll con Go Live, tus amigos suelen ver una pantalla negra, porque esos servicios protegen el video con DRM. La causa y lo que se puede probar están en [cómo transmitir Netflix en Discord](" +
						DISCORD_GUIDE +
						").",
					"Go Live sí sirve para un archivo de video de tu computadora o una página sin DRM. La calidad depende de la conexión de quien transmite.",
					"Para una película de un servicio de streaming, hagan lo mismo que con un episodio. Todos siguen en la llamada de Discord para hablar, cada persona pone la misma película en su cuenta en Chrome para computadora y AniDachi mantiene los reproductores sincronizados. Cada uno necesita acceso a la película, y tiene que estar disponible en su país.",
				],
			},
			{
				id: "who-pays",
				heading: "Qué necesita cada persona y quién paga",
				toc: "Quién paga",
				paras: [
					"En una watch party de Discord hay dos gastos que se suelen mezclar: el acceso al video y la herramienta que lo sincroniza. La voz de Discord y Go Live son gratis, Nitro solo mejora la calidad de la pantalla compartida, y las preguntas frecuentes de Watch Together no mencionan ningún pago. El video depende del servicio.",
					`Por ejemplo, un grupo de ${FREE_ROOM + 1} personas que ve Crunchyroll necesita ${FREE_ROOM + 1} cuentas de Crunchyroll y un anfitrión de AniDachi con Plus o Pro, porque una sala Free admite hasta {FREE_ROOM} personas contando al anfitrión. Una noche de YouTube con Watch Together no cuesta nada, con los límites de la actividad. Los precios están en los [planes de AniDachi](/es/precios).`,
				],
				grid: [
					{ title: "Discord para quien habla", body: "La voz funciona igual con cualquier método, así que nadie tiene que cambiar de servidor ni de canal." },
					{
						title: "Su propio acceso al streaming",
						body: "En Netflix y Crunchyroll, cada persona entra en su cuenta y el título tiene que estar disponible en su país. Los términos de Netflix dicen que una cuenta es para un hogar. La mayoría de los videos de YouTube no piden suscripción.",
					},
					{
						title: "Chrome en la computadora",
						body: "AniDachi es una extensión de Chrome para computadora. Quien está en el celular puede seguir en la llamada de Discord, pero no puede entrar en la sala sincronizada desde el móvil.",
					},
				],
			},
			{
				id: "setup",
				heading: "Cómo prepararla según la plataforma",
				toc: "Según la plataforma",
				paras: [
					"En Discord siempre es igual: entren en un canal de voz o inicien una llamada en un mensaje directo o un grupo. Lo que cambia es dónde está el video. Antes de la primera noche, pidan a todos que [instalen AniDachi](/es/extension), así nadie está instalando cosas cuando empieza el opening.",
				],
				subs: [
					{
						id: "netflix",
						heading: "Netflix en Discord",
						paras: [
							"Netflix sale en negro al compartir la pantalla en la computadora, y Discord dice que desde la app del celular no se puede compartir. La solución es la misma: Discord para la voz, cada persona en su Netflix en Chrome y una sala de AniDachi. Los pasos están en [cómo transmitir Netflix en Discord](" +
								DISCORD_GUIDE +
								"), y la parte de Netflix en la [watch party de Netflix](/es/netflix-watch-party).",
						],
					},
					{
						id: "crunchyroll",
						heading: "Crunchyroll en Discord",
						paras: [
							"Con Go Live, el reproductor de Crunchyroll suele verse negro, y Watch Together no abre Crunchyroll. Todos abren el mismo episodio en su cuenta, en Chrome. El anfitrión crea la sala de AniDachi y pega la invitación en Discord. Acuerden antes si lo ven doblado o subtitulado. Los pasos están en [cómo transmitir Crunchyroll en Discord](" +
								CRUNCHYROLL_DISCORD_GUIDE +
								"), y la parte de Crunchyroll en [Crunchyroll party](/es/crunchyroll-watch-party).",
						],
					},
					{
						id: "youtube",
						heading: "YouTube en Discord",
						paras: [
							"Usen Watch Together para una lista de videos cortos. Para videos completos en youtube.com/watch, cambien a AniDachi: cada uno con su cuenta, su calidad y sin el límite de 180 minutos. Más en [YouTube watch party](/es/youtube-watch-party).",
						],
					},
					{
						id: "prime-video",
						heading: "Prime Video en Discord",
						paras: [
							"Prime Video protege el video con DRM, así que al compartirlo suele verse negro. Cada persona abre el título en su cuenta de Amazon. Si es un alquiler, cada uno lo alquila en la suya. Más en [Prime Video watch party](/es/prime-video-watch-party).",
						],
					},
					{
						id: "disney-plus",
						heading: "Disney+ en Discord",
						paras: [
							"Disney+ quitó GroupWatch en 2023, y al compartirlo sale en negro. Cada persona pone el título en su Disney+, también en los planes con anuncios. Más en [Disney Plus watch party](/es/disney-plus-watch-party).",
						],
					},
					{
						id: "hbo-max",
						heading: "HBO Max y Hulu en Discord",
						paras: [
							"Los dos salen en negro al compartir la pantalla. HBO Max se ve en hbomax.com, y los títulos de Hulu ahora se abren dentro de Disney+. AniDachi sincroniza los dos en Chrome, cada persona en su cuenta.",
						],
					},
				],
			},
		],
		after: [
			{
				id: "server-tips",
				heading: "Consejos para una watch party en un servidor de Discord",
				toc: "Consejos para servidores",
				paras: ["Una noche de anime semanal en un servidor sale mejor con un poco de orden. Esto es lo que más suele fallar y cómo evitarlo."],
				bullets: [
					{
						title: "Créala como evento",
						body: "Con los eventos programados de Discord, los miembros ven la hora y reciben un aviso cuando empieza. Un evento en un canal de voz admite hasta 99 participantes, y necesitas el permiso para crear eventos.",
					},
					{
						title: "Ajusta la sala al grupo",
						body: `Una sala de AniDachi admite ${FREE_ROOM} personas con Free, ${PLUS_ROOM} con un anfitrión Plus o ${PRO_ROOM} con Pro. Para una noche grande, abran dos salas con dos anfitriones en el mismo episodio, o dejen la sala para el grupo principal.`,
					},
					{
						title: "Revisen el acceso un día antes",
						body: "Cada persona necesita su cuenta en el servicio, y los catálogos cambian según el país. Publiquen el título y el episodio exactos con tiempo para que todos comprueben que les funciona.",
					},
					{
						title: "Un solo canal de voz",
						body: "Si el grupo habla en Discord, dejen apagado el micrófono de AniDachi para no oír las voces dos veces. Si usan las llamadas de AniDachi, mantengan pulsada la V para hablar y así no entra ruido en las escenas tranquilas.",
					},
					{
						title: "La invitación, en un canal privado",
						body: "Compartan el enlace de la sala en el canal de texto del evento o en un hilo privado, no en un canal público de anuncios.",
					},
					{
						title: "Revisen los permisos de los roles",
						body: "Go Live necesita el permiso de video en el canal de voz, y Watch Together el permiso Usar actividades. Si alguien no ve el botón, revisen su rol antes que nada.",
					},
					{
						title: "Empiecen cuando diga el anfitrión",
						body: "El anfitrión pulsa reproducir cuando la sala muestra que todos entraron. Quien llega tarde abre el mismo título, entra con la invitación y aparece en el minuto en que va la sala.",
					},
				],
			},
		],
		ctaBand: {
			heading: "Sincroniza tu próxima watch party de Discord",
			body: "Sigan en la llamada de Discord. Instala AniDachi, abre el episodio y pega la invitación. Tus amigos entran gratis.",
		},
		faq: [
			{
				question: "¿Cómo se hace una watch party en Discord?",
				answer:
					"Hay tres formas. Para YouTube, la actividad Watch Together en una llamada de voz. Para enseñar cualquier cosa de tu pantalla, Go Live. Para películas y series de un servicio de streaming, sigan en la llamada de Discord para hablar y sincronicen el reproductor de cada persona con AniDachi en Chrome para computadora.",
			},
			{
				question: "¿Qué es Discord Watch Together?",
				answer:
					"Es la actividad de Discord para ver YouTube con otras personas en una llamada de voz, un mensaje directo o un grupo. Todos pueden añadir videos a una lista compartida, y Discord mantiene la reproducción sincronizada.",
			},
			{
				question: "¿Por qué se detiene Watch Together?",
				answer:
					"Discord limita la reproducción a 180 minutos por persona en grupo, o 30 minutos a solas, y luego pone una pausa de 10 minutos. La sesión también se pausa tras 30 minutos sin tocar la actividad.",
			},
			{
				question: "¿Cuántas personas caben en una watch party de Discord?",
				answer: `Una transmisión Go Live admite 50 espectadores más quien transmite, y un evento en un canal de voz, hasta 99 participantes. Una sala de AniDachi admite ${FREE_ROOM} personas con Free, ${PLUS_ROOM} con un anfitrión Plus o ${PRO_ROOM} con Pro, contando al anfitrión.`,
			},
			{
				question: "¿Tenemos que salir de la llamada de Discord para usar AniDachi?",
				answer:
					"No. Sigan en la llamada de Discord si es donde habla el grupo, y dejen apagado el micrófono de AniDachi para no oír las voces dos veces. AniDachi se encarga de la sincronización, el chat y las reacciones en el reproductor.",
			},
			{
				question: "¿Necesitamos un bot de Discord?",
				answer:
					"No. AniDachi es una extensión de Chrome, no un bot ni una actividad de Discord. El video se reproduce en la pestaña de Chrome de cada persona, y Discord queda abierto al lado para la voz.",
			},
		],
		sources: [
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ", label: "Discord: preguntas frecuentes de Watch Together (en inglés)" },
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26593412574359-How-to-Use-Apps", label: "Discord: cómo usar las apps (en inglés)" },
			{ href: "https://support.discord.com/hc/es/articles/360040816151", label: "Discord: Go Live y compartir pantalla" },
			{ href: "https://support.discord.com/hc/es/articles/360058862134", label: "Discord: compartir pantalla en el móvil" },
			{ href: "https://support.discord.com/hc/en-us/articles/4409494125719-Scheduled-Events", label: "Discord: eventos programados (en inglés)" },
		],
		checked: "el 30 de noviembre de 2026",
		anchor: "Ver películas en Discord",
		breadcrumbName: "Discord Watch Party",
		worksOn: ["tu llamada de Discord", "Netflix", "Prime Video", "Disney+", "HBO Max", "YouTube", "Crunchyroll"],
		worksOnLabel: "Funciona con",
		notAffiliated: "Discord ni a los servicios de streaming mencionados",
	},

	watch2gether: {
		en: "/guides/watch2gether-alternatives-for-anime",
		name: "Watch2Gether",
		title: "Watch2Gether: alternativas para Netflix y anime",
		description:
			"Qué hace bien Watch2Gether, dónde se queda corto con Netflix y Crunchyroll, y alternativas a Watch2Gether como AniDachi, Kosmi, SyncUp y Teleparty.",
		h1: "Watch2Gether: qué hace bien y qué alternativas usar",
		heroLead: "Watch2Gether va muy bien para ver YouTube sin cuenta. Para Netflix y anime en Crunchyroll, compara las alternativas.",
		cta: "Añadir a Chrome",
		answer: {
			strong:
				"Watch2Gether es una web gratis para ver videos de YouTube juntos, sin cuenta y sin instalar nada. Para Netflix necesita su extensión y no menciona Crunchyroll. La mejor alternativa depende del grupo: AniDachi para Netflix o Crunchyroll con llamadas, Kosmi para videollamadas gratis en cualquier dispositivo, SyncUp para salas web gratis con extensión para streaming y Teleparty para tener más servicios.",
			rest: "Los datos de cada app salen de su propia web, consultada el 23 de noviembre de 2026, salvo donde se indica otra fecha.",
		},
		howto: {
			heading: "Cómo ver Netflix o anime juntos sin Watch2Gether: paso a paso",
			toc: "Paso a paso",
			steps: [
				install,
				{ name: "Abre el episodio o la película", text: "Entra en Netflix, Crunchyroll u otro servicio compatible y empieza el título en Chrome." },
				createRoom,
				invite("el mismo título"),
			],
		},
		before: [
			{
				id: "what",
				heading: "¿Qué es Watch2Gether y qué hace bien?",
				toc: "Qué es Watch2Gether",
				paras: [
					"Watch2Gether (w2g.tv) crea una sala sin registrarte. Compartes el enlace y ponen en cola videos de YouTube, Vimeo y otras webs, con chat de texto y webcams. Se abre en el navegador, también en el móvil, y es gratis.",
					"Para una lista de videos de YouTube con amigos, es difícil de superar: nadie instala nada y la sala está lista en segundos. La versión gratis muestra anuncios de Watch2Gether, y su web avisa de que con el plan de pago pueden seguir saliendo los anuncios de YouTube. Revisamos esas páginas el 19 de noviembre de 2026.",
				],
			},
			{
				id: "netflix-anime",
				heading: "¿Watch2Gether funciona con Netflix y Crunchyroll?",
				toc: "Netflix y Crunchyroll",
				paras: [
					"Con Netflix, sí, pero con su extensión. Watch2Gether dice que Netflix, Amazon y Disney+ funcionan con su extensión para Chrome, Firefox, Opera y Edge. Cada persona necesita su propia cuenta de Netflix.",
					"Su web no menciona Crunchyroll ni HBO Max. Los episodios de anime con licencia se ven en la cuenta de Crunchyroll de cada persona, así que hace falta una herramienta que trabaje en el reproductor de Crunchyroll.",
				],
			},
			{
				id: "compare",
				heading: "Watch2Gether y sus alternativas: comparación",
				toc: "Comparación",
				paras: [
					"Con todas estas herramientas, cada persona necesita su propio acceso al servicio de streaming. Cambian dónde funcionan, qué servicios cubren y cuánto cuestan las llamadas.",
				],
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "kosmi", label: "Kosmi" },
						{ id: "syncup", label: "SyncUp" },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "w2g", label: "Watch2Gether" },
					],
					rows: [
						{ feature: "Cómo funciona", values: { anidachi: "Extensión de Chrome, reproductor de cada persona", kosmi: "Web con navegador compartido", syncup: "Web; extensión para servicios de streaming", teleparty: "Extensión; apps para móvil", w2g: "Web, sin cuenta" } },
						{ feature: "Móvil", values: { anidachi: "no", kosmi: "yes", syncup: "Sí, para YouTube y videos web", teleparty: "Apps con menos servicios", w2g: "En el navegador" } },
						{ feature: "Netflix", values: { anidachi: "yes", kosmi: "Dice que cualquier servicio", syncup: "Con su extensión", teleparty: "Gratis", w2g: "Con su extensión" } },
						{ feature: "Crunchyroll", values: { anidachi: "yes", kosmi: "No lo menciona", syncup: "Con su extensión", teleparty: "Solo con Premium", w2g: "No lo menciona" } },
						{ feature: "Voz y video", values: { anidachi: "Voz y video, junto al reproductor", kosmi: "Voz y video, gratis", syncup: "Voz, 1 hora al día gratis", teleparty: "Solo con Premium", w2g: "Webcams y chat de texto" } },
						{ feature: "Precio", values: { anidachi: "{FREE}", kosmi: "Gratis; Premium opcional", syncup: "Gratis; Plus US$ 3.99 al mes", teleparty: "Gratis; Premium US$ 6.59 al mes", w2g: "Gratis con anuncios; planes de pago" } },
					],
				},
			},
			{
				id: "picks",
				heading: "Alternativas a Watch2Gether y para quién es cada una",
				toc: "Alternativas",
				bullets: [
					{
						title: "AniDachi: llamadas en el reproductor y Crunchyroll",
						body: "Sincroniza el reproductor de cada persona en Netflix, Crunchyroll, YouTube, Prime Video, Disney+, Hulu en Disney+ y HBO Max, en Chrome para computadora. Tus amigos entran gratis, con chat, reacciones y llamadas de voz y video junto al reproductor. Free incluye 30 minutos al día para salas de hasta {FREE_ROOM} personas; Plus y Pro no tienen límite diario.",
					},
					{
						title: "Kosmi: salas gratis con videollamada",
						body: "Una sala que se abre con un enlace. Kosmi dice que es gratis, sin tarjeta, con voz, video y mensajes incluidos, y que puedes ver Netflix, YouTube o cualquier servicio con su navegador compartido. Tiene app para el móvil, pero recomienda computadora o tableta. Premium es opcional.",
					},
					{
						title: "SyncUp: salas web gratis y una extensión para streaming",
						body: "Salas gratis y sin cuenta para YouTube, Twitch y otros videos web, en computadora y móvil. Su extensión para computadora (Chrome, Firefox, Safari y Edge) añade Netflix, Disney+, HBO Max, Prime Video, Hulu, Paramount+, Peacock, Apple TV+ y Crunchyroll. Trae chat de voz: una hora al día y salas de hasta 5 personas en el plan gratis. Plus (US$ 3.99 al mes o US$ 39.99 al año) quita el límite de voz y sube las salas a 50. No habla de videollamadas.",
					},
					{
						title: "Teleparty: la mayor cantidad de servicios",
						body: "La extensión que antes se llamaba Netflix Party, para Chrome, Edge, Safari y Opera. Es gratis en Netflix, YouTube, Disney+, Hulu, HBO Max y Prime Video, con chat de texto. Crunchyroll, Paramount+, ESPN+ y las llamadas de voz y video piden Premium: US$ 6.59 al mes o US$ 47.88 al año, según sus preguntas frecuentes del 17 de diciembre de 2026. Sus apps para móvil tienen menos servicios que la extensión.",
					},
					{
						title: "Rave: una app para Android y computadora",
						body: "Sus preguntas frecuentes mencionan YouTube, Netflix, Prime Video, Disney+, HBO Max, Crunchyroll y más, chat de voz y texto, grupos sin límite de tamaño y una app gratis con anuncios. Tiene apps para Android, Windows, Mac, Linux y Chromebook. La web de Rave dice que Apple la retiró de la App Store. No admite títulos alquilados o comprados en YouTube y Amazon.",
					},
					{
						title: "Discord: la llamada, no el video",
						body: "La actividad Watch Together de Discord solo reproduce YouTube, y compartir Netflix u otros servicios de pago con Go Live suele dar pantalla negra. Mantengan la llamada en Discord y sincronicen el video con una herramienta hecha para eso. Más en [ver películas en Discord](/es/discord-watch-party).",
					},
				],
			},
			{
				id: "by-platform",
				heading: "Webs como Watch2Gether según la plataforma",
				toc: "Según la plataforma",
				subs: [
					{
						id: "netflix",
						heading: "Netflix",
						paras: [
							"Watch2Gether dice que Netflix funciona con su extensión y que cada persona necesita su cuenta. Si quieren hablar mientras ven, AniDachi pone las llamadas de voz y video junto al reproductor, y Teleparty es gratis en Netflix con chat de texto. Cómo hacerlo: [watch party de Netflix](/es/netflix-watch-party).",
						],
					},
					{
						id: "anime",
						heading: "Crunchyroll y anime",
						paras: [
							"Watch2Gether no menciona Crunchyroll. AniDachi sincroniza el reproductor de Crunchyroll de cada persona, y tus amigos entran gratis. Rave y la extensión de SyncUp también lo mencionan. Cómo hacerlo: [Crunchyroll party](/es/crunchyroll-watch-party).",
						],
					},
					{
						id: "youtube",
						heading: "YouTube",
						paras: [
							"Para listas rápidas, Watch2Gether es difícil de superar, y SyncUp es lo más parecido gratis. Watch Together de Discord reproduce YouTube dentro de una llamada. Con AniDachi, cada persona ve la página youtube.com/watch con su cuenta, también con Premium, y con llamadas junto al reproductor. Cómo hacerlo: [YouTube watch party](/es/youtube-watch-party).",
						],
					},
				],
			},
			{
				id: "stay",
				heading: "Cuándo quedarse en Watch2Gether",
				toc: "Cuándo quedarse",
				paras: [
					"Si tu grupo ve sobre todo YouTube, no quiere cuenta ni instalar nada y le basta con el chat de texto y las webcams, Watch2Gether ya lo resuelve gratis, también en el móvil.",
					"Cambia cuando la película está en Netflix o el anime en Crunchyroll y quieren hablar mientras ven. Ahí va mejor una herramienta que trabaje en el reproductor de cada persona.",
				],
			},
		],
		after: [],
		ctaBand: {
			heading: "Vean Netflix y anime juntos",
			body: "Instala AniDachi, abre el episodio y envía la invitación. Tus amigos entran gratis.",
		},
		faq: [
			{
				question: "¿Cuál es la mejor alternativa a Watch2Gether?",
				answer:
					"Para Netflix o Crunchyroll con llamadas de voz y video en el reproductor, AniDachi. Para salas gratis con videollamada en cualquier dispositivo, Kosmi. Para salas web gratis más una extensión para streaming, SyncUp. Para la mayor cantidad de servicios con chat de texto, Teleparty.",
			},
			{
				question: "¿Watch2Gether funciona con Netflix?",
				answer:
					"Watch2Gether dice que Netflix, Amazon y Disney+ funcionan con su extensión para el navegador (consultado el 23 de noviembre de 2026). Cada persona necesita su propia cuenta de Netflix. AniDachi, Teleparty y la extensión de SyncUp también sincronizan Netflix.",
			},
			{
				question: "¿Se puede ver anime en Watch2Gether?",
				answer:
					"La web de Watch2Gether no menciona Crunchyroll. Para Crunchyroll, AniDachi sincroniza el reproductor de cada persona y tus amigos entran gratis. Rave y la extensión de SyncUp también lo mencionan, y Teleparty pide Premium.",
			},
			{
				question: "¿Watch2Gether es gratis?",
				answer:
					"Sí. Puedes crear salas sin cuenta. La versión gratis muestra anuncios de Watch2Gether, y hay planes de pago.",
			},
			{
				question: "¿Hay una web gratis como Watch2Gether?",
				answer: `Sí. Kosmi es gratis y trae voz y videollamada, y SyncUp tiene salas gratis sin cuenta para YouTube y videos web. En AniDachi, tus amigos entran gratis, y un anfitrión Free tiene 30 minutos al día para hasta ${FREE_ROOM} personas.`,
			},
		],
		sources: [
			{ href: "https://w2g.tv", label: "Watch2Gether" },
			{ href: "https://kosmi.io/", label: "Kosmi" },
			{ href: "https://kosmi.io/teleparty-alternative/", label: "Kosmi: alternativa a Teleparty (en inglés)" },
			{ href: "https://syncup.tv/faq", label: "preguntas frecuentes de SyncUp" },
			{ href: "https://syncup.tv/extension", label: "extensión de SyncUp" },
			{ href: "https://syncup.tv/plus", label: "SyncUp Plus" },
			TELEPARTY_SUPPORT,
			{ href: "https://rave.io/faq", label: "preguntas frecuentes de Rave" },
			{ href: "https://rave.io/", label: "web de Rave (aviso sobre la App Store)" },
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ", label: "Discord: preguntas frecuentes de Watch Together (en inglés)" },
		],
		checked: "entre el 19 de noviembre y el 17 de diciembre de 2026",
		anchor: "Watch2Gether",
		breadcrumbName: "Watch2Gether",
		worksOn: ["Netflix", "Crunchyroll", "YouTube", "Prime Video", "Disney+", "HBO Max"],
		notAffiliated: "Watch2Gether, Kosmi, SyncUp, Teleparty, Rave ni Discord",
	},

	"hbo-max": {
		en: "/hbo-max-watch-party",
		name: "HBO Max",
		title: "HBO Max Party: cómo ver HBO Max con amigos",
		description:
			"Haz una HBO Max watch party en Chrome, en cualquier plan, también con anuncios. Cada uno ve HBO Max en su cuenta, en sincronía, con chat y llamadas.",
		h1: "HBO Max Party",
		heroLead: "Vean HBO Max juntos en Chrome para computadora, en cualquier plan. AniDachi sincroniza los reproductores y la conversación sigue en la sala.",
		cta: "Crear una HBO Max party",
		answer: {
			strong:
				"Para hacer una HBO Max party a distancia, AniDachi sincroniza la película o el episodio en Chrome para computadora, en cualquier plan, también con anuncios. La opción propia de HBO Max es SharePlay, que solo funciona en aparatos de Apple y con un plan sin anuncios.",
			rest: "Cada persona ve el título en su propia cuenta, con chat, reacciones y llamadas de voz y video.",
		},
		howto: {
			heading: "Cómo ver HBO Max con amigos: paso a paso",
			toc: "Paso a paso",
			steps: [
				install,
				{
					name: "Abre el título en HBO Max",
					text: "Inicia sesión en hbomax.com en Chrome y pon la película o el episodio, para que el reproductor esté en pantalla.",
				},
				createRoom,
				invite("el mismo título"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "¿HBO Max tiene watch party propia?",
				toc: "¿HBO Max tiene watch party?",
				paras: [
					"Solo en aparatos de Apple, con SharePlay. El centro de ayuda de HBO Max dice que todos en la sesión necesitan un iPhone, un iPad, un Apple TV o unas Apple Vision Pro, un plan sin anuncios y un perfil de adulto. En cada sesión caben hasta 32 personas. Los controles de reproducción son compartidos. El volumen y los subtítulos los elige cada uno.",
					"Por eso SharePlay no funciona en computadoras, en celulares Android ni en planes con anuncios. AniDachi cubre la computadora: funciona en hbomax.com con Chrome, en todos los países donde se vende HBO Max, y mantiene la sala sincronizada durante los anuncios.",
				],
			},
			{
				id: "country",
				heading: "¿HBO Max está disponible en España?",
				toc: "HBO Max en España",
				paras: [
					"Sí. HBO Max se vende en España desde octubre de 2021, y AniDachi funciona allí igual que en el resto de países donde está HBO Max.",
					"Lo que cambia de un país a otro es el catálogo. Una serie que tú ves en España puede no estar en la cuenta de un amigo que vive en otro país. Antes de quedar, manda el nombre exacto del título y pide a todos que comprueben que se abre en su cuenta.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty, SharePlay o Discord para HBO Max",
				toc: "Comparación",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "own", label: "SharePlay de HBO Max" },
						{ id: "discord", label: "Pantalla en Discord" },
					],
					rows: [
						{ feature: "Dónde funciona", values: { anidachi: "Chrome para computadora", teleparty: "Extensión; apps para celular", own: "iPhone, iPad, Apple TV, Vision Pro", discord: "Llamada en la computadora" } },
						{ feature: "Planes con anuncios", values: { anidachi: "yes", teleparty: "yes", own: "No (solo sin anuncios)", discord: "yes" } },
						{ feature: "Imagen de HBO Max", values: { anidachi: "El reproductor de cada uno", teleparty: "El reproductor de cada uno", own: "El reproductor de cada uno", discord: discordScreen } },
						{ feature: "Llamadas de voz y video", values: { anidachi: "Incluidas en la sala", teleparty: "Solo con Premium", own: "En FaceTime", discord: "Sí, en la llamada" } },
						{ feature: "Personas", values: { anidachi: "{ROOMS}", teleparty: "Más de 1.000", own: "Hasta 32", discord: "Hasta 50 por transmisión Go Live" } },
						{ feature: "Precio para el anfitrión", values: { anidachi: "{FREE}", teleparty: "Gratis; Premium US$ 6.59 al mes", own: "Incluido en HBO Max sin anuncios", discord: "Gratis; Nitro para más calidad" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty en HBO Max",
				toc: "Teleparty",
				paras: [
					"Teleparty también sincroniza HBO Max en su versión gratis, con chat de texto. Las llamadas de voz y video piden Teleparty Premium: US$ 6.59 al mes o US$ 47.88 al año, según sus preguntas frecuentes del 17 de diciembre de 2026. Elige Teleparty si tu grupo necesita el celular o una sesión muy grande. Elige AniDachi si quieren hablar y verse sin pagar más. Configuración y problemas comunes: [Teleparty en HBO Max (en inglés)](/guides/teleparty-hbo-max).",
				],
			},
			{
				id: "account",
				heading: "¿Cada persona necesita una cuenta de HBO Max?",
				toc: "¿Hace falta cuenta?",
				paras: [
					"Sí. AniDachi pone en el mismo punto reproductores separados, y nadie recibe el video de otra persona. Por eso cada amigo necesita HBO Max y que el título esté disponible en su país. Sirve cualquier plan, también los que tienen anuncios.",
				],
				grid: [
					{ title: "Cualquier plan", body: "Los amigos con planes con anuncios ven en la misma sala que los amigos sin anuncios." },
					roomGrid[1],
					{ title: "Tus amigos entran gratis", body: "Solo el plan del anfitrión decide cuántas personas caben en la sala." },
				],
			},
			{
				id: "not-working",
				heading: "¿La HBO Max party no funciona?",
				toc: "Si no funciona",
				bullets: [
					{
						title: "Un amigo no encuentra el título",
						body: "El catálogo de HBO Max cambia según el país. Si alguien vive fuera, elijan un título que todos puedan abrir. AniDachi no cambia el catálogo de nadie.",
					},
					{
						title: "Anuncios a destiempo",
						body: "Si alguien ve un anuncio, esperen a que termine. La reproducción vuelve a sincronizarse sola.",
					},
					{
						title: "Se abre otro episodio",
						body: "Si el reproductor vuelve a un episodio anterior, abran la ficha de la serie y elijan a mano la misma temporada y el mismo episodio.",
					},
					{
						title: "Chrome bloquea el video",
						body: "Si Chrome no deja reproducir solo, usa la opción del reproductor para reanudar la sincronización.",
					},
					{
						title: "No aparece la cápsula",
						body: "Revisa que AniDachi esté activado en Chrome y recarga la pestaña de hbomax.com. AniDachi no funciona en las apps de HBO Max para celular o TV.",
					},
				],
			},
		],
		after: [
			{
				id: "discord",
				heading: "HBO Max en Discord",
				toc: "HBO Max en Discord",
				paras: [
					"Si compartes HBO Max en una llamada de Discord, tus amigos suelen ver una pantalla negra aunque oigan el sonido. La causa es el DRM que protege el video. Pueden seguir en Discord para hablar y poner el título cada uno en su cuenta, sincronizado con AniDachi.",
					`Cómo prepararlo está en [ver películas en Discord](/es/discord-watch-party#hbo-max), y la causa de la pantalla negra, en [cómo transmitir Netflix en Discord](${DISCORD_GUIDE}).`,
				],
			},
		],
		ctaBand: {
			heading: "Vean juntos su próximo episodio de HBO Max",
			body: "Abre la sala en la película o el episodio que elegiste y envía la invitación a tus amigos.",
		},
		faq: [
			{
				question: "¿HBO Max tiene watch party?",
				answer:
					"Solo con SharePlay de Apple: todos necesitan un iPhone, un iPad, un Apple TV o unas Apple Vision Pro, un plan sin anuncios y un perfil de adulto. En la computadora, o con un plan con anuncios, se usa una extensión como AniDachi.",
			},
			{
				question: "¿Funciona con el plan con anuncios?",
				answer: "Sí. AniDachi mantiene la sala sincronizada durante los anuncios. SharePlay, la opción de HBO Max, pide un plan sin anuncios.",
			},
			{
				question: "¿Puedo ver HBO Max con un amigo que vive en otro país?",
				answer:
					"Sí, si HBO Max se vende en su país y el título está en su catálogo. Cada uno lo abre en su cuenta y AniDachi los mantiene en el mismo punto.",
			},
			{
				question: "¿Teleparty funciona con HBO Max?",
				answer:
					"Sí. La versión gratis de Teleparty sincroniza HBO Max con chat de texto. Las llamadas de voz y video piden Teleparty Premium (US$ 6.59 al mes el 17 de diciembre de 2026). AniDachi incluye las llamadas en todas las salas.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://help.hbomax.com/us/Answer/Detail/000002582", label: "Ayuda de HBO Max: SharePlay (en inglés)" },
			{ href: "https://www.engadget.com/maxs-shareplay-feature-for-ios-is-now-available-to-all-ad-free-subscribers-040624031.html", label: "Engadget: SharePlay en planes sin anuncios (en inglés)" },
			TELEPARTY_SUPPORT,
		],
		checked: CHECKED,
		anchor: "HBO Max party",
		notAffiliated: "HBO Max, Warner Bros. Discovery, Apple ni Teleparty",
	},

	hulu: {
		en: "/hulu-watch-party",
		name: "Hulu",
		title: "Hulu Watch Party: ver Hulu con amigos en Disney+",
		description:
			"Hulu no se vende aparte en España: sus títulos están en Disney+. Así se hace hoy una Hulu watch party en Chrome, cada uno en su cuenta.",
		h1: "Hulu Watch Party",
		heroLead: "En España, Hulu está dentro de Disney+. AniDachi sincroniza esos títulos en Chrome para computadora, cada uno en su cuenta.",
		cta: "Crear una Hulu watch party",
		answer: {
			strong:
				"En España, Hulu no se vende como servicio aparte. Desde el 8 de octubre de 2025, sus títulos están en la sección Hulu de Disney+. Para hacer una Hulu watch party, abre el título en Disney+ y AniDachi lo sincroniza en Chrome para computadora, cada persona en su propia cuenta.",
			rest: "La función Watch Party de Hulu ya no existe. La sala de AniDachi tiene chat, reacciones y llamadas de voz y video.",
		},
		howto: {
			heading: "Cómo ver títulos de Hulu con amigos: paso a paso",
			toc: "Paso a paso",
			steps: [
				install,
				{
					name: "Abre el título en Disney+",
					text: "Inicia sesión en disneyplus.com, entra en la sección Hulu y pon la película o el episodio, para que el reproductor esté en pantalla.",
				},
				createRoom,
				invite("el mismo título en su Disney+"),
			],
		},
		before: [
			{
				id: "where",
				heading: "¿Se puede ver Hulu en España?",
				toc: "Hulu en España",
				paras: [
					"No como servicio propio. Hulu no se vende aparte en España, pero sus series y películas están dentro de Disney+.",
					"El 8 de octubre de 2025, Disney cambió la sección Star de Disney+ por una sección llamada Hulu. El contenido siguió siendo el mismo; solo cambió el nombre.",
					"Así que si buscas algo de Hulu desde España, búscalo en Disney+. Lo que antes estaba en Star ahora está en Hulu.",
				],
			},
			{
				id: "together",
				heading: "Cómo ver Hulu juntos en Disney+",
				toc: "Ver Hulu juntos",
				paras: [
					"Como los títulos de Hulu se reproducen en Disney+, se ven juntos igual que cualquier título de Disney+. Cada persona abre la misma película o el mismo episodio en su cuenta, en Chrome para computadora, y AniDachi mantiene los reproductores en el mismo punto. Cuando el anfitrión pausa o retrocede, el reproductor de todos lo sigue.",
					"Todo lo que sirve para Disney+ sirve aquí: planes con anuncios, comparación con Teleparty y problemas comunes. Lo tienes en [Disney Plus watch party](/es/disney-plus-watch-party).",
				],
				grid: [
					{ title: "Cada uno con su Disney+", body: "Todos necesitan su propia suscripción a Disney+ y que el título esté en su catálogo." },
					roomGrid[1],
					{ title: "Tus amigos entran gratis", body: "El plan del anfitrión decide cuántas personas caben en la sala." },
				],
			},
			{
				id: "what-happened",
				heading: "¿Qué pasó con Hulu Watch Party?",
				toc: "Hulu Watch Party",
				paras: [
					"Ya no existe. Lo comprobamos con una cuenta de Hulu el 25 de noviembre de 2026. Hulu la lanzó en mayo de 2020 para su plan sin anuncios y la abrió a todos los suscriptores en diciembre de 2020. Sincronizaba hasta ocho personas en la computadora, con un chat compartido, pero sin voz ni video.",
					"Disney+ también quitó GroupWatch en 2023. Hoy ninguno de los dos tiene un botón para ver juntos, y los grupos usan una extensión como AniDachi o Teleparty.",
				],
			},
			{
				id: "not-working",
				heading: "¿La Hulu watch party no funciona?",
				toc: "Si no funciona",
				bullets: [
					{
						title: "No ves la sección Hulu",
						body: "Revisa en tu cuenta de Disney+ que tu plan y tu país la incluyen. Si no aparece, elijan un título de Disney+ que todos puedan abrir.",
					},
					{
						title: "Un amigo no encuentra el título",
						body: "El catálogo de Disney+ cambia según el país. Manda el nombre exacto antes de empezar para que todos lo comprueben.",
					},
					{
						title: "Abriste hulu.com",
						body: "AniDachi no funciona en hulu.com. Abre el título desde la sección Hulu de Disney+.",
					},
					{
						title: "No aparece la cápsula",
						body: "Revisa que AniDachi esté activado en Chrome y recarga la pestaña de Disney+. AniDachi no funciona en las apps de Disney+.",
					},
				],
			},
		],
		after: [
			{
				id: "discord",
				heading: "Hulu en Discord",
				toc: "Hulu en Discord",
				paras: [
					"Si compartes un título de Hulu en una llamada de Discord, tus amigos suelen ver una pantalla negra, porque el video tiene DRM. Sigan en Discord para hablar y pongan el título cada uno en su Disney+, sincronizado con AniDachi. Más en [ver películas en Discord](/es/discord-watch-party#hbo-max).",
				],
			},
		],
		ctaBand: {
			heading: "Vean juntos su próxima serie de Hulu",
			body: "Abre el episodio en la sección Hulu de Disney+ y envía la invitación a tus amigos.",
		},
		faq: [
			{
				question: "¿Hulu todavía tiene Watch Party?",
				answer: "No. La función Watch Party de Hulu ya no existe (lo comprobamos el 25 de noviembre de 2026). Para ver Hulu juntos hoy se usa una extensión como AniDachi.",
			},
			{
				question: "¿Dónde veo Hulu en España?",
				answer: "En Disney+. Desde el 8 de octubre de 2025, la sección Star de Disney+ se llama Hulu. Ábrela en Chrome para computadora y pon allí el título.",
			},
			{
				question: "¿Necesito una cuenta de Hulu?",
				answer: "No. En España basta con Disney+. Cada persona necesita su propia cuenta de Disney+ y que el título esté en su catálogo.",
			},
			{
				question: "¿Funciona con el plan de Disney+ con anuncios?",
				answer: "Sí. AniDachi mantiene la sala sincronizada durante los anuncios.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://techcrunch.com/2020/05/28/hulu-launches-a-new-watch-party-feature-for-virtual-viewing-parties-and-chat/", label: "TechCrunch: Hulu lanza Watch Party (en inglés)" },
			{ href: "https://www.macrumors.com/2020/12/02/hulu-watch-party-now-available/", label: "MacRumors: Watch Party para todos (en inglés)" },
			{ href: "https://www.tvinsider.com/1243201/when-is-hulu-shutting-down-2026/", label: "TV Insider: Hulu y Disney+ se unen (en inglés)" },
		],
		checked: "entre el 25 de noviembre y el 18 de diciembre de 2026",
		anchor: "Hulu watch party",
		worksOn: ["Hulu en Disney+", "Disney+", "Netflix", "Prime Video", "HBO Max", "YouTube", "Crunchyroll"],
		notAffiliated: "Hulu, Disney ni Teleparty",
	},

	discord: {
		en: "/guides/how-to-screen-share-netflix-on-discord",
		name: "Netflix",
		title: "Cómo transmitir Netflix en Discord sin pantalla negra",
		description:
			"Cómo transmitir Netflix en Discord paso a paso, por qué sale la pantalla negra en Discord y cómo ver la película en sincronía mientras hablan.",
		h1: "Cómo transmitir Netflix en Discord",
		heroLead: "En Discord, Netflix suele verse como una pantalla negra. Usen Discord para hablar y vean la película en sincronía, cada uno en su cuenta.",
		cta: "Ver Netflix juntos",
		answer: {
			strong:
				"Cómo transmitir Netflix en Discord: abre la película en Chrome y comparte la ventana con Go Live. Como el video de Netflix tiene DRM, tus amigos suelen ver la pantalla negra. Desactivar la aceleración por hardware a veces ayuda, pero no siempre.",
			rest: "La opción que no depende de compartir la pantalla: sigan hablando en Discord y que cada persona vea la película en su cuenta de Netflix, sincronizada con AniDachi en Chrome.",
		},
		howto: {
			heading: "Ver Netflix en Discord sin pantalla negra: paso a paso",
			toc: "Paso a paso",
			steps: [
				{
					name: "Quédense en la llamada de Discord",
					text: "Usen el canal de voz, el mensaje directo o el grupo de siempre. No compartan la pestaña de Netflix: Discord solo lleva las voces.",
				},
				install,
				{
					name: "Abran el mismo título, cada uno en su cuenta",
					text: "Cada persona entra en su cuenta de Netflix en Chrome y abre la misma película o el mismo episodio.",
				},
				{
					name: "Crea la sala y pega la invitación en Discord",
					text: "Haz clic en la cápsula de AniDachi, arriba a la derecha del reproductor, elige Crear sala y pega el enlace en el chat de Discord. Tus amigos entran gratis y el video va sincronizado.",
				},
			],
		},
		before: [
			{
				id: "why-black",
				heading: "Por qué sale la pantalla negra en Discord",
				toc: "Por qué sale negra",
				paras: [
					"Cuando compartes la pantalla, Discord graba la imagen de una ventana y se la envía a los demás. Con un juego o una página web funciona bien.",
					"Netflix protege su video. En Chrome usa un módulo llamado Widevine, y el video protegido no aparece en una captura de pantalla. Discord recoge lo que hay alrededor, como los subtítulos, la barra de progreso y el cursor, y deja un rectángulo negro en el lugar de la película. El sonido va por otro camino, por eso tus amigos suelen oírla sin verla.",
					"No es un fallo de Discord ni un problema con tu tarjeta gráfica. Con Prime Video, Disney+ y HBO Max pasa lo mismo. Si lo que quieren ver es anime, lean [cómo transmitir Crunchyroll en Discord](" +
						CRUNCHYROLL_DISCORD_GUIDE +
						").",
				],
			},
			{
				id: "go-live",
				heading: "Cómo compartir Netflix en Discord con Go Live",
				toc: "Go Live",
				paras: ["Go Live funciona igual en un canal de voz y en una llamada privada. Usa la app de Discord en Windows o macOS para que tus amigos oigan la película."],
				steps: [
					{ name: "Entra en un canal de voz o inicia una llamada", text: "En un servidor, entra en un canal de voz donde puedas transmitir. En un mensaje directo, inicia la llamada con el icono de teléfono o de cámara." },
					{ name: "Abre Netflix en Chrome", text: "Empieza la película o el episodio en una ventana de Chrome." },
					{ name: "Pulsa el icono de compartir pantalla", text: "En un servidor está en el panel de voz, abajo a la izquierda. En una llamada privada está en los controles de la llamada." },
					{ name: "Elige la ventana de Chrome y transmite", text: "Elige la ventana o la pantalla completa y la calidad. Sin Nitro, el máximo es 720p y 30 fps." },
				],
			},
			{
				id: "fix-black-screen",
				heading: "Cómo quitar la pantalla negra: aceleración por hardware",
				toc: "Quitar la pantalla negra",
				paras: [
					"Si tus amigos ven un rectángulo negro, la prueba habitual es desactivar dos opciones: la aceleración de gráficos de Chrome y la aceleración por hardware de Discord. A algunas personas les funciona.",
				],
				steps: [
					{ name: "Desactiva la aceleración en Chrome", text: "Abre Configuración, entra en Sistema, desactiva “Usar la aceleración de gráficos cuando esté disponible” y reinicia Chrome." },
					{ name: "Desactiva la aceleración en Discord", text: "Abre los ajustes de usuario con el icono de engranaje, entra en Voz y video y desactiva la aceleración por hardware." },
					{ name: "Comparte la ventana otra vez", text: "Reproduce la película, vuelve a compartir la ventana de Chrome y pregunta si ya se ve la imagen." },
					{ name: "Vuelve a activar la opción de Chrome", text: "Cuando termine la película, actívala de nuevo. Chrome funciona mejor con ella." },
				],
				note: "Esto no siempre funciona. Depende del navegador, de la computadora y de la tarjeta gráfica, y una actualización puede cambiarlo. Aunque funcione, tus amigos ven una copia con retraso y solo quien transmite puede pausar. Los Términos de uso de Netflix también dicen que la cuenta es para tu hogar.",
			},
			{
				id: "compare",
				heading: "¿Compartir la pantalla o usar Discord con AniDachi?",
				toc: "Comparación",
				compare: {
					columns: [
						{ id: "share", label: "Compartir la pantalla" },
						{ id: "anidachi", label: "Voz en Discord + AniDachi", highlight: true },
					],
					rows: [
						{ feature: "Imagen de Netflix", values: { share: "Suele verse negra; a veces aparece sin aceleración", anidachi: "Reproductor de Netflix de cada persona" } },
						{ feature: "Calidad", values: { share: "Hasta 720p y 30 fps; con Nitro, hasta 4K y 60 fps", anidachi: "La del plan y la conexión de cada persona" } },
						{ feature: "Retraso", values: { share: "Tus amigos ven una copia con retraso", anidachi: "Todos van por el mismo minuto" } },
						{ feature: "¿Todos necesitan Netflix?", values: { share: "Los términos de Netflix limitan la cuenta a un hogar", anidachi: "Sí, cada persona usa su cuenta" } },
						{ feature: "Personas", values: { share: "Hasta 50 por transmisión Go Live", anidachi: "{ROOMS}" } },
						{ feature: "Precio", values: { share: "Gratis; Nitro para más calidad", anidachi: "{FREE}" } },
					],
				},
			},
			{
				id: "mobile",
				heading: "¿Se puede transmitir Netflix en Discord desde el celular?",
				toc: "Desde el celular",
				paras: [
					"No. La ayuda de Discord sobre compartir pantalla en el móvil dice que Netflix no permite compartir ni la imagen ni el sonido desde la app.",
					"AniDachi tampoco tiene app para el móvil. Lo que sí pueden hacer es usar dos dispositivos: la llamada de Discord en el celular y la película en la computadora, sincronizada con AniDachi.",
				],
			},
			{
				id: "movies",
				heading: "¿Y la actividad Watch Together de Discord?",
				toc: "Watch Together",
				paras: [
					"Discord tiene una actividad para ver videos en grupo, Watch Together, pero solo reproduce YouTube. No usa tu cuenta de YouTube, así que también verás anuncios si pagas Premium.",
					"Para un video de YouTube, esa actividad es lo más rápido. Para una película de Netflix, usen Discord para hablar y una sala de AniDachi para el video. Empiecen por la [watch party de Netflix](/es/netflix-watch-party).",
					"Para comparar Watch Together, Go Live y AniDachi con cualquier servicio, lee la [guía de Discord watch party](/es/discord-watch-party).",
				],
			},
		],
		after: [],
		phone: false,
		ctaBand: {
			heading: "Vean Netflix juntos, sin pantalla negra",
			body: "Sigan en Discord para hablar y abran una sala de AniDachi en la película.",
		},
		faq: [
			esScreenQuestion,
			{
				question: "¿Cómo transmitir Netflix en Discord sin que se vea negro?",
				answer: "Prueba a desactivar la aceleración por hardware en Chrome antes de compartir la ventana. No siempre funciona, porque el video de Netflix está protegido. Lo más seguro es no compartir la pantalla: cada persona abre Netflix en su cuenta y AniDachi sincroniza la película mientras hablan por Discord.",
			},
			{
				question: "¿Por qué Netflix se ve negro en Discord?",
				answer: "Netflix protege el video con Widevine. Discord graba la ventana, pero el video protegido queda fuera de la captura. Por eso tus amigos ven un rectángulo negro, aunque oigan el sonido.",
			},
			{
				question: "¿Desactivar la aceleración por hardware quita la pantalla negra?",
				answer: "A veces. Depende del navegador, de la computadora y de la tarjeta gráfica, y puede dejar de funcionar tras una actualización. Vuelve a activar la opción de Chrome cuando termines.",
			},
			{
				question: "¿Es ilegal transmitir Netflix en Discord?",
				answer: "No damos asesoría legal. Los Términos de uso de Netflix dicen que el servicio es para uso personal, que no se comparte fuera del hogar y que no se puede eludir la protección del contenido. Si cada persona ve el título en su cuenta, no hace falta compartir la pantalla.",
			},
			{
				question: "¿Todos necesitan Netflix para verlo juntos?",
				answer: "Sí, para verlo en sincronía. Cada persona necesita su cuenta de Netflix y que el título esté disponible en su país. La sala de AniDachi es gratis para los invitados.",
			},
		],
		sources: [
			{ href: "https://support.discord.com/hc/es/articles/360040816151", label: "Discord: Go Live y compartir pantalla" },
			{ href: "https://support.discord.com/hc/es/articles/360058862134", label: "Discord: compartir pantalla en el móvil" },
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ", label: "Discord: Watch Together FAQ" },
			{ href: "https://help.netflix.com/legal/termsofuse", label: "Términos de uso de Netflix" },
			{ href: "https://help.netflix.com/es/node/27451", label: "Ayuda de Netflix: error M7701-1003 (Widevine en Chrome)" },
		],
		checked: "el 1 de diciembre de 2026",
		anchor: "Cómo transmitir Netflix en Discord",
		breadcrumbParent: { name: "Watch Party de Netflix", url: "/es/netflix-watch-party" },
		worksOn: ["tu llamada de Discord", "Netflix"],
		worksOnLabel: "Funciona con",
		notAffiliated: "Netflix ni a Discord",
	},

	"crunchyroll-discord": {
		en: "/guides/crunchyroll-watch-party-with-discord",
		name: "Crunchyroll",
		title: "Cómo transmitir Crunchyroll en Discord sin que se vea negro",
		description:
			"Cómo transmitir o compartir Crunchyroll en Discord desde la computadora, por qué se ve negro y cómo ver el episodio con amigos en sincronía.",
		h1: "Cómo transmitir Crunchyroll en Discord",
		heroLead: "Al compartir Crunchyroll en Discord, el video suele verse negro. Sigan en la llamada y vean el episodio en sincronía, cada uno en su cuenta.",
		cta: "Ver Crunchyroll juntos",
		answer: {
			strong:
				"Cómo transmitir Crunchyroll en Discord: abre el episodio en Chrome, entra en un canal de voz y comparte la ventana con Go Live. Crunchyroll protege su video contra copias, así que tus amigos suelen ver negro aunque oigan el audio.",
			rest: "Para que no dependa de eso, no compartan la pantalla: sigan hablando en Discord y que cada persona abra el episodio en su cuenta de Crunchyroll, sincronizado con AniDachi en Chrome para computadora.",
		},
		howto: {
			heading: "Cómo ver Crunchyroll en Discord sin que se vea negro: paso a paso",
			toc: "Sin que se vea negro",
			steps: [
				{
					name: "Quédense en la llamada de Discord",
					text: "Usen el canal de voz o el grupo de siempre para hablar. Nadie comparte la pestaña de Crunchyroll.",
				},
				install,
				{
					name: "Abran el mismo episodio, cada uno en su cuenta",
					text: "Cada persona entra en Crunchyroll en Chrome. Acuerden antes la temporada, el número y si lo ven doblado o con subtítulos.",
				},
				{
					name: "Crea la sala y pega la invitación en Discord",
					text: "Haz clic en la cápsula de AniDachi, arriba a la derecha del reproductor, elige Crear sala y pega el enlace en el chat de Discord. Tus amigos entran gratis y el episodio va sincronizado.",
				},
			],
		},
		before: [
			{
				id: "go-live",
				heading: "Cómo compartir Crunchyroll en Discord con Go Live",
				toc: "Compartir con Go Live",
				paras: [
					"Si prefieren compartir la pantalla, hagan una prueba antes de la noche de anime. Con un amigo en la llamada sabrás enseguida si en tu computadora se ve la imagen.",
				],
				steps: [
					{ name: "Abre el episodio en su propia ventana", text: "Entra en Crunchyroll en Chrome y deja el episodio solo en una ventana. Así no compartes otras pestañas." },
					{ name: "Entra en un canal de voz", text: "También sirve una llamada en un mensaje directo o en un grupo." },
					{ name: "Comparte la ventana de Chrome", text: "Pulsa el icono de compartir pantalla, elige la ventana del episodio y empieza a transmitir. Sin Nitro, el máximo es 720p y 30 fps." },
					{ name: "Pregunta qué ven y qué oyen", text: "Discord puede captar el audio en Windows, en macOS y en Chrome. En Linux no comparte el sonido." },
				],
			},
			{
				id: "why-black",
				heading: "Por qué Crunchyroll se ve negro en Discord",
				toc: "Por qué se ve negro",
				paras: [
					"Crunchyroll usa DRM, una protección que impide copiar el video. Cuando Discord graba la ventana, el video protegido puede quedar fuera de la imagen y en su lugar aparece un rectángulo negro. El audio va por otro camino, por eso a veces se oye el opening y no se ve nada.",
					"No es un problema de tu conexión ni de tu plan de Crunchyroll. Con Netflix pasa lo mismo, y lo explicamos en [cómo transmitir Netflix en Discord](/es/como-transmitir-netflix-en-discord).",
				],
			},
			{
				id: "fix-black-screen",
				heading: "Qué probar si la pantalla sale negra",
				toc: "Qué probar",
				paras: ["Estos ajustes ayudan a algunas personas, no a todas."],
				steps: [
					{ name: "Desactiva la aceleración en Chrome", text: "Abre Configuración, entra en Sistema, desactiva “Usar la aceleración de gráficos cuando esté disponible” y reinicia Chrome." },
					{ name: "Desactiva la aceleración en Discord", text: "En los ajustes de usuario, entra en Voz y video, abre la pestaña Video y busca la aceleración de hardware en la sección de opciones avanzadas." },
					{ name: "En Mac, revisa el permiso", text: "En los ajustes de privacidad de macOS, comprueba que Discord tenga permiso para grabar la pantalla." },
					{ name: "Comparte la ventana otra vez", text: "Detén la transmisión, vuelve a empezarla y pregunta si ya se ve. Al terminar, activa de nuevo las dos opciones." },
				],
				note: "Aunque funcione, tus amigos ven una copia con retraso y solo tú puedes pausar. Los términos de Crunchyroll también prohíben retransmitir sus videos y saltarse la protección DRM.",
			},
			{
				id: "compare",
				heading: "¿Compartir la pantalla o usar Discord con AniDachi?",
				toc: "Comparación",
				compare: {
					columns: [
						{ id: "share", label: "Compartir la pantalla" },
						{ id: "anidachi", label: "Voz en Discord + AniDachi", highlight: true },
					],
					rows: [
						{ feature: "Imagen de Crunchyroll", values: { share: discordScreen, anidachi: "Reproductor de Crunchyroll de cada persona" } },
						{ feature: "Doblaje y subtítulos", values: { share: "Los que elija quien transmite", anidachi: "Cada persona elige los suyos" } },
						{ feature: "Quién puede pausar", values: { share: "Solo quien transmite", anidachi: "El anfitrión, y se pausa para todos" } },
						{ feature: "Calidad", values: { share: "Hasta 720p y 30 fps; con Nitro, hasta 4K y 60 fps", anidachi: "La del plan y la conexión de cada persona" } },
						{ feature: "¿Todos necesitan Crunchyroll?", values: { share: "Los términos de Crunchyroll limitan la cuenta a un hogar", anidachi: "Sí, cada persona usa su cuenta" } },
						{ feature: "Personas", values: { share: "Hasta 50 espectadores por transmisión", anidachi: "{ROOMS}" } },
						{ feature: "Precio", values: { share: "Gratis; Nitro para más calidad", anidachi: "{FREE}" } },
					],
				},
			},
			{
				id: "mobile",
				heading: "¿Se puede transmitir Crunchyroll en Discord desde el celular?",
				toc: "Desde el celular",
				paras: [
					"No cuentes con eso. Discord permite compartir la pantalla del celular, pero avisa de que algunas apps de streaming bloquean la imagen y el sonido. Menciona Netflix y Spotify; de Crunchyroll no dice nada. Como su video está protegido, también puede salir negro.",
					"AniDachi tampoco funciona en el celular. Lo que sí pueden hacer es usar dos dispositivos: la llamada de Discord en el celular y el episodio en la computadora, sincronizado con AniDachi.",
				],
			},
			{
				id: "connect",
				heading: "¿Conectar Crunchyroll con Discord sirve para verlo juntos?",
				toc: "Conectar las cuentas",
				paras: [
					"No. La conexión oficial entre Crunchyroll y Discord muestra en tu perfil qué anime, temporada y episodio estás viendo. No comparte el video. Se activa en Discord, en Ajustes de usuario > Conexiones.",
					"La actividad Watch Together de Discord tampoco abre Crunchyroll, porque solo reproduce YouTube. En la [guía de Discord watch party](/es/discord-watch-party) comparamos todas las opciones.",
				],
			},
		],
		after: [],
		phone: false,
		ctaBand: {
			heading: "Vean el próximo episodio sin pantalla negra",
			body: "Sigan en Discord para hablar y abran una sala de AniDachi en el episodio.",
		},
		faq: [
			{
				question: "¿Se puede transmitir Crunchyroll en Discord?",
				answer: "Puedes intentarlo con Go Live desde la computadora, pero el video suele verse negro porque está protegido. Para ver un episodio entero, es mejor que cada persona lo abra en su cuenta y usar Discord solo para hablar.",
			},
			{
				question: "¿Por qué mis amigos oyen Crunchyroll pero no ven la imagen?",
				answer: "Discord captura el audio y la imagen por separado. La protección de Crunchyroll afecta a la imagen, así que el sonido puede llegar bien aunque el video salga negro.",
			},
			{
				question: "¿Todos necesitan una cuenta de Crunchyroll?",
				answer: "Para verlo en sincronía con AniDachi, sí. Cada persona necesita su propio plan y que el episodio esté disponible en su país. El plan Fan es suficiente. Entrar en la sala de AniDachi es gratis para los invitados.",
			},
			{
				question: "¿Unos pueden verlo doblado y otros con subtítulos?",
				answer: "Con AniDachi, sí: cada persona elige el audio y los subtítulos en su reproductor. Comprueben antes que las dos versiones duren lo mismo. Si compartes la pantalla, todos ven la versión que elegiste tú.",
			},
			{
				question: "¿Crunchyroll permite transmitir en Discord?",
				answer: "No damos asesoría legal. Los términos de Crunchyroll dicen que la cuenta es para las personas de tu hogar y prohíben retransmitir el contenido y saltarse la protección DRM. Si cada persona ve el episodio en su cuenta, no hace falta compartir la pantalla.",
			},
			esScreenQuestion,
		],
		sources: [
			{ href: "https://support.discord.com/hc/es/articles/360040816151", label: "Discord: Go Live y compartir pantalla" },
			{ href: "https://support.discord.com/hc/es/articles/360045138471", label: "Discord: problemas de voz y video" },
			{ href: "https://support.discord.com/hc/es/articles/360058862134", label: "Discord: compartir pantalla en el móvil" },
			{ href: "https://support.discord.com/hc/es/articles/9929188048023", label: "Discord: conexión con Crunchyroll" },
			{ href: "https://www.crunchyroll.com/tos/", label: "Términos de servicio de Crunchyroll" },
		],
		checked: "el 2 de enero de 2027",
		published: "2027-01-02",
		anchor: "Cómo transmitir Crunchyroll en Discord",
		breadcrumbParent: { name: "Crunchyroll Party", url: "/es/crunchyroll-watch-party" },
		worksOn: ["tu llamada de Discord", "Crunchyroll"],
		worksOnLabel: "Funciona con",
		notAffiliated: "Crunchyroll ni a Discord",
	},

	app: {
		en: "/watch-party-app",
		name: "AniDachi",
		title: "App para ver películas con amigos a distancia: cuál elegir",
		description:
			"App para ver películas con amigos a distancia: comparamos AniDachi, Teleparty, Watch2Gether, Rave y Kosmi por servicios compatibles, llamadas y precio.",
		h1: "App para ver películas con amigos",
		heroLead: "Vean películas a distancia en Netflix, Prime Video, Disney+, HBO Max, YouTube y Crunchyroll. Cada uno en su cuenta, todos en sincronía.",
		cta: "Añadir a Chrome",
		answer: {
			strong:
				"AniDachi es una app para ver películas con amigos a distancia. Es una extensión de Chrome para computadora que sincroniza Netflix, Prime Video, Disney+, HBO Max, YouTube y Crunchyroll, con chat y llamadas de voz y video.",
			rest: "Si tu grupo usa el móvil, prueba Kosmi o Rave (en Android). Para ver YouTube sin instalar nada, Watch2Gether es una buena opción.",
		},
		howto: {
			heading: "Cómo ver películas juntos a distancia: paso a paso",
			toc: "Paso a paso",
			steps: [
				install,
				{ name: "Abre la película", text: "Entra en tu servicio de streaming y empieza la película o el episodio en Chrome." },
				createRoom,
				invite("el mismo título"),
			],
		},
		before: [
			{
				id: "services",
				heading: "En qué servicios funciona AniDachi",
				toc: "Servicios",
				paras: ["Usas la misma extensión en todos:"],
				bullets: [
					{ title: "Netflix", body: "En el reproductor, netflix.com/watch/. Guía: [watch party de Netflix](/es/netflix-watch-party)." },
					{ title: "Crunchyroll", body: "Con cualquier plan, desde el Fan. Guía: [Crunchyroll party](/es/crunchyroll-watch-party)." },
					{ title: "Prime Video", body: "En primevideo.com, también con anuncios, alquileres y canales." },
					{ title: "Disney+", body: "Películas y series, también en los planes con anuncios. Incluye los títulos de Hulu donde estén disponibles." },
					{ title: "HBO Max", body: "En hbomax.com, con cualquier plan." },
					{ title: "YouTube", body: "Videos en la página youtube.com/watch. Los Shorts no funcionan." },
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty, Watch2Gether, Rave y Kosmi: comparación",
				toc: "Comparación",
				paras: ["Comparamos los servicios que cada app menciona en sus propias páginas. “No lo menciona” significa que no encontramos ese servicio allí."],
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "w2g", label: "Watch2Gether" },
						{ id: "rave", label: "Rave" },
						{ id: "kosmi", label: "Kosmi" },
					],
					rows: [
						{ feature: "Cómo funciona", values: { anidachi: "Extensión de Chrome, reproductor de cada persona", teleparty: "Extensión; apps para móvil", w2g: "Web; extensión para algunos servicios", rave: "App para móvil y computadora", kosmi: "Web con navegador compartido" } },
						{ feature: "Móvil", values: { anidachi: "no", teleparty: "Apps con menos servicios", w2g: "yes", rave: "Android; retirada de la App Store", kosmi: "yes" } },
						{ feature: "Netflix", values: { anidachi: "yes", teleparty: "yes", w2g: "Con la extensión", rave: "yes", kosmi: "yes" } },
						{ feature: "Prime Video", values: { anidachi: "yes", teleparty: "yes", w2g: "Con la extensión", rave: "yes", kosmi: "yes" } },
						{ feature: "Disney+", values: { anidachi: "yes", teleparty: "yes", w2g: "Con la extensión", rave: "yes", kosmi: "yes" } },
						{ feature: "HBO Max", values: { anidachi: "yes", teleparty: "yes", w2g: "No lo menciona", rave: "yes", kosmi: "yes" } },
						{ feature: "YouTube", values: { anidachi: "yes", teleparty: "yes", w2g: "yes", rave: "yes", kosmi: "yes" } },
						{ feature: "Crunchyroll", values: { anidachi: "yes", teleparty: "Solo con Premium", w2g: "No lo menciona", rave: "yes", kosmi: "No lo menciona" } },
						{ feature: "Voz y video", values: { anidachi: "Incluidos, junto al reproductor", teleparty: "Solo con Premium", w2g: "Chat de texto y webcams", rave: "Voz y texto", kosmi: "Gratis" } },
						{ feature: "Precio", values: { anidachi: "{FREE}", teleparty: "Gratis; Premium US$ 6.59 al mes o US$ 47.88 al año", w2g: "Gratis, sin cuenta", rave: "Gratis con anuncios; Premium sin anuncios", kosmi: "Gratis; Premium opcional" } },
					],
				},
			},
			{
				id: "site",
				heading: "Ver películas con amigos online sin instalar nada",
				toc: "Sin instalar nada",
				paras: [
					"Watch2Gether y Kosmi se abren en el navegador. Watch2Gether va muy bien para YouTube. Kosmi abre un navegador compartido, así que todos ven la misma pantalla.",
					"Con una extensión como AniDachi, cada persona ve la película en su reproductor y con la calidad de su plan. No se comparte ninguna pantalla, así que no aparece el rectángulo negro que suele salir en Netflix o Prime Video.",
				],
			},
			{
				id: "occasions",
				heading: "Qué necesitas según el plan",
				toc: "Según el plan",
				bullets: [
					{ title: "Pareja o amigos a distancia", body: "Una sala Free alcanza para dos personas y hasta {FREE_ROOM}. Vean cómo [empezar con AniDachi](/es)." },
					{ title: "Noche de anime", body: "Elijan un estreno en el [calendario Crunchyroll](/es/herramientas/calendario-crunchyroll) y abran una [Crunchyroll party](/es/crunchyroll-watch-party)." },
					{ title: "Grupo en Discord", body: "Sigan en la llamada y eviten la pantalla negra: [cómo transmitir Netflix en Discord](/es/como-transmitir-netflix-en-discord)." },
					{ title: "Una película entera", body: "Free incluye 30 minutos al día. Para una película completa, mira los [planes Plus y Pro](/es/precios)." },
				],
			},
		],
		after: [],
		ctaBand: {
			heading: "Vean juntos la próxima película",
			body: "Instala AniDachi, abre la película y envía la invitación a tus amigos.",
		},
		faq: [
			{
				question: "¿Cuál es la mejor app para ver películas juntos?",
				answer: "Depende del grupo. En computadora, con Netflix, Prime Video, Disney+, HBO Max, YouTube o Crunchyroll y con llamadas incluidas, AniDachi. En el móvil, Kosmi o Rave para Android. Para ver solo YouTube sin instalar nada, Watch2Gether.",
			},
			{
				question: "¿Hay una app para ver películas juntos en el celular?",
				answer: "AniDachi funciona solo en Chrome para computadora. Kosmi se abre en el navegador del móvil y Rave tiene app para Android. La web de Rave dice que Apple retiró su app de la App Store (consultado el 23 de noviembre de 2026).",
			},
			{
				question: "¿Todos necesitan pagar el servicio de streaming?",
				answer: "Cada persona necesita acceso al servicio y al mismo título en su país. La cuenta de AniDachi de los invitados es gratis.",
			},
			{
				question: "¿Hay una extensión de watch party para todos los servicios?",
				answer: "Todavía no. AniDachi funciona con Netflix, Prime Video, Disney+, HBO Max, YouTube y Crunchyroll, y con los títulos de Hulu en Disney+. Es la misma extensión en todos.",
			},
			{
				question: "¿AniDachi funciona con los planes con anuncios?",
				answer: "Sí, en Prime Video, Disney+ y HBO Max. Los anuncios pueden empezar en momentos distintos; la sala se vuelve a sincronizar cuando terminan.",
			},
		],
		sources: [
			TELEPARTY_SUPPORT,
			{ href: "https://w2g.tv", label: "Watch2Gether" },
			{ href: "https://rave.io/faq", label: "preguntas frecuentes de Rave" },
			{ href: "https://rave.io/", label: "web de Rave (aviso sobre la App Store)" },
			{ href: "https://kosmi.io/teleparty-alternative/", label: "Kosmi" },
		],
		checked: "entre el 19 de noviembre y el 17 de diciembre de 2026",
		anchor: "App para ver películas con amigos",
		worksOn: ["Netflix", "Prime Video", "Disney+", "HBO Max", "YouTube", "Crunchyroll", "Hulu en Disney+"],
		notAffiliated: "Teleparty, Watch2Gether, Rave ni Kosmi",
	},
} satisfies Record<string, LandingPage>;
