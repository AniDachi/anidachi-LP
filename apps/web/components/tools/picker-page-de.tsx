import type { ComponentProps } from "react";
import { LocalizedPickerPage } from "./localized-picker-page";

export function PickerPageDe(props: Omit<ComponentProps<typeof LocalizedPickerPage>, "locale">) {
  return <LocalizedPickerPage {...props} locale="de" />;
}
