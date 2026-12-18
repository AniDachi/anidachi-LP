import { calendarDescription, LocalizedCalendar } from "@/components/tools/localized-calendar";
import { CALENDARS } from "@/lib/locale/calendar";
import { spanishMetadata } from "@/lib/locale/es-metadata";

export const metadata = spanishMetadata("/tools/crunchyroll-schedule", CALENDARS.es.title, calendarDescription("es"));

export default function Page() {
  return <LocalizedCalendar locale="es" />;
}
