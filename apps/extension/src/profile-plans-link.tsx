import { websiteForViewer } from "./i18n/website";
import { quotaText } from "./i18n/quota";
import { ArrowUpRight } from "lucide-react";
import { WEB_HTTP_BASE } from "./constants";

export function ProfilePlansLink() {
  return (
    <a
      className="panel-plan-link"
      href={websiteForViewer(new URL("/pricing", WEB_HTTP_BASE))}
      target="_blank"
      rel="noopener noreferrer"
    >
      {quotaText().plans}<ArrowUpRight size={11} aria-hidden="true" />
    </a>
  );
}
