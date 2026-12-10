"use client";

import type { ComponentProps } from "react";
import { usePathname } from "next/navigation";
import { trackStoreClick } from "@/lib/conversion-events";
import { chromeWebStoreUrlFor } from "@/lib/install-cta";
import { pathLanguage } from "@/lib/locale/site";

/**
 * Plain Chrome Web Store link for server components; reports `extension_store_clicked`.
 * Uses the store link tagged for the page's language (German and Brazilian pages).
 */
export function TrackedStoreLink({
  placement,
  onClick,
  ...props
}: Omit<ComponentProps<"a">, "href"> & { placement: string }) {
  const href = chromeWebStoreUrlFor(pathLanguage(usePathname() || "/"));
  return <a {...props} href={href} onClick={(event) => {
    onClick?.(event);
    trackStoreClick(placement);
  }} />;
}
