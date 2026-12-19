import Link from "next/link";
import { isUnreleasedPath } from "@/lib/hreflang";

export type GuideDirectoryGroup = {
	heading: string;
	items: readonly { href: string; label: string; text: string }[];
};

/**
 * The localized guides lists: every page in that language with one line on what it answers.
 * Pages held back by the release switch (lib/locale/release.ts) are left out until they go live.
 */
export function GuideDirectory({ groups }: { groups: readonly GuideDirectoryGroup[] }) {
	return (
		<>
			{groups.map((group) => {
				const items = group.items.filter((item) => !isUnreleasedPath(item.href));
				if (items.length === 0) return null;
				return (
					<section key={group.heading}>
						<h2>{group.heading}</h2>
						<ul>
							{items.map((item) => (
								<li key={item.href}>
									<Link href={item.href}>{item.label}</Link>: {item.text}
								</li>
							))}
						</ul>
					</section>
				);
			})}
		</>
	);
}
