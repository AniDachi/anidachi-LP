import type { PageLocale } from "./locale/ui-strings";

export const installRoomGuide = {
	en: {
		title: "How to watch together",
		create: "Create a room",
		toolbar: {
			title: "From the Chrome extension",
			text: "In any tab, open AniDachi from Chrome’s Extensions menu or its pinned icon. Under Room, choose a platform and click Create room.",
		},
		site: {
			title: "From the AniDachi capsule",
			text: "On a streaming site, open the floating capsule in the catalog or player. Click Create room to start there.",
		},
		invite: {
			title: "Invite a friend",
			intro:
				"In the player, open the AniDachi capsule. You can also find the code and invite link in the extension’s Room tab.",
			actions: [
				{
					id: "copy",
					label: "Share a code or link",
					text: "Click the green link button. Copy the six-digit room code or the invite link and send it to your friend.",
				},
				{
					id: "friends",
					label: "Invite friends and groups",
					text: "Choose Friends or Groups, then click Invite next to the name.",
				},
			],
		},
		join: {
			title: "Join with a code or link",
			text: "Got a code? Enter the six digits in the Room tab and click the arrow, or enter them on the website. Both open your invitation. If you received a link, just open it.",
			hint: "Follow the invitation to join. If prompted, install the extension, sign in and return to the invitation. The code works only while the room is open.",
			link: "Enter a room code",
		},
		guest: {
			title: "Return to the host’s video",
			text: "You can leave the video and stay in the room. When you’re ready, click Back to video beside the capsule to pick up where the host is watching.",
		},
		host: "Hosting? Open the capsule and choose Sync now to bring everyone to your spot in the video.",
		controls: "Player controls",
		guestView: "Guest view",
		returnHint:
			"When the tab folds down to a green play icon, hover over it to see Back to video again.",
		watching: "Watching with the host",
		replay: "Replay example",
	},
	"pt-BR": {
		title: "Como assistir com amigos",
		create: "Crie uma sala",
		toolbar: {
			title: "Pela extensão do Chrome",
			text: "Em qualquer aba, abra o AniDachi pelo menu Extensões ou pelo ícone fixado. Na aba Sala, escolha a plataforma e clique em Criar sala.",
		},
		site: {
			title: "Pela cápsula do AniDachi",
			text: "Abra a cápsula flutuante no catálogo ou no vídeo e clique em Criar sala.",
		},
		invite: {
			title: "Convide seus amigos",
			intro:
				"Abra a cápsula do AniDachi no player. O código e o link também ficam na aba Sala da extensão.",
			actions: [
				{
					id: "copy",
					label: "Envie o código ou o link",
					text: "Clique no botão verde de link. Copie o código de seis dígitos ou o link do convite e envie para quem vai assistir com você.",
				},
				{
					id: "friends",
					label: "Convide amigos e grupos",
					text: "Escolha um amigo ou grupo da sua lista e clique em Convidar.",
				},
			],
		},
		join: {
			title: "Entre com um código ou link",
			text: "Recebeu um código? Digite os seis números na aba Sala e clique na seta ou insira o código no site. O convite vai abrir. Se recebeu um link, é só abrir.",
			hint: "Siga as instruções do convite para entrar. Se precisar, instale a extensão, entre na sua conta e volte ao convite. O código só funciona enquanto a sala estiver aberta.",
			link: "Digitar o código da sala",
		},
		guest: {
			title: "Volte ao vídeo do anfitrião",
			text: "Você pode sair do vídeo e continuar na sala. Para acompanhar o anfitrião de novo, clique em Voltar ao vídeo ao lado da cápsula.",
		},
		host: "Você criou a sala? Abra a cápsula e clique em Sincronizar agora para trazer todos ao mesmo ponto do vídeo.",
		controls: "Controles do player",
		guestView: "Visão do convidado",
		returnHint:
			"Se aparecer só o ícone verde, passe o mouse sobre ele para ver Voltar ao vídeo.",
		watching: "Assistindo com o anfitrião",
		replay: "Rever exemplo",
	},
	fr: {
		title: "Comment regarder des vidéos ensemble",
		create: "Créer un salon",
		toolbar: {
			title: "Depuis l’extension Chrome",
			text: "Dans n’importe quel onglet, ouvre AniDachi depuis le menu Extensions de Chrome ou son icône épinglée. Dans Salon, choisis une plateforme et clique sur Créer un salon.",
		},
		site: {
			title: "Depuis la capsule AniDachi",
			text: "Dans le catalogue ou le lecteur d’une plateforme compatible, ouvre la capsule flottante et clique sur Créer un salon.",
		},
		invite: {
			title: "Invite un ami",
			intro: "Ouvre la capsule dans le lecteur. Le code et le lien figurent aussi dans l’onglet Salon de l’extension.",
			actions: [
				{ id: "copy", label: "Partager le code ou le lien", text: "Clique sur l’icône de lien verte. Copie le code à six chiffres ou le lien d’invitation et envoie-le à tes amis." },
				{ id: "friends", label: "Inviter des amis et des groupes", text: "Ouvre Amis ou Groupes et clique sur Inviter à côté du nom." },
			],
		},
		join: {
			title: "Rejoindre avec un code ou un lien",
			text: "Saisis les six chiffres dans l’onglet Salon et clique sur la flèche. Tu peux aussi le faire sur le site. Si tu as reçu un lien, ouvre-le directement.",
			hint: "Suis les instructions de l’invitation. Si nécessaire, installe l’extension, connecte-toi et rouvre l’invitation. Le code fonctionne tant que le salon est ouvert.",
			link: "Saisir le code du salon",
		},
		guest: {
			title: "Retrouve la vidéo de l’hôte",
			text: "Tu peux quitter la vidéo sans quitter le salon. Clique sur « Revenir à la vidéo » à côté de la capsule pour reprendre la lecture au même endroit que l’hôte.",
		},
		host: "Si tu es l’hôte, clique sur Synchroniser dans la capsule pour ramener tout le groupe à ta position dans la vidéo.",
		controls: "Commandes du lecteur",
		guestView: "Vue de l’invité",
		returnHint: "Si tu vois uniquement l’icône de lecture verte, survole-la pour afficher « Revenir à la vidéo ».",
		watching: "Lecture avec l’hôte",
		replay: "Revoir l’exemple",
	},
	es: {
		title: "Cómo ver videos juntos",
		create: "Crear una sala",
		toolbar: {
			title: "Desde la extensión de Chrome",
			text: "En cualquier pestaña, abre AniDachi desde el menú Extensiones de Chrome o su icono fijado. En Sala, elige una plataforma y pulsa Crear sala.",
		},
		site: {
			title: "Desde la cápsula de AniDachi",
			text: "En el catálogo o reproductor de una plataforma compatible, abre la cápsula flotante y pulsa Crear sala.",
		},
		invite: {
			title: "Invita a un amigo",
			intro: "Abre la cápsula en el reproductor. También encontrarás el código y el enlace en la pestaña Sala de la extensión.",
			actions: [
				{ id: "copy", label: "Compartir código o enlace", text: "Pulsa el icono verde de enlace. Copia el código de seis dígitos o el enlace de invitación y envíaselo a tus amigos." },
				{ id: "friends", label: "Invitar a amigos y grupos", text: "Abre Amigos o Grupos y pulsa Invitar junto al nombre." },
			],
		},
		join: {
			title: "Únete con un código o enlace",
			text: "Introduce los seis dígitos en la pestaña Sala y pulsa la flecha. También puedes hacerlo en la web. Si recibiste un enlace, ábrelo directamente.",
			hint: "Sigue las instrucciones de la invitación. Si es necesario, instala la extensión, inicia sesión y vuelve a abrir la invitación. El código solo sirve mientras la sala siga abierta.",
			link: "Introducir código de sala",
		},
		guest: {
			title: "Vuelve al video del anfitrión",
			text: "Puedes salir del video sin salir de la sala. Pulsa «Volver al video» junto a la cápsula para continuar donde está el anfitrión.",
		},
		host: "Si eres el anfitrión, pulsa Sincronizar en la cápsula para llevar a todos a tu posición en el video.",
		controls: "Controles del reproductor",
		guestView: "Vista de invitado",
		returnHint: "Si solo ves el icono verde de reproducción, pasa el cursor por encima para que aparezca «Volver al video».",
		watching: "Viendo con el anfitrión",
		replay: "Repetir ejemplo",
	},
	de: {
		title: "So schaut ihr zusammen",
		create: "Raum erstellen",
		toolbar: {
			title: "Über die Chrome-Erweiterung",
			text: "Öffne AniDachi in einem beliebigen Tab über das Chrome-Erweiterungsmenü oder das angeheftete Symbol. Wähle unter „Raum“ eine Plattform und klicke auf „Raum erstellen“.",
		},
		site: {
			title: "Über die AniDachi-Kapsel",
			text: "Öffne auf der Streamingseite die schwebende Kapsel im Katalog oder im Player. Klicke auf „Raum erstellen“, um dort einen Raum zu starten.",
		},
		invite: {
			title: "Freunde einladen",
			intro:
				"Öffne die AniDachi-Kapsel im Player. Code und Link findest du auch im Tab „Raum“ der Erweiterung.",
			actions: [
				{
					id: "copy",
					label: "Code oder Link teilen",
					text: "Klicke auf das grüne Linksymbol. Kopiere den sechsstelligen Raumcode oder den Einladungslink und schicke ihn deinen Freunden.",
				},
				{
					id: "friends",
					label: "Freunde und Gruppen einladen",
					text: "Wähle „Freunde“ oder „Gruppen“ und klicke neben dem Namen auf „Einladen“.",
				},
			],
		},
		join: {
			title: "Mit Code oder Link beitreten",
			text: "Gib die sechs Ziffern im Tab „Raum“ ein und klicke auf den Pfeil. Du kannst den Code auch auf der Website eingeben. Beides öffnet die Einladung. Hast du einen Link erhalten, öffne ihn direkt.",
			hint: "Folge der Einladung. Falls nötig, installiere die Erweiterung, melde dich an und öffne die Einladung erneut. Der Code gilt nur, solange der Raum offen ist.",
			link: "Raumcode eingeben",
		},
		guest: {
			title: "Zurück zum Video des Gastgebers",
			text: "Du kannst das Video verlassen und im Raum bleiben. Klicke neben der Kapsel auf „Zurück zum Video“, um dort weiterzuschauen, wo der Gastgeber gerade ist.",
		},
		host: "Als Gastgeber kannst du in der Kapsel „Jetzt synchronisieren“ wählen. Dann sind alle an derselben Stelle im Video wie du.",
		controls: "Steuerung im Player",
		guestView: "Gastansicht",
		returnHint:
			"Wenn nur noch das grüne Play-Symbol zu sehen ist, fahre mit der Maus darüber. Dann erscheint „Zurück zum Video“ wieder.",
		watching: "Gemeinsam mit dem Gastgeber",
		replay: "Beispiel wiederholen",
	},
} as const;

export function installRoomHowToSteps(locale: PageLocale) {
	const c = installRoomGuide[locale];
	return [
		{
			name: c.create,
			text: [c.toolbar, c.site]
				.map((path) => `${path.title}: ${path.text}`)
				.join(" "),
		},
		{
			name: c.invite.title,
			text: [
				c.invite.intro,
				...c.invite.actions.map((action) => `${action.label}: ${action.text}`),
			].join(" "),
		},
		{ name: c.join.title, text: [c.join.text, c.join.hint].join(" ") },
		{
			name: c.guest.title,
			text: [c.guest.text, c.returnHint, c.host].join(" "),
		},
	];
}
