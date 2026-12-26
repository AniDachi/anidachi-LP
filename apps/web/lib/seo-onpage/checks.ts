/**
 * On-page SEO checks (ANI-81). Each finding has a stable key so a run can be compared with the
 * last one. Severities: "must" fails the gate unless targets.ts records an exception, "warn" needs a
 * PR note, "info" is advice.
 * Rules: Linear document "On-page SEO rules" (owner-approved 25 Nov 2026).
 */
import { jsonLdNodes, type ExtractedPage } from "./html";
import type { PageTargets, SearchGroup } from "./targets";
import { SUPPORTED_PLATFORMS } from "../product-facts";
import { exactOccurrences, firstWords, matchGroup, normalize, queryMatches, readingGrade, similarity, wordCount } from "./text";
import { META_MAX_CHARS, META_SOFT_CHARS, TITLE_MAX_PX, phoneLines, titlePx } from "./width";

export type Severity = "must" | "warn" | "info";
export type Group = "technical" | "targeting" | "structure" | "content" | "links" | "schema" | "phones" | "data";

export type Finding = {
  path: string;
  group: Group;
  rule: string;
  severity: Severity;
  message: string;
  fix: string;
  key: string;
  excepted?: string;
};

export type FetchInfo = { status: number; finalPath: string; allowNoindex: boolean };

/** Headings that don't describe a topic, so they never count as covering one. */
const GENERIC_HEADINGS = new Set(
  [
    "short answer", "faq", "frequently asked questions", "related", "related guides", "sources", "start here",
    "what our users say", "questions answers", "more guides", "see it in action", "on this page",
  ].map(normalize),
);

function isGeneric(text: string): boolean {
  return GENERIC_HEADINGS.has(normalize(text));
}

function label(group: SearchGroup): string {
  return `"${group.phrases[0]}"${group.volume ? ` (${group.volume.toLocaleString("en-US")}/mo)` : ""}`;
}

function pathOf(href: string, base: string): string | null {
  try {
    const u = new URL(href, base);
    if (!/(^|\.)anidachi\.app$|^localhost$|^127\.0\.0\.1$/.test(u.hostname) && u.origin !== new URL(base).origin) return null;
    return u.pathname.replace(/\/$/, "") || "/";
  } catch {
    return null;
  }
}


/** Facts older than this need a fresh check (ANI-43 v2, dated fact checks). */
export const FACT_CHECK_MAX_DAYS = 30;

/** Every platform the extension supports today; product-facts.ts is the source. */
const LIVE_PLATFORMS: readonly string[] = SUPPORTED_PLATFORMS.map((p) => p.name);
/** Korean pages write services in Hangul. */
const KOREAN_NAMES: Readonly<Record<string, readonly string[]>> = {
  Netflix: ["넷플릭스"], Crunchyroll: ["크런치롤"], YouTube: ["유튜브"], "Prime Video": ["프라임 비디오"], "Disney+": ["디즈니+", "디즈니플러스"],
};
/** Not sold in South Korea, so Korean pages don't list them. */
const NOT_IN_KOREA: readonly string[] = ["HBO Max", "Hulu"];

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const MONTH_RX = MONTHS.join("|");

/**
 * "checked 20 Oct 2026", "checked on October 20, 2026", "re-checked 30 November 2026": each date
 * older than FACT_CHECK_MAX_DAYS. Only check dates count; release dates and list dates don't.
 */
export function staleCheckDates(text: string, now: Date): { text: string; days: number }[] {
  const out = new Map<string, number>();
  const month = `(${MONTH_RX}|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\\.?`;
  const rx = new RegExp(`checked(?:\\s+(?:on|again on|in))?\\s+(?:(\\d{1,2})\\s+${month}\\s+(\\d{4})|${month}\\s+(\\d{1,2}),?\\s+(\\d{4}))`, "gi");
  for (const m of text.matchAll(rx)) {
    const [day, mon, year] = m[1] ? [m[1], m[2], m[3]] : [m[5], m[4], m[6]];
    const idx = MONTHS.findIndex((name) => name.startsWith(mon.toLowerCase().slice(0, 3)));
    if (idx < 0) continue;
    const when = Date.UTC(Number(year), idx, Number(day));
    const days = Math.floor((now.getTime() - when) / 86_400_000);
    if (days > FACT_CHECK_MAX_DAYS) out.set(m[0].replace(/^checked(\s+(on|again on|in))?\s+/i, ""), days);
  }
  return [...out].map(([date, days]) => ({ text: date, days }));
}

