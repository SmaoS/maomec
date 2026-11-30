import AsyncStorage from "@react-native-async-storage/async-storage";
export type MillProfile = {
  name: string;
  ratio: string;
  screw: string;
  unit: "mm" | "tpi";
  gears: string;
  plates: string;
};
const KEY = "maomec:helical:machines";
export async function loadMillProfiles(): Promise<MillProfile[]> {
  const data: unknown = JSON.parse((await AsyncStorage.getItem(KEY)) ?? "[]");
  if (!Array.isArray(data)) return [];
  return data.filter(
    (p): p is MillProfile =>
      p &&
      typeof p.name === "string" &&
      typeof p.ratio === "string" &&
      typeof p.screw === "string" &&
      typeof p.gears === "string" &&
      typeof p.plates === "string" &&
      ["mm", "tpi"].includes(p.unit),
  );
}
export async function storeMillProfile(profile: MillProfile) {
  const previous = await loadMillProfiles();
  const next = [
    profile,
    ...previous.filter((p) => p.name !== profile.name),
  ].slice(0, 10);
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  return next;
}
