import { calendarDescription, LocalizedCalendar } from "@/components/tools/localized-calendar";
import { CALENDARS } from "@/lib/locale/calendar";
import { italianMetadata } from "@/lib/locale/it-metadata";

export const metadata = italianMetadata("/tools/crunchyroll-schedule", CALENDARS.it.title, calendarDescription("it"));

export default function Page() {
  return <LocalizedCalendar locale="it" />;
}