/**
 * Dated picks blocks: "Picks for December 2026" in the text, or a "What to watch … in <Month>"
 * heading. Returns the month label when it is before the current month.
 */
export function stalePicksMonth(page: Pick<ExtractedPage, "headings" | "mainText">, now: Date): string | null {
  const current = now.getUTCFullYear() * 12 + now.getUTCMonth();
  const dated = new RegExp(`picks for (${MONTH_RX}) (\\d{4})`, "i").exec(page.mainText);
  if (dated) {
    const value = Number(dated[2]) * 12 + MONTHS.indexOf(dated[1].toLowerCase());
    return value < current ? `${dated[1]} ${dated[2]}` : null;
  }
  const heading = page.headings.find((h) => /what to watch/i.test(h.text) && new RegExp(`\\b(${MONTH_RX})\\b`, "i").test(h.text));
  if (!heading) return null;
  const idx = MONTHS.indexOf(new RegExp(`\\b(${MONTH_RX})\\b`, "i").exec(heading.text)![1].toLowerCase());
  // No year in the heading: this month and next month are current; anything else has passed.
  const ahead = (idx - now.getUTCMonth() + 12) % 12;
  return ahead <= 1 ? null : MONTHS[idx][0].toUpperCase() + MONTHS[idx].slice(1);
}

