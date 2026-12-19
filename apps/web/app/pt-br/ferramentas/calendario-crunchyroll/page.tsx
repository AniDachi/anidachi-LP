import { calendarDescription, LocalizedCalendar } from "@/components/tools/localized-calendar";
import { CALENDARS } from "@/lib/locale/calendar";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

export const metadata = brazilMetadata("/tools/crunchyroll-schedule", `${CALENDARS["pt-BR"].title} | AniDachi`, calendarDescription("pt-BR"));

export default function Page() {
  return <LocalizedCalendar locale="pt-BR" />;
}
