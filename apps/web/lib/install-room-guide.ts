import type { PageLocale } from "./locale/ui-strings";

// The Room tab walkthrough follows the staging extension until its Store release.
export const roomLauncherPreview = process.env.NODE_ENV === "development" ||
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") === "https://staging.anidachi.app";

export const installRoomGuide = {
  en: {
    title: "How to watch together",
    create: "Create a room",
    toolbar: {
      title: "From the Chrome extension",
      text: "On any tab, open AniDachi from Chrome’s Extensions menu or click its pinned icon. In the Room tab, choose a streaming platform, then click Create room.",
      alt: "AniDachi’s Room tab with Netflix selected and the orange Create room button below.",
    },
    site: { title: "From the capsule on a streaming site", text: "In the catalog or while watching, click the floating AniDachi capsule in the top-right corner. Choose Create room." },
    invite: { title: "Invite a friend", text: "Open the capsule and click the person with a plus sign. Choose Invite next to a friend or group. To share a link instead, click Copy invite and send it to your friend." },
    guest: { title: "Return to the host’s video", text: "You can leave the video and stay in the room. When you’re ready, click Back to video beside the capsule to pick up where the host is watching." },
    host: "Hosting? Open the capsule and choose Sync now to bring everyone to your spot in the video.",
    controls: "Player controls",
    guestView: "Guest view",
    returnHint: "When the tab folds down to a green play icon, hover over it to see Back to video again.",
    watching: "Watching with the host",
    replay: "Replay example",
  },
  de: {
    title: "So schaut ihr zusammen",
    create: "Raum erstellen",
    toolbar: {
      title: "Über die Chrome-Erweiterung",
      text: "Öffne AniDachi in einem beliebigen Tab über das Erweiterungsmenü von Chrome oder das angeheftete Symbol. Wähle unter „Room“ einen Streamingdienst und klicke auf „Create room“.",
      alt: "Der Tab „Room“ in AniDachi mit ausgewähltem Netflix und der orangefarbenen Schaltfläche „Create room“ darunter.",
    },
    site: { title: "Über die Kapsel auf der Streamingseite", text: "Klicke im Katalog oder beim Schauen oben rechts auf die schwebende AniDachi-Kapsel. Wähle dann „Create room“." },
    invite: { title: "Freunde einladen", text: "Öffne die Kapsel und klicke auf das Personensymbol mit dem Pluszeichen. Wähle neben einem Freund oder einer Gruppe „Invite“. Um einen Link zu verschicken, klicke auf „Copy invite“ und teile ihn." },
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
    { name: c.invite.title, text: c.invite.text },
    { name: c.guest.title, text: [c.guest.text, c.returnHint, c.host].join(" ") },
  ];
}
