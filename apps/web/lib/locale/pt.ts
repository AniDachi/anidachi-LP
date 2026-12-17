import { getPlanPolicy } from "@anidachi/protocol";

export const ptFree = "Com o Free, você pode criar salas para até " + getPlanPolicy("free").maxParticipants + " pessoas, contando com você, por 30 minutos por dia. Plus e Pro não têm limite diário de tempo.";

export const ptFAQ = [
	[
		"O AniDachi é grátis?",
		"Sim. No plano Free, você pode criar salas para até quatro pessoas, contando com você, e assistir com o grupo por 30 minutos por dia. Seus convidados entram de graça. Não é preciso cadastrar um cartão.",
	],
	[
		"Como assistir com amigos a distância?",
		"Instale o AniDachi no Chrome do computador, entre na sua conta e crie uma sala. Envie o link ou o código de seis dígitos. Quando o anfitrião der o play, pausar ou avançar, o vídeo fica no mesmo ponto para todos.",
	],
	[
		"Onde digito o código da sala?",
		"Abra a aba Sala na extensão ou a página Entrar com código no site. Digite os seis números e abra o convite. O código deixa de funcionar quando a sala é encerrada.",
	],
	[
		"Quais plataformas são compatíveis?",
		"Netflix, Prime Video, Disney+, HBO Max, YouTube e Crunchyroll. Você também pode assistir aos títulos do Hulu disponíveis no Disney+. O catálogo varia por região e assinatura.",
	],
	[
		"Cada pessoa precisa de uma assinatura?",
		"Todos precisam instalar a extensão e ter acesso ao mesmo vídeo. Se a plataforma exigir uma assinatura, cada pessoa precisa ter acesso por conta própria. Basta o anfitrião ter um plano pago do AniDachi para o grupo aproveitar os benefícios da sala.",
	],
	[
		"Dá para conversar enquanto assistimos?",
		"Sim. Use o chat e as reações no próprio vídeo. Se quiser, ative o microfone ou a câmera. A quantidade de pessoas que podem usá-los ao mesmo tempo depende do plano do anfitrião.",
	],
	[
		"O AniDachi compartilha minha tela?",
		"Não. Cada pessoa reproduz o vídeo diretamente na plataforma. O AniDachi sincroniza a reprodução entre os participantes.",
	],
	[
		"Posso assistir no celular?",
		"Para participar, use a extensão no Chrome em um computador. Se recebeu o convite no celular, abra o mesmo link no computador.",
	],
	[
		"Como volto ao vídeo do anfitrião?",
		"Ao sair do vídeo, a sala continua aberta na mesma aba. Clique em Voltar ao vídeo ao lado da cápsula do AniDachi.",
	],
	[
		"Como assistir por mais de 30 minutos?",
		"Com Plus ou Pro, você pode criar salas sem limite diário de tempo. Quem entra como convidado continua participando de graça.",
	],
	[
		"O histórico fica salvo?",
		"Os planos Plus e Pro permitem salvar o progresso. Se voltar ao plano Free, você ainda pode consultar o histórico já salvo e continuar de onde parou.",
	],
].map(([question, answer]) => ({ question, answer }));

export const ptInstallSteps = [
	{
		name: "Adicione a extensão",
		text: "Abra a Chrome Web Store no computador, clique em Usar no Chrome e confirme a instalação.",
	},
	{
		name: "Fixe o AniDachi",
		text: "Abra o menu Extensões do Chrome e clique no alfinete ao lado do AniDachi.",
	},
	{
		name: "Entre na sua conta",
		text: "Clique no ícone do AniDachi, entre na sua conta e volte ao convite ou crie sua sala.",
	},
];

export const ptControls = [
	[
		"Abra a cápsula",
		"Clique no ícone do AniDachi no canto superior direito para ver os controles.",
	],
	[
		"Crie uma sala",
		"Clique em Criar sala. No plano Free, você tem 30 minutos por dia para assistir com até três convidados.",
	],
	[
		"Convide seus amigos",
		"Use o botão verde para copiar o código ou o link. Também dá para convidar amigos e grupos da sua lista.",
	],
	[
		"Vagas de áudio e vídeo",
		"Os números mostram quantas vagas de microfone e câmera estão em uso. O limite depende do plano do anfitrião.",
	],
	[
		"Reações",
		"Clique em um emoji ou use as teclas de 1 a 0. Você pode personalizar os atalhos nas configurações.",
	],
	[
		"Envie uma mensagem",
		"Abra o chat, escreva sua mensagem e pressione Enter para enviar.",
	],
	[
		"Layout",
		"Escolha como organizar as câmeras dos participantes em torno do vídeo.",
	],
	[
		"Microfone e câmera",
		"Clique nos ícones para ativar ou desativar o microfone e a câmera. Na primeira vez, permita o acesso no navegador.",
	],
	["Interface", "Ajuste o que aparece sobre o vídeo enquanto você assiste."],
	[
		"Sala",
		"Consulte os controles da sala. Se você criou a sala, pode encerrá-la para todos.",
	],
].map(([name, text]) => ({ name, text }));


/**
 * Brazilian homepage FAQ: the shared questions plus two platform questions after "Quais
 * plataformas são compatíveis?" (ANI-113). Keyword Planner, Brazil, 16 Dec 2026: "netflix party"
 * 1,900 and "crunchyroll party" 50, the Crunchyroll hub's own title. Kept out of ptFAQ because
 * other pages pick ptFAQ questions by index.
 */
export const ptHomeFAQ = [
	...ptFAQ.slice(0, 4),
	{
		question: "Como fazer uma Netflix party?",
		answer:
			"Instale o AniDachi no Chrome do computador e abra o título na Netflix. Crie uma sala e envie o link para os amigos. Cada pessoa precisa da extensão e da própria conta da Netflix. O AniDachi mantém o vídeo em sincronia, com chat, reações, voz e vídeo, e os convidados entram de graça.",
	},
	{
		question: "Como fazer uma Crunchyroll party?",
		answer:
			"Instale o AniDachi no Chrome do computador e abra um episódio na Crunchyroll. Crie uma sala e envie o link. Cada pessoa precisa da extensão e da própria conta da Crunchyroll. O site da Crunchyroll não tem watch party própria; o SharePlay só funciona nos apps de iPhone, iPad e Apple TV, em uma chamada do FaceTime.",
	},
	...ptFAQ.slice(4),
];
