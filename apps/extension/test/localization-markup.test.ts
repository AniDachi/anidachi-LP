import { readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import ts from "typescript";
import { expect, it } from "vitest";

// Catch literal UI copy in new components. Protocol values, provider selectors,
// telemetry and user-supplied text are deliberately outside this markup check.
it("keeps visible JSX copy and accessible labels in the catalogs", () => {
	const root = resolve(import.meta.dirname, "..");
	const violations: string[] = [];
	const labels = new Set(["aria-label", "aria-description", "aria-valuetext", "placeholder", "title", "alt"]);
	const symbols = new Set(["P2P", "V", "Y"]); // protocol, keyboard key, sample avatar

	for (const dir of ["src", "entrypoints"]) {
		const base = join(root, dir);
		for (const path of readdirSync(base, { recursive: true, encoding: "utf8" })) {
			if (!path.endsWith(".tsx") || path.startsWith("i18n/")) continue;
			const file = join(base, path);
			const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
			function check(node: ts.Node) {
				let text = "";
				if (ts.isJsxText(node)) text = node.text.trim();
				if (ts.isJsxAttribute(node) && labels.has(node.name.getText(source))) {
					const value = node.initializer;
					const literal = value && ts.isJsxExpression(value) ? value.expression : value;
					if (literal && ts.isStringLiteralLike(literal)) text = literal.text;
				}
				if (/\p{L}/u.test(text) && !symbols.has(text)) {
					const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
					violations.push(`${relative(root, file)}:${line} ${text}`);
				}
				ts.forEachChild(node, check);
			}
			check(source);
		}
	}
	expect(violations).toEqual([]);
});
