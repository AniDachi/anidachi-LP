import { getPlanPolicy } from "@anidachi/protocol";
import { esHomeFAQ } from "./es-home";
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
	faq: [esHomeFAQ[5], esHomeFAQ[7], esHomeFAQ[8]],
	more: {
		heading: "Más formas de ver juntos",
		intro:
			"AniDachi también funciona con Prime Video, Disney+, HBO Max y YouTube. Si es tu primera vez, empieza por cómo [ver películas, series y anime juntos](/es).",
	},
	links: [
		{ href: "/es/netflix-watch-party", label: "Watch party de Netflix" },
		{ href: "/es/crunchyroll-watch-party", label: "Crunchyroll party" },
		{ href: DISCORD_GUIDE, label: "Cómo transmitir Netflix en Discord" },
		{ href: "/es/app-para-ver-peliculas-juntos", label: "App para ver películas juntos" },
		{ href: "/es/herramientas/calendario-crunchyroll", label: "Calendario Crunchyroll" },
	],
	huluLabel: "Hulu en Disney+",
	sources: (checked) => `Fuentes, consultadas ${checked}:`,
	disclaimer: (names) => `AniDachi no está afiliado a ${names}.`,
	affiliates: (name) => `${name} ni a Teleparty`,
};

const discordBlock = (service: string): LandingBlock => ({
	id: "discord",
	heading: `${service} en Discord`,
	toc: `${service} en Discord`,
	paras: [
		`Si compartes ${service} en una llamada de Discord, tus amigos suelen ver una pantalla negra aunque oigan el sonido. La causa es el DRM que protege el video. Pueden seguir en Discord para hablar y reproducir el título cada uno en su cuenta, sincronizado con AniDachi.`,
		`Los pasos y las posibles soluciones están en [cómo transmitir Netflix en Discord](${DISCORD_GUIDE}).`,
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
			hostQuestion,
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
		],
		after: [discordBlock("Crunchyroll")],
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
					"No es un fallo de Discord ni un problema con tu tarjeta gráfica. Con Prime Video, Disney+, HBO Max y Crunchyroll pasa lo mismo.",
				],
			},
			{
				id: "go-live",
				heading: "Cómo compartir Netflix con Go Live",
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
				heading: "Cómo ver películas en Discord",
				toc: "Películas en Discord",
				paras: [
					"Discord tiene una actividad para ver videos en grupo, Watch Together, pero solo reproduce YouTube. No usa tu cuenta de YouTube, así que también verás anuncios si pagas Premium.",
					"Para un video de YouTube, esa actividad es lo más rápido. Para una película de Netflix, usen Discord para hablar y una sala de AniDachi para el video. Empiecen por la [watch party de Netflix](/es/netflix-watch-party).",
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

	app: {
		en: "/watch-party-app",
		name: "AniDachi",
		title: "App para ver películas juntos a distancia: cuál elegir",
		description:
			"App para ver películas juntos a distancia: comparamos AniDachi, Teleparty, Watch2Gether, Rave y Kosmi por servicios compatibles, llamadas y precio.",
		h1: "App para ver películas juntos",
		heroLead: "Vean películas a distancia en Netflix, Prime Video, Disney+, HBO Max, YouTube y Crunchyroll. Cada uno en su cuenta, todos en sincronía.",
		cta: "Añadir a Chrome",
		answer: {
			strong:
				"AniDachi es una app para ver películas juntos a distancia. Es una extensión de Chrome para computadora que sincroniza Netflix, Prime Video, Disney+, HBO Max, YouTube y Crunchyroll, con chat y llamadas de voz y video.",
			rest: "Si tu grupo usa el móvil, prueba Kosmi o Rave (en Android). Para ver YouTube sin instalar nada, Watch2Gether es una buena opción.",
		},
		howto: {
			heading: "Cómo ver películas con amigos online: paso a paso",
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
		],
		sources: [
			TELEPARTY_SUPPORT,
			{ href: "https://w2g.tv", label: "Watch2Gether" },
			{ href: "https://rave.io/faq", label: "preguntas frecuentes de Rave" },
			{ href: "https://rave.io/", label: "web de Rave (aviso sobre la App Store)" },
			{ href: "https://kosmi.io/teleparty-alternative/", label: "Kosmi" },
		],
		checked: "entre el 19 de noviembre y el 17 de diciembre de 2026",
		anchor: "App para ver películas juntos",
		worksOn: ["Netflix", "Prime Video", "Disney+", "HBO Max", "YouTube", "Crunchyroll", "Hulu en Disney+"],
		notAffiliated: "Teleparty, Watch2Gether, Rave ni Kosmi",
	},
} satisfies Record<string, LandingPage>;