export function auditPage(
  page: ExtractedPage,
  t: PageTargets,
  fetched: FetchInfo,
  base: string,
  now: Date = new Date(),
): Finding[] {
  const out: Finding[] = [];
  const add = (group: Group, rule: string, severity: Severity, message: string, fix: string, detail = "") => {
    const key = `${t.path}|${rule}${detail ? `|${detail}` : ""}`;
    const exception = t.exceptions?.find((e) => e.rule === rule);
    const excepted = exception
      ? `${exception.deferredTo ? `Deferred to ${exception.deferredTo}: ` : ""}${exception.reason} (${exception.ref})`
      : undefined;
    out.push({ path: t.path, group, rule, severity, message, fix, key, excepted });
  };
  const primary = t.primary;
  const allGroups = [primary, ...t.secondary];

  // Technical
  if (fetched.status !== 200) add("technical", "status", "must", `Returned HTTP ${fetched.status}.`, "Serve the page with status 200.");
  if (fetched.finalPath !== t.path) add("technical", "redirect", "must", `Redirects to ${fetched.finalPath}.`, "Audit the final URL or fix the redirect.");
  const canonicalPath = page.canonical ? pathOf(page.canonical, base) : null;
  if (!page.canonical) add("technical", "canonical-missing", "warn", "No canonical link.", "Add a self-referencing canonical.");
  else if (canonicalPath !== t.path) add("technical", "canonical-other", "must", `Canonical points to ${page.canonical}.`, "Point the canonical at the page itself.");
  if (/noindex/i.test(page.robots) && !fetched.allowNoindex) add("technical", "noindex", "must", `Robots meta says "${page.robots}".`, "Remove noindex from a page meant to rank.");
  if (!page.lang) add("technical", "lang", "warn", "No lang attribute on <html>.", "Set lang (en or de).");
  if (!page.ogTitle || !page.ogDescription) add("technical", "open-graph", "warn", "Open Graph title or description is missing.", "Add og:title and og:description.");

  // Targeting
  if (!matchGroup(page.title, primary.phrases, true)) add("targeting", "title-primary", "must", `Title "${page.title}" lacks the primary search ${label(primary)}.`, "Put the primary search near the start of the title.");
  const tpx = titlePx(page.title);
  if (tpx > TITLE_MAX_PX) add("targeting", "title-width", "warn", `Title is about ${tpx}px wide; Google cuts at about ${TITLE_MAX_PX}px.`, "Shorten the title or move the key words to the front.");
  if ((normalize(page.title).match(/\banidachi\b/g) ?? []).length > 1) add("targeting", "title-brand", "warn", "Brand appears more than once in the title.", "Keep the brand once, at most.");
  if (page.h1s.length !== 1) add("structure", "h1-count", "must", `Found ${page.h1s.length} H1s.`, "Use exactly one H1.");
  if (page.h1s.length > 0 && !matchGroup(page.h1s.join(" "), primary.phrases, true)) add("targeting", "h1-primary", "must", `H1 "${page.h1s[0]}" lacks ${label(primary)}.`, "Include the primary search in the H1.");
  const intro = firstWords(page.answer || page.mainText, 100);
  if (!matchGroup(intro, primary.phrases)) add("targeting", "intro-primary", "must", `The first 100 words don't mention ${label(primary)}.`, "Answer the primary search in the first paragraph, using its words.");
  if (!page.metaDescription) add("targeting", "meta-missing", "must", "No meta description.", "Write a meta description with the primary and one secondary search.");
  else {
    if (!matchGroup(page.metaDescription, primary.phrases, true)) add("targeting", "meta-primary", "warn", `Meta description lacks ${label(primary)}.`, "Add the primary search to the meta description.");
    else if (!matchGroup(page.metaDescription.slice(0, 120), primary.phrases, true)) add("targeting", "meta-front", "info", "The primary search comes after the first 120 characters of the meta.", "Move it forward; phones cut meta descriptions near 120 characters.");
    if (t.secondary.length > 0 && !t.secondary.some((s) => matchGroup(page.metaDescription, s.phrases, true))) add("targeting", "meta-secondary", "warn", "Meta description has no secondary search.", `Add one, for example ${label([...t.secondary].sort((a, b) => b.volume - a.volume)[0])}.`);
    const chars = page.metaDescription.length;
    if (chars > META_MAX_CHARS) add("targeting", "meta-length", "warn", `Meta description is ${chars} characters; Google shows about ${META_SOFT_CHARS}–${META_MAX_CHARS}.`, "Shorten it to about 155 characters.");
    else if (chars > META_SOFT_CHARS) add("targeting", "meta-length", "info", `Meta description is ${chars} characters, at the edge of what Google shows.`, "Keep the important words in the first 120 characters.");
  }
  for (const owned of t.ownedElsewhere) {
    const inTitleOrH1 = [page.title, ...page.h1s].some((text) => matchGroup(text, owned.phrases) === "exact");
    if (inTitleOrH1) add("targeting", "owned-elsewhere", "warn", `"${owned.phrases[0]}" is in the title or H1 but belongs to ${owned.owner}.`, "Remove it from the title and H1 to avoid competing with that page.", owned.phrases[0]);
  }

  // Structure
  const topical = page.headings.filter((h) => !isGeneric(h.text));
  let prev = 0;
  for (const h of page.headings) {
    if (prev && h.level > prev + 1) add("structure", "heading-skip", "warn", `"${h.text}" is an H${h.level} after an H${prev}.`, "Don't skip heading levels.", `${h.level}:${normalize(h.text)}`);
    prev = h.level;
  }
  const seen = new Map<string, number>();
  for (const h of page.headings.filter((x) => x.level <= 2)) {
    const n = normalize(h.text);
    seen.set(n, (seen.get(n) ?? 0) + 1);
  }
  for (const [text, n] of seen) if (n > 1) add("structure", "heading-duplicate", "warn", `Heading "${text}" appears ${n} times.`, "Give each section a distinct heading.", text);
  for (const q of t.questions) {
    const covered = topical.some((h) => h.level >= 2 && q.headingPhrases.some((p) => matchGroup(h.text, [p])));
    if (!covered) add("structure", "question-uncovered", "warn", `No heading covers: ${q.label}.`, "Add a section whose heading names this question.", q.id);
  }
  const headingCoverage = t.secondary.filter((s) => topical.some((h) => h.level >= 2 && matchGroup(h.text, s.phrases))).length;
  if (t.kind !== "directory" && t.secondary.length > 0 && headingCoverage === 0) add("structure", "headings-no-secondary", "warn", "No H2 or H3 contains any secondary search.", "Name at least one section after a secondary search, where it reads naturally.");

  // Content
  const fullText = [page.answer, page.mainText].join("\n");
  const words = wordCount(fullText);
  for (const s of t.secondary) {
    if (!matchGroup(fullText, s.phrases) && !matchGroup(page.faqVisible.join(" "), s.phrases)) add("content", "secondary-missing", "warn", `The page never mentions ${label(s)}.`, "Use it once in natural wording, in a heading, paragraph or FAQ answer.", s.phrases[0]);
  }
  for (const grp of allGroups) {
    const { count: n, words: covered } = exactOccurrences(fullText, grp.phrases);
    const share = words ? covered / words : 0;
    if (share > 0.025) add("content", "repetition", "warn", `${label(grp)} makes up ${(share * 100).toFixed(1)}% of the words (${n} times).`, "Use it less often; vary the wording.", grp.phrases[0]);
  }
  const grade = readingGrade(page.mainText);
  if (grade > 9) add("content", "readability", "info", `Reading level is about grade ${grade.toFixed(0)}.`, "Shorter sentences and plainer words; the target is about grade 7.");
  if (t.kind !== "home" && !/\bchecked\b|\b20\d\d\b/i.test(page.mainText)) add("content", "sources-dates", "info", "No visible check date or year for facts.", "Show when platform or competitor facts were checked.");
  for (const date of staleCheckDates(fullText, now)) {
    add("content", "fact-check-stale", "warn", `Facts say "checked ${date.text}", ${date.days} days ago.`, `Re-check those facts and update the date (ANI-43 v2: re-check after ${FACT_CHECK_MAX_DAYS} days).`, date.text);
  }
  const picks = stalePicksMonth(page, now);
  if (picks) add("content", "picks-stale", "warn", `The "what to watch" picks are for ${picks}, which has passed.`, "Replace the picks with this month's, from the platform's own list, and date them.", picks);
  if (t.kind === "hub" || t.kind === "home" || t.kind === "directory") {
    const korean = /^\/ko(\/|$)/.test(t.path);
    const expected = LIVE_PLATFORMS.filter((name) => !korean || !NOT_IN_KOREA.includes(name));
    // Korean particles attach to the name (넷플릭스를), so look for the text itself.
    const named = expected.filter((name) => matchGroup(fullText, [name]) === "exact" || (korean && (KOREAN_NAMES[name] ?? []).some((n) => fullText.includes(n))));
    const missing = expected.filter((name) => !named.includes(name));
    if (named.length >= 3 && missing.length > 0) add("content", "platforms-missing", "warn", `The page names ${named.length} supported platforms but not ${missing.join(", ")}.`, "Where the page lists where AniDachi works, name every live platform (ANI-75).", missing.join(","));
  }

  // Structured data
  const nodes = jsonLdNodes(page.jsonLd);
  const faqNode = nodes.find((n) => n["@type"] === "FAQPage");
  if (faqNode) {
    const schemaQs = ((faqNode.mainEntity as { name?: string }[]) ?? []).map((q) => normalize(q.name ?? ""));
    const visible = new Set(page.faqVisible.map(normalize));
    const missing = schemaQs.filter((q) => !visible.has(q));
    if (visible.size > 0 && missing.length > 0) add("schema", "faq-mismatch", "warn", `${missing.length} FAQ question(s) in the structured data aren't visible on the page.`, "Keep the FAQ JSON-LD and the visible FAQ identical.");
  }
  const howTo = nodes.find((n) => n["@type"] === "HowTo");
  if (howTo) {
    const steps = ((howTo.step as { name?: string }[]) ?? []).map((s) => s.name ?? "");
    const hidden = steps.filter((s) => s && !matchGroup(fullText, [s]));
    if (hidden.length > 0) add("schema", "howto-mismatch", "warn", `HowTo steps not visible: ${hidden.join("; ")}.`, "Show the same steps on the page.");
  } else if (t.kind === "hub") add("schema", "howto-missing", "info", "No HowTo structured data.", "Hubs should mark up their steps as HowTo (ANI-43).");
  if (t.kind !== "home" && !nodes.some((n) => n["@type"] === "BreadcrumbList")) add("schema", "breadcrumb-missing", "info", "No BreadcrumbList structured data.", "Add breadcrumbs.");

  // Phones
  if (page.h1s[0] && phoneLines(page.h1s[0], 36) > 3) add("phones", "h1-lines", "warn", `H1 runs about ${phoneLines(page.h1s[0], 36)} lines on a phone.`, "Shorten the H1.");
  for (const h of page.headings.filter((x) => x.level === 2 && !isGeneric(x.text))) {
    const lines = phoneLines(h.text, 32);
    if (lines > 3) add("phones", "h2-lines", "warn", `"${h.text}" runs about ${lines} lines on a phone.`, "Shorten the heading.", normalize(h.text));
  }
  return out;
}

