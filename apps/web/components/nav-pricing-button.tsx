"use client";
import {useSiteHref} from "@/components/site-language";
import { useTranslate } from "./message";

import { Button } from "@/components/ui/button";
import { InstallLink } from "@/components/install-link";
import {
  inferPageTemplateFromPath,
  trackConversion,
} from "@/lib/conversion-events";
import { INSTALL_CTA_LABEL, INSTALL_HUB_PATH } from "@/lib/install-cta";

export function NavPricingButton() {
 const siteHref=useSiteHref();
  const action = useTranslate()(INSTALL_CTA_LABEL);
  return (
    <Button asChild variant="cream" size="control">
      <InstallLink
        href={siteHref(INSTALL_HUB_PATH)}
        onClick={() => {
          if (typeof window === "undefined") return;
          const path = window.location.pathname;
          trackConversion("cta_click", {
            page_path: path,
            page_template: inferPageTemplateFromPath(path),
            placement: "nav",
            cta_variant: "nav_install_button",
          });
        }}
      >
        {action}
      </InstallLink>
    </Button>
  );
}
