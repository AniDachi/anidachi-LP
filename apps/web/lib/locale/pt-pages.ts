/**
 * Brazilian pages that aren't platform hubs, on the same blocks as the hubs. Targets:
 * lib/seo-onpage/targets.ts. Keyword Planner exact, Portuguese, Brazil, 9 Dec 2026:
 * "como transmitir netflix no discord" 1,300; "discord tela preta" 720; "como transmitir
 * crunchyroll no discord" 260; "... prime video ..." 170; "... hbo max ..." 140; "como transmitir
 * filme no discord" 90; "... disney plus ..." 70; "app para assistir filme junto" 320; "assistir
 * filme junto online" 260; "site para assistir filme junto" 70. Facts and check dates come from
 * the English partner of each page.
 */
import type { PtHub } from "./pt-hubs";

const install = {
	name: "Instale o AniDachi",
	text: "Adicione a extensão ao Chrome no computador e entre na sua conta do AniDachi.",
};

const DISCORD_GO_LIVE = {
	href: "https://support.discord.com/hc/pt-br/articles/360040816151",
	label: "Discord: Go Live e compartilhamento de tela",
};
const DISCORD_MOBILE = {
	href: "https://support.discord.com/hc/pt-br/articles/360058862134",
	label: "Discord: compartilhamento de tela no celular",
};
const DISCORD_WATCH_TOGETHER = {
	href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ",
	label: "Discord: Watch Together FAQ",
};

/** Chrome: Configurações > Sistema. Discord: Voz e vídeo > Vídeo (Discord's streaming guide). */
const accelerationSteps = [
	{
		name: "Desligue a aceleração gráfica no Chrome",
		text: "Abra as Configurações do Chrome, vá em Sistema, desligue “Usar aceleração gráfica quando disponível” e clique em Reiniciar.",
	},
	{
		name: "Desligue a aceleração de hardware no Discord",
		text: "No Discord, abra as Configurações de usuário (a engrenagem no canto inferior esquerdo), vá em Voz e vídeo, abra a aba Vídeo e desligue a Aceleração de hardware.",
	},
	{
		name: "Comece a transmissão de novo",
		text: "Dê o play no Chrome, compartilhe a janela do Chrome outra vez e pergunte se os amigos agora veem a imagem.",
	},
	{
		name: "Ligue a opção do Chrome de volta depois",
		text: "A aceleração gráfica deixa o Chrome mais leve no resto do tempo. Ligue de novo quando o filme acabar.",
	},
];

const accelerationNote =
	"Isso nem sempre funciona. Depende da versão do navegador, do computador e da placa de vídeo, e uma atualização pode fazer parar de funcionar. Quando funciona, a imagem pode ficar mais fraca e travar, os amigos veem uma cópia atrasada em até 720p e 30 fps sem Nitro, e só quem transmite pode pausar. Os Termos de Uso da Netflix também dizem que a conta é para a sua casa.";

