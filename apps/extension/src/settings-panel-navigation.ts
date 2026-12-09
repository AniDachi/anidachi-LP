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
  { id: "reactions", get label() { return settingsText().reactionsTab; } },
  { id: "layout", get label() { return settingsText().layoutTab; } },
  { id: "interface", get label() { return settingsText().interfaceTab; } },
  { id: "room", get label() { return settingsText().roomTab; } },
];
