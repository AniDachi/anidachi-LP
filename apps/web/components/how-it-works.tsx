import { Chrome, LogIn, Play, Users, MessageSquare, Clock3 } from "lucide-react";
import { HomeSectionHeader } from "@/components/home-section-header";
import { chromeWebStoreUrlFor } from "@/lib/install-cta";
import type { PageLocale } from "@/lib/locale/ui-strings";
import { InstallLink } from "@/components/install-link";

const steps = [
  {
    icon: Chrome,
    title: "Install AniDachi",
    description: "Get the extension from the Chrome Web Store.",
  },
  {
    icon: LogIn,
    title: "Sign in",
    description: "Open the extension and sign in to your AniDachi account.",
  },
  {
    icon: Play,
    title: "Open a video",
    description: "Open a movie, episode or video on a supported streaming service.",
  },
  {
    icon: Users,
    title: "Create or join a room",
    description:
      "Share your link or six-digit code. Got a code? Enter it in the Room tab or on the AniDachi website.",
  },
  {
    icon: MessageSquare,
    title: "Watch together",
    description: "Watch in sync, chat and share reactions.",
  },
];

/** German steps for /de, same order and icons as the English list. */
const stepsDe = [
  { icon: Chrome, title: "AniDachi installieren", description: "Hol dir die Erweiterung im Chrome Web Store." },
  { icon: LogIn, title: "Anmelden", description: "Öffne die Erweiterung und melde dich bei deinem AniDachi-Konto an." },
  { icon: Play, title: "Video öffnen", description: "Öffne einen Film, eine Folge oder ein Video bei einem unterstützten Streamingdienst." },
  { icon: Users, title: "Raum erstellen oder beitreten", description: "Teile deinen Link oder den sechsstelligen Code. Gib einen erhaltenen Code im Tab „Raum“ oder auf der AniDachi-Website ein." },
  { icon: MessageSquare, title: "Zusammen schauen", description: "Schaut synchron, chattet und reagiert gemeinsam." },
];

const stepsKo = [
  { icon: Chrome, title: "AniDachi 설치", description: "Chrome 웹 스토어에서 Chrome에 확장 프로그램을 추가하세요." },
  { icon: LogIn, title: "로그인", description: "Chrome 도구 모음에서 AniDachi를 열고 로그인하세요." },
  { icon: Users, title: "방 만들기", description: "방 탭에서 플랫폼을 선택하고 ‘방 만들기’를 누르세요. 플레이어에서도 만들 수 있습니다." },
  { icon: Play, title: "친구 초대", description: "링크나 6자리 코드를 보내세요. 친구는 방 탭이나 AniDachi 사이트에서 코드를 입력할 수 있습니다." },
  { icon: MessageSquare, title: "함께 보기", description: "영상을 재생하고 친구와 채팅하거나 리액션을 보내세요." },
];
const stepsIt = [
  { icon: Chrome, title: "Installa AniDachi", description: "Aggiungi l’estensione a Chrome dal Chrome Web Store." },
  { icon: LogIn, title: "Accedi", description: "Apri AniDachi dalla barra degli strumenti di Chrome e accedi." },
  { icon: Users, title: "Crea una stanza", description: "In Stanza scegli una piattaforma e fai clic su Crea stanza. Puoi farlo anche dal lettore." },
  { icon: Play, title: "Invita gli amici", description: "Invia il link o il codice a sei cifre. Gli amici possono inserire il codice nella scheda Stanza o sul sito AniDachi." },
  { icon: MessageSquare, title: "Guardate insieme", description: "Avvia il video per tutti, chatta e invia reazioni durante la visione." },
];
const stepsFr = [
  { icon: Chrome, title: "Installe AniDachi", description: "Ajoute l’extension à Chrome depuis le Chrome Web Store." },
  { icon: LogIn, title: "Connecte-toi", description: "Ouvre AniDachi dans la barre d’outils de Chrome et connecte-toi." },
  { icon: Users, title: "Crée un salon", description: "Dans Salon, choisis une plateforme et clique sur Créer un salon. Tu peux aussi le faire depuis le lecteur." },
  { icon: Play, title: "Invite tes amis", description: "Envoie le lien ou le code à six chiffres. Tes amis peuvent saisir le code dans l’onglet Salon ou sur le site AniDachi." },
  { icon: MessageSquare, title: "Regardez ensemble", description: "Lance la vidéo pour tout le monde, discute et envoie des réactions pendant la séance." },
];
export const howToStepsKo = stepsKo.map(({ title: name, description: text }) => ({ name, text }));
export const howToStepsIt = stepsIt.map(({ title: name, description: text }) => ({ name, text }));
export const howToStepsFr = stepsFr.map(({ title: name, description: text }) => ({ name, text }));

const stepsEs = [
  { icon: Chrome, title: "Instala AniDachi", description: "Añade la extensión a Chrome desde Chrome Web Store." },
  { icon: LogIn, title: "Inicia sesión", description: "Abre AniDachi en la barra de Chrome e inicia sesión." },
  { icon: Users, title: "Crea una sala", description: "En Sala, elige una plataforma y pulsa Crear sala. También puedes hacerlo directamente desde el reproductor." },
  { icon: Play, title: "Invita a tus amigos", description: "Envía el enlace o el código de seis dígitos. Pueden introducirlo en la pestaña Sala o en la web de AniDachi." },
  { icon: MessageSquare, title: "Disfruten juntos", description: "Inicia el video para todos, chatea y envía reacciones mientras lo ves." },
];
export const howToStepsEs = stepsEs.map(({ title: name, description: text }) => ({ name, text }));

