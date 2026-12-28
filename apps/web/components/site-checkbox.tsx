import type { ComponentProps } from "react";

/** The site's own checkbox look. Styles are in globals.css. */
export function SiteCheckbox({ className = "", ...props }: Omit<ComponentProps<"input">, "type">) {
  return <input {...props} type="checkbox" className={`site-checkbox ${className}`} />;
}
