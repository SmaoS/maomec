// Native advertising components cannot be bundled by React Native Web.
export type { GoogleMobileAdsModule } from "./adService";
export async function loadGoogleMobileAds(): Promise<null> {
  return null;
}
export async function initializeAds(): Promise<boolean> {
  return false;
}
