import { settingsText } from "./i18n/settings";
export type SettingsPanelCategory =
  | "reactions"
  | "layout"
  | "interface"
  | "room"
  | "debug";

export const DEFAULT_SETTINGS_PANEL_CATEGORY: SettingsPanelCategory = "reactions";

export const SETTINGS_PANEL_CATEGORIES: ReadonlyArray<{
  id: SettingsPanelCategory;
  label: string;
}> = [
  { id: "reactions", label: settingsText().reactionsTab },
  { id: "layout", label: settingsText().layoutTab },
  { id: "interface", label: settingsText().interfaceTab },
  { id: "room", label: settingsText().roomTab },
];
