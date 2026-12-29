import type { SiteLanguage } from "../locale/site";
import type { EmailKey } from "./templates";

type Values = { plan: string; people: number; date: string };
type Text = { subject: string; body: string; action: string; after?: string };
type Translation = {
  hello(name: string | null): string;
  reasonTips: string;
  reasonPlan: string;
  unsubscribe: string;
  emails(values: Values): Record<EmailKey, Text>;
};

const PLATFORMS = ["Netflix, Crunchyroll, YouTube, Disney+, Prime Video", "HBO Max"];

/** Every site language but English, which is in templates.ts. Button names match the extension. */
export const EMAIL_TRANSLATIONS: Record<Exclude<SiteLanguage, "en">, Translation> = {
  de: {
    hello: (name) => (name ? `Hallo ${name},` : "Hallo,"),
    reasonTips: "Du bekommst diese E-Mail, weil du ein AniDachi-Konto hast.",
    reasonPlan: "In dieser E-Mail geht es um dein AniDachi-Abo.",
    unsubscribe: "Abmelden",
    emails: ({ plan, people, date }) => ({
      payment_failed: {
        subject: "Deine AniDachi-Zahlung hat nicht geklappt",
        body: `Die Zahlung für dein ${plan}-Abo bei AniDachi hat nicht geklappt. Das passiert oft, wenn eine Karte abläuft oder die Bank die Zahlung ablehnt.\n\nBis die Zahlung da ist, gelten für deine eigenen Räume 30 Minuten am Tag. Auf deiner Abo-Seite kannst du bezahlen oder eine andere Karte verwenden.`,
        action: "Zahlung abschließen",
        after: "Du möchtest lieber aufhören? Auf derselben Seite kannst du kündigen.",
      },
      payment_reminder: {
        subject: "Deine AniDachi-Zahlung ist noch offen",
        body: `Die Zahlung für dein ${plan}-Abo ist immer noch offen, deshalb sind die Funktionen deines Abos ausgeschaltet. Bis du bezahlst, gelten für deine eigenen Räume 30 Minuten am Tag.\n\nDeine Freunde und dein gespeicherter Verlauf bleiben in deinem Konto.`,
        action: "Jetzt bezahlen",
        after: "Das ist unsere letzte E-Mail zu dieser Zahlung.",
      },
      install: {
        subject: "Öffne diese E-Mail am Computer",
        body: "AniDachi läuft in Chrome am Computer. Öffne diese E-Mail dort und füge die Erweiterung hinzu.",
        action: "Zu Chrome hinzufügen",
        after: `Öffne dann ein Video auf ${PLATFORMS.join(" oder ")} und erstelle einen Raum. Dein Freund oder deine Freundin kommt per Link dazu.`,
      },
      install_help: {
        subject: "Hat die Installation nicht geklappt?",
        body: "Du hast dich vor ein paar Tagen angemeldet, aber die Erweiterung ist noch nicht verbunden. Falls etwas nicht geklappt hat, antworte uns und beschreib, was du gesehen hast. Wir helfen dir.\n\nFalls du nur noch keine Zeit hattest, ist hier noch einmal der Link.",
        action: "Zu Chrome hinzufügen",
        after: "Daran erinnern wir dich nicht noch einmal.",
      },
      first_room: {
        subject: "So startest du deinen ersten Raum",
        body: "Alles ist eingerichtet. So schaust du mit jemandem zusammen:\n\n1. Öffne das Video, das du sehen möchtest.\n2. Klicke oben rechts im Player auf die AniDachi-Kapsel und dann auf „Raum erstellen“.\n3. Klicke auf den grünen Link-Button und schick den Link weiter.",
        action: "Schritte ansehen",
        after: "Kostenlos sind 30 Minuten am Tag mit bis zu 4 Personen. Wenn du allein wartest, werden keine Minuten verbraucht.",
      },
      hosted_alone: {
        subject: "Versuch es noch einmal, diesmal zu zweit",
        body: "Du hast einen Raum erstellt, aber niemand ist dazugekommen. Ein Raumlink funktioniert nur, solange der Raum offen ist. Erstelle also einen neuen, wenn ihr beide bereit seid.\n\nDas braucht die andere Person:\n• Chrome am Computer\n• die AniDachi-Erweiterung\n• einen eigenen Zugang zum Video",
        action: "So erstellst du einen Raum",
        after: "Hat etwas nicht funktioniert? Antworte uns und erzähl, was passiert ist.",
      },
      plan_welcome: {
        subject: `Dein ${plan}-Abo ist aktiv`,
        body: `Danke für dein Abo. Deine Räume haben kein Tageslimit mehr und es passen bis zu ${people} Personen hinein. Deine Freunde müssen nichts bezahlen.`,
        action: "Abo verwalten",
        after: "Falls etwas nicht funktioniert, antworte einfach auf diese E-Mail.",
      },
      plan_checkin: {
        subject: "Hakt es irgendwo?",
        body: `Du hast ${plan} seit ein paar Tagen, hast damit aber noch nicht mit jemandem zusammen geschaut. Funktioniert etwas nicht oder findet ihr nur keinen Termin?\n\nEin Satz als Antwort genügt und wir helfen dir.`,
        action: "So erstellst du einen Raum",
      },
      plan_cancelled: {
        subject: `Dein Abo endet am ${date}`,
        body: `Du hast ${plan} gekündigt und es wird nichts mehr abgebucht. Bis zum ${date} kannst du es weiter nutzen.\n\nMagst du uns sagen, warum du gekündigt hast? Ein Satz genügt. Antworte einfach auf diese E-Mail.`,
        action: "Mein Abo ansehen",
      },
      second_party: {
        subject: "Nächste Woche wieder?",
        body: "Ihr habt diese Woche zusammen geschaut. Schreib deiner Begleitung am besten gleich und macht den nächsten Termin aus.\n\nWenn ihr beide am Computer sitzt, öffne das Video und erstelle einen neuen Raum.",
        action: "So erstellst du einen Raum",
      },
      checkout_unfinished: {
        subject: "Hat dich beim Bezahlen etwas aufgehalten?",
        body: `Du wolltest ${plan} abonnieren, hast den Kauf aber nicht abgeschlossen. Falls etwas schiefgegangen ist, antworte uns und wir kümmern uns darum.\n\nFalls du es dir anders überlegt hast, ist das völlig in Ordnung. Mit Free hast du weiterhin 30 Minuten am Tag mit bis zu 4 Personen.`,
        action: "Tarife ansehen",
        after: "Dazu schreiben wir dir nicht noch einmal.",
      },
      host_your_own: {
        subject: "Diesmal suchst du das Video aus",
        body: "Du warst in einem Raum von jemand anderem dabei. Beim nächsten Mal kannst du selbst einen erstellen:\n\n1. Öffne das Video, das du sehen möchtest.\n2. Klicke oben rechts im Player auf die AniDachi-Kapsel und dann auf „Raum erstellen“.\n3. Klicke auf den grünen Link-Button und schick den Link weiter.",
        action: "Schritte ansehen",
        after: "Kostenlos sind 30 Minuten am Tag mit bis zu 4 Personen.",
      },
      plan_ended: {
        subject: `Dein ${plan}-Abo ist beendet`,
        body: `Dein ${plan}-Abo ist abgelaufen und es wird nichts mehr abgebucht.\n\nDein Konto, deine Freunde und dein gespeicherter Verlauf sind weiterhin da. Du kannst kostenlos 30 Minuten am Tag Räume mit bis zu 4 Personen öffnen.`,
        action: "Mein Abo ansehen",
        after: "Hat etwas für dich nicht gepasst? Antworte uns und erzähl davon.",
      },
      quiet_subscriber: {
        subject: "Können wir beim nächsten Mal helfen?",
        body: `Du hast ${plan}, hast hier aber seit ein paar Wochen nicht mehr mit jemandem zusammen geschaut. Falls etwas nicht funktioniert, antworte uns. Wir helfen dir.\n\nFalls du nur viel zu tun hast, ist das völlig in Ordnung. Öffne ein Video und erstelle einen Raum, wenn ihr beide Zeit habt.`,
        action: "So erstellst du einen Raum",
      },
      store_review: {
        subject: "Wie läuft es mit AniDachi?",
        body: "Du hast jetzt schon ein paar Mal mit anderen zusammen geschaut. Magst du im Chrome Web Store eine ehrliche Bewertung schreiben? Sie hilft anderen zu entscheiden, ob sie AniDachi ausprobieren.",
        action: "Bewertung schreiben",
        after: "Falls etwas nicht funktioniert, kannst du auch auf diese E-Mail antworten. Um eine Bewertung bitten wir dich nicht noch einmal.",
      },
    }),
  },
  "pt-BR": {
    hello: (name) => (name ? `Oi, ${name}!` : "Oi!"),
    reasonTips: "Você recebeu este e-mail porque tem uma conta no AniDachi.",
    reasonPlan: "Este e-mail é sobre a sua assinatura do AniDachi.",
    unsubscribe: "Cancelar inscrição",
    emails: ({ plan, people, date }) => ({
      payment_failed: {
        subject: "Seu pagamento do AniDachi não foi aprovado",
        body: `O pagamento da sua assinatura ${plan} do AniDachi não foi aprovado. Isso costuma acontecer quando o cartão vence ou o banco bloqueia a cobrança.\n\nAté o pagamento ser feito, as salas que você cria ficam limitadas a 30 minutos por dia. Você pode pagar ou usar outro cartão na página da sua assinatura.`,
        action: "Resolver pagamento",
        after: "Prefere parar? Você pode cancelar na mesma página.",
      },
      payment_reminder: {
        subject: "Seu pagamento do AniDachi continua pendente",
        body: `O pagamento da sua assinatura ${plan} ainda está pendente, por isso os recursos pagos estão desativados. As salas que você cria ficam limitadas a 30 minutos por dia até o pagamento ser feito.\n\nSeus amigos e seu histórico continuam salvos na sua conta.`,
        action: "Pagar agora",
        after: "Este é nosso último e-mail sobre este pagamento.",
      },
      install: {
        subject: "Abra este e-mail no computador",
        body: "O AniDachi funciona no Chrome, no computador. Abra este e-mail nele e adicione a extensão.",
        action: "Adicionar ao Chrome",
        after: `Depois, abra um vídeo na ${PLATFORMS.join(" ou ")} e crie uma sala. Seu amigo ou sua amiga entra pelo link.`,
      },
      install_help: {
        subject: "Teve algum problema na instalação?",
        body: "Você criou sua conta há alguns dias, mas a extensão ainda não está conectada. Se algo deu errado, responda contando o que apareceu na tela. A gente ajuda.\n\nSe só faltou tempo, aqui está o link de novo.",
        action: "Adicionar ao Chrome",
        after: "Não vamos mandar outro lembrete sobre isso.",
      },
      first_room: {
        subject: "Como criar sua primeira sala",
        body: "Está tudo pronto. Para assistir com alguém:\n\n1. Abra o vídeo que você quer ver.\n2. Clique na cápsula do AniDachi, no canto superior direito do player, e depois em “Criar sala”.\n3. Clique no botão verde de link e envie o link para a outra pessoa.",
        action: "Ver o passo a passo",
        after: "É grátis por 30 minutos por dia, com até 4 pessoas. O tempo esperando sem companhia não conta.",
      },
      hosted_alone: {
        subject: "Tente de novo, agora com companhia",
        body: "Você criou uma sala, mas ninguém entrou. O link só funciona enquanto a sala está aberta, então crie outra quando vocês dois estiverem prontos.\n\nA outra pessoa vai precisar de:\n• Chrome no computador\n• a extensão AniDachi\n• acesso próprio ao vídeo",
        action: "Como criar uma sala",
        after: "Algo não funcionou? Responda contando o que aconteceu.",
      },
      plan_welcome: {
        subject: `Sua assinatura ${plan} está ativa`,
        body: `Obrigado por assinar. Suas salas não têm mais limite diário de tempo e podem ter até ${people} pessoas. Seus amigos não precisam pagar.`,
        action: "Gerenciar assinatura",
        after: "Se algo não funcionar, é só responder a este e-mail.",
      },
      plan_checkin: {
        subject: "Tem algo atrapalhando?",
        body: `Você assinou o ${plan} há alguns dias, mas ainda não assistiu a nada com outra pessoa desde então. Algo não está funcionando ou só está difícil combinar um horário?\n\nResponda com uma linha e a gente ajuda.`,
        action: "Como criar uma sala",
      },
      plan_cancelled: {
        subject: `Sua assinatura termina em ${date}`,
        body: `Você cancelou o ${plan} e não haverá novas cobranças. Você pode continuar usando até ${date}.\n\nPode nos contar por que cancelou? Uma linha basta. É só responder a este e-mail.`,
        action: "Ver minha assinatura",
      },
      second_party: {
        subject: "Vamos marcar a próxima?",
        body: "Você assistiu com alguém esta semana. Mande uma mensagem agora e combinem a próxima sessão.\n\nQuando os dois estiverem no computador, abra o vídeo e crie uma nova sala.",
        action: "Como criar uma sala",
      },
      checkout_unfinished: {
        subject: "Algo atrapalhou sua assinatura?",
        body: `Você começou a assinar o ${plan}, mas não concluiu. Se algo deu errado, responda contando o que houve e a gente resolve.\n\nSe mudou de ideia, tudo bem. O plano Free continua com 30 minutos por dia e até 4 pessoas.`,
        action: "Ver os planos",
        after: "Não vamos mandar outro e-mail sobre isso.",
      },
      host_your_own: {
        subject: "Agora é a sua vez de escolher",
        body: "Você entrou na sala de outra pessoa. Na próxima, você pode criar a sua:\n\n1. Abra o vídeo que você quer ver.\n2. Clique na cápsula do AniDachi, no canto superior direito do player, e depois em “Criar sala”.\n3. Clique no botão verde de link e envie o link para a outra pessoa.",
        action: "Ver o passo a passo",
        after: "É grátis por 30 minutos por dia, com até 4 pessoas.",
      },
      plan_ended: {
        subject: `Sua assinatura ${plan} terminou`,
        body: `Sua assinatura ${plan} terminou e não haverá novas cobranças.\n\nSua conta, seus amigos e seu histórico salvo continuam aqui. Você pode criar salas grátis por 30 minutos por dia, com até 4 pessoas.`,
        action: "Ver minha assinatura",
        after: "Algo não funcionou para você? Responda contando o que houve.",
      },
      quiet_subscriber: {
        subject: "Podemos ajudar com a próxima?",
        body: `Você tem o ${plan}, mas faz algumas semanas que não assiste a nada com outra pessoa por aqui. Se algo não está funcionando, responda contando o que houve. A gente ajuda.\n\nSe só faltou tempo, tudo bem. Abra um vídeo e crie uma sala quando os dois puderem.`,
        action: "Como criar uma sala",
      },
      store_review: {
        subject: "O que você está achando do AniDachi?",
        body: "Você já assistiu com outras pessoas algumas vezes. Pode deixar uma avaliação sincera na Chrome Web Store? Ela ajuda outras pessoas a decidir se querem experimentar o AniDachi.",
        action: "Escrever avaliação",
        after: "Se algo não funcionar, você também pode responder a este e-mail. Não vamos pedir outra avaliação.",
      },
    }),
  },
  es: {
    hello: (name) => (name ? `Hola, ${name}:` : "Hola:"),
    reasonTips: "Recibes este correo porque tienes una cuenta de AniDachi.",
    reasonPlan: "Este correo es sobre tu suscripción a AniDachi.",
    unsubscribe: "Darse de baja",
    emails: ({ plan, people, date }) => ({
      payment_failed: {
        subject: "No se pudo completar tu pago de AniDachi",
        body: `No se pudo completar el pago de tu suscripción ${plan} de AniDachi. Suele pasar cuando la tarjeta caduca o el banco bloquea el cobro.\n\nHasta que se complete el pago, las salas que crees tendrán un límite de 30 minutos al día. Puedes pagar o usar otra tarjeta en la página de tu suscripción.`,
        action: "Resolver el pago",
        after: "¿Prefieres dejarlo? Puedes cancelar en la misma página.",
      },
      payment_reminder: {
        subject: "Tu pago de AniDachi sigue pendiente",
        body: `El pago de tu suscripción ${plan} sigue pendiente, así que las funciones de pago están desactivadas. Las salas que crees tendrán un límite de 30 minutos al día hasta que pagues.\n\nTus amigos y tu historial seguirán guardados en tu cuenta.`,
        action: "Pagar ahora",
        after: "Este es nuestro último correo sobre este pago.",
      },
      install: {
        subject: "Abre este correo en tu computadora",
        body: "AniDachi funciona en Chrome, en la computadora. Abre allí este correo y añade la extensión.",
        action: "Añadir a Chrome",
        after: `Después, abre un video en ${PLATFORMS.join(" o ")} y crea una sala. La otra persona entra con un enlace.`,
      },
      install_help: {
        subject: "¿Tuviste algún problema con la instalación?",
        body: "Creaste tu cuenta hace unos días, pero la extensión todavía no está conectada. Si algo falló, responde y cuéntanos qué viste. Te ayudamos.\n\nSi solo te faltó tiempo, aquí tienes el enlace otra vez.",
        action: "Añadir a Chrome",
        after: "No volveremos a recordártelo.",
      },
      first_room: {
        subject: "Cómo crear tu primera sala",
        body: "Ya está todo listo. Para ver algo con otra persona:\n\n1. Abre el video que quieras ver.\n2. Haz clic en la cápsula de AniDachi, arriba a la derecha del reproductor, y luego en «Crear sala».\n3. Haz clic en el botón verde de enlace y envía el enlace a la otra persona.",
        action: "Ver los pasos",
        after: "Es gratis durante 30 minutos al día y para un máximo de 4 personas. El tiempo que esperas sin compañía no cuenta.",
      },
      hosted_alone: {
        subject: "Inténtalo otra vez, ahora en compañía",
        body: "Creaste una sala, pero no entró nadie. El enlace solo funciona mientras la sala está abierta, así que crea otra cuando los dos estén listos.\n\nLa otra persona necesita:\n• Chrome en una computadora\n• la extensión AniDachi\n• su propio acceso al video",
        action: "Cómo crear una sala",
        after: "¿Algo no funcionó? Responde y cuéntanos qué pasó.",
      },
      plan_welcome: {
        subject: `Tu suscripción ${plan} está activa`,
        body: `Gracias por suscribirte. Tus salas ya no tienen límite diario de tiempo y admiten hasta ${people} personas. Tus amigos no tienen que pagar.`,
        action: "Gestionar suscripción",
        after: "Si algo no funciona, responde a este correo.",
      },
      plan_checkin: {
        subject: "¿Hay algo que no funcione?",
        body: `Tienes ${plan} desde hace unos días, pero todavía no has visto nada con otra persona desde entonces. ¿Algo no funciona o solo es difícil encontrar un momento?\n\nResponde con una línea y te ayudamos.`,
        action: "Cómo crear una sala",
      },
      plan_cancelled: {
        subject: `Tu suscripción termina el ${date}`,
        body: `Cancelaste ${plan} y no se te volverá a cobrar. Puedes seguir usándolo hasta el ${date}.\n\n¿Nos cuentas por qué cancelaste? Basta con una línea. Solo tienes que responder a este correo.`,
        action: "Ver mi suscripción",
      },
      second_party: {
        subject: "¿Repetimos plan?",
        body: "Esta semana viste algo con otra persona. Escríbele ahora y elijan cuándo será la próxima vez.\n\nCuando los dos estén en la computadora, abre el video y crea una sala nueva.",
        action: "Cómo crear una sala",
      },
      checkout_unfinished: {
        subject: "¿Algo te detuvo al pagar?",
        body: `Empezaste a suscribirte a ${plan}, pero no terminaste. Si algo falló, responde y cuéntanos. Lo arreglaremos.\n\nSi cambiaste de idea, no pasa nada. Con Free sigues teniendo 30 minutos al día y hasta 4 personas.`,
        action: "Ver los planes",
        after: "No volveremos a escribirte sobre esto.",
      },
      host_your_own: {
        subject: "Ahora te toca elegir a ti",
        body: "Entraste en la sala de otra persona. La próxima vez puedes crear la tuya:\n\n1. Abre el video que quieras ver.\n2. Haz clic en la cápsula de AniDachi, arriba a la derecha del reproductor, y luego en «Crear sala».\n3. Haz clic en el botón verde de enlace y envía el enlace a la otra persona.",
        action: "Ver los pasos",
        after: "Es gratis durante 30 minutos al día y para un máximo de 4 personas.",
      },
      plan_ended: {
        subject: `Tu suscripción ${plan} ha terminado`,
        body: `Tu suscripción ${plan} ha terminado y no se te volverá a cobrar.\n\nTu cuenta, tus amigos y tu historial guardado siguen aquí. Puedes crear salas gratis durante 30 minutos al día, con un máximo de 4 personas.`,
        action: "Ver mi suscripción",
        after: "¿Hubo algo que no te funcionó? Responde y cuéntanos.",
      },
      quiet_subscriber: {
        subject: "¿Te ayudamos con la próxima?",
        body: `Tienes ${plan}, pero hace un par de semanas que no ves nada aquí con otra persona. Si algo no funciona, responde y cuéntanos. Te ayudamos.\n\nSi solo te ha faltado tiempo, no pasa nada. Abre un video y crea una sala cuando los dos puedan.`,
        action: "Cómo crear una sala",
      },
      store_review: {
        subject: "¿Qué tal te va con AniDachi?",
        body: "Ya has visto varias cosas en compañía con AniDachi. ¿Nos dejas una reseña sincera en Chrome Web Store? Ayuda a otras personas a decidir si quieren probarlo.",
        action: "Escribir una reseña",
        after: "Si algo no funciona, también puedes responder a este correo. No volveremos a pedirte una reseña.",
      },
    }),
  },
  fr: {
    hello: (name) => (name ? `Salut ${name},` : "Salut,"),
    reasonTips: "Tu reçois cet e-mail parce que tu as un compte AniDachi.",
    reasonPlan: "Cet e-mail concerne ton abonnement AniDachi.",
    unsubscribe: "Se désabonner",
    emails: ({ plan, people, date: day }) => {
      const date = day.replace(/^1 /, "1er ");
      return {
        payment_failed: {
          subject: "Ton paiement AniDachi n’a pas abouti",
          body: `Le paiement de ton abonnement AniDachi ${plan} n’a pas abouti. Cela arrive souvent quand une carte expire ou que la banque bloque le paiement.\n\nEn attendant le paiement, les salons que tu crées sont limités à 30 minutes par jour. Tu peux payer ou utiliser une autre carte sur la page de ton abonnement.`,
          action: "Régler le paiement",
          after: "Tu préfères arrêter ? Tu peux résilier sur la même page.",
        },
        payment_reminder: {
          subject: "Ton paiement AniDachi est toujours en attente",
          body: `Le paiement de ton abonnement ${plan} n’est toujours pas passé, donc les fonctionnalités payantes sont désactivées. Les salons que tu crées sont limités à 30 minutes par jour jusqu’au paiement.\n\nTes amis et ton historique restent enregistrés dans ton compte.`,
          action: "Payer maintenant",
          after: "C’est notre dernier e-mail au sujet de ce paiement.",
        },
        install: {
          subject: "Ouvre cet e-mail sur ton ordinateur",
          body: "AniDachi fonctionne dans Chrome, sur ordinateur. Ouvre cet e-mail sur ton ordinateur et ajoute l’extension.",
          action: "Ajouter à Chrome",
          after: `Ouvre ensuite une vidéo sur ${PLATFORMS.join(" ou ")} et crée un salon. L’autre personne te rejoint avec un lien.`,
        },
        install_help: {
          subject: "Un problème pendant l’installation ?",
          body: "Tu as créé ton compte il y a quelques jours, mais l’extension n’est pas encore connectée. Si quelque chose a bloqué, réponds-nous en décrivant ce que tu as vu. On t’aidera.\n\nSi tu n’as simplement pas eu le temps, revoici le lien.",
          action: "Ajouter à Chrome",
          after: "Nous ne t’enverrons pas d’autre rappel à ce sujet.",
        },
        first_room: {
          subject: "Comment créer ton premier salon",
          body: "Tout est prêt. Pour regarder à plusieurs :\n\n1. Ouvre la vidéo que tu veux voir.\n2. Clique sur la capsule AniDachi en haut à droite du lecteur, puis sur « Créer un salon ».\n3. Clique sur le bouton de lien vert et envoie le lien à la personne que tu invites.",
          action: "Voir les étapes",
          after: "C’est gratuit 30 minutes par jour, pour 4 personnes maximum. Le temps passé à attendre sans personne ne compte pas.",
        },
        hosted_alone: {
          subject: "Réessaie, cette fois à deux",
          body: "Tu as créé un salon, mais personne ne t’a rejoint. Le lien ne marche que tant que le salon est ouvert. Crée donc un nouveau salon quand vous êtes prêts tous les deux.\n\nL’autre personne aura besoin de :\n• Chrome sur un ordinateur\n• l’extension AniDachi\n• son propre accès à la vidéo",
          action: "Comment créer un salon",
          after: "Quelque chose n’a pas marché ? Réponds-nous et raconte ce qui s’est passé.",
        },
        plan_welcome: {
          subject: `Ton abonnement ${plan} est actif`,
          body: `Merci pour ton abonnement. Tes salons n’ont plus de limite de temps quotidienne et peuvent accueillir jusqu’à ${people} personnes. Tes amis n’ont rien à payer.`,
          action: "Gérer mon abonnement",
          after: "Si quelque chose ne marche pas, réponds à cet e-mail.",
        },
        plan_checkin: {
          subject: "Quelque chose te bloque ?",
          body: `Tu as ${plan} depuis quelques jours, mais tu n’as encore rien regardé avec quelqu’un depuis. Est-ce que quelque chose ne marche pas, ou est-ce juste difficile de trouver un moment ?\n\nRéponds en une ligne et on t’aidera.`,
          action: "Comment créer un salon",
        },
        plan_cancelled: {
          subject: `Ton abonnement prend fin le ${date}`,
          body: `Tu as résilié ${plan} et il n’y aura plus de prélèvement. Tu peux continuer à en profiter jusqu’au ${date}.\n\nPeux-tu nous dire pourquoi tu as résilié ? Une ligne suffit. Réponds simplement à cet e-mail.`,
          action: "Voir mon abonnement",
        },
        second_party: {
          subject: "On remet ça ?",
          body: "Tu as regardé quelque chose avec quelqu’un cette semaine. Écris-lui maintenant et choisissez la date de la prochaine séance.\n\nQuand vous serez tous les deux devant votre ordinateur, ouvre la vidéo et crée un nouveau salon.",
          action: "Comment créer un salon",
        },
        checkout_unfinished: {
          subject: "Un souci au moment de payer ?",
          body: `Tu as commencé à t’abonner à ${plan}, mais tu n’as pas terminé. Si quelque chose n’a pas marché, réponds-nous et dis-nous quoi. On va régler ça.\n\nSi tu as changé d’avis, aucun souci. Avec Free, tu as toujours 30 minutes par jour, pour 4 personnes maximum.`,
          action: "Voir les formules",
          after: "Nous ne t’écrirons plus à ce sujet.",
        },
        host_your_own: {
          subject: "À toi de choisir la vidéo",
          body: "Tu as rejoint le salon de quelqu’un. La prochaine fois, tu peux créer le tien :\n\n1. Ouvre la vidéo que tu veux voir.\n2. Clique sur la capsule AniDachi en haut à droite du lecteur, puis sur « Créer un salon ».\n3. Clique sur le bouton de lien vert et envoie le lien à la personne que tu invites.",
          action: "Voir les étapes",
          after: "C’est gratuit 30 minutes par jour, pour 4 personnes maximum.",
        },
        plan_ended: {
          subject: `Ton abonnement ${plan} a pris fin`,
          body: `Ton abonnement ${plan} est terminé et il n’y aura plus de prélèvement.\n\nTon compte, tes amis et ton historique enregistré sont toujours là. Tu peux créer des salons gratuitement 30 minutes par jour, pour 4 personnes maximum.`,
          action: "Voir mon abonnement",
          after: "Quelque chose ne t’a pas convenu ? Réponds-nous et dis-nous quoi.",
        },
        quiet_subscriber: {
          subject: "Un coup de main pour la prochaine séance ?",
          body: `Tu as ${plan}, mais tu n’as rien regardé ici avec quelqu’un depuis quelques semaines. Si quelque chose ne marche pas, réponds-nous. On t’aidera.\n\nSi tu manques simplement de temps, aucun souci. Ouvre une vidéo et crée un salon quand vous serez disponibles tous les deux.`,
          action: "Comment créer un salon",
        },
        store_review: {
          subject: "Comment ça se passe avec AniDachi ?",
          body: "Tu as déjà fait plusieurs séances à plusieurs avec AniDachi. Veux-tu laisser un avis sincère sur le Chrome Web Store ? Il aidera d’autres personnes à décider si elles veulent l’essayer.",
          action: "Écrire un avis",
          after: "Si quelque chose ne marche pas, tu peux aussi répondre à cet e-mail. Nous ne te demanderons pas d’autre avis.",
        },
      };
    },
  },
  it: {
    hello: (name) => (name ? `Ciao ${name},` : "Ciao,"),
    reasonTips: "Ricevi questa email perché hai un account AniDachi.",
    reasonPlan: "Questa email riguarda il tuo abbonamento AniDachi.",
    unsubscribe: "Annulla iscrizione",
    emails: ({ plan, people, date }) => {
      // "l’8" and "l’11", but "il 16".
      const elided = /^(8|11) /.test(date);
      return {
        payment_failed: {
          subject: "Il tuo pagamento AniDachi non è andato a buon fine",
          body: `Il pagamento del tuo abbonamento AniDachi ${plan} non è andato a buon fine. Succede spesso quando la carta scade o la banca blocca l’addebito.\n\nFino al pagamento, le stanze che crei hanno un limite di 30 minuti al giorno. Puoi pagare o usare un’altra carta nella pagina del tuo abbonamento.`,
          action: "Completa il pagamento",
          after: "Preferisci smettere? Puoi annullare l’abbonamento nella stessa pagina.",
        },
        payment_reminder: {
          subject: "Il tuo pagamento AniDachi è ancora in sospeso",
          body: `Il pagamento del tuo abbonamento ${plan} è ancora in sospeso, quindi le funzioni a pagamento sono disattivate. Le stanze che crei hanno un limite di 30 minuti al giorno finché non paghi.\n\nI tuoi amici e la cronologia salvata restano nel tuo account.`,
          action: "Paga ora",
          after: "Questa è l’ultima email che ti mandiamo su questo pagamento.",
        },
        install: {
          subject: "Apri questa email sul computer",
          body: "AniDachi funziona in Chrome, sul computer. Apri lì questa email e aggiungi l’estensione.",
          action: "Aggiungi a Chrome",
          after: `Poi apri un video su ${PLATFORMS.join(" o ")} e crea una stanza. L’altra persona entra con un link.`,
        },
        install_help: {
          subject: "Problemi con l’installazione?",
          body: "Hai creato l’account qualche giorno fa, ma l’estensione non è ancora collegata. Se qualcosa non ha funzionato, rispondi e raccontaci cosa hai visto. Ti aiutiamo noi.\n\nSe ti è solo mancato il tempo, ecco di nuovo il link.",
          action: "Aggiungi a Chrome",
          after: "Non ti manderemo altri promemoria su questo.",
        },
        first_room: {
          subject: "Come creare la tua prima stanza",
          body: "È tutto pronto. Per guardare qualcosa con un’altra persona:\n\n1. Apri il video che vuoi vedere.\n2. Fai clic sulla capsula di AniDachi in alto a destra nel lettore, poi su “Crea stanza”.\n3. Fai clic sul pulsante verde del link e invia il link a chi vuoi invitare.",
          action: "Vedi i passaggi",
          after: "È gratis per 30 minuti al giorno, per un massimo di 4 persone. Il tempo che passi ad aspettare senza compagnia non conta.",
        },
        hosted_alone: {
          subject: "Riprova, stavolta in compagnia",
          body: "Hai creato una stanza, ma non è entrato nessuno. Il link funziona solo finché la stanza è aperta, quindi creane un’altra quando siete pronti entrambi.\n\nAll’altra persona servono:\n• Chrome su un computer\n• l’estensione AniDachi\n• un proprio accesso al video",
          action: "Come creare una stanza",
          after: "Qualcosa non ha funzionato? Rispondi e raccontaci cos’è successo.",
        },
        plan_welcome: {
          subject: `Il tuo abbonamento ${plan} è attivo`,
          body: `Grazie per l’abbonamento. Le tue stanze non hanno più limiti di tempo giornalieri e possono ospitare fino a ${people} persone. I tuoi amici non devono pagare.`,
          action: "Gestisci abbonamento",
          after: "Se qualcosa non funziona, rispondi a questa email.",
        },
        plan_checkin: {
          subject: "C’è qualcosa che non va?",
          body: `Hai ${plan} da qualche giorno, ma da allora non hai ancora guardato niente con un’altra persona. Qualcosa non funziona o è solo difficile trovare il momento giusto?\n\nRispondi con una riga e ti aiutiamo.`,
          action: "Come creare una stanza",
        },
        plan_cancelled: {
          subject: `Il tuo abbonamento termina ${elided ? "l’" : "il "}${date}`,
          body: `Hai annullato ${plan} e non riceverai altri addebiti. Puoi continuare a usarlo fino ${elided ? "all’" : "al "}${date}.\n\nCi dici perché hai annullato? Basta una riga. Rispondi a questa email.`,
          action: "Vedi il mio abbonamento",
        },
        second_party: {
          subject: "Facciamo il bis?",
          body: "Questa settimana hai guardato qualcosa in compagnia. Scrivi subito all’altra persona e decidete quando rifarlo.\n\nQuando siete entrambi al computer, apri il video e crea una nuova stanza.",
          action: "Come creare una stanza",
        },
        checkout_unfinished: {
          subject: "Qualcosa ti ha bloccato al pagamento?",
          body: `Hai iniziato ad abbonarti a ${plan}, ma non hai finito. Se qualcosa è andato storto, rispondi e raccontacelo. Ci pensiamo noi.\n\nSe hai cambiato idea, nessun problema. Con Free hai sempre 30 minuti al giorno, per un massimo di 4 persone.`,
          action: "Vedi i piani",
          after: "Non ti scriveremo più su questo.",
        },
        host_your_own: {
          subject: "Stavolta scegli tu",
          body: "Hai partecipato alla stanza di un’altra persona. La prossima volta puoi crearne una tu:\n\n1. Apri il video che vuoi vedere.\n2. Fai clic sulla capsula di AniDachi in alto a destra nel lettore, poi su “Crea stanza”.\n3. Fai clic sul pulsante verde del link e invia il link a chi vuoi invitare.",
          action: "Vedi i passaggi",
          after: "È gratis per 30 minuti al giorno, per un massimo di 4 persone.",
        },
        plan_ended: {
          subject: `Il tuo abbonamento ${plan} è terminato`,
          body: `Il tuo abbonamento ${plan} è terminato e non riceverai altri addebiti.\n\nIl tuo account, i tuoi amici e la cronologia salvata sono ancora qui. Puoi creare stanze gratis per 30 minuti al giorno, per un massimo di 4 persone.`,
          action: "Vedi il mio abbonamento",
          after: "Qualcosa non ha funzionato per te? Rispondi e raccontacelo.",
        },
        quiet_subscriber: {
          subject: "Ti aiutiamo con la prossima?",
          body: `Hai ${plan}, ma da un paio di settimane non guardi niente qui con un’altra persona. Se qualcosa non funziona, rispondi e raccontacelo. Ti aiutiamo noi.\n\nSe ti è solo mancato il tempo, nessun problema. Apri un video e crea una stanza quando siete liberi entrambi.`,
          action: "Come creare una stanza",
        },
        store_review: {
          subject: "Come va con AniDachi?",
          body: "Hai già guardato qualcosa in compagnia più volte. Ti va di lasciare una recensione sincera sul Chrome Web Store? Aiuta altre persone a decidere se provare AniDachi.",
          action: "Scrivi una recensione",
          after: "Se qualcosa non funziona, puoi anche rispondere a questa email. Non ti chiederemo altre recensioni.",
        },
      };
    },
  },
  ko: {
    hello: (name) => (name ? `${name} 님, 안녕하세요!` : "안녕하세요!"),
    reasonTips: "AniDachi 계정이 있어서 이 이메일을 보내 드렸어요.",
    reasonPlan: "이용 중인 AniDachi 요금제에 관한 이메일이에요.",
    unsubscribe: "수신 거부",
    emails: ({ plan, people, date }) => ({
      payment_failed: {
        subject: "AniDachi 결제가 완료되지 않았어요",
        body: `AniDachi ${plan} 요금제 결제가 완료되지 않았어요. 카드가 만료되었거나 은행에서 결제를 거절했을 때 자주 생기는 일이에요.\n\n결제가 완료될 때까지 직접 만든 방은 하루 30분으로 제한돼요. 구독 페이지에서 결제하거나 다른 카드로 바꿀 수 있어요.`,
        action: "결제 문제 해결하기",
        after: "그만 이용하고 싶다면 같은 페이지에서 구독을 취소할 수 있어요.",
      },
      payment_reminder: {
        subject: "AniDachi 결제가 아직 남아 있어요",
        body: `${plan} 요금제 결제가 아직 완료되지 않아 유료 기능이 꺼져 있어요. 결제할 때까지 직접 만든 방은 하루 30분으로 제한돼요.\n\n친구 목록과 저장된 시청 기록은 계정에 그대로 남아요.`,
        action: "지금 결제하기",
        after: "이 결제에 관한 이메일은 이번이 마지막이에요.",
      },
      install: {
        subject: "컴퓨터에서 이 이메일을 열어 보세요",
        body: "AniDachi는 컴퓨터의 Chrome에서 사용할 수 있어요. 컴퓨터에서 이 이메일을 열고 확장 프로그램을 추가하세요.",
        action: "Chrome에 추가",
        after: `그런 다음 ${PLATFORMS.join(" 또는 ")}에서 영상을 열고 방을 만드세요. 친구는 링크로 들어올 수 있어요.`,
      },
      install_help: {
        subject: "설치하다가 문제가 있었나요?",
        body: "며칠 전에 가입했지만 아직 확장 프로그램이 연결되지 않았어요. 문제가 있었다면 화면에 무엇이 보였는지 답장으로 알려 주세요. 도와드릴게요.\n\n아직 시간이 없었다면 여기 링크를 다시 보내 드려요.",
        action: "Chrome에 추가",
        after: "이 내용으로 다시 알림을 보내지 않을게요.",
      },
      first_room: {
        subject: "첫 번째 방을 만드는 방법",
        body: "준비가 끝났어요. 친구와 같이 보려면 이렇게 하세요.\n\n1. 보고 싶은 영상을 여세요.\n2. 플레이어 오른쪽 위에 있는 AniDachi 캡슐을 누르고 ‘방 만들기’를 누르세요.\n3. 초록색 링크 버튼을 누르고 친구에게 링크를 보내세요.",
        action: "사용 방법 보기",
        after: "최대 4명이 하루 30분 동안 무료로 볼 수 있어요. 혼자 기다리는 시간은 포함되지 않아요.",
      },
      hosted_alone: {
        subject: "이번에는 친구와 같이 해 보세요",
        body: "방을 만들었지만 아직 아무도 들어오지 않았어요. 방 링크는 방이 열려 있는 동안에만 쓸 수 있어요. 둘 다 준비되면 새로 만들어 보세요.\n\n친구에게 필요한 것:\n• 컴퓨터의 Chrome\n• AniDachi 확장 프로그램\n• 영상을 볼 수 있는 친구 본인의 계정",
        action: "방 만드는 방법",
        after: "문제가 있었나요? 어떤 일이 있었는지 답장으로 알려 주세요.",
      },
      plan_welcome: {
        subject: `${plan} 요금제가 시작됐어요`,
        body: `구독해 주셔서 감사해요. 이제 하루 시간 제한 없이 방을 열 수 있고, 한 방에 최대 ${people}명까지 함께할 수 있어요. 친구는 결제하지 않아도 돼요.`,
        action: "요금제 관리하기",
        after: "문제가 있으면 이 이메일에 답장해 주세요.",
      },
      plan_checkin: {
        subject: "불편한 점이 있나요?",
        body: `${plan} 요금제를 시작한 지 며칠 됐지만, 아직 친구와 같이 본 적이 없어요. 잘 안 되는 부분이 있나요, 아니면 시간을 맞추기 어려운가요?\n\n한 줄만 답장해 주시면 도와드릴게요.`,
        action: "방 만드는 방법",
      },
      plan_cancelled: {
        subject: `요금제가 ${date}에 종료돼요`,
        body: `${plan} 요금제를 취소했고, 앞으로 요금이 청구되지 않아요. ${date}까지 계속 이용할 수 있어요.\n\n취소한 이유를 알려 주시겠어요? 한 줄이면 충분해요. 이 이메일에 답장해 주세요.`,
        action: "내 요금제 보기",
      },
      second_party: {
        subject: "다음에는 언제 같이 볼까요?",
        body: "이번 주에 친구와 같이 영상을 봤어요. 지금 친구에게 연락해서 다음 약속을 정해 보세요.\n\n둘 다 컴퓨터 앞에 있을 때 영상을 열고 새 방을 만드세요.",
        action: "방 만드는 방법",
      },
      checkout_unfinished: {
        subject: "결제 중에 문제가 있었나요?",
        body: `${plan} 요금제를 구독하려고 했지만 결제를 마치지 않았어요. 문제가 있었다면 답장으로 알려 주세요. 해결해 드릴게요.\n\n마음이 바뀌었어도 괜찮아요. Free로 최대 4명이 하루 30분 동안 계속 같이 볼 수 있어요.`,
        action: "요금제 보기",
        after: "이 내용으로 다시 이메일을 보내지 않을게요.",
      },
      host_your_own: {
        subject: "이번에는 직접 골라 보세요",
        body: "친구가 만든 방에서 같이 영상을 봤어요. 다음에는 직접 방을 만들어 보세요.\n\n1. 보고 싶은 영상을 여세요.\n2. 플레이어 오른쪽 위에 있는 AniDachi 캡슐을 누르고 ‘방 만들기’를 누르세요.\n3. 초록색 링크 버튼을 누르고 친구에게 링크를 보내세요.",
        action: "사용 방법 보기",
        after: "최대 4명이 하루 30분 동안 무료로 볼 수 있어요.",
      },
      plan_ended: {
        subject: `${plan} 요금제가 종료됐어요`,
        body: `${plan} 요금제가 종료됐고, 앞으로 요금이 청구되지 않아요.\n\n계정과 친구 목록, 저장된 시청 기록은 그대로 남아 있어요. 하루 30분 동안 최대 4명이 함께하는 방을 무료로 열 수 있어요.`,
        action: "내 요금제 보기",
        after: "아쉬운 점이 있었나요? 답장으로 알려 주세요.",
      },
      quiet_subscriber: {
        subject: "다음 약속, 도와드릴까요?",
        body: `${plan} 요금제를 이용 중이지만 최근 몇 주 동안 친구와 같이 본 적이 없어요. 잘 안 되는 부분이 있다면 답장으로 알려 주세요. 도와드릴게요.\n\n그냥 바빴다면 괜찮아요. 둘 다 시간이 될 때 영상을 열고 방을 만들어 보세요.`,
        action: "방 만드는 방법",
      },
      store_review: {
        subject: "AniDachi, 써 보니 어떤가요?",
        body: "그동안 친구와 여러 번 같이 영상을 봤어요. Chrome 웹 스토어에 솔직한 리뷰를 남겨 주시겠어요? 다른 분들이 AniDachi를 써 볼지 결정하는 데 도움이 돼요.",
        action: "리뷰 쓰기",
        after: "문제가 있다면 이 이메일에 답장해 주셔도 돼요. 리뷰를 다시 부탁드리지는 않을게요.",
      },
    }),
  },
};