export type InboundLink = { from: string; text: string };

/** Links group: needs the inbound links found by crawling the site. */
export function auditLinks(t: PageTargets, inbound: InboundLink[], outboundPaths: Set<string>): Finding[] {
  const out: Finding[] = [];
  const add = (rule: string, severity: Severity, message: string, fix: string, detail = "") =>
    out.push({ path: t.path, group: "links", rule, severity, message, fix, key: `${t.path}|${rule}${detail ? `|${detail}` : ""}` });
  const sources = new Set(inbound.filter((l) => l.from !== t.path).map((l) => l.from));
  if (sources.size === 0) add("orphan", "warn", "No body links from other pages.", "Link it from related pages' body text.");
  else if (sources.size < 2) add("inbound-count", "warn", `Only ${sources.size} page links to it in body text.`, "Add contextual links from at least two related pages.");
  const groups = [t.primary, ...t.secondary];
  const anchors = inbound.filter((l) => l.from !== t.path).map((l) => normalize(l.text)).filter(Boolean);
  if (anchors.length > 0 && !anchors.some((a) => groups.some((g) => matchGroup(a, g.phrases)))) add("anchor-match", "warn", "No incoming anchor uses one of the page's searches.", `Use "${t.primary.phrases[0]}" (or a secondary search) as anchor text on at least one page.`);
  if (anchors.length >= 5) {
    const counts = new Map<string, number>();
    for (const a of anchors) counts.set(a, (counts.get(a) ?? 0) + 1);
    const [top, n] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
    // Exact-match internal anchors are fine for Google; this is advice only (external anchors are the risk).
    if (n / anchors.length > 0.8) add("anchor-diversity", "info", `${Math.round((100 * n) / anchors.length)}% of incoming anchors are "${top}".`, "Vary the anchor text naturally.");
  }
  for (const parent of t.parentLinks) if (!outboundPaths.has(parent)) add("parent-link", "info", `No body link up to ${parent}.`, `Link ${parent} once with a category anchor (ANI-43 v2).`, parent);
  return out;
}

