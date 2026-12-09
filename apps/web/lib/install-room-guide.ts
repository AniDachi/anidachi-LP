import type { PageLocale } from "./locale/ui-strings";

export const installRoomGuide = {
  en: {
    title: "How to watch together",
    create: "Create a room",
    toolbar: {
      title: "From the Chrome extension",
      text: "In any tab, open AniDachi from Chrome’s Extensions menu or its pinned icon. Under Room, choose a platform and click Create room.",
      alt: "AniDachi’s Room tab with Netflix selected and the orange Create room button below.",
    },
    site: { title: "From the AniDachi capsule", text: "On a streaming site, open the floating capsule in the catalog or player. Click Create room to start there." },
    invite: {
      title: "Invite a friend",
      intro: "Once your room is open, click the AniDachi capsule.",
      actions: [
        { id: "copy", label: "Copy invite", text: "Copy the room link, then paste it into a message to your friend." },
        { id: "friends", label: "Invite friends and groups", text: "Choose Friends or Groups, then click Invite next to the name." },
      ],
    },
    guest: { title: "Return to the host’s video", text: "You can leave the video and stay in the room. When you’re ready, click Back to video beside the capsule to pick up where the host is watching." },
    host: "Hosting? Open the capsule and choose Sync now to bring everyone to your spot in the video.",
    controls: "Player controls",
    guestView: "Guest view",
    returnHint: "When the tab folds down to a green play icon, hover over it to see Back to video again.",
    watching: "Watching with the host",
    replay: "Replay example",
  },
  "pt-BR": {
    title:"Como assistir com amigos",create:"Crie uma sala",
    toolbar:{title:"Pela extensão do Chrome",text:"Em qualquer aba, abra o AniDachi pelo menu Extensões ou pelo ícone fixado. Na aba Sala, escolha a plataforma e clique em Criar sala.",alt:"Aba Sala do AniDachi com a Netflix selecionada e o botão Criar sala."},
    site:{title:"Pela cápsula do AniDachi",text:"Abra a cápsula flutuante no catálogo ou no vídeo e clique em Criar sala."},
    invite:{title:"Convide seus amigos",intro:"Com a sala aberta, clique na cápsula do AniDachi.",actions:[
      {id:"copy",label:"Compartilhe o convite",text:"Clique no botão verde para copiar o código de seis dígitos ou o link da sala. Envie o convite a quem vai assistir com você."},
      {id:"friends",label:"Convide amigos e grupos",text:"Escolha um amigo ou grupo da sua lista e clique em Convidar."}
    ]},
    guest:{title:"Volte ao vídeo do anfitrião",text:"Você pode sair do vídeo e continuar na sala. Para acompanhar o anfitrião de novo, clique em Voltar ao vídeo ao lado da cápsula."},
    host:"Você criou a sala? Abra a cápsula e clique em Sincronizar agora para trazer todos ao mesmo ponto do vídeo.",
    controls:"Controles do player",guestView:"Visão do convidado",returnHint:"Se aparecer só o ícone verde, passe o mouse sobre ele para ver Voltar ao vídeo.",watching:"Assistindo com o anfitrião",replay:"Rever exemplo"
  },
  de: {
    title: "So schaut ihr zusammen",
    create: "Raum erstellen",
    toolbar: {
      title: "Über die Chrome-Erweiterung",
      text: "Öffne AniDachi in einem beliebigen Tab über das Chrome-Erweiterungsmenü oder das angeheftete Symbol. Wähle unter „Room“ eine Plattform und klicke auf „Create room“.",
      alt: "Der Tab „Room“ in AniDachi mit ausgewähltem Netflix und der orangefarbenen Schaltfläche „Create room“ darunter.",
    },
    site: { title: "Über die AniDachi-Kapsel", text: "Öffne auf der Streamingseite die schwebende Kapsel im Katalog oder im Player. Klicke auf „Create room“, um dort einen Raum zu starten." },
    invite: {
      title: "Freunde einladen",
      intro: "Sobald dein Raum offen ist, klicke auf die AniDachi-Kapsel.",
      actions: [
        { id: "copy", label: "Einladungslink kopieren", text: "Kopiere den Link zum Raum und füge ihn in eine Nachricht an deinen Freund ein." },
        { id: "friends", label: "Freunde und Gruppen einladen", text: "Wähle „Friends“ oder „Groups“ und klicke neben dem Namen auf „Invite“." },
      ],
    },
    guest: { title: "Zurück zum Video des Gastgebers", text: "Du kannst das Video verlassen und im Raum bleiben. Klicke neben der Kapsel auf „Back to video“, um dort weiterzuschauen, wo der Gastgeber gerade ist." },
    host: "Als Gastgeber kannst du in der Kapsel „Sync now“ wählen. Dann sind alle an derselben Stelle im Video wie du.",
    controls: "Steuerung im Player",
    guestView: "Gastansicht",
    returnHint: "Wenn nur noch das grüne Play-Symbol zu sehen ist, fahre mit der Maus darüber. Dann erscheint „Back to video“ wieder.",
    watching: "Gemeinsam mit dem Gastgeber",
    replay: "Beispiel wiederholen",
  },
} as const;

export function installRoomHowToSteps(locale: PageLocale) {
  const c = installRoomGuide[locale];
  return [
    { name: c.create, text: [c.toolbar, c.site].map(path => `${path.title}: ${path.text}`).join(" ") },
    { name: c.invite.title, text: [c.invite.intro, ...c.invite.actions.map(action => `${action.label}: ${action.text}`)].join(" ") },
    { name: c.guest.title, text: [c.guest.text, c.returnHint, c.host].join(" ") },
  ];
}
