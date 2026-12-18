import { calendarDescription, LocalizedCalendar } from "@/components/tools/localized-calendar";
import { CALENDARS } from "@/lib/locale/calendar";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

export const metadata = koreanMetadata("/tools/crunchyroll-schedule", CALENDARS.ko.title, calendarDescription("ko"));

export default function Page() {
  return <LocalizedCalendar locale="ko" />;
}
