import { calendarDescription, LocalizedCalendar } from "@/components/tools/localized-calendar";
import { CALENDARS } from "@/lib/locale/calendar";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

export const metadata = frenchMetadata("/tools/crunchyroll-schedule", CALENDARS.fr.title, calendarDescription("fr"));

export default function Page() {
  return <LocalizedCalendar locale="fr" />;
}
