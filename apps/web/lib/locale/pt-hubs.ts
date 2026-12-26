import { getPlanPolicy } from "@anidachi/protocol";
import type { LandingBlock, LandingPage } from "./landing";

const FREE_ROOM = getPlanPolicy("free").maxParticipants;
const PLUS_ROOM = getPlanPolicy("plus").maxParticipants;
const PRO_ROOM = getPlanPolicy("pro").maxParticipants;

/**
 * Brazilian platform hubs, built on the same blocks as the English hubs (ANI-43 template:
 * hero, short answer, demo, reviews, steps, the platform's own feature, comparison, Teleparty,
 * account, CTA band, Discord, more guides, sources, FAQ). Targets: lib/seo-onpage/targets.ts.
 * Keyword Planner exact, Portuguese, Brazil, 9 Dec 2026. Facts and check dates come from the
 * English partner of each hub. "netflix party" stays out of titles and H1s (ANI-37).
 *
 * Paragraphs may hold links as [text](href). Placeholders: {ROOMS} = room sizes per plan,
 * {FREE} = the Free plan's allowance.
 */
export type PtHubKey = "netflix" | "prime-video" | "youtube" | "crunchyroll" | "disney-plus" | "hbo-max";

export type PtBlock = LandingBlock;
export type PtHub = LandingPage;

const install = {
	name: "Instale o AniDachi",
	text: "Adicione a extensão ao Chrome no computador e entre na sua conta do AniDachi.",
};
const createRoom = {
	name: "Crie a sala",
	text: "Clique na cápsula do AniDachi, no canto superior direito do player, e escolha Criar sala.",
};
const invite = (title: string) => ({
	name: "Envie o convite",
	text: `Mande o link ou o código de seis dígitos. Seus amigos entram de graça, abrem ${title} na própria conta e assistem em sincronia.`,
});

const TELEPARTY_SUPPORT = { href: "https://www.teleparty.com/support", label: "FAQ de suporte do Teleparty" };
const teleparty = (service: string, guide: string, anchor = `Teleparty no ${service} (em inglês)`) =>
	`O Teleparty, que começou como Netflix Party, faz sessões de ${service} na versão grátis, com reprodução sincronizada e chat de texto. As chamadas de voz e vídeo exigem o Teleparty Premium: US$ 6,59 por mês ou US$ 47,88 por ano, segundo a FAQ de suporte em 26 de dezembro de 2026. Escolha o Teleparty se o grupo precisa de celular ou de uma sessão muito grande. Escolha o AniDachi se quer as chamadas incluídas. Configuração e soluções: [${anchor}](${guide}).`;
const discord = (service: string, guide: string) => [
	`Compartilhar o ${service} em uma chamada do Discord costuma mostrar uma tela preta para os amigos, com o som ainda tocando. A causa é o DRM que protege o vídeo. Deixe o Discord aberto para a voz e deixe cada pessoa reproduzir o título na própria conta, em sincronia.`,
	`O passo a passo está em [como transmitir ${service} no Discord](${guide}), e o que fazer com a tela preta em qualquer serviço em [Discord tela preta](/pt-br/discord-watch-party).`,
];
const discordBlock = (service: string, guide: string): PtBlock => ({
	id: "discord",
	heading: `${service} no Discord`,
	toc: `${service} no Discord`,
	paras: discord(service, guide),
});
const discordRow = {
	discord: "Normalmente preta (vídeo com DRM)",
};
const callsRow = (third: string) => ({
	feature: "Chamadas de voz e vídeo",
	values: { anidachi: "Incluídas na sala", teleparty: "Só no Premium", third, discord: "Sim, na chamada" },
});
const roomsRow = (third: string) => ({
	feature: "Pessoas por sessão",
	values: { anidachi: "{ROOMS}", teleparty: "Mais de 1.000", third, discord: "Até 50 por transmissão Go Live" },
});
const costRow = (third: string) => ({
	feature: "Custo para o anfitrião",
	values: { anidachi: "{FREE}", teleparty: "Grátis; Premium US$ 6,59/mês", third, discord: "Grátis; Nitro para mais qualidade" },
});
const columns = (third: string) => [
	{ id: "anidachi", label: "AniDachi", highlight: true },
	{ id: "teleparty", label: "Teleparty" },
	{ id: "third", label: third },
	{ id: "discord", label: "Tela do Discord" },
];
const hostQuestion = {
	question: "Quem controla a reprodução?",
	answer:
		"O anfitrião. Quando ele dá o play, pausa ou avança, o vídeo acompanha para todos na sala. Os convidados avisam pelo chat ou pela chamada.",
};

