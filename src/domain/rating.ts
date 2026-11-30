export const RATING_USES = 5;
export const RATING_DELAY = 7 * 24 * 60 * 60 * 1000;

export type RatingState = {
  uses: number;
  nextPromptUse: number;
  nextPromptAt: number;
  disabled: boolean;
};

export const initialRatingState = (): RatingState => ({
  uses: 0,
  nextPromptUse: RATING_USES,
  nextPromptAt: 0,
  disabled: false,
});

export function isRatingDue(state: RatingState, now: number): boolean {
  return (
    !state.disabled &&
    state.uses >= state.nextPromptUse &&
    now >= state.nextPromptAt
  );
}

export function postponeRating(state: RatingState, now: number): RatingState {
  return {
    ...state,
    nextPromptUse: state.uses + RATING_USES,
    nextPromptAt: now + RATING_DELAY,
  };
}

export function ratingStoreLinks(
  platform: string,
  packageName: string,
  iosAppId: string,
): string[] {
  if (platform === "android") {
    const id = encodeURIComponent(packageName);
    return [
      `market://details?id=${id}&showAllReviews=true`,
      `https://play.google.com/store/apps/details?id=${id}&showAllReviews=true`,
    ];
  }
  if (platform === "ios" && /^\d+$/.test(iosAppId)) {
    return [`https://apps.apple.com/app/id${iosAppId}?action=write-review`];
  }
  return [];
}
