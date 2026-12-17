import Link from "next/link";
import { ReleaseSchedule } from "@/components/tools/release-schedule";
import { ToolWebAppJsonLd } from "@/components/tools/tool-json-ld";
import { CRUNCHYROLL_WEEK } from "@/lib/tools/crunchyroll-schedule";
import { weekRangeLabel } from "@/lib/tools/schedule-time";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const week = {
  ...CRUNCHYROLL_WEEK,
  slots: CRUNCHYROLL_WEEK.slots.map((slot) => ({
    ...slot, watchSlug: undefined, episode: slot.episode?.replace(/^Ep /, "에피소드 "),
  })),
};
const range = weekRangeLabel(week, true, "ko");
const title = "Crunchyroll 공개 일정";
const description = "공개 예정 에피소드 · " + range + " (현지 시간 기준)";
export const metadata = koreanMetadata("/tools/crunchyroll-schedule", title, description);

export default function Page() {
  return (
    <main id="main-content" className="container mx-auto max-w-4xl px-4 py-12 text-ani-text">
      <ToolWebAppJsonLd name={title} description={description} url="/ko/tools/crunchyroll-schedule" />
      <Link className="text-ani-muted underline" href="/ko/tools">도구</Link>
      <h1 className="my-6 text-4xl font-bold">{title}</h1>
      <p className="mb-6">{description} 일정은 변경될 수 있습니다. 거주 지역의 Crunchyroll에서 시청 가능한지 확인하세요.</p>
      <ReleaseSchedule week={week} locale="ko" />
      <h2 className="mb-3 mt-10 text-2xl font-bold">새 에피소드를 함께 보는 방법</h2>
      <p>에피소드가 공개되면 컴퓨터의 Chrome에서 열고 AniDachi로 방을 만드세요. 초대 링크나 방 코드를 친구에게 보내세요. <Link className="underline" href="/ko/watch-crunchyroll-together">Crunchyroll 가이드 보기</Link>.</p>
    </main>
  );
}