/** Near-duplicate hubs: shingle similarity above 60%. */
export function auditDuplicates(pages: { path: string; text: string }[]): Finding[] {
  const out: Finding[] = [];
  for (let i = 0; i < pages.length; i += 1) {
    for (let j = i + 1; j < pages.length; j += 1) {
      const s = similarity(pages[i].text, pages[j].text);
      if (s > 0.6) out.push({ path: pages[i].path, group: "content", rule: "near-duplicate", severity: "warn", message: `${Math.round(s * 100)}% similar to ${pages[j].path}.`, fix: "Make each hub's content specific to its platform.", key: `${pages[i].path}|near-duplicate|${pages[j].path}` });
    }
  }
  return out;
}

export type GscRow = { query: string; page: string; impressions: number; clicks: number; position: number };

/** Data group: cannibalization and enrichment ideas from a Search Console export. */
export function auditGsc(t: PageTargets, page: ExtractedPage, rows: GscRow[], base: string): Finding[] {
  const out: Finding[] = [];
  const add = (rule: string, severity: Severity, message: string, fix: string, detail: string) =>
    out.push({ path: t.path, group: "data", rule, severity, message, fix, key: `${t.path}|${rule}|${detail}` });
  const byPath = rows.map((r) => ({ ...r, path: pathOf(r.page, base) ?? r.page })).filter((r) => !/anidachi|ani dachi/i.test(r.query));
  for (const grp of [t.primary, ...t.secondary]) {
    const impressions = new Map<string, number>();
    for (const r of byPath) if (queryMatches(r.query, grp.phrases)) impressions.set(r.path, (impressions.get(r.path) ?? 0) + r.impressions);
    const mine = impressions.get(t.path) ?? 0;
    const [topPath, topImpr] = [...impressions.entries()].sort((a, b) => b[1] - a[1])[0] ?? ["", 0];
    if (topPath && topPath !== t.path && topImpr > mine * 1.5 && topImpr >= 20) add("cannibalization", "warn", `Google shows ${topPath} more for ${label(grp)} (${topImpr} vs ${mine} impressions).`, "Check which page should own this search; align titles, H1s and internal anchors.", grp.phrases[0]);
  }
  const topical = page.headings.filter((h) => !isGeneric(h.text));
  const targetPhrases = [t.primary, ...t.secondary].flatMap((g) => g.phrases);
  const perQuery = new Map<string, { impr: number; pos: number }>();
  for (const r of byPath.filter((x) => x.path === t.path)) {
    const q = perQuery.get(r.query) ?? { impr: 0, pos: 0 };
    q.pos = (q.pos * q.impr + r.position * r.impressions) / (q.impr + r.impressions || 1);
    q.impr += r.impressions;
    perQuery.set(r.query, q);
  }
  const ideas = [...perQuery.entries()]
    .filter(([q, v]) => v.impr >= 10 && v.pos >= 4 && v.pos <= 20 && !queryMatches(q, targetPhrases) && !topical.some((h) => matchGroup(h.text, [q])))
    .sort((a, b) => b[1].impr - a[1].impr)
    .slice(0, 5);
  for (const [q, v] of ideas) add("gsc-opportunity", "info", `"${q}" brings ${v.impr} impressions at position ${v.pos.toFixed(1)}, with no heading for it.`, "Consider a section or FAQ answer for it, if it fits the page's intent.", q);
  return out;
}

