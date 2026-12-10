"use client";

import { useCallback, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { usePreviewText } from "./extension-preview-language";
import { ExtensionSettingsPreview } from "./extension-settings-preview";
import type { SettingsPanelCategory } from "../../extension/src/settings-panel-navigation";
import { overlayStyles } from "../../extension/src/styles";

// Only framing differs from the player. All controls retain the extension CSS.
// Never mount OverlayApp here: these examples have no room, storage or devices.
const framing = `
  :host { display:block; width:100%; max-width:324px; min-width:0; color-scheme:dark; }
  :host([data-example-width="composer"]) { max-width:430px; }
  .anidachi-overlay { position:relative; inset:auto; z-index:0; pointer-events:auto; container-type:inline-size; }
  .mini-panel { position:relative; inset:auto; width:100%; max-height:none; overflow:visible; font-family:var(--font-anidachi-panel, Inter),ui-sans-serif,system-ui,sans-serif; }
  .example-settings-panel .settings-surface { margin-top:-13px; border-radius:inherit; }
  .settings-category-scroll::before { display:none; }
  .settings-category-tab.active::after { content:""; position:absolute; bottom:0; left:0; right:0; height:2px; border-radius:2px; background:#ff8a3d; }
  .example-stage { position:relative; min-height:128px; overflow:hidden; border:1px solid var(--ad-border); border-radius:18px; background:linear-gradient(145deg,#1a181c,#0b0b0d); }
  .example-stage .top-bubble { position:absolute; top:12px; right:12px; }
  .example-return-pill .catalog-return-to-video > svg { flex:none; color:#7dd3a7; }
  .example-return-pill .catalog-return-to-video:hover { background:#242426; }
  .example-return-pill:has(> .room-watch-together) > .top-bubble { border-color:#535357; }
  .example-player-label { position:absolute; left:16px; bottom:16px; color:var(--ad-muted); font-size:11px; line-height:1; }
  .example-composer { padding:16px; border:1px solid var(--ad-border); border-radius:18px; background:var(--ad-panel); }
  .example-composer .message-composer { position:relative; inset:auto; width:100%; margin:0; }
  .example-shortcut { margin:12px 0 0; text-align:center; color:var(--ad-muted); font-size:11px; line-height:1.5; }
  .example-shortcut kbd { color:var(--ad-text); font:inherit; font-weight:650; }
  .example-highlight { outline:1px solid rgba(255,173,99,.65); outline-offset:3px; }
  .example-static { pointer-events:none; }
  .example-static .panel-actions { margin-bottom:0; }
  .mini-panel.example-code-open { padding-bottom:118px; }
  .example-code-open .panel-actions { margin-bottom:0; }
  .example-code-open .room-share-menu { box-shadow:0 5px 18px #0005; }
  .example-media-panel .panel-header { margin-bottom:0; }
  .example-stack { display:grid; gap:12px; }
  .example-stack > .top-bubble-reveal { position:relative; inset:auto; justify-self:end; }
  .example-stack > .top-bubble-reveal .top-bubble { position:relative; inset:auto; }
  @container (max-width: 319px) {
    .reaction-shortcut-grid { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); justify-items:center; gap:8px 3px; }
  }
`;

export function ExtensionExampleFrame({
	children,
	label,
	width = "panel",
}: {
	children: ReactNode;
	label: string;
	width?: "panel" | "composer";
}) {
	const [shadow, setShadow] = useState<ShadowRoot | null>(null);
	const attach = useCallback((host: HTMLDivElement | null) => {
		if (host) setShadow(host.shadowRoot ?? host.attachShadow({ mode: "open" }));
	}, []);
	return (
		<div
			ref={attach}
			data-extension-example
			data-example-width={width}
			role="group"
			aria-label={label}
		>
			{shadow &&
				createPortal(
					<>
						<style>
							{overlayStyles}
							{framing}
						</style>
						<div className="anidachi-overlay">{children}</div>
					</>,
					shadow,
				)}
		</div>
	);
}

export function ExtensionSettingsExample({
	active,
	children,
}: {
	active: SettingsPanelCategory;
	children: ReactNode;
}) {
	const t = usePreviewText();
	return (
		<ExtensionExampleFrame label={t("Settings")}>
			<div className="mini-panel example-settings-panel">
				<ExtensionSettingsPreview active={active}>
					{children}
				</ExtensionSettingsPreview>
			</div>
		</ExtensionExampleFrame>
	);
}
