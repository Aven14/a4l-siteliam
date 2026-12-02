import { useData } from "./data";

export type { SiteSettings } from "../types";
export { defaultSettings } from "../data/settings";

export function useSite() {
  const { state, saveSettings } = useData();
  return { settings: state.settings, saveSettings };
}