const stepsPt = [
  {icon:Chrome,title:"Instale o AniDachi",description:"Adicione a extensão ao Chrome pela Chrome Web Store."},
  {icon:LogIn,title:"Entre na sua conta",description:"Clique no ícone do AniDachi na barra do Chrome e entre na sua conta."},
  {icon:Users,title:"Crie uma sala",description:"Na aba Sala, escolha uma plataforma e clique em Criar sala. Você também pode criar a sala diretamente no vídeo."},
  {icon:Play,title:"Convide seus amigos",description:"Envie o link ou o código de seis dígitos. Quem recebe o código pode digitá-lo na aba Sala ou no site do AniDachi."},
  {icon:MessageSquare,title:"Assistam juntos",description:"Dê o play para todos, converse no chat e reaja enquanto assiste."},
];
export const howToStepsPt = stepsPt.map(({title:name,description:text})=>({name,text}));
const COPY = {
  ko: { heading: "AniDachi 사용 방법", storeBefore: "설치 페이지", asyncTitle: "나중에 보기", soon: "출시 예정", asyncBody: "친구들이 본 영상을 내 일정에 맞춰 시청하세요." },
  it: { heading: "Come funziona AniDachi", storeBefore: "Installa l’estensione dal", asyncTitle: "In differita", soon: "In arrivo", asyncBody: "Recupera gli episodi visti dagli amici quando vuoi." },
  fr: { heading: "Comment fonctionne AniDachi", storeBefore: "Installe l’extension depuis le", asyncTitle: "En différé", soon: "Bientôt disponible", asyncBody: "Rattrape les séances de tes amis à ton rythme." },
  es: { heading: "Cómo funciona AniDachi", storeBefore: "Instala la extensión desde", asyncTitle: "A tu ritmo", soon: "Próximamente", asyncBody: "Ponte al día con tus amigos cuando quieras." },
  "pt-BR":{heading:"Como funciona o AniDachi",storeBefore:"Instale a extensão pela",asyncTitle:"Assista no seu tempo",soon:"Em breve",asyncBody:"Acompanhe seus amigos no seu ritmo."},
  en: { heading: "How AniDachi works", storeBefore: "Get the extension from the", asyncTitle: "Async catch-up", soon: "Coming soon", asyncBody: "Catch up with friends on your own schedule." },
  de: { heading: "So funktioniert AniDachi", storeBefore: "Hol dir die Erweiterung im", asyncTitle: "Zeitversetzt nachholen", soon: "Bald verfügbar", asyncBody: "Hol mit Freunden nach, wann es dir passt." },
} as const;

export function HowItWorks({ locale = "en" }: { locale?: PageLocale } = {}) {
  const copy = COPY[locale];
  const list = { en: steps, de: stepsDe, ko: stepsKo, it: stepsIt, fr: stepsFr, es: stepsEs, "pt-BR": stepsPt }[locale];
  return (
    <section id="how-it-works" className="bg-ani-canvas py-16 lg:py-24">
      <div className="container mx-auto px-4">
        <HomeSectionHeader title={copy.heading} />

        <ol id="extension" className="mx-auto max-w-2xl space-y-0">
          {list.map((step, i) => (
            <li key={step.title} className="flex gap-4 sm:gap-5">
              <div className="flex shrink-0 flex-col items-center">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-ani-control-border font-semibold tabular-nums text-sm text-ani-text">
                  {i + 1}
                </span>
                {i < list.length - 1 ? (
                  <span
                    className="my-1 w-px flex-1 bg-ani-line"
                    aria-hidden
                  />
                ) : null}
              </div>

              <div
                className={`min-w-0 flex-1 ${i === list.length - 1 ? "pb-0" : "pb-8"}`}
              >
                <div className="mb-1.5 flex items-center gap-2.5">
                  <step.icon
                    className="h-4 w-4 shrink-0 text-ani-progress"
                    aria-hidden="true"
                  />
                  <h3 className="text-lg font-semibold tracking-[-0.02em] text-ani-text">
                    {step.title}
                  </h3>
                </div>
                <p className="text-[0.95rem] leading-relaxed text-ani-muted">
                  {i === 0 ? (
                    <>
                      {locale !== "ko" && <>{copy.storeBefore}{" "}</>}
                      <InstallLink
                        href={chromeWebStoreUrlFor(locale)}
                        storePlacement="home_how_it_works"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-ani-progress underline-offset-4 hover:underline"
                      >
                        {locale === "ko" ? "Chrome 웹 스토어" : "Chrome Web Store"}
                      </InstallLink>{locale === "ko" ? "에서 확장 프로그램을 설치하세요." : "."}
                    </>
                  ) : (
                    step.description
                  )}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <aside
          aria-labelledby="async-coming-soon"
          className="mx-auto mt-8 max-w-2xl border-t border-ani-line pt-6"
        >
          <div className="pl-[3.25rem] sm:pl-14">
            <div className="flex flex-wrap items-center gap-2.5">
              <Clock3
                className="h-4 w-4 shrink-0 text-ani-progress"
                aria-hidden="true"
              />
              <h3
                id="async-coming-soon"
                className="min-w-0 text-lg font-semibold tracking-[-0.02em] text-ani-text"
              >
                {copy.asyncTitle}
              </h3>
              <span className="inline-flex shrink-0 whitespace-nowrap rounded-full border border-ani-control-border px-2.5 py-1 text-xs font-medium text-ani-muted">
                {copy.soon}
              </span>
            </div>
            <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ani-muted">
              {copy.asyncBody}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}

export const howToSteps = steps.map((s) => ({
  name: s.title,
  text: s.description,
}));

export const howToStepsDe = stepsDe.map((s) => ({
  name: s.title,
  text: s.description,
}));
