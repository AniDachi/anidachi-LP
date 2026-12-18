// Check a release wave of localized pages (ANI-124, step 3 of each wave).
// Usage: node apps/web/scripts/seo/check-localized-release.mjs https://www.anidachi.app [--expect /es,/fr]
//
// Reads the sitemap, opens every localized page in it and reports:
// - a localized sitemap page that doesn't return 200, or whose canonical isn't itself;
// - an hreflang alternate or an internal link on those pages that doesn't return 200;
// - with --expect, a language prefix whose homepage isn't in the sitemap.
const [base = "https://www.anidachi.app", ...rest] = process.argv.slice(2);
const expect = rest[rest.indexOf("--expect") + 1]?.split(",").filter(Boolean) ?? [];
const origin = new URL(base).origin;
const localized = /^\/(de|es|fr|it|ko|pt-br)(\/|$)/;
const problems = [];
const status = new Map();

async function check(path) {
	if (!status.has(path)) {
		status.set(path, fetch(origin + path, { redirect: "manual" }).then((r) => r.status, () => 0));
	}
	return status.get(path);
}

const sitemap = await (await fetch(origin + "/sitemap.xml")).text();
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
	.map(([, url]) => new URL(url).pathname)
	.filter((path) => localized.test(path));
for (const prefix of expect) if (!pages.includes(prefix)) problems.push(`${prefix}: homepage missing from the sitemap`);

for (const page of pages) {
	const response = await fetch(origin + page, { redirect: "manual" });
	if (response.status !== 200) {
		problems.push(`${page}: ${response.status}`);
		continue;
	}
	const html = await response.text();
	const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
	if (!canonical || new URL(canonical, origin).pathname !== page) problems.push(`${page}: canonical ${canonical}`);
	const alternates = [...html.matchAll(/<link rel="alternate" hrefLang="[^"]+" href="([^"]+)"/g)].map(([, href]) => href);
	const links = [...html.matchAll(/<a [^>]*href="([^"#?]+)[^"]*"/g)].map(([, href]) => href);
	for (const href of new Set([...alternates, ...links])) {
		const url = new URL(href.replaceAll("&amp;", "&"), origin);
		if (url.origin !== origin || url.pathname.startsWith("/api/")) continue;
		const code = await check(url.pathname);
		if (code !== 200 && !(code >= 300 && code < 400 && !localized.test(url.pathname))) {
			problems.push(`${page} → ${url.pathname}: ${code}`);
		}
	}
}

console.log(`${pages.length} localized pages in the sitemap, ${status.size} linked paths checked.`);
if (problems.length) {
	console.log(problems.join("\n"));
	process.exitCode = 1;
} else console.log("No problems.");
