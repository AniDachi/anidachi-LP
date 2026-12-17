import Link from "next/link";
import { ReleaseSchedule } from "@/components/tools/release-schedule";
import { ToolWebAppJsonLd } from "@/components/tools/tool-json-ld";
import { CRUNCHYROLL_WEEK } from "@/lib/tools/crunchyroll-schedule";
import { weekRangeLabel } from "@/lib/tools/schedule-time";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

const week = {
  ...CRUNCHYROLL_WEEK,
  slots: CRUNCHYROLL_WEEK.slots.map((slot) => ({
    ...slot, watchSlug: undefined, episode: slot.episode?.replace(/^Ep /, "Episódio "),
  })),
};
const range = weekRangeLabel(week, true, "pt-BR");
const title = "Calendário de lançamentos da Crunchyroll";
const description = "Veja os episódios previstos para a semana de " + range + " no seu fuso horário.";
export const metadata = brazilMetadata("/tools/crunchyroll-schedule", title + " | AniDachi", description);

export default function Page() {
  return (
    <main id="main-content" className="container mx-auto max-w-4xl px-4 py-12 text-ani-text">
      <ToolWebAppJsonLd name={title} description={description} url="/pt-br/ferramentas/calendario-crunchyroll" />
      <Link className="text-ani-muted underline" href="/pt-br/ferramentas">Ferramentas</Link>
      <h1 className="my-6 text-4xl font-bold">{title}</h1>
      <p className="mb-6">{description} Os horários podem mudar. Confira o catálogo da sua região antes de convidar seus amigos.</p>
      <ReleaseSchedule week={week} locale="pt-BR" />
      <h2 className="mb-3 mt-10 text-2xl font-bold">Como assistir à estreia em grupo</h2>
      <p>Assim que o episódio sair, abra o vídeo no Chrome e crie uma sala pela cápsula do AniDachi. Todos precisam ter acesso ao episódio. <Link className="underline" href="/pt-br/crunchyroll-watch-party">Veja o guia da Crunchyroll</Link>.</p>
    </main>
  );
}
