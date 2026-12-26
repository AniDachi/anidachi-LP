import Link from "next/link";
import { FAQSection } from "@/components/faq-section";
import { BreadcrumbJsonLd, FAQPageJsonLd } from "@/components/json-ld";
import { RelatedTools } from "@/components/tools/related-tools";
import { ReleaseSchedule } from "@/components/tools/release-schedule";
import { ToolWebAppJsonLd } from "@/components/tools/tool-json-ld";
import { localizedPath } from "@/lib/hreflang";
import { CALENDARS, type CalendarLocale } from "@/lib/locale/calendar";
import { UI_STRINGS } from "@/lib/locale/ui-strings";
import { CRUNCHYROLL_WEEK } from "@/lib/tools/crunchyroll-schedule";
import { weekRangeLabel, type ScheduleWeek } from "@/lib/tools/schedule-time";

const EN = "/tools/crunchyroll-schedule";
const h2 = "mb-3 mt-10 text-2xl font-bold";
const p = "mb-4 leading-relaxed text-ani-muted";

/** This week's shared data with the locale's episode labels; no links to the English show guides. */
function localizedWeek(locale: CalendarLocale): ScheduleWeek {
	return {
		...CRUNCHYROLL_WEEK,
		slots: CRUNCHYROLL_WEEK.slots.map((slot) => ({
			...slot,
			watchSlug: undefined,
			episode: slot.episode?.replace(/^Ep (\d+)/, (_, n: string) => CALENDARS[locale].episode(n)),
			note: slot.note === "Final episode" ? CALENDARS[locale].finalEpisode : slot.note,
		})),
	};
}

export function calendarDescription(locale: CalendarLocale): string {
	const week = localizedWeek(locale);
	return CALENDARS[locale].description(weekRangeLabel(week, false, UI_STRINGS[locale].intl), week.slots.length);
}

/** The weekly Crunchyroll calendar in the languages that share one layout. German has its own page. */
export function LocalizedCalendar({ locale }: { locale: CalendarLocale }) {
	const copy = CALENDARS[locale];
	const week = localizedWeek(locale);
	const range = weekRangeLabel(week, true, UI_STRINGS[locale].intl);
	const url = localizedPath(EN, locale);
	const checked = new Date(week.checked + " 00:00 UTC").toLocaleDateString(UI_STRINGS[locale].intl, {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	});
	return (
		<main id="main-content" className="container mx-auto max-w-4xl px-4 py-12 text-ani-text">
			<ToolWebAppJsonLd name={copy.title} description={calendarDescription(locale)} url={url} />
			<BreadcrumbJsonLd
				items={[
					{ name: copy.home, url: localizedPath("/", locale) },
					{ name: copy.tools, url: localizedPath("/tools", locale) },
					{ name: copy.title, url },
				]}
			/>
			<FAQPageJsonLd questions={[...copy.faq]} />
			<Link className="text-ani-muted underline" href={localizedPath("/tools", locale)}>
				{copy.tools}
			</Link>
			<h1 className="my-6 text-4xl font-bold">{copy.title}</h1>
			<p className="mb-6">{copy.intro(range, week.slots.length, checked)}</p>
			<h2 className={h2}>{copy.listHeading(range)}</h2>
			<ReleaseSchedule week={week} locale={locale} defaultZone={copy.zone} />
			{copy.sections.map((section) => (
				<section key={section.heading}>
					<h2 className={h2}>{section.heading}</h2>
					{section.paras.map((text) => (
						<p key={text.slice(0, 40)} className={p}>
							{text}
						</p>
					))}
				</section>
			))}
			<h2 className={h2}>{copy.together.heading}</h2>
			<p className={p}>
				{copy.together.text}{" "}
				<Link className="underline" href={localizedPath("/watch-crunchyroll-together", locale)}>
					{copy.together.link}
				</Link>
				.
			</p>
			<RelatedTools locale={locale} page={EN} headingClassName={h2} />
			<FAQSection
				questions={[...copy.faq]}
				title={UI_STRINGS[locale].faqTitle}
				moreLabel={UI_STRINGS[locale].faqMore}
				fewerLabel={UI_STRINGS[locale].faqFewer}
			/>
		</main>
	);
}
