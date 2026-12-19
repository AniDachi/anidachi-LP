/**
 * Copy for the weekly Crunchyroll calendar in the languages that share one layout
 * (components/tools/localized-calendar.tsx). The episode list comes from
 * lib/tools/crunchyroll-schedule.ts; keep the One Piece facts in step with ONE_PIECE_STATUS there.
 */
export type CalendarLocale = "es" | "fr" | "it" | "ko" | "pt-BR";

interface CalendarCopy {
	/** Also the H1. The layout adds " | AniDachi". */
	title: string;
	description: (range: string, count: number) => string;
	intro: (range: string, count: number, checked: string) => string;
	home: string;
	tools: string;
	/** Time zone in the server-rendered list; the browser then switches to the visitor's own. */
	zone: string;
	episode: (number: string) => string;
	finalEpisode: string;
	sections: { heading: string; paras: string[] }[];
	together: { heading: string; text: string; link: string };
	faq: { question: string; answer: string }[];
}

export const CALENDARS: Record<CalendarLocale, CalendarCopy> = {
	es: {
		title: "Calendario Crunchyroll: estrenos de la semana",
		description: (range, count) =>
			`Calendario de Crunchyroll del ${range}: ${count} episodios nuevos con día y hora en tu zona horaria. Lo revisamos cada lunes.`,
		intro: (range, count, checked) =>
			`El calendario de Crunchyroll para la semana del ${range} incluye ${count} episodios nuevos con subtítulos, cada uno con su hora prevista en tu zona horaria. Lo revisamos cada lunes; la última vez fue el ${checked}.`,
		home: "Inicio",
		tools: "Herramientas",
		zone: "Europe/Madrid",
		episode: (n) => `Episodio ${n}`,
		finalEpisode: "Último episodio",
		sections: [
			{
				heading: "Cómo leer los horarios",
				paras: [
					"Crunchyroll publica la mayoría de los episodios poco después de su emisión en Japón. La lista empieza con la hora de España y cambia a la de tu dispositivo al cargar. También puedes elegir otra zona con los botones.",
					"Japón no cambia la hora en invierno ni en verano. Por eso, cuando tu país cambia el reloj, la misma serie puede salir una hora antes o después. Un horario también puede moverse a última hora: abre el episodio en Crunchyroll antes de avisar a tu grupo.",
				],
			},
			{
				heading: "¿Subtítulos o doblaje?",
				paras: [
					"Este calendario muestra los episodios con subtítulos. Los doblajes suelen llegar más tarde y no todas las series los tienen. Si tu grupo prefiere el doblaje, comprueben en Crunchyroll hasta qué episodio está disponible.",
				],
			},
		],
		together: {
			heading: "Cómo ver el estreno juntos",
			text: "Cuando salga el episodio, ábrelo en Chrome y crea una sala desde la cápsula de AniDachi. Tus amigos entran gratis y cada uno lo ve con su propia cuenta de Crunchyroll. Los pasos están en la guía de",
			link: "watch party de Crunchyroll",
		},
		faq: [
			{ question: "¿A qué hora salen los episodios en Crunchyroll?", answer: "Cada serie tiene su propio horario, casi siempre poco después de la emisión en Japón. La mayoría llega por la mañana en México y por la tarde en España. La hora de cada serie está en la lista, en tu zona horaria." },
			{ question: "¿Cuándo vuelve One Piece?", answer: "One Piece está en pausa desde el episodio 1180, del 27 de septiembre de 2026. Los episodios nuevos vuelven en 2027, con 26 al año." },
			{ question: "¿Están todas las series en mi país?", answer: "No siempre. La lista sigue el calendario internacional de Crunchyroll y el catálogo cambia según el país. Si no encuentras una serie, puede que no tenga licencia en el tuyo." },
			{ question: "¿Se puede ver el episodio nuevo en grupo?", answer: "Sí. Una persona crea una sala con AniDachi en Chrome y las demás entran gratis. Cada una necesita acceso al episodio con su propia cuenta de Crunchyroll." },
		],
	},
	fr: {
		title: "Calendrier Crunchyroll : sorties de la semaine",
		description: (range, count) =>
			`Calendrier Crunchyroll du ${range} : ${count} nouveaux épisodes avec le jour et l’heure dans ton fuseau horaire. Vérifié chaque lundi.`,
		intro: (range, count, checked) =>
			`Le calendrier Crunchyroll de la semaine du ${range} compte ${count} nouveaux épisodes sous-titrés, chacun avec son heure prévue dans ton fuseau horaire. Nous le vérifions chaque lundi, la dernière fois le ${checked}.`,
		home: "Accueil",
		tools: "Outils",
		zone: "Europe/Paris",
		episode: (n) => `Épisode ${n}`,
		finalEpisode: "Dernier épisode",
		sections: [
			{
				heading: "Comment lire les horaires",
				paras: [
					"Crunchyroll met en ligne la plupart des épisodes peu après leur diffusion au Japon. La liste s’affiche d’abord à l’heure de Paris, puis passe à celle de ton appareil. Les boutons permettent de choisir un autre fuseau.",
					"Le Japon ne change pas d’heure. Quand ton pays passe à l’heure d’hiver ou d’été, la même série peut donc sortir une heure plus tôt ou plus tard. Un horaire peut aussi bouger au dernier moment : ouvre l’épisode sur Crunchyroll avant de prévenir ton groupe.",
				],
			},
			{
				heading: "VOSTFR ou VF ?",
				paras: [
					"Ce calendrier montre les épisodes sous-titrés. La VF arrive en général plus tard et toutes les séries n’en ont pas. Si ton groupe préfère la VF, vérifiez sur Crunchyroll jusqu’à quel épisode elle est disponible.",
				],
			},
		],
		together: {
			heading: "Comment regarder la sortie ensemble",
			text: "À la sortie de l’épisode, ouvre-le dans Chrome et crée un salon depuis la capsule AniDachi. Tes amis te rejoignent gratuitement et chacun regarde avec son propre compte Crunchyroll. Les étapes sont dans le guide",
			link: "Crunchyroll watch party",
		},
		faq: [
			{ question: "À quelle heure sortent les épisodes sur Crunchyroll ?", answer: "Chaque série a son horaire, presque toujours peu après la diffusion au Japon. En France, la plupart arrivent l’après-midi ou en début de soirée. L’heure de chaque série figure dans la liste, dans ton fuseau horaire." },
			{ question: "Quand revient One Piece ?", answer: "One Piece est en pause depuis l’épisode 1180, du 27 septembre 2026. Les nouveaux épisodes reviennent en 2027, au rythme de 26 par an." },
			{ question: "Toutes les séries sont-elles disponibles dans mon pays ?", answer: "Pas toujours. La liste suit le calendrier international de Crunchyroll et le catalogue change selon le pays. Si une série manque, elle n’a peut-être pas de licence chez toi." },
			{ question: "Peut-on regarder le nouvel épisode à plusieurs ?", answer: "Oui. Une personne crée un salon avec AniDachi dans Chrome et les autres la rejoignent gratuitement. Chacun doit avoir accès à l’épisode avec son propre compte Crunchyroll." },
		],
	},
	it: {
		title: "Calendario Crunchyroll: uscite della settimana",
		description: (range, count) =>
			`Calendario Crunchyroll ${range}: ${count} nuovi episodi con giorno e ora nel tuo fuso orario. Lo controlliamo ogni lunedì.`,
		intro: (range, count, checked) =>
			`Il calendario Crunchyroll per la settimana ${range} comprende ${count} nuovi episodi con sottotitoli, ognuno con l’orario previsto nel tuo fuso. Lo controlliamo ogni lunedì, l’ultima volta il ${checked}.`,
		home: "Home",
		tools: "Strumenti",
		zone: "Europe/Rome",
		episode: (n) => `Episodio ${n}`,
		finalEpisode: "Ultimo episodio",
		sections: [
			{
				heading: "Come leggere gli orari",
				paras: [
					"Crunchyroll pubblica quasi tutti gli episodi poco dopo la messa in onda in Giappone. La lista parte con l’ora italiana e poi passa a quella del tuo dispositivo. Con i pulsanti puoi scegliere un altro fuso.",
					"In Giappone non c’è l’ora legale. Quando in Italia si spostano le lancette, la stessa serie può quindi uscire un’ora prima o dopo. Un orario può anche cambiare all’ultimo: apri l’episodio su Crunchyroll prima di avvisare il gruppo.",
				],
			},
			{
				heading: "Sottotitoli o doppiaggio?",
				paras: [
					"Questo calendario mostra gli episodi con sottotitoli. Il doppiaggio di solito arriva più tardi e non tutte le serie ce l’hanno. Se il tuo gruppo preferisce il doppiaggio, controllate su Crunchyroll fino a quale episodio è disponibile.",
				],
			},
		],
		together: {
			heading: "Come guardare l’uscita insieme",
			text: "Quando esce l’episodio, aprilo in Chrome e crea una stanza dalla capsula AniDachi. I tuoi amici entrano gratis e ognuno guarda con il proprio account Crunchyroll. I passaggi sono nella guida al",
			link: "Crunchyroll party",
		},
		faq: [
			{ question: "A che ora escono gli episodi su Crunchyroll?", answer: "Ogni serie ha il suo orario, quasi sempre poco dopo la messa in onda in Giappone. In Italia la maggior parte arriva nel pomeriggio o in prima serata. L’ora di ogni serie è nella lista, nel tuo fuso orario." },
			{ question: "Quando torna One Piece?", answer: "One Piece è in pausa dall’episodio 1180, del 27 settembre 2026. I nuovi episodi tornano nel 2027, con 26 episodi all’anno." },
			{ question: "Tutte le serie sono disponibili in Italia?", answer: "Non sempre. La lista segue il calendario internazionale di Crunchyroll e il catalogo cambia da Paese a Paese. Se non trovi una serie, forse non ha la licenza per l’Italia." },
			{ question: "Si può guardare il nuovo episodio in gruppo?", answer: "Sì. Una persona crea una stanza con AniDachi in Chrome e le altre entrano gratis. Ognuno deve poter aprire l’episodio con il proprio account Crunchyroll." },
		],
	},
	ko: {
		title: "크런치롤 편성표: 이번 주 공개 일정",
		description: (range, count) =>
			`${range} 크런치롤 공개 일정이에요. 새 에피소드 ${count}개의 요일과 시간을 내 시간대로 확인하고, 친구와 같이 볼 애니를 골라 보세요. 매주 월요일에 확인해요.`,
		intro: (range, count, checked) =>
			`${range}에 크런치롤에서 공개될 자막판 새 에피소드는 ${count}개예요. 예정 시간은 내 시간대로 보여 드려요. 매주 월요일에 확인하고, 마지막 확인일은 ${checked}이에요.`,
		home: "홈",
		tools: "도구",
		zone: "Asia/Seoul",
		episode: (n) => `${n}화`,
		finalEpisode: "마지막 화",
		sections: [
			{
				heading: "공개 시간 보는 방법",
				paras: [
					"크런치롤은 대부분의 에피소드를 일본 방영 직후에 공개해요. 한국과 일본은 시간이 같아요. 다른 나라에 있는 친구와 볼 때는 버튼으로 시간대를 바꿔 보세요.",
					"일정은 갑자기 바뀔 수 있고, 이 목록은 크런치롤의 해외 일정을 기준으로 해요. 친구를 초대하기 전에 한국 크런치롤에서 에피소드가 열리는지 먼저 확인하세요.",
				],
			},
		],
		together: {
			heading: "새 에피소드를 같이 보는 방법",
			text: "에피소드가 공개되면 컴퓨터의 Chrome에서 열고 AniDachi 캡슐로 방을 만드세요. 친구는 무료로 들어오고, 각자 자기 크런치롤 계정으로 봐요. 자세한 방법은 여기에서 확인하세요:",
			link: "크런치롤 같이보기",
		},
		faq: [
			{ question: "크런치롤 새 에피소드는 언제 올라와요?", answer: "작품마다 시간이 달라요. 대부분 일본 방영 직후에 공개돼요. 작품별 시간은 위 목록에서 확인하세요." },
			{ question: "원피스는 언제 다시 시작해요?", answer: "원피스는 2026년 9월 27일 1180화 이후 쉬고 있어요. 새 에피소드는 2027년에 돌아오고, 1년에 26화씩 방영돼요." },
			{ question: "목록에 있는 작품을 한국에서 모두 볼 수 있어요?", answer: "아니요. 나라마다 볼 수 있는 작품이 달라요. 한국 크런치롤에서 작품이 열리는지 확인하세요." },
		],
	},
	"pt-BR": {
		title: "Calendário Crunchyroll: lançamentos da semana",
		description: (range, count) =>
			`Calendário da Crunchyroll de ${range}: ${count} episódios novos com dia e hora no seu fuso horário. Conferimos a lista toda segunda-feira.`,
		intro: (range, count, checked) =>
			`O calendário da Crunchyroll para a semana de ${range} tem ${count} episódios novos com legendas, cada um com o horário previsto no seu fuso. Conferimos a lista toda segunda-feira; a última vez foi em ${checked}.`,
		home: "Início",
		tools: "Ferramentas",
		zone: "America/Sao_Paulo",
		episode: (n) => `Episódio ${n}`,
		finalEpisode: "Último episódio",
		sections: [
			{
				heading: "Como ler os horários",
				paras: [
					"A Crunchyroll publica a maioria dos episódios pouco depois da exibição no Japão. A lista começa no horário de Brasília e muda para o do seu aparelho. Você também pode escolher outro fuso nos botões.",
					"O Brasil e o Japão não usam horário de verão, então o horário de cada série costuma ser o mesmo toda semana. Mesmo assim, ele pode mudar na última hora: abra o episódio na Crunchyroll antes de avisar o grupo.",
				],
			},
			{
				heading: "Legendado ou dublado?",
				paras: [
					"Este calendário mostra os episódios legendados. A dublagem costuma chegar depois, e nem toda série tem. Se o seu grupo prefere dublado, confiram na Crunchyroll até qual episódio a dublagem já saiu.",
				],
			},
		],
		together: {
			heading: "Como assistir à estreia em grupo",
			text: "Quando o episódio sair, abra o vídeo no Chrome e crie uma sala pela cápsula do AniDachi. Seus amigos entram de graça e cada um assiste com a própria conta da Crunchyroll. O passo a passo está no guia de",
			link: "watch party na Crunchyroll",
		},
		faq: [
			{ question: "Que horas saem os episódios na Crunchyroll?", answer: "Cada série tem o seu horário, quase sempre pouco depois da exibição no Japão. No Brasil, a maioria sai de manhã ou no começo da tarde. O horário de cada série está na lista, no seu fuso." },
			{ question: "Quando One Piece volta?", answer: "One Piece está em pausa desde o episódio 1180, de 27 de setembro de 2026. Os episódios novos voltam em 2027, com 26 por ano." },
			{ question: "Todas as séries estão disponíveis no Brasil?", answer: "Nem sempre. A lista segue o calendário internacional da Crunchyroll, e o catálogo muda de país para país. Se uma série não aparecer, talvez ela não tenha licença no Brasil." },
			{ question: "Dá para assistir ao episódio novo em grupo?", answer: "Dá. Uma pessoa cria uma sala com o AniDachi no Chrome e as outras entram de graça. Cada uma precisa ter acesso ao episódio na própria conta da Crunchyroll." },
		],
	},
};
