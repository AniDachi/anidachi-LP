import { roomText } from "./i18n/room";
import { useLayoutEffect, useRef } from "react";
import type { AuthenticatedUserPlan } from "./auth-tokens";
import { loadPanelFont } from "./panel-font";

interface PanelAccountTitleProps {
	displayName: string;
	plan: AuthenticatedUserPlan | null;
	loading?: boolean;
	loadingIdentity?: boolean;
}

const PLAN_LABELS: Record<AuthenticatedUserPlan, string> = {
	free: "Free",
	plus: "Plus",
	pro: "Pro",
};

export function PanelAccountTitle({
	displayName,
	plan,
	loading = false,
	loadingIdentity = false,
}: PanelAccountTitleProps) {
	const nameRef = useRef<HTMLElement>(null);
	const planRef = useRef<HTMLSpanElement>(null);
	const planText = plan ? PLAN_LABELS[plan] : null;

	useLayoutEffect(() => {
		const fontReady = loadPanelFont(document);
		const nameElement = nameRef.current;
		const planElement = planRef.current;
		if (!nameElement || !planElement || !planText) return;

		let cancelled = false;
		const alignToLastGlyph = () => {
			if (cancelled) return;
			const lastGrapheme = getLastVisibleGrapheme(displayName);
			if (!lastGrapheme) return;

			const context = document.createElement("canvas").getContext("2d");
			if (!context) return;

			const nameAscent = measureGlyphAscent(
				context,
				lastGrapheme,
				getComputedStyle(nameElement),
			);
			const planAscent = measureGlyphAscent(
				context,
				planText,
				getComputedStyle(planElement),
			);
			if (nameAscent === null || planAscent === null) return;

			const offset = calculatePlanGlyphOffset(nameAscent, planAscent);
			planElement.style.setProperty(
				"--plan-glyph-offset",
				`${offset.toFixed(2)}px`,
			);
		};

		alignToLastGlyph();
		void fontReady.then(alignToLastGlyph);
		void document.fonts?.ready.then(alignToLastGlyph);

		return () => {
			cancelled = true;
		};
	}, [displayName, planText]);

	return (
		<div className="panel-account-title-row">
			{loadingIdentity ? <span className="panel-account-name-placeholder" aria-label={roomText().loadingAccount} /> : <strong className="panel-account-name" ref={nameRef} title={displayName}>
				{displayName}
			</strong>}
			{plan && planText ? (
				<span className={`plan-badge ${plan}`} ref={planRef}>
					{planText}
				</span>
			) : loading ? <span className="panel-plan-placeholder" aria-label={roomText().loadingPlan} /> : null}
		</div>
	);
}

export function getLastVisibleGrapheme(value: string): string {
	const codePoints = Array.from(value.trimEnd());
	let grapheme = codePoints.pop() ?? "";
	while (codePoints.length > 0 && /^\p{Mark}$/u.test(grapheme[0] ?? "")) {
		grapheme = `${codePoints.pop() ?? ""}${grapheme}`;
	}
	return grapheme;
}

export function calculatePlanGlyphOffset(
	nameAscent: number,
	planAscent: number,
): number {
	if (!Number.isFinite(nameAscent) || !Number.isFinite(planAscent)) return 0;
	return Math.max(-8, Math.min(8, planAscent - nameAscent));
}

function measureGlyphAscent(
	context: CanvasRenderingContext2D,
	text: string,
	style: CSSStyleDeclaration,
): number | null {
	context.font = [
		style.fontStyle,
		style.fontVariant,
		style.fontWeight,
		style.fontSize,
		style.fontFamily,
	]
		.filter(Boolean)
		.join(" ");
	context.textBaseline = "alphabetic";
	const ascent = context.measureText(text).actualBoundingBoxAscent;
	return Number.isFinite(ascent) && ascent > 0 ? ascent : null;
}