type Page = { title: string; text: string };
type UnsubscribeText = { ask: Page; button: string; done: Page; bad: Page; failed: Page };
/** {profile} becomes a link to the profile page. */
export const UNSUBSCRIBE_TEXT: Record<SiteLanguage, UnsubscribeText> = {
  en: {
    ask: { title: "Stop tips and reminders?", text: "You'll still get emails about your payments and plan." },
    button: "Unsubscribe",
    done: { title: "You're unsubscribed", text: "You won't get tips or reminders from us. You can turn them back on in {profile|your profile}." },
    bad: { title: "This link doesn't work", text: "You can turn these emails off in {profile|your profile}, or reply to any of our emails." },
    failed: { title: "That didn't work", text: "Please try again in a few minutes, or reply to any of our emails." },
  },
  de: {
    ask: { title: "Keine Tipps und Erinnerungen mehr?", text: "E-Mails zu Zahlungen und deinem Abo bekommst du weiterhin." },
    button: "Abmelden",
    done: { title: "Du bist abgemeldet", text: "Du bekommst keine Tipps und Erinnerungen mehr von uns. In {profile|deinem Profil} kannst du sie wieder einschalten." },
    bad: { title: "Dieser Link funktioniert nicht", text: "Du kannst diese E-Mails in {profile|deinem Profil} ausschalten oder auf eine unserer E-Mails antworten." },
    failed: { title: "Das hat nicht geklappt", text: "Versuche es in ein paar Minuten noch einmal oder antworte auf eine unserer E-Mails." },
  },
  "pt-BR": {
    ask: { title: "Parar de receber dicas e lembretes?", text: "Você continuará recebendo e-mails sobre pagamentos e assinatura." },
    button: "Cancelar inscrição",
    done: { title: "Inscrição cancelada", text: "Você não receberá mais dicas nem lembretes. Para voltar a receber, acesse {profile|seu perfil}." },
    bad: { title: "Este link não funciona", text: "Você pode desativar estes e-mails no {profile|seu perfil} ou responder a qualquer e-mail nosso." },
    failed: { title: "Não deu certo", text: "Tente de novo em alguns minutos ou responda a qualquer e-mail nosso." },
  },
  es: {
    ask: { title: "¿Dejar de recibir consejos y recordatorios?", text: "Seguirás recibiendo correos sobre tus pagos y tu suscripción." },
    button: "Darse de baja",
    done: { title: "Te diste de baja", text: "Ya no recibirás consejos ni recordatorios. Puedes volver a activarlos en {profile|tu perfil}." },
    bad: { title: "Este enlace no funciona", text: "Puedes desactivar estos correos en {profile|tu perfil} o responder a cualquiera de nuestros correos." },
    failed: { title: "No funcionó", text: "Vuelve a intentarlo en unos minutos o responde a cualquiera de nuestros correos." },
  },
  fr: {
    ask: { title: "Ne plus recevoir de conseils ni de rappels ?", text: "Tu continueras à recevoir les e-mails sur tes paiements et ton abonnement." },
    button: "Se désabonner",
    done: { title: "C’est fait", text: "Tu ne recevras plus de conseils ni de rappels. Tu peux les réactiver dans {profile|ton profil}." },
    bad: { title: "Ce lien ne marche pas", text: "Tu peux désactiver ces e-mails dans {profile|ton profil} ou répondre à l’un de nos e-mails." },
    failed: { title: "Ça n’a pas marché", text: "Réessaie dans quelques minutes ou réponds à l’un de nos e-mails." },
  },
  it: {
    ask: { title: "Non vuoi più consigli e promemoria?", text: "Continuerai a ricevere le email su pagamenti e abbonamento." },
    button: "Annulla iscrizione",
    done: { title: "Iscrizione annullata", text: "Non riceverai più consigli e promemoria. Puoi riattivarli nel {profile|tuo profilo}." },
    bad: { title: "Questo link non funziona", text: "Puoi disattivare queste email nel {profile|tuo profilo} o rispondere a una delle nostre email." },
    failed: { title: "Non ha funzionato", text: "Riprova tra qualche minuto o rispondi a una delle nostre email." },
  },
  ko: {
    ask: { title: "팁과 알림을 그만 받을까요?", text: "결제와 요금제 관련 이메일은 계속 보내 드려요." },
    button: "수신 거부",
    done: { title: "수신 거부가 완료됐어요", text: "이제 팁과 알림을 보내지 않아요. {profile|내 프로필}에서 다시 켤 수 있어요." },
    bad: { title: "링크가 작동하지 않아요", text: "{profile|내 프로필}에서 이 이메일을 끄거나, 받은 이메일에 답장해 주세요." },
    failed: { title: "처리하지 못했어요", text: "몇 분 뒤에 다시 시도하거나, 받은 이메일에 답장해 주세요." },
  },
};