export const ptPages = {
	netflixDiscord: {
		en: "/guides/how-to-screen-share-netflix-on-discord",
		name: "Netflix",
		title: "Como transmitir Netflix no Discord sem tela preta",
		description:
			"Como transmitir Netflix no Discord: o passo a passo do Go Live, por que a tela fica preta e como assistir em sincronia, com o Discord só para a voz.",
		h1: "Como transmitir Netflix no Discord",
		heroLead: "No Discord, a Netflix costuma aparecer como tela preta. Deixe o Discord para a voz e assistam em sincronia, cada um na própria conta.",
		cta: "Assistir Netflix junto",
		answer: {
			strong:
				"Como transmitir Netflix no Discord: abra o filme no Chrome e compartilhe a janela com o Go Live. Como o vídeo da Netflix tem DRM, os amigos costumam ver uma tela preta. Desligar a aceleração de hardware às vezes resolve, mas não sempre.",
			rest: "O jeito que funciona sempre: fiquem na chamada do Discord para conversar e deixem cada pessoa assistir na própria conta da Netflix, em sincronia, com o AniDachi no Chrome do computador.",
		},
		howto: {
			heading: "Assistir Netflix no Discord sem tela preta: passo a passo",
			toc: "Passo a passo",
			steps: [
				{
					name: "Fiquem na chamada do Discord",
					text: "Usem o canal de voz, a DM ou a chamada em grupo de sempre. Não comece o Go Live na aba da Netflix: o Discord leva só as vozes.",
				},
				install,
				{
					name: "Abram o mesmo título, cada um na sua conta",
					text: "Cada pessoa entra na própria conta da Netflix no Chrome e abre o mesmo filme ou episódio.",
				},
				{
					name: "Crie a sala e cole o convite no Discord",
					text: "Clique na cápsula do AniDachi no canto superior direito do player, escolha Criar sala e cole o convite no chat do Discord. Os amigos entram de graça, e play, pausa e avanço ficam em sincronia.",
				},
			],
		},
		before: [
			{
				id: "why-black",
				heading: "Por que a Netflix fica com tela preta no Discord",
				toc: "Por que a tela fica preta",
				paras: [
					"O Go Live e o compartilhamento de tela do Discord gravam os pixels de uma janela ou da tela inteira e mandam esse vídeo para quem está na chamada. Isso funciona bem para um jogo ou um site.",
					"A Netflix é diferente. No Chrome, ela toca com proteção de conteúdo: a própria ajuda da Netflix pede para manter o módulo Widevine atualizado e permitir conteúdo protegido. O vídeo protegido não pode ser lido pela captura de tela. O Discord captura tudo em volta do player, como legendas, a barra de progresso e o cursor, e um retângulo preto no lugar da imagem. O som vai por outro caminho, e é por isso que os amigos costumam ouvir o filme sem ver nada.",
					"Não é defeito do Discord, permissão faltando ou driver de vídeo com problema. É a Netflix protegendo o vídeo, como planejado. A mesma coisa acontece com Prime Video, Disney+, HBO Max e Crunchyroll: veja [Discord tela preta](/pt-br/discord-watch-party).",
				],
			},
			{
				id: "go-live",
				heading: "Como fazer Go Live com a Netflix no Discord",
				toc: "Go Live",
				paras: [
					"O Go Live funciona igual em um canal de voz e em uma chamada na DM. Use o app do Discord no Windows ou no macOS para que os amigos ouçam o filme.",
				],
				steps: [
					{
						name: "Entre em um canal de voz ou comece uma chamada",
						text: "Em um servidor, entre em um canal de voz onde você pode transmitir. Na DM, comece uma chamada pelo ícone de telefone ou de câmera no alto.",
					},
					{
						name: "Abra a Netflix no Chrome",
						text: "Comece o filme ou episódio em uma janela do Chrome. O Discord compartilha o som pelos apps de Windows e macOS ou pelo Chrome, mas não no Linux.",
					},
					{
						name: "Clique no ícone de compartilhar tela",
						text: "Em um servidor, é o ícone de tela no painel de voz, no canto inferior esquerdo. Na chamada da DM, é Compartilhar sua tela.",
					},
					{
						name: "Escolha a janela do Chrome e transmita",
						text: "Escolha a janela do Chrome ou a tela inteira, a qualidade (até 720p e 30 fps sem Nitro) e clique em Transmitir.",
					},
				],
			},
			{
				id: "fix-black-screen",
				heading: "Como resolver a tela preta: aceleração de hardware",
				toc: "Resolver a tela preta",
				paras: [
					"Se os amigos veem um retângulo preto, o que as pessoas costumam mudar são duas opções: a aceleração gráfica no Chrome e a aceleração de hardware no Discord. Com as duas desligadas, o Chrome e o Discord fazem mais trabalho por software, e para algumas pessoas a imagem aparece.",
				],
				steps: accelerationSteps,
				note: `${accelerationNote} Para um filme inteiro, o melhor é cada pessoa na própria Netflix, como no passo a passo acima.`,
			},
			{
				id: "compare",
				heading: "Compartilhar a tela ou Discord com o AniDachi?",
				toc: "Comparação",
				compare: {
					columns: [
						{ id: "share", label: "Compartilhar a tela" },
						{ id: "anidachi", label: "Voz no Discord + AniDachi", highlight: true },
					],
					rows: [
						{ feature: "Imagem da Netflix", values: { share: "Normalmente preta (DRM); às vezes aparece sem aceleração", anidachi: "Player da Netflix de cada pessoa" } },
						{ feature: "Qualidade", values: { share: "Até 720p e 30 fps; Nitro até 4K e 60 fps", anidachi: "A do plano e da internet de cada pessoa" } },
						{ feature: "Atraso", values: { share: "Os amigos veem uma cópia atrasada", anidachi: "Players no mesmo ponto; play, pausa e avanço em sincronia" } },
						{ feature: "Todos precisam de Netflix?", values: { share: "Os termos da Netflix limitam a conta a uma casa", anidachi: "Sim, cada pessoa usa a própria conta" } },
						{ feature: "Pessoas", values: { share: "Até 50 por transmissão Go Live", anidachi: "{ROOMS}" } },
						{ feature: "Custo", values: { share: "Grátis; Nitro para mais qualidade", anidachi: "{FREE}" } },
						{ feature: "Aparelhos", values: { share: "Computador, navegador e celular", anidachi: "Chrome no computador" } },
					],
				},
			},
			{
				id: "mobile",
				heading: "Dá para transmitir Netflix no Discord pelo celular?",
				toc: "Pelo celular",
				paras: [
					"Não. A FAQ do Discord sobre compartilhamento de tela no celular diz que a Netflix não permite compartilhar tela nem áudio pelo app, e que o Discord não dá suporte a isso.",
					"O AniDachi também não tem app de celular: funciona no Chrome do computador. O que dá certo é dividir os aparelhos: entre na chamada do Discord pelo celular e assista no computador, com o AniDachi mantendo o grupo em sincronia.",
				],
			},
			{
				id: "movies",
				heading: "Como assistir filmes no Discord",
				toc: "Filmes no Discord",
				paras: [
					"O Discord tem um jeito próprio de assistir junto: a atividade Watch Together. Ela só toca YouTube, pelo player incorporado, sem login na sua conta do YouTube, então quem tem Premium ainda vê anúncios. Em grupo, ela para depois de 180 minutos por pessoa e pede uma pausa de 10 minutos.",
					"Então depende de onde está o filme. Para um vídeo do YouTube, a atividade é o caminho mais rápido dentro do Discord. Para um filme da Netflix, use o Discord para a voz e uma sala do AniDachi para o vídeo. Mais detalhes em [watch party no Discord](/pt-br/discord-watch-party) e em [watch party Netflix](/pt-br/netflix-watch-party).",
				],
			},
		],
		after: [],
		price: true,
		phone: false,
		ctaBand: {
			heading: "Assistam Netflix juntos, sem tela preta",
			body: "Fiquem no Discord para a voz e abram a sala do AniDachi no filme escolhido.",
		},
		faq: [
			{
				question: "Por que a Netflix fica com tela preta no Discord?",
				answer:
					"A Netflix toca com proteção de conteúdo (Widevine, no Chrome). O Discord grava os pixels da janela, e o vídeo protegido fica fora dessa captura. Por isso os amigos veem preto, mesmo ouvindo o som.",
			},
			{
				question: "Desligar a aceleração de hardware resolve a tela preta?",
				answer:
					"Às vezes. Com a aceleração gráfica desligada no Chrome e a aceleração de hardware desligada no Discord, algumas pessoas conseguem imagem. Depende do navegador, do computador e da placa de vídeo, e pode parar de funcionar depois de uma atualização. Ligue a opção do Chrome de volta depois.",
			},
			{
				question: "É ilegal transmitir Netflix no Discord?",
				answer:
					"Não damos conselho jurídico. Os Termos de Uso da Netflix dizem que o serviço é para uso pessoal, não pode ser compartilhado fora da sua casa e proíbem contornar a proteção de conteúdo. Assistir cada um na própria conta evita o problema.",
			},
			{
				question: "Todo mundo precisa ter Netflix para assistir junto no Discord?",
				answer:
					"Sim, para uma watch party em sincronia. Cada pessoa precisa da própria Netflix com o mesmo título no seu país. No AniDachi, os amigos entram na sala de graça.",
			},
		],
		sources: [
			DISCORD_GO_LIVE,
			DISCORD_MOBILE,
			DISCORD_WATCH_TOGETHER,
			{ href: "https://help.netflix.com/legal/termsofuse", label: "Termos de Uso da Netflix" },
			{ href: "https://help.netflix.com/pt/node/27451", label: "Ajuda da Netflix: erro M7701-1003 (Widevine no Chrome)" },
		],
		checked: "1º de dezembro de 2026",
		anchor: "Como transmitir Netflix no Discord",
		breadcrumbParent: { name: "Watch Party Netflix", url: "/pt-br/netflix-watch-party" },
		breadcrumbName: "Como transmitir Netflix no Discord",
		worksOn: ["sua chamada do Discord", "Netflix"],
		worksOnLabel: "Funciona com",
		notAffiliated: "à Netflix nem ao Discord",
		more: {
			heading: "Mais guias",
			intro: "Para a tela preta em outros serviços, veja [Discord tela preta](/pt-br/discord-watch-party). Para começar pela Netflix, veja a [watch party Netflix](/pt-br/netflix-watch-party).",
			links: [
				{ href: "/pt-br/netflix-watch-party", label: "Watch party Netflix" },
				{ href: "/pt-br/discord-watch-party", label: "Discord tela preta" },
				{ href: "/pt-br/app-para-assistir-filme-junto", label: "App para assistir filme junto" },
			],
		},
		itemList: [
			{ name: "Watch party Netflix", url: "/pt-br/netflix-watch-party" },
			{ name: "Discord tela preta", url: "/pt-br/discord-watch-party" },
		],
	},

	discord: {
		en: "/discord-watch-party",
		name: "Discord",
		title: "Discord tela preta: como assistir filmes juntos no Discord",
		description:
			"Discord tela preta ao transmitir Netflix ou Prime Video? Veja por que acontece e como transmitir filme no Discord com cada um assistindo na própria conta.",
		h1: "Discord tela preta? Assista junto",
		heroLead: "Deixe o Discord para a voz. O AniDachi sincroniza o vídeo, e cada pessoa assiste na própria conta.",
		cta: "Começar watch party no Discord",
		answer: {
			strong:
				"Discord tela preta ao transmitir um filme quase sempre é o DRM: Netflix, Prime Video, Disney+, HBO Max e Crunchyroll protegem o vídeo, e a captura de tela do Discord recebe só um retângulo preto.",
			rest: "Em vez de transmitir, fiquem na chamada do Discord para a voz e deixem cada pessoa abrir o título na própria conta, com o AniDachi mantendo todos em sincronia no Chrome do computador.",
		},
		howto: {
			heading: "Watch party no Discord sem tela preta: passo a passo",
			toc: "Passo a passo",
			steps: [
				install,
				{
					name: "Entrem na chamada do Discord",
					text: "Entrem em um canal de voz ou comecem uma chamada na DM ou no grupo. Deixe o microfone do AniDachi desligado para as vozes não saírem em dobro.",
				},
				{
					name: "Abram o mesmo título",
					text: "Cada pessoa abre o mesmo episódio ou filme, no mesmo serviço, na própria conta, no Chrome do computador.",
				},
				{
					name: "Crie a sala e cole o convite",
					text: "Quem organiza cria a sala pela cápsula do AniDachi no player e cola o convite no chat do Discord. Os amigos entram de graça.",
				},
			],
		},
		before: [
			{
				id: "why",
				heading: "Por que o Discord fica com tela preta",
				toc: "Por que a tela fica preta",
				paras: [
					"A tela preta significa que algo foi compartilhado, mas a imagem chegou vazia. Se a transmissão nem começa, o problema é outro. As causas mais comuns:",
				],
				bullets: [
					{
						title: "Vídeo protegido",
						body: "Netflix, Prime Video, Disney+, HBO Max e Crunchyroll tocam com DRM, e o player bloqueia a captura. Os amigos ouvem o som e veem preto. É a causa de quase toda tela preta em filmes e séries.",
					},
					{
						title: "Janela errada",
						body: "Confira se você escolheu a janela do Chrome onde o vídeo está tocando, e não outra janela ou outra tela.",
					},
					{
						title: "Aceleração de hardware",
						body: "A forma como o Chrome desenha o vídeo depende da aceleração gráfica. É por isso que desligar a aceleração às vezes traz a imagem de volta (abaixo).",
					},
				],
			},
			{
				id: "fix",
				heading: "Como resolver a tela preta no Discord",
				toc: "Como resolver",
				paras: [
					"Para vídeos sem DRM, como uma aba comum ou um jogo, escolher a janela certa costuma bastar. Para filmes e séries, as pessoas tentam desligar a aceleração no Chrome e no Discord:",
				],
				steps: accelerationSteps,
				note: `${accelerationNote} Para um episódio ou filme inteiro, o jeito que funciona sempre é cada pessoa na própria conta, em sincronia.`,
			},
			{
				id: "three-ways",
				heading: "Watch Together, Go Live ou AniDachi: comparação",
				toc: "Três jeitos comparados",
				paras: [
					"A maioria dos grupos já está no Discord, então a pergunta é o que leva o vídeo. O Discord tem dois jeitos próprios, e os dois têm limites para um episódio inteiro ou um filme. A tabela compara os dois com a terceira opção: o Discord para a conversa e a conta de cada pessoa para a imagem.",
				],
				compare: {
					columns: [
						{ id: "activity", label: "Atividade Watch Together" },
						{ id: "golive", label: "Go Live" },
						{ id: "anidachi", label: "Voz no Discord + AniDachi", highlight: true },
					],
					rows: [
						{ feature: "O que dá para assistir", values: { activity: "Só YouTube", golive: "Qualquer janela ou tela", anidachi: "Netflix, Prime Video, Disney+, HBO Max, YouTube e Crunchyroll" } },
						{ feature: "Netflix e Crunchyroll", values: { activity: "no", golive: "Normalmente preta (DRM)", anidachi: "yes" } },
						{ feature: "De onde vem o vídeo", values: { activity: "Player incorporado do YouTube", golive: "O upload de quem transmite", anidachi: "A conta de cada pessoa" } },
						{ feature: "Qualidade", values: { activity: "A do player incorporado", golive: "Até 720p e 30 fps; Nitro até 4K e 60 fps", anidachi: "A de cada pessoa" } },
						{ feature: "Limite de tempo", values: { activity: "180 min por pessoa em grupo (30 sozinho), depois 10 min de pausa", golive: "Nenhum informado", anidachi: "30 minutos por dia no Free; sem limite no Plus e no Pro" } },
						{ feature: "Pessoas", values: { activity: "Não informado", golive: "50 espectadores mais quem transmite", anidachi: "{ROOMS}" } },
					],
				},
			},
			{
				id: "watch-together",
				heading: "Discord Watch Together: como funciona a atividade",
				toc: "Watch Together",
				paras: [
					"O Watch Together é uma das Atividades do Discord, pequenos apps que abrem dentro da chamada. Todo mundo monta uma playlist do YouTube, e o Discord mantém play e pausa juntos, no computador e no celular. Para começar:",
				],
				steps: [
					{
						name: "Entre em uma chamada de voz",
						text: "Entre em um canal de voz ou comece uma chamada na DM ou no grupo. No computador, a Aceleração de hardware precisa estar ligada em Configurações > Avançado para qualquer Atividade.",
					},
					{
						name: "Abra o lançador de apps",
						text: "Clique no botão do lançador de apps embaixo da chamada e escolha Watch Together. Na primeira vez, o Discord pede autorização.",
					},
					{
						name: "Adicione vídeos à playlist",
						text: "Busque no YouTube pela barra da Atividade, ou cole um link, e clique em + para adicionar.",
					},
					{
						name: "Chame os amigos",
						text: "Quem está na mesma chamada entra na Atividade que você abriu e autoriza na primeira vez.",
					},
				],
				note: "O Watch Together não deixa entrar na conta do YouTube, então quem tem Premium ainda vê anúncios. Em grupo, ele para depois de 180 minutos por pessoa e pede 10 minutos de pausa.",
			},
			{
				id: "services",
				heading: "Como transmitir filme no Discord, serviço por serviço",
				toc: "Serviço por serviço",
				paras: [
					"Em todos os serviços abaixo, a transmissão costuma ficar preta pelo mesmo motivo, e a saída é a mesma: o Discord para a voz e cada pessoa no próprio player.",
				],
				subs: [
					{
						id: "netflix",
						heading: "Netflix",
						paras: [
							"A Netflix é a que mais dá tela preta, e o app da Netflix no celular não permite compartilhar a tela. O passo a passo completo, com o que tentar, está em [como transmitir Netflix no Discord](/pt-br/como-transmitir-netflix-no-discord).",
						],
					},
					{
						id: "prime-video",
						heading: "Como transmitir Prime Video no Discord",
						paras: [
							"O Prime Video também protege o vídeo. Com o AniDachi, cada pessoa abre o título em primevideo.com ou amazon.com, e a sala fica em sincronia durante os anúncios. Filmes alugados também funcionam, cada um alugado na própria conta. Veja a [watch party no Prime Video](/pt-br/prime-video-watch-party).",
						],
					},
					{
						id: "hbo-max",
						heading: "Como transmitir HBO Max no Discord",
						paras: [
							"O HBO Max só tem SharePlay, em aparelhos Apple e no plano sem anúncios. Com o Discord para a voz, o AniDachi sincroniza o HBO Max no Chrome em qualquer plano, inclusive com anúncios. Veja a [watch party HBO Max](/pt-br/hbo-max-watch-party).",
						],
					},
					{
						id: "disney-plus",
						heading: "Como transmitir Disney Plus no Discord",
						paras: [
							"O Disney+ tirou o GroupWatch em 2023. No Discord, a transmissão costuma ficar preta, então cada pessoa abre o título no próprio Disney+, inclusive os títulos do Hulu dentro do Disney+. Veja a [watch party Disney Plus](/pt-br/disney-plus-watch-party).",
						],
					},
					{
						id: "crunchyroll",
						heading: "Como transmitir Crunchyroll no Discord",
						paras: [
							"O player da Crunchyroll costuma bloquear a captura. Cada pessoa abre o episódio na própria conta, e o plano Fan, o mais barato, já basta. Combinem antes se vão ver dublado ou legendado. Veja a [Crunchyroll party](/pt-br/crunchyroll-watch-party).",
						],
					},
					{
						id: "youtube",
						heading: "YouTube",
						paras: [
							"No YouTube, a atividade Watch Together funciona dentro do Discord. Para assistir com a sua conta e o seu Premium, abra o vídeo em youtube.com/watch e use o AniDachi. Veja a [watch party no YouTube](/pt-br/youtube-watch-party).",
						],
					},
				],
			},
			{
				id: "checklist",
				heading: "O que cada pessoa precisa",
				toc: "O que cada um precisa",
				grid: [
					{ title: "Chrome no computador", body: "O AniDachi é uma extensão do Chrome. Quem está no celular pode ficar na chamada do Discord." },
					{ title: "A própria conta", body: "Cada pessoa precisa do serviço e do mesmo título no seu país." },
					{ title: "O Discord para a voz", body: "Fiquem na chamada de sempre. Deixe o microfone do AniDachi desligado." },
				],
			},
		],
		after: [],
		ctaBand: {
			heading: "A próxima watch party no Discord, sem tela preta",
			body: "Fiquem na chamada para a voz e abram a sala do AniDachi no filme ou episódio escolhido.",
		},
		faq: [
			{
				question: "Como fazer uma watch party no Discord?",
				answer:
					"Há três jeitos. Para YouTube, a atividade Watch Together em uma chamada de voz. Para mostrar qualquer coisa na tela, o Go Live. Para filmes e séries em streaming, fiquem na chamada do Discord para a voz e sincronizem o player de cada pessoa com o AniDachi no Chrome do computador.",
			},
			{
				question: "O Discord Watch Together é grátis?",
				answer:
					"A FAQ do Discord não fala em cobrança. Ele toca YouTube pelo player incorporado, para depois de 180 minutos por pessoa em grupo e não deixa entrar na conta do YouTube, então quem tem Premium ainda vê anúncios.",
			},
			{
				question: "Quantas pessoas cabem em uma watch party no Discord?",
				answer:
					"Uma transmissão Go Live aceita 50 espectadores mais quem transmite. Uma sala do AniDachi tem até 4 pessoas no Free, 6 com anfitrião Plus ou 15 com anfitrião Pro, contando com o anfitrião.",
			},
			{
				question: "Preciso sair da chamada do Discord para usar o AniDachi?",
				answer:
					"Não. Fique na chamada do Discord se é lá que o grupo conversa, e deixe o microfone do AniDachi desligado para as vozes não saírem em dobro. O AniDachi cuida da sincronia, do chat e das reações no player.",
			},
			{
				question: "O AniDachi funciona dentro do app do Discord?",
				answer: "Não. O AniDachi é uma extensão do Chrome, não uma atividade nem um bot do Discord. O vídeo toca na aba do Chrome de cada pessoa, e o Discord fica aberto ao lado para a voz.",
			},
		],
		sources: [
			DISCORD_WATCH_TOGETHER,
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26593412574359-How-to-Use-Apps", label: "Discord: How to Use Apps" },
			DISCORD_GO_LIVE,
			DISCORD_MOBILE,
		],
		checked: "30 de novembro de 2026",
		anchor: "Discord tela preta",
		breadcrumbName: "Watch party no Discord",
		worksOn: ["sua chamada do Discord", "Netflix", "Prime Video", "Disney+", "HBO Max", "YouTube", "Crunchyroll"],
		worksOnLabel: "Funciona com",
		notAffiliated: "ao Discord nem aos serviços de streaming citados",
		more: {
			heading: "Mais guias",
			intro: "Cada serviço tem o seu passo a passo. Para escolher a ferramenta, veja o [app para assistir filme junto](/pt-br/app-para-assistir-filme-junto), e para começar pelo básico, como [assistir filmes juntos a distância](/pt-br).",
			links: [
				{ href: "/pt-br/como-transmitir-netflix-no-discord", label: "Como transmitir Netflix no Discord" },
				{ href: "/pt-br/netflix-watch-party", label: "Watch party Netflix" },
				{ href: "/pt-br/prime-video-watch-party", label: "Watch party no Prime Video" },
				{ href: "/pt-br/crunchyroll-watch-party", label: "Crunchyroll party" },
				{ href: "/pt-br/app-para-assistir-filme-junto", label: "App para assistir filme junto" },
			],
		},
		itemList: [
			{ name: "Como transmitir Netflix no Discord", url: "/pt-br/como-transmitir-netflix-no-discord" },
			{ name: "Watch party no Prime Video", url: "/pt-br/prime-video-watch-party" },
			{ name: "Crunchyroll party", url: "/pt-br/crunchyroll-watch-party" },
		],
	},

	app: {
		en: "/watch-party-app",
		name: "AniDachi",
		title: "App para assistir filme junto online: qual escolher",
		description:
			"App para assistir filme junto online: AniDachi, Teleparty, Watch2Gether, Rave e Kosmi comparados, com os serviços de streaming e o preço de cada um.",
		h1: "App para assistir filme junto",
		heroLead: "Uma extensão para Netflix, Prime Video, Disney+, HBO Max, YouTube e Crunchyroll. Cada pessoa assiste na própria conta, em sincronia.",
		cta: "Adicionar ao Chrome",
		answer: {
			strong:
				"O AniDachi é um app para assistir filme junto, cada pessoa na própria conta: é uma extensão do Chrome no computador que funciona em Netflix, Prime Video, Disney+, HBO Max, YouTube e Crunchyroll, com chat e chamadas de voz e vídeo.",
			rest: "Se o grupo está no celular, Kosmi e Rave (no Android) são as alternativas. Sem instalar nada, o Watch2Gether funciona bem para YouTube.",
		},
		howto: {
			heading: "Como assistir filme junto online: passo a passo",
			toc: "Passo a passo",
			steps: [
				install,
				{ name: "Abra o filme", text: "Entre no serviço de streaming e comece o filme ou episódio no Chrome do computador." },
				{ name: "Crie a sala", text: "Clique na cápsula do AniDachi, no canto superior direito do player, e escolha Criar sala." },
				{
					name: "Envie o convite",
					text: "Mande o link ou o código de seis dígitos. Os amigos entram de graça, abrem o mesmo título na própria conta e assistem em sincronia.",
				},
			],
		},
		before: [
			{
				id: "services",
				heading: "Em quais serviços o AniDachi funciona",
				toc: "Serviços",
				paras: ["A mesma extensão e a mesma sala funcionam em todos estes serviços:"],
				bullets: [
					{ title: "Netflix", body: "Na página do player, netflix.com/watch/. Veja a [watch party Netflix](/pt-br/netflix-watch-party)." },
					{ title: "Prime Video", body: "Em primevideo.com e amazon.com, com anúncios, aluguéis e canais. Veja a [watch party no Prime Video](/pt-br/prime-video-watch-party)." },
					{ title: "Disney+", body: "Inclusive os títulos do Hulu dentro do Disney+. Veja a [watch party Disney Plus](/pt-br/disney-plus-watch-party)." },
					{ title: "HBO Max", body: "Em hbomax.com, em qualquer plano, com ou sem anúncios. Veja a [watch party HBO Max](/pt-br/hbo-max-watch-party)." },
					{ title: "YouTube", body: "Vídeos na página youtube.com/watch. Veja a [watch party no YouTube](/pt-br/youtube-watch-party)." },
					{ title: "Crunchyroll", body: "Qualquer plano, a partir do Fan. Veja a [Crunchyroll party](/pt-br/crunchyroll-watch-party)." },
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty, Watch2Gether, Rave e Kosmi: comparação",
				toc: "Comparação",
				paras: [
					"Os apps mais conhecidos, pelos serviços que cada um cita nas próprias páginas. Em todos, cada pessoa ainda precisa da própria conta no serviço. “Não citado” quer dizer que as páginas do app não falam desse serviço.",
				],
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "w2g", label: "Watch2Gether" },
						{ id: "rave", label: "Rave" },
						{ id: "kosmi", label: "Kosmi" },
					],
					rows: [
						{ feature: "Como funciona", values: { anidachi: "Extensão do Chrome, player de cada pessoa", teleparty: "Extensão; apps de celular", w2g: "Site; extensão para alguns serviços", rave: "App para celular e computador", kosmi: "Página web com navegador compartilhado" } },
						{ feature: "Celular", values: { anidachi: "no", teleparty: "Apps com menos serviços", w2g: "yes", rave: "Android; removido da App Store da Apple", kosmi: "yes" } },
						{ feature: "Netflix", values: { anidachi: "yes", teleparty: "yes", w2g: "Pela extensão", rave: "yes", kosmi: "yes" } },
						{ feature: "Prime Video", values: { anidachi: "yes", teleparty: "yes", w2g: "Pela extensão", rave: "yes", kosmi: "yes" } },
						{ feature: "Disney+", values: { anidachi: "yes", teleparty: "yes", w2g: "Pela extensão", rave: "yes", kosmi: "yes" } },
						{ feature: "HBO Max", values: { anidachi: "yes", teleparty: "yes", w2g: "Não citado", rave: "yes", kosmi: "yes" } },
						{ feature: "YouTube", values: { anidachi: "yes", teleparty: "yes", w2g: "yes", rave: "yes", kosmi: "yes" } },
						{ feature: "Crunchyroll", values: { anidachi: "yes", teleparty: "Só no Premium", w2g: "Não citado", rave: "yes", kosmi: "Não citado" } },
						{ feature: "Voz e vídeo", values: { anidachi: "Incluídos, ao lado do player", teleparty: "Só no Premium", w2g: "Chat de texto, webcams", rave: "Voz e texto", kosmi: "Grátis" } },
						{ feature: "Preço", values: { anidachi: "{FREE}", teleparty: "Grátis; Premium US$ 6,59/mês ou US$ 47,88/ano", w2g: "Grátis, sem conta", rave: "Grátis com anúncios; Premium sem anúncios", kosmi: "Grátis; Premium opcional" } },
					],
				},
			},
			{
				id: "site",
				heading: "Site para assistir filme junto: precisa instalar?",
				toc: "Site ou extensão",
				paras: [
					"Um site para assistir filme junto, como Watch2Gether ou Kosmi, abre no navegador sem instalar nada. O Watch2Gether é ótimo para YouTube. O Kosmi abre um navegador compartilhado, então todos veem a tela de uma pessoa.",
					"Uma extensão, como o AniDachi, faz outra coisa: cada pessoa assiste no próprio player, na própria conta. A imagem chega na qualidade do plano de cada um, sem a tela preta de um compartilhamento, e a extensão só mantém play, pausa e avanço juntos. Por isso as extensões funcionam melhor com Netflix, Prime Video e outros serviços com DRM.",
				],
			},
			{
				id: "same",
				heading: "O mesmo em todos os serviços",
				toc: "Em todos os serviços",
				grid: [
					{ title: "O seu player", body: "Cada pessoa assiste na própria aba e conta. Nada é compartilhado, então não tem tela preta." },
					{ title: "Em sincronia", body: "Play, pausa e avanço ficam juntos para todos na sala, com chat, reações e chamadas." },
					{ title: "Amigos entram grátis", body: "Só o plano do anfitrião define o tamanho da sala." },
				],
			},
			{
				id: "occasions",
				heading: "Para cada ocasião",
				toc: "Para cada ocasião",
				bullets: [
					{ title: "No Discord", body: "Compartilhar um streaming na chamada costuma dar tela preta. Veja [Discord tela preta](/pt-br/discord-watch-party)." },
					{ title: "A distância", body: "Amigos ou namorado em outra cidade: [assistir filmes juntos a distância](/pt-br)." },
					{ title: "Anime", body: "Episódios da Crunchyroll com amigos: [Crunchyroll party](/pt-br/crunchyroll-watch-party)." },
					{ title: "Planos", body: "O que o Free inclui e quando o Plus ou o Pro ajudam: [planos](/pt-br/planos)." },
				],
			},
			{
				id: "coming-soon",
				heading: "Em breve: Paramount+, Peacock e mais",
				toc: "Em breve",
				paras: [
					"Planejamos adicionar Paramount+, Peacock e outros serviços. Falta o serviço que o seu grupo usa? [Peça um serviço de streaming](/feature-requests) e diga qual. Lemos todos os pedidos.",
				],
			},
		],
		after: [],
		ctaBand: {
			heading: "Assistam juntos ao próximo filme",
			body: "Instale o AniDachi, abra o filme e envie o convite para os amigos.",
		},
		faq: [
			{
				question: "Qual o melhor app para assistir filme junto?",
				answer:
					"Depende do grupo. No computador, com Netflix, Prime Video, Disney+, HBO Max, YouTube ou Crunchyroll e chamadas incluídas, o AniDachi. Para amigos no celular, Kosmi, ou Rave no Android. Sem instalar nada e só YouTube, o Watch2Gether.",
			},
			{
				question: "Tem app para assistir filme junto no celular?",
				answer:
					"O AniDachi não tem: funciona no Chrome do computador. O Kosmi abre no navegador do celular, e o Rave tem app para Android. O site do Rave diz que a Apple tirou o app da App Store (conferido em 23 de novembro de 2026).",
			},
			{
				question: "Todo mundo precisa ter a assinatura?",
				answer:
					"Sim. Cada pessoa assiste no próprio player, então precisa do serviço e do mesmo título no seu país. A conta do AniDachi dos convidados é grátis.",
			},
			{
				question: "O AniDachi funciona em planos com anúncios?",
				answer:
					"Sim. A sala fica em sincronia durante os anúncios no Prime Video, no Disney+ e no HBO Max, então amigos com e sem anúncios assistem juntos.",
			},
		],
		sources: [
			{ href: "https://www.teleparty.com/support", label: "FAQ de suporte do Teleparty" },
			{ href: "https://w2g.tv", label: "Watch2Gether" },
			{ href: "https://rave.io/faq", label: "FAQ do Rave" },
			{ href: "https://rave.io/", label: "Site do Rave (aviso da App Store)" },
			{ href: "https://kosmi.io/teleparty-alternative/", label: "Kosmi" },
		],
		checked: "entre 19 e 30 de novembro de 2026",
		anchor: "App para assistir filme junto",
		breadcrumbName: "App para assistir filme junto",
		worksOn: ["Netflix", "Prime Video", "Disney+", "HBO Max", "YouTube", "Crunchyroll", "Hulu no Disney+"],
		notAffiliated: "ao Teleparty, ao Watch2Gether, ao Rave nem ao Kosmi",
		more: {
			heading: "Guias por serviço",
			intro: "Cada serviço tem o seu passo a passo. Para começar pelo básico, veja como [assistir filmes juntos a distância](/pt-br).",
			links: [
				{ href: "/pt-br/netflix-watch-party", label: "Watch party Netflix" },
				{ href: "/pt-br/prime-video-watch-party", label: "Watch party no Prime Video" },
				{ href: "/pt-br/disney-plus-watch-party", label: "Watch party Disney Plus" },
				{ href: "/pt-br/hbo-max-watch-party", label: "Watch party HBO Max" },
				{ href: "/pt-br/youtube-watch-party", label: "Watch party no YouTube" },
				{ href: "/pt-br/crunchyroll-watch-party", label: "Crunchyroll party" },
				{ href: "/pt-br/discord-watch-party", label: "Discord tela preta" },
			],
		},
		itemList: [
			{ name: "Watch party Netflix", url: "/pt-br/netflix-watch-party" },
			{ name: "Watch party no Prime Video", url: "/pt-br/prime-video-watch-party" },
			{ name: "Watch party Disney Plus", url: "/pt-br/disney-plus-watch-party" },
			{ name: "Watch party HBO Max", url: "/pt-br/hbo-max-watch-party" },
			{ name: "Watch party no YouTube", url: "/pt-br/youtube-watch-party" },
			{ name: "Crunchyroll party", url: "/pt-br/crunchyroll-watch-party" },
		],
	},
} satisfies Record<string, PtHub>;