export const ptHubs: Record<PtHubKey, PtHub> = {
	netflix: {
		en: "/netflix-watch-party",
		name: "Netflix",
		title: "Watch Party Netflix: como assistir Netflix com amigos",
		description:
			"Watch party Netflix no Chrome: assistir Netflix com amigos em sincronia, cada um na própria conta, com chat e chamadas. Convidados entram de graça.",
		h1: "Watch Party Netflix",
		heroLead: "A Netflix não tem botão de watch party. O AniDachi traz um.",
		cta: "Começar watch party Netflix",
		answer: {
			strong:
				"A Netflix não tem watch party própria. Para fazer uma watch party Netflix, o AniDachi sincroniza o filme ou episódio no Chrome do computador: cada pessoa assiste na própria conta da Netflix, e os amigos entram de graça.",
			rest: "A sala tem chat, reações e chamadas de voz e vídeo.",
		},
		howto: {
			heading: "Como assistir Netflix com amigos: passo a passo",
			toc: "Passo a passo",
			steps: [
				install,
				{
					name: "Abra o título na Netflix",
					text: "Entre na sua conta da Netflix e comece o filme ou episódio. O endereço precisa mostrar netflix.com/watch/ seguido de um número.",
				},
				createRoom,
				invite("o mesmo título"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "A Netflix tem watch party própria?",
				toc: "A Netflix tem watch party?",
				paras: [
					"Não. Quando conferimos a Central de Ajuda da Netflix em 30 de novembro de 2026, não havia recurso de watch party, de assistir em grupo nem de reprodução sincronizada. Para assistir Netflix junto, é preciso uma ferramenta extra, como o AniDachi ou o Teleparty, ou compartilhar a tela em uma chamada.",
				],
			},
			{
				id: "with-friends",
				heading: "Assistir Netflix junto com amigos em outras casas",
				toc: "Amigos em outras casas",
				paras: [
					"Cada pessoa abre o mesmo título na própria conta da Netflix, no Chrome do computador. Uma pessoa cria a sala do AniDachi e envia o convite. Os amigos entram de graça pelo link, e a sala mantém todos os players no mesmo ponto.",
					"Conversem pela chamada de voz e vídeo da sala ou pela chamada de sempre no Discord. Salas Free cabem até {FREE_ROOM} pessoas contando com o anfitrião. Se os amigos estão em fusos diferentes, combinem um horário e abram o título alguns minutos antes.",
				],
			},
			{
				id: "account",
				heading: "Cada pessoa precisa de uma conta da Netflix?",
				toc: "Precisa de conta?",
				paras: [
					"Sim. Toda ferramenta que sincroniza a Netflix funciona do mesmo jeito: o navegador de cada pessoa reproduz o título direto da Netflix. Isso vale para o AniDachi e para o Teleparty.",
					"E emprestar a senha? A Central de Ajuda da Netflix diz que a conta não pode ser compartilhada fora da sua casa. Amigos em outras casas precisam da própria conta. A conta do AniDachi é outra história: os amigos entram na sala com uma conta Free.",
				],
				grid: [
					{ title: "Cada um na sua conta", body: "Ninguém recebe uma cópia da tela de outra pessoa. Cada player toca a Netflix direto." },
					{ title: "Chamadas incluídas", body: "Chat, reações, voz e vídeo ficam ao lado do player, sem plano extra." },
					{ title: "Amigos entram grátis", body: "Só o plano do anfitrião define o tamanho da sala." },
				],
			},
			{
				id: "not-working",
				heading: "Watch party Netflix não funciona?",
				toc: "Não funciona?",
				paras: ["Quase sempre é alguém em um lugar um pouco diferente. Confira esta lista antes de reinstalar qualquer coisa."],
				bullets: [
					{ title: "Página errada", body: "O AniDachi só funciona na página do player, netflix.com/watch/. Se alguém está na página inicial ou na página do título, peça para dar o play primeiro." },
					{ title: "Episódio diferente", body: "Confirmem a temporada e o episódio em voz alta. Não dá para sincronizar o episódio 3 com o episódio 4." },
					{ title: "Catálogo do país", body: "Os títulos da Netflix mudam de país para país. Se alguém não encontra o título, escolham outro que todos consigam abrir." },
					{ title: "Perfis", body: "Um perfil infantil ou com limite de idade pode esconder o título. Troque para um perfil que mostre o título." },
					{ title: "Navegador", body: "Use o Chrome no computador. O AniDachi não funciona no Safari, no Firefox nem nos apps da Netflix." },
					{ title: "Extensão não carregou", body: "Fixe o AniDachi no menu de extensões do Chrome e atualize a aba da Netflix uma vez." },
				],
			},
			{
				id: "netflix-party",
				heading: "O que aconteceu com a Netflix Party?",
				toc: "Netflix Party",
				paras: [
					"A Netflix Party passou a se chamar Teleparty em outubro de 2020, quando começou a funcionar com outros serviços. Ela nunca foi da Netflix: era uma extensão independente do Chrome, com um chat ao lado do player. A página dela na Chrome Web Store ainda se chama \"Netflix Party is now Teleparty\".",
					"Hoje, quem procura Netflix Party quer um jeito de assistir Netflix com amigos ao mesmo tempo, cada um na sua casa. A comparação abaixo mostra as opções.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty ou Discord na Netflix?",
				toc: "Comparação",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "discord", label: "Tela do Discord" },
					],
					rows: [
						{ feature: "Onde funciona", values: { anidachi: "Chrome no computador", teleparty: "Navegador; apps de celular", discord: "Chamada no computador" } },
						{ feature: "Imagem da Netflix", values: { anidachi: "Player de cada pessoa", teleparty: "Player de cada pessoa", ...discordRow } },
						{ feature: "Chamadas de voz e vídeo", values: { anidachi: "Incluídas na sala", teleparty: "Só no Premium", discord: "Sim, na chamada" } },
						{ feature: "Pessoas por sessão", values: { anidachi: "{ROOMS}", teleparty: "Mais de 1.000", discord: "Até 50 por transmissão Go Live" } },
						{ feature: "Custo para o anfitrião", values: { anidachi: "{FREE}", teleparty: "Grátis; Premium US$ 6,59/mês", discord: "Grátis; Nitro para mais qualidade" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty Netflix",
				toc: "Teleparty",
				paras: [teleparty("Netflix", "/guides/is-teleparty-free", "o Teleparty é grátis e seguro? (em inglês)")],
			},
		],
		after: [discordBlock("Netflix", "/pt-br/como-transmitir-netflix-no-discord")],
		ctaBand: {
			heading: "Assistam juntos ao próximo filme da Netflix",
			body: "Abra a sala no filme ou episódio escolhido e envie o convite para os amigos.",
		},
		faq: [
			{
				question: "A Netflix Party ainda existe?",
				answer:
					"Com esse nome, não. A Netflix Party era uma extensão do Chrome de outra empresa, que passou a se chamar Teleparty em 2020. Hoje, para assistir Netflix junto, use uma extensão como o AniDachi: cada pessoa assiste na própria conta, e o vídeo fica em sincronia para todos.",
			},
			{
				question: "Dá para fazer watch party Netflix no celular?",
				answer:
					"Com o AniDachi, não. Ele funciona no Chrome do computador e não tem app de celular. O Teleparty lista apps para Android e iOS na página de suporte, se o grupo precisar de celular.",
			},
			{
				question: "Quantas pessoas podem entrar numa watch party Netflix?",
				answer:
					`Até ${FREE_ROOM} pessoas contando com o anfitrião no Free, ${PLUS_ROOM} no Plus e ${PRO_ROOM} no Pro. Os amigos entram de graça. Até quatro câmeras podem ficar ligadas ao mesmo tempo.`,
			},
			{
				question: "Dá para assistir Netflix junto com chamada de vídeo?",
				answer:
					"Dá. As salas do AniDachi têm chamada de voz e vídeo ao lado do player sincronizado, então todo mundo se vê e se ouve durante o filme.",
			},
			{
				question: "Meus amigos podem pausar o filme?",
				answer:
					"No AniDachi, o anfitrião controla play, pausa e avanço para a sala toda. Os amigos pedem uma pausa pelo chat ou pela chamada, e o anfitrião pausa para todos.",
			},
			{
				question: "Um grupo pode usar uma só conta da Netflix?",
				answer:
					"Só se as pessoas moram na mesma casa. A Central de Ajuda da Netflix diz que a conta não pode ser compartilhada fora da residência, e cada plano limita quantas telas assistem ao mesmo tempo. Amigos em outras casas usam cada um a própria Netflix.",
			},
			{
				question: "Todo mundo precisa de Netflix para usar o Teleparty?",
				answer:
					"Precisa. O FAQ do Teleparty diz que cada participante precisa de acesso a uma conta do serviço usado na sessão, além da extensão ou do app do Teleparty. Com o AniDachi vale a mesma regra.",
			},
			{
				question: "Por que a Netflix fica preta quando compartilho a tela?",
				answer:
					"A Netflix protege o vídeo contra captura. Por isso, ao compartilhar a tela no Discord, no Zoom ou em apps parecidos, os outros costumam ver um quadro preto. Se cada pessoa usa o próprio player da Netflix, sincronizado, o problema some.",
			},
			{
				question: "Onde encontro a extensão da Netflix Party?",
				answer:
					"Procure Teleparty na Chrome Web Store: a página se chama “Netflix Party is now Teleparty”. Outras extensões com nomes parecidos são de outros desenvolvedores, então confira se a página leva a teleparty.com. O AniDachi é uma extensão diferente.",
			},
		],
		sources: [
			TELEPARTY_SUPPORT,
			{ href: "https://chromewebstore.google.com/detail/netflix-party-is-now-tele/oocalimimngaihdkbihfgmpkcpnmlaoa", label: "Teleparty na Chrome Web Store" },
			{ href: "https://help.netflix.com/pt/node/123277", label: "Central de Ajuda da Netflix: compartilhar a conta" },
		],
		checked: "entre 30 de novembro e 26 de dezembro de 2026",
		anchor: "Watch party Netflix",
	},
	"prime-video": {
		en: "/prime-video-watch-party",
		name: "Prime Video",
		title: "Watch Party Prime Video: como assistir com amigos",
		description:
			"Watch party Prime Video no Chrome: a Watch Party da Amazon acabou em 2024. Com o AniDachi, vocês assistem juntos em sincronia, cada um na própria conta.",
		h1: "Watch Party no Prime Video",
		heroLead: "Faça uma watch party no Prime Video pelo Chrome do computador. O AniDachi sincroniza os players e mantém a conversa na sala.",
		cta: "Começar watch party no Prime Video",
		answer: {
			strong:
				"A Amazon tirou a Watch Party do Prime Video em 2024. Você ainda pode fazer uma watch party no Prime Video com o AniDachi, em qualquer filme ou episódio.",
			rest: "Cada pessoa usa o próprio player do Prime Video. Abra uma sala, envie o link e o anfitrião dá o play, pausa ou avança para o grupo.",
		},
		howto: {
			heading: "Como assistir Prime Video com amigos: passo a passo",
			toc: "Passo a passo",
			steps: [
				install,
				{ name: "Abra o título no Prime Video", text: "Entre na sua conta e comece o filme ou episódio no Prime Video, no Chrome do computador." },
				createRoom,
				invite("o mesmo título"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "O que aconteceu com a Watch Party da Amazon?",
				toc: "Watch Party da Amazon",
				paras: [
					"A Watch Party do Prime Video deixava assinantes começarem um título juntos e conversarem em um chat. A Amazon acabou com ela em 2024, sem anúncio. Segundo relatos, ela saiu do ar em 2 de abril de 2024, e as páginas de ajuda foram removidas. Ela não voltou.",
					"O Prime Video não foi o único: o Disney+ tirou o GroupWatch no ano anterior. Então, hoje, watch party da Amazon quer dizer uma ferramenta de terceiros.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty ou Discord no Prime Video?",
				toc: "Comparação",
				compare: {
					columns: columns("Watch Party da Amazon"),
					rows: [
						{ feature: "Disponível hoje", values: { anidachi: "yes", teleparty: "yes", third: "Não (removida em 2024)", discord: "yes" } },
						{ feature: "Imagem do Prime Video", values: { anidachi: "Player de cada pessoa", teleparty: "Player de cada pessoa", third: "Player de cada pessoa, antes de acabar", ...discordRow } },
						callsRow("no"),
						roomsRow("Até 100, antes de acabar"),
						costRow("Vinha com o Prime"),
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty no Prime Video",
				toc: "Teleparty",
				paras: [teleparty("Prime Video", "/guides/teleparty-prime-video")],
			},
			{
				id: "options",
				heading: "Suas opções hoje",
				toc: "Suas opções",
				paras: ["Veja como uma sala sincronizada, uma contagem regressiva e o compartilhamento de tela lidam com o vídeo quando vocês assistem juntos."],
				grid: [
					{ title: "Uma extensão de sincronização", body: "O AniDachi sincroniza o player do Prime Video de cada pessoa e adiciona chat e chamadas de voz e vídeo." },
					{ title: "Uma contagem regressiva", body: "Todos abrem o mesmo título e dão o play no três. Não custa nada, mas o vídeo sai de sincronia e cada pausa pede outra contagem." },
					{ title: "Compartilhar a tela", body: "Uma pessoa compartilha a tela em uma chamada. No Prime Video, isso costuma mostrar uma tela preta, porque o vídeo tem DRM." },
				],
			},
			{
				id: "account",
				heading: "Cada pessoa precisa de conta no Prime Video?",
				toc: "Precisa de conta?",
				paras: [
					"Sim, em qualquer jeito que toque o vídeo na tela de cada pessoa. As ferramentas de sincronização alinham players separados, e ninguém recebe o vídeo de outra pessoa. Cada amigo precisa ter o mesmo filme ou episódio no seu país.",
					"Dá para dividir uma conta da Amazon? Só até certo ponto. As regras de uso do Prime Video permitem até três transmissões ao mesmo tempo por conta, mas o mesmo vídeo em no máximo dois aparelhos. Então duas pessoas podem ver um filme em uma conta; a terceira precisa da própria.",
				],
			},
			{
				id: "anidachi",
				heading: "AniDachi e Prime Video",
				toc: "AniDachi e Prime Video",
				paras: [
					"Quando o anfitrião pausa para conversar ou volta a uma cena, o AniDachi leva o player de todos para o mesmo momento. Dá para mandar reações, escrever no chat ou ligar o microfone e a câmera na sala.",
					"Funciona em primevideo.com e em amazon.com, em todos os países com Prime Video, e mantém a sala em sincronia durante os anúncios. Filmes alugados, comprados, canais do Prime Video e eventos ao vivo também funcionam. Para um aluguel, cada pessoa aluga o título na própria conta.",
				],
			},
			{
				id: "not-working",
				heading: "A watch party no Prime Video não funciona?",
				toc: "Não funciona?",
				bullets: [
					{ title: "Página errada", body: "Abram o título no player do Prime Video, não na página da loja da Amazon. Depois, cliquem de novo no link do convite." },
					{ title: "Outra versão", body: "Alguns filmes aparecem mais de uma vez. Comparem o ano, a duração e o idioma com o anfitrião." },
					{ title: "Catálogo do país", body: "Os títulos mudam de país para país. Antes da sessão, confiram se todos conseguem abrir o filme." },
					{ title: "A cápsula não aparece", body: "Confira se o AniDachi está ativo no Chrome e atualize a aba do Prime Video. O AniDachi não funciona no Safari, no Firefox nem nos apps de celular." },
				],
			},
		],
		after: [discordBlock("Prime Video", "/pt-br/discord-watch-party#prime-video")],
		ctaBand: {
			heading: "Assistam juntos ao próximo título do Prime Video",
			body: "Abra a sala no filme ou episódio escolhido e envie o convite para os amigos.",
		},
		faq: [
			{
				question: "A Amazon ainda tem Watch Party?",
				answer:
					"Não. A Amazon tirou a Watch Party do Prime Video em 2024, sem anúncio oficial. Para assistir Prime Video junto hoje, use uma extensão como o AniDachi no Chrome do computador.",
			},
			{
				question: "Funciona com filmes alugados ou comprados?",
				answer:
					"Sim. O AniDachi sincroniza aluguéis e compras além dos títulos do Prime. Como o aluguel fica em uma única conta, cada pessoa aluga o título na própria conta antes da sessão.",
			},
			{
				question: "A watch party no Prime Video funciona com anúncios?",
				answer: "Sim. Os anúncios podem começar em momentos diferentes, e o AniDachi volta a sincronizar a sala quando eles terminam. Amigos com e sem anúncios assistem juntos.",
			},
			{
				question: "Um grupo pode usar uma só conta da Amazon?",
				answer: "Só até duas pessoas. O Prime Video permite até três transmissões ao mesmo tempo por conta, mas o mesmo título em no máximo dois aparelhos. A terceira pessoa precisa da própria conta.",
			},
			{
				question: "Dá para transmitir Prime Video no Discord?",
				answer: "Dá para compartilhar, mas os amigos costumam ver uma tela preta, porque o vídeo tem DRM. Deixem o Discord para a voz e abram o título cada um na própria conta.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://www.howtogeek.com/prime-video-watch-party-shutdown/", label: "How-To Geek: Watch Party removida do Prime Video" },
			{ href: "https://www.primevideo.com/help?nodeId=G202095500", label: "Regras de uso do Prime Video" },
			TELEPARTY_SUPPORT,
		],
		checked: "entre 30 de novembro e 26 de dezembro de 2026",
		anchor: "Watch party no Prime Video",
	},
	youtube: {
		en: "/watch-youtube-together",
		name: "YouTube",
		title: "Watch Party no YouTube: assistir YouTube junto",
		description:
			"Watch party no YouTube pelo Chrome: assistir YouTube junto com amigos, em sincronia, com chat e chamadas. Funciona em vídeos da página youtube.com/watch.",
		h1: "Watch Party no YouTube",
		heroLead: "Cada pessoa assiste na própria aba e conta do YouTube. O AniDachi mantém play, pausa e avanço em sincronia, com chat e chamadas.",
		cta: "Começar watch party no YouTube",
		answer: {
			strong:
				"Para fazer uma watch party no YouTube, instale o AniDachi no Chrome do computador, abra o vídeo em youtube.com/watch, escolha Criar sala e envie o convite. Cada pessoa assiste no próprio player, e play, pausa e avanço ficam em sincronia.",
			rest: "É o jeito de fazer um YouTube watch together no computador.",
		},
		howto: {
			heading: "Assistir YouTube junto: passo a passo",
			toc: "Passo a passo",
			steps: [
				install,
				{ name: "Abra o vídeo no YouTube", text: "Abra a página completa do vídeo, com youtube.com/watch no endereço. Shorts, vídeos incorporados e a página inicial não funcionam." },
				createRoom,
				invite("o mesmo vídeo"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "O YouTube tem watch together próprio?",
				toc: "O YouTube tem watch party?",
				paras: [
					"No iPhone e no iPad, o YouTube funciona com o SharePlay, e quem inicia a sessão precisa do YouTube Premium. No computador, não há botão para assistir junto em vídeos comuns. Por isso os grupos usam ferramentas como AniDachi, Watch2Gether ou Teleparty.",
				],
			},
			{
				id: "with-friends",
				heading: "Como assistir YouTube com amigos online",
				toc: "Com amigos online",
				paras: [
					"Para assistir YouTube com amigos online, todos abrem o mesmo vídeo na página completa youtube.com/watch, no Chrome do computador. Uma pessoa cria a sala e envia o convite. Os amigos entram de graça, e a sala mantém todos os players no mesmo ponto, com chat, reações e chamadas.",
					"A maioria dos vídeos públicos toca sem login, mas entrar na conta mantém as configurações de cada um e o YouTube Premium de quem tiver, sem anúncios para quem já paga para pular.",
				],
			},
			{
				id: "watch2gether",
				heading: "Watch2Gether ou AniDachi no YouTube?",
				toc: "Watch2Gether ou AniDachi",
				paras: [
					"Os dois mantêm um vídeo do YouTube em sincronia. Escolha o Watch2Gether se os amigos não querem instalar nada: as salas abrem no navegador, sem conta, com webcam e áudio. O site grátis mostra anúncios do próprio Watch2Gether, e a página de upgrade dele diz que os anúncios do YouTube ainda podem aparecer, mesmo no plano pago. Conferimos as páginas do Watch2Gether em 19 de novembro de 2026.",
					"Escolha o AniDachi se todos estão no Chrome do computador. Cada pessoa assiste na própria aba do youtube.com, com a própria conta, então valem as configurações e o YouTube Premium de cada um. A mesma sala funciona também na Netflix e na Crunchyroll.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Watch2Gether ou Teleparty no YouTube?",
				toc: "Comparação",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "w2g", label: "Watch2Gether" },
						{ id: "teleparty", label: "Teleparty" },
					],
					rows: [
						{ feature: "Onde funciona", values: { anidachi: "Chrome no computador", w2g: "Navegador, sem instalar", teleparty: "Extensão no computador" } },
						{ feature: "Conta e Premium do YouTube", values: { anidachi: "Os de cada pessoa", w2g: "Player incorporado da sala", teleparty: "Os de cada pessoa" } },
						{ feature: "Chamadas de voz e vídeo", values: { anidachi: "Incluídas na sala", w2g: "Webcam e áudio incluídos", teleparty: "Só no Premium" } },
						{ feature: "Custo para o anfitrião", values: { anidachi: "{FREE}", w2g: "Grátis com anúncios; plano pago", teleparty: "Grátis; Premium US$ 6,59/mês" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty no YouTube",
				toc: "Teleparty",
				paras: [teleparty("YouTube", "/guides/teleparty-not-working-youtube")],
			},
			{
				id: "extension",
				heading: "Existe extensão de watch party para o YouTube?",
				toc: "Extensão para o YouTube",
				paras: [
					"Sim. O AniDachi é uma extensão da Chrome Web Store que sincroniza a página completa do vídeo no YouTube. A mesma extensão funciona na Netflix, no Prime Video, no Disney+, no HBO Max e na Crunchyroll. O Teleparty é outra extensão conhecida. Também existem extensões pequenas com nomes parecidos com “YouTube Watch Party”: antes de instalar, veja quem publica, quantos usuários tem e quais permissões pede.",
				],
			},
			{
				id: "account",
				heading: "Precisa de conta ou de YouTube Premium?",
				toc: "Precisa de conta?",
				paras: [
					"Não é obrigatório. A maioria dos vídeos públicos toca sem login, mas cada pessoa precisa da própria aba na página do vídeo. O AniDachi não retransmite o vídeo. Entrar na conta mantém as configurações de cada um e o YouTube Premium de quem tiver.",
				],
				grid: [
					{ title: "Sua conta, seu Premium", body: "Cada pessoa assiste com a própria conta e as próprias configurações." },
					{ title: "Chamadas incluídas", body: "Chat, reações, voz e vídeo ficam ao lado do player." },
					{ title: "Amigos entram grátis", body: "Só o plano do anfitrião define o tamanho da sala." },
				],
			},
			{
				id: "not-working",
				heading: "A watch party no YouTube não sincroniza?",
				toc: "Não sincroniza?",
				bullets: [
					{ title: "Página errada", body: "O endereço precisa começar com youtube.com/watch. Shorts e vídeos incorporados em outros sites não sincronizam." },
					{ title: "Outro vídeo", body: "Comparem o código do vídeo no endereço. Pode ser outro vídeo com título parecido." },
					{ title: "Vídeo restrito", body: "Vejam se o vídeo é privado, tem limite de idade ou não está liberado em algum país." },
					{ title: "Anúncios", body: "Se alguém está vendo um anúncio, esperem terminar. Depois a sala volta ao mesmo ponto." },
					{ title: "A cápsula não aparece", body: "Confira se o AniDachi está ativo no Chrome e atualize a aba do YouTube. O AniDachi não funciona no Safari, no Firefox nem nos apps de celular." },
				],
			},
		],
		after: [
			{
				id: "discord",
				heading: "YouTube no Discord",
				toc: "YouTube no Discord",
				paras: [
					"Se o grupo já está no Discord, dá para usar a chamada para a voz e o AniDachi para o vídeo. Cada pessoa abre o vídeo na própria aba, e a sala mantém todos no mesmo ponto. A comparação entre Watch Together, Go Live e uma extensão está em [watch party no Discord](/pt-br/discord-watch-party).",
				],
			},
		],
		ctaBand: {
			heading: "Assistam juntos ao próximo vídeo do YouTube",
			body: "Abra a sala no vídeo escolhido e envie o convite para os amigos.",
		},
		faq: [
			{
				question: "Quais vídeos do YouTube funcionam?",
				answer: "Vídeos normais na página youtube.com/watch. Shorts, vídeos incorporados em outros sites e a página inicial não funcionam.",
			},
			{
				question: "Precisa de YouTube Premium?",
				answer: "Não. Vídeos normais tocam sem Premium. Cada pessoa vê o vídeo no próprio player, como de costume.",
			},
			{
				question: "Qual o melhor app para assistir YouTube com amigos?",
				answer: "Depende do grupo. No Chrome do computador, o AniDachi sincroniza o vídeo na conta de cada pessoa e inclui chamadas. Para não instalar nada, o Watch2Gether abre no navegador. No iPhone e no iPad, o YouTube funciona com o SharePlay, e quem inicia a sessão precisa do YouTube Premium.",
			},
			{
				question: "Dá para assistir YouTube junto sem instalar nada?",
				answer: "Dá, com um site como o Watch2Gether, que funciona no navegador. O AniDachi pede a extensão no Chrome do computador, mas cada pessoa assiste na própria conta do YouTube.",
			},
			{
				question: "O Teleparty funciona no YouTube?",
				answer: "Sim. A versão grátis sincroniza o vídeo e tem chat de texto. As chamadas de voz e vídeo exigem o Teleparty Premium. No AniDachi, as chamadas vêm incluídas em toda sala.",
			},
			hostQuestion,
		],
		sources: [TELEPARTY_SUPPORT, { href: "https://w2g.tv", label: "Watch2Gether" }],
		checked: "entre 30 de novembro e 26 de dezembro de 2026",
		anchor: "Watch party no YouTube",
	},
	crunchyroll: {
		en: "/watch-crunchyroll-together",
		name: "Crunchyroll",
		title: "Crunchyroll Party: assistir anime com amigos online",
		description:
			"Crunchyroll party no Chrome: assistir Crunchyroll com amigos em sincronia, cada um na própria conta, com chat e chamadas. Convidados entram de graça.",
		h1: "Crunchyroll Party",
		heroLead: "Assista Crunchyroll com amigos no Chrome do computador, de graça. O AniDachi sincroniza os players e mantém a conversa na sala.",
		cta: "Começar Crunchyroll party",
		answer: {
			strong:
				"Para fazer uma Crunchyroll party no computador, use o AniDachi no Chrome: cada pessoa assiste o episódio na própria conta, com chat, reações e chamadas.",
			rest: "O jeito próprio da Crunchyroll é o SharePlay no app de iPhone e iPad, que exige uma chamada do FaceTime e aparelhos Apple para todos.",
		},
		howto: {
			heading: "Como assistir Crunchyroll com amigos: passo a passo",
			toc: "Passo a passo",
			steps: [
				install,
				{ name: "Abra o episódio na Crunchyroll", text: "Entre na sua conta da Crunchyroll e comece o episódio. Combinem antes a temporada e o episódio." },
				createRoom,
				invite("o mesmo episódio"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "A Crunchyroll tem watch party?",
				toc: "A Crunchyroll tem watch party?",
				paras: [
					"Não no navegador. Os apps da Crunchyroll para iPhone, iPad e Apple TV funcionam com o SharePlay em uma chamada do FaceTime, então todos precisam de um aparelho Apple e da própria assinatura. No computador, cada pessoa usa uma extensão do Chrome, como o AniDachi, na própria conta.",
				],
			},
			{
				id: "crunchyroll-party",
				heading: "O que aconteceu com a extensão Crunchyroll Party?",
				toc: "Extensão Crunchyroll Party",
				paras: [
					"Crunchyroll Party nunca foi um produto da Crunchyroll. É o nome que várias extensões não oficiais usaram. A mais conhecida, com cerca de 10 mil usuários, saiu da Chrome Web Store em 29 de março de 2025, e o Chrome-Stats aponta malware como motivo. Ainda existem extensões menores com nomes parecidos, então confira quem publica antes de instalar.",
					"O AniDachi faz o mesmo trabalho na Crunchyroll, com reprodução sincronizada e chat, e adiciona chamadas de voz e vídeo.",
				],
			},
			{
				id: "with-friends",
				heading: "Assistir anime com amigos online",
				toc: "Com amigos online",
				paras: [
					"Para assistir anime com amigos online, todos abrem o mesmo episódio na própria conta da Crunchyroll, no Chrome do computador. Uma pessoa cria a sala e envia o convite. Os amigos entram de graça, e a sala mantém todos no mesmo ponto, com chat, reações e chamadas.",
					"Cada pessoa escolhe o áudio e as legendas disponíveis na sua região. Combinem antes se vão ver dublado ou legendado. Para escolher o próximo episódio, vejam o [calendário da Crunchyroll](/pt-br/ferramentas/calendario-crunchyroll).",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty, SharePlay ou Discord na Crunchyroll?",
				toc: "Comparação",
				compare: {
					columns: columns("SharePlay"),
					rows: [
						{ feature: "Onde funciona", values: { anidachi: "Chrome no computador", teleparty: "Extensão, só no Premium", third: "iPhone, iPad e Apple TV no FaceTime", discord: "Chamada no computador" } },
						{ feature: "Imagem da Crunchyroll", values: { anidachi: "Player de cada pessoa", teleparty: "Player de cada pessoa", third: "Player de cada pessoa", ...discordRow } },
						callsRow("No FaceTime"),
						costRow("Assinatura da Crunchyroll de cada um"),
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty na Crunchyroll",
				toc: "Teleparty",
				paras: [
					"O Teleparty só funciona na Crunchyroll com o Teleparty Premium. A FAQ de suporte lista a Crunchyroll entre os serviços premium, e as chamadas de voz e vídeo também exigem o Premium: US$ 6,59 por mês ou US$ 47,88 por ano quando conferimos, em 26 de dezembro de 2026. Os convidados entram de graça na sessão de um anfitrião Premium. O AniDachi funciona na Crunchyroll no plano Free, com chamadas incluídas.",
				],
			},
			{
				id: "account",
				heading: "Cada pessoa precisa de assinatura da Crunchyroll?",
				toc: "Precisa de assinatura?",
				paras: [
					"Sim. O AniDachi alinha players separados, e ninguém recebe o vídeo de outra pessoa, então cada amigo precisa do próprio plano da Crunchyroll e do episódio no seu país. O Fan, o plano mais barato, já basta. Dividir um login não funciona para uma watch party.",
				],
				grid: [
					{ title: "O Fan basta", body: "O plano mais barato da Crunchyroll já funciona na sala." },
					{ title: "Chamadas incluídas", body: "Chat, reações, voz e vídeo ficam ao lado do player." },
					{ title: "Amigos entram grátis", body: "Só o plano do anfitrião define o tamanho da sala." },
				],
			},
			{
				id: "not-working",
				heading: "A Crunchyroll party não sincroniza?",
				toc: "Não sincroniza?",
				bullets: [
					{ title: "Episódio diferente", body: "Confirmem a temporada e o número do episódio. A mesma série pode ter mais de uma versão no catálogo." },
					{ title: "Dublado e legendado", body: "As versões podem ter durações diferentes. Se a cena não bate, escolham todos o mesmo áudio." },
					{ title: "Catálogo do país", body: "O episódio pode não estar disponível no país de alguém. Escolham um que todos consigam abrir." },
					{ title: "Outra extensão", body: "Se vocês usam outra extensão de watch party, desliguem uma delas e atualizem a aba da Crunchyroll." },
					{ title: "A cápsula não aparece", body: "Confira se o AniDachi está ativo no Chrome e atualize a aba da Crunchyroll. O AniDachi não funciona no Safari, no Firefox nem nos apps de celular." },
				],
			},
		],
		after: [discordBlock("Crunchyroll", "/pt-br/discord-watch-party#crunchyroll")],
		ctaBand: {
			heading: "Assistam juntos ao próximo episódio",
			body: "Abra a sala no episódio escolhido e envie o convite para os amigos.",
		},
		faq: [
			{
				question: "Precisa do Teleparty Premium para a Crunchyroll?",
				answer: "No AniDachi, não. O Teleparty libera a Crunchyroll no plano Premium. No AniDachi, a sala funciona no plano Free, e os convidados entram de graça.",
			},
			{
				question: "Dá para ver anime dublado ou legendado?",
				answer: "Sim. Cada pessoa escolhe o áudio e as legendas disponíveis na própria conta. Combinem antes se vão ver dublado ou legendado.",
			},
			{
				question: "Dá para usar o SharePlay na Crunchyroll?",
				answer: "Sim, em aparelhos Apple. Comece uma chamada do FaceTime, abra o app da Crunchyroll no iPhone, iPad ou Apple TV e escolha o episódio. Todos precisam da própria assinatura. No Windows, no Android e no navegador, o SharePlay não funciona.",
			},
			{
				question: "Duas pessoas podem assistir Crunchyroll na mesma conta?",
				answer: "Não conte com isso para uma watch party. A conta é para uma só casa, e a Crunchyroll limita quantas telas assistem ao mesmo tempo em cada plano. Cada amigo abre o episódio na própria conta.",
			},
			{
				question: "Dá para assistir Crunchyroll junto de graça?",
				answer: "No AniDachi, sim: o Free inclui 30 minutos por dia, e os convidados entram de graça. Mas cada pessoa ainda precisa da própria assinatura da Crunchyroll para abrir o episódio.",
			},
			{
				question: "Por que o Teleparty não sincroniza na Crunchyroll?",
				answer: "Primeiro, confira se o anfitrião tem o Teleparty Premium, que é obrigatório na Crunchyroll. Depois, vejam se todos abriram o mesmo episódio, desliguem outras extensões de streaming e atualizem a aba.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://www.crunchyroll.com/news/latest/2022/2/28/crunchyroll-ios-app-lets-you-watch-together-with-shareplay-support", label: "Crunchyroll News: suporte ao SharePlay" },
			TELEPARTY_SUPPORT,
			{ href: "https://chrome-stats.com/d/doiccohjdlfcjejcpoddcolekfgipkna", label: "Chrome-Stats sobre a extensão Crunchyroll Party removida" },
		],
		checked: "entre 30 de novembro e 26 de dezembro de 2026",
		anchor: "Crunchyroll party",
	},
	"disney-plus": {
		en: "/disney-plus-watch-party",
		name: "Disney+",
		title: "Watch Party Disney Plus: assistir Disney+ com amigos",
		description:
			"Watch party Disney Plus no Chrome: o GroupWatch acabou em 2023. Com o AniDachi, vocês assistem Disney+ com amigos em sincronia, cada um na própria conta.",
		h1: "Watch Party Disney Plus",
		heroLead: "O Disney+ tirou o GroupWatch em 2023. Com o AniDachi, dá para assistir Disney+ junto de novo, no Chrome do computador.",
		cta: "Começar watch party Disney Plus",
		answer: {
			strong:
				"O Disney+ removeu o GroupWatch em 2023. Para fazer uma watch party Disney Plus hoje, o AniDachi sincroniza o filme ou episódio no Chrome do computador, e cada pessoa assiste na própria conta.",
			rest: "A sala fica em sincronia durante os anúncios e tem chat, reações e chamadas de voz e vídeo.",
		},
		howto: {
			heading: "Como assistir Disney+ com amigos: passo a passo",
			toc: "Passo a passo",
			steps: [
				install,
				{ name: "Abra o título no Disney+", text: "Entre na sua conta do Disney+ e escolha um filme ou episódio disponível para todos." },
				createRoom,
				invite("o mesmo título"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "O que aconteceu com o GroupWatch do Disney+?",
				toc: "GroupWatch",
				paras: [
					"O Disney+ removeu o GroupWatch em 18 de setembro de 2023, em todas as regiões. O recurso chegou em 2020 e deixava até sete pessoas começarem um título juntas e mandarem reações. A Disney não deu motivo público, e o GroupWatch não voltou.",
					"O AniDachi sincroniza os players como o GroupWatch fazia. As salas também têm chat de texto e chamadas de voz e vídeo, e amigos em planos com anúncios podem entrar.",
				],
			},
			{
				id: "with-friends",
				heading: "Como assistir Disney+ com amigos online",
				toc: "Com amigos online",
				paras: [
					"Cada pessoa abre o Disney+ na própria aba do Chrome, com a própria conta, e o AniDachi mantém os players no mesmo ponto. Ninguém assiste a uma cópia comprimida da tela de outra pessoa. Quando o anfitrião pausa ou volta, o player de todos acompanha.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty ou Discord no Disney+?",
				toc: "Comparação",
				compare: {
					columns: columns("GroupWatch do Disney+"),
					rows: [
						{ feature: "Disponível hoje", values: { anidachi: "yes", teleparty: "yes", third: "Não (removido em 18/9/2023)", discord: "yes" } },
						{ feature: "Imagem do Disney+", values: { anidachi: "Player de cada pessoa", teleparty: "Player de cada pessoa", third: "Player de cada pessoa, antes de acabar", ...discordRow } },
						callsRow("no"),
						roomsRow("Até 7, antes de acabar"),
						costRow("Vinha com o Disney+"),
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty no Disney+",
				toc: "Teleparty",
				paras: [teleparty("Disney+", "/guides/teleparty-disney-plus")],
			},
			{
				id: "account",
				heading: "Cada pessoa precisa de conta no Disney+?",
				toc: "Precisa de conta?",
				paras: [
					"Sim. A extensão reproduz o título no player de cada pessoa, então todos precisam do Disney+ e do mesmo título no seu país. Planos com anúncios funcionam: o AniDachi mantém a sala junta nos intervalos.",
				],
				grid: [
					{ title: "Com anúncios", body: "Amigos em planos com anúncios ficam na mesma sala que amigos sem anúncios." },
					{ title: "Chamadas incluídas", body: "Chat, reações, voz e vídeo ficam ao lado do player, sem plano extra." },
					{ title: "Amigos entram grátis", body: "Só o plano do anfitrião define o tamanho da sala. Cada amigo precisa do próprio Disney+." },
				],
			},
			{
				id: "hulu",
				heading: "Títulos do Hulu dentro do Disney+",
				toc: "Hulu no Disney+",
				paras: [
					"O AniDachi funciona com os títulos do Hulu disponíveis dentro do Disney+. Se o seu plano tem conteúdo do Hulu, abra no Disney+ e crie a sala como de costume. O catálogo depende da região e da assinatura.",
				],
			},
			{
				id: "not-working",
				heading: "A watch party Disney Plus não funciona?",
				toc: "Não funciona?",
				bullets: [
					{ title: "Perfil", body: "Um perfil infantil ou o controle parental pode bloquear o título. Troquem para um perfil que mostre o filme." },
					{ title: "Outra versão", body: "Extras, trailers e versões alternativas têm outra duração. Comparem a duração com o anfitrião." },
					{ title: "Catálogo do país", body: "O catálogo do Disney+ muda de país para país. Confiram antes se todos conseguem abrir o título." },
					{ title: "A cápsula não aparece", body: "Confira se o AniDachi está ativo no Chrome e atualize a aba do Disney+. O AniDachi não funciona no Safari, no Firefox nem nos apps de celular." },
				],
			},
		],
		after: [discordBlock("Disney Plus", "/pt-br/discord-watch-party#disney-plus")],
		ctaBand: {
			heading: "Assistam juntos ao próximo filme do Disney+",
			body: "Abra a sala no filme ou episódio escolhido e envie o convite para os amigos.",
		},
		faq: [
			{
				question: "O GroupWatch do Disney+ ainda existe?",
				answer: "Não. O Disney+ removeu o GroupWatch em 18 de setembro de 2023, em todas as regiões, e ele não voltou. Para assistir Disney+ junto agora, use uma extensão como o AniDachi ou o Teleparty.",
			},
			{
				question: "Funciona no plano com anúncios?",
				answer: "Sim. O AniDachi mantém a sala em sincronia durante os anúncios.",
			},
			{
				question: "Dá para assistir Hulu em uma watch party do Disney+?",
				answer: "Sim. Os títulos do Hulu tocam dentro do Disney+, e o AniDachi sincroniza como qualquer outro título. Cada pessoa precisa do título na própria conta do Disney+.",
			},
			{
				question: "O Teleparty funciona no Disney+?",
				answer: "Sim. A versão grátis sincroniza o Disney+ e tem chat de texto. As chamadas de voz e vídeo exigem o Teleparty Premium. No AniDachi, as chamadas vêm incluídas em toda sala.",
			},
			{
				question: "Dá para transmitir Disney+ no Discord?",
				answer: "Dá para compartilhar, mas os amigos costumam ver uma tela preta com som, porque o vídeo tem DRM. Deixem o Discord para a voz e abram o título cada um na própria conta.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://www.techradar.com/streaming/disney-plus-just-removed-one-of-its-best-friends-and-family-focused-features", label: "TechRadar: Disney+ removeu o GroupWatch" },
			{ href: "https://thestreamable.com/disney-plus-discontinues-groupwatch-feature-is-move-intended-to-get-more-customers-on-disney-plus-basic", label: "The Streamable: fim do GroupWatch" },
			TELEPARTY_SUPPORT,
		],
		checked: "entre 30 de novembro e 26 de dezembro de 2026",
		anchor: "Watch party Disney Plus",
	},
	"hbo-max": {
		en: "/hbo-max-watch-party",
		name: "HBO Max",
		title: "Watch Party HBO Max: assistir HBO Max com amigos",
		description:
			"Watch party HBO Max no Chrome, em qualquer plano, com ou sem anúncios. Para assistir HBO Max com amigos em sincronia, cada um usa a própria conta.",
		h1: "Watch Party HBO Max",
		heroLead: "Assista HBO Max junto no Chrome do computador, em qualquer plano. O AniDachi sincroniza os players e mantém a conversa na sala.",
		cta: "Começar watch party HBO Max",
		answer: {
			strong:
				"O jeito próprio do HBO Max de assistir junto é o SharePlay, que exige aparelhos Apple e um plano sem anúncios. O AniDachi faz uma watch party HBO Max no Chrome do computador, em qualquer plano, com anúncios inclusive.",
			rest: "Cada pessoa assiste na própria conta, com chat, reações e chamadas de voz e vídeo.",
		},
		howto: {
			heading: "Como assistir HBO Max com amigos: passo a passo",
			toc: "Passo a passo",
			steps: [
				install,
				{ name: "Abra o título no HBO Max", text: "Entre na sua conta em hbomax.com, no Chrome, e comece o filme ou episódio, para que o player apareça na tela." },
				createRoom,
				invite("o mesmo título"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "O HBO Max tem watch party própria?",
				toc: "O HBO Max tem watch party?",
				paras: [
					"Só em aparelhos Apple, pelo SharePlay. A central de ajuda do HBO Max diz que todos na sessão precisam de iPhone, iPad, Apple TV ou Apple Vision Pro, um plano sem anúncios e um perfil adulto. Cada sessão tem até 32 pessoas.",
					"Por isso o SharePlay não funciona em computadores, celulares Android nem em planos com anúncios. O AniDachi cobre o computador: funciona em hbomax.com no Chrome, em todos os países com HBO Max, e mantém a sala em sincronia durante os anúncios.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty, SharePlay ou Discord no HBO Max?",
				toc: "Comparação",
				compare: {
					columns: columns("SharePlay do HBO Max"),
					rows: [
						{ feature: "Onde funciona", values: { anidachi: "Chrome no computador", teleparty: "Extensão; apps de celular", third: "iPhone, iPad, Apple TV, Vision Pro", discord: "Chamada no computador" } },
						{ feature: "Planos com anúncios", values: { anidachi: "yes", teleparty: "yes", third: "Não (só sem anúncios)", discord: "yes" } },
						{ feature: "Imagem", values: { anidachi: "Player de cada pessoa", teleparty: "Player de cada pessoa", third: "Player de cada pessoa", ...discordRow } },
						callsRow("No FaceTime"),
						roomsRow("Até 32"),
						costRow("Incluído no HBO Max sem anúncios"),
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty no HBO Max",
				toc: "Teleparty",
				paras: [teleparty("HBO Max", "/guides/teleparty-hbo-max")],
			},
			{
				id: "account",
				heading: "Cada pessoa precisa de conta no HBO Max?",
				toc: "Precisa de conta?",
				paras: [
					"Sim. O AniDachi alinha players separados, e ninguém recebe o vídeo de outra pessoa, então cada amigo precisa do HBO Max e do mesmo título no seu país. Qualquer plano funciona, inclusive com anúncios.",
				],
				grid: [
					{ title: "Qualquer plano", body: "Amigos em planos com anúncios ficam na mesma sala que amigos sem anúncios." },
					{ title: "Chamadas incluídas", body: "Chat, reações, voz e vídeo ficam ao lado do player." },
					{ title: "Amigos entram grátis", body: "Só o plano do anfitrião define o tamanho da sala." },
				],
			},
			{
				id: "not-working",
				heading: "A watch party HBO Max não funciona?",
				toc: "Não funciona?",
				bullets: [
					{ title: "Endereço errado", body: "O AniDachi funciona em hbomax.com. Entre na sua conta por lá e comece o título antes de criar a sala." },
					{ title: "Perfil", body: "Um perfil infantil pode esconder o título. Troquem para um perfil adulto." },
					{ title: "Catálogo do país", body: "O catálogo do HBO Max muda de país para país. Confiram antes se todos conseguem abrir o título." },
					{ title: "A cápsula não aparece", body: "Confira se o AniDachi está ativo no Chrome e atualize a aba do HBO Max. O AniDachi não funciona no Safari, no Firefox nem nos apps de celular." },
				],
			},
		],
		after: [discordBlock("HBO Max", "/pt-br/discord-watch-party#hbo-max")],
		ctaBand: {
			heading: "Assistam juntos ao próximo episódio do HBO Max",
			body: "Abra a sala no filme ou episódio escolhido e envie o convite para os amigos.",
		},
		faq: [
			{
				question: "O HBO Max tem watch party?",
				answer: "Só pelo SharePlay da Apple: todos precisam de iPhone, iPad, Apple TV ou Apple Vision Pro, um plano sem anúncios e um perfil adulto. No computador, ou em planos com anúncios, use uma extensão como o AniDachi.",
			},
			{
				question: "A watch party HBO Max funciona com anúncios?",
				answer: "Sim. O AniDachi mantém a sala em sincronia nos planos com anúncios do HBO Max. O SharePlay, a opção do próprio HBO Max, exige um plano sem anúncios.",
			},
			{
				question: "Todo mundo precisa de HBO Max para assistir junto?",
				answer: "Sim. Cada pessoa reproduz o título na própria conta, e ele precisa estar disponível no país dela. A entrada na sala do AniDachi é grátis para os convidados.",
			},
			{
				question: "O Teleparty funciona no HBO Max?",
				answer: "Sim. A versão grátis sincroniza o HBO Max e tem chat de texto. As chamadas de voz e vídeo exigem o Teleparty Premium. No AniDachi, as chamadas vêm incluídas em toda sala.",
			},
			{
				question: "Dá para transmitir HBO Max no Discord?",
				answer: "Dá para compartilhar, mas os amigos costumam ver uma tela preta com som, porque o vídeo tem DRM. Deixem o Discord para a voz e abram o título cada um na própria conta.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://help.hbomax.com/us/Answer/Detail/000002582", label: "Ajuda do HBO Max: SharePlay" },
			{ href: "https://www.engadget.com/maxs-shareplay-feature-for-ios-is-now-available-to-all-ad-free-subscribers-040624031.html", label: "Engadget: SharePlay para planos sem anúncios" },
			TELEPARTY_SUPPORT,
		],
		checked: "entre 30 de novembro e 26 de dezembro de 2026",
		anchor: "Watch party HBO Max",
	},
};

export const ptHubOrder: readonly PtHubKey[] = [
	"netflix",
	"prime-video",
	"disney-plus",
	"hbo-max",
	"youtube",
	"crunchyroll",
];