/** Sync check against the locked ANI-68 keyword map (read-only). */
/** Exceptions in targets.ts whose finding no longer occurs: remove them in the PR that fixed the page. */
export function staleExceptions(targets: readonly PageTargets[], findings: readonly Finding[]): string[] {
  const notes: string[] = [];
  for (const t of targets) {
    for (const e of t.exceptions ?? []) {
      if (!findings.some((f) => f.path === t.path && f.rule === e.rule)) {
        notes.push(`${t.path}: the "${e.rule}" exception (${e.ref}) is no longer needed. Remove it from targets.ts.`);
      }
    }
  }
  return notes;
}

export function syncWithKeywordMap(targets: readonly PageTargets[], map: { sections: { key: string; queries: [string, string[], number][] }[] }): string[] {
  const notes: string[] = [];
  // A map section can cover several pages (the Teleparty or Discord guides): check it against all of them.
  const byKey = new Map<string, PageTargets[]>();
  for (const t of targets) if (t.keywordMapKey) byKey.set(t.keywordMapKey, [...(byKey.get(t.keywordMapKey) ?? []), t]);
  for (const [key, pages] of byKey) {
    const where = pages.length === 1 ? pages[0].path : `section "${key}" (${pages.length} pages)`;
    const section = map.sections.find((s) => s.key === key);
    if (!section) {
      notes.push(`${where}: section "${key}" not found in the ANI-68 map.`);
      continue;
    }
    const ours = new Set(pages.flatMap((t) => [t.primary, ...t.secondary, ...t.ownedElsewhere]).flatMap((g) => g.phrases).map(normalize));
    for (const [labelText, variants] of section.queries) {
      if (!variants.some((v) => ours.has(normalize(v)))) notes.push(`${where}: ANI-68 tracks "${labelText}", which targets.ts doesn't list.`);
    }
  }
  return notes;
}
