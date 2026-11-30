import {
  initialRatingState,
  isRatingDue,
  postponeRating,
  RATING_DELAY,
  ratingStoreLinks,
} from "../domain/rating";

describe("rating reminders", () => {
  const now = 1_800_000_000_000;
  test("waits for five successful uses", () => {
    expect(isRatingDue({ ...initialRatingState(), uses: 4 }, now)).toBe(false);
    expect(isRatingDue({ ...initialRatingState(), uses: 5 }, now)).toBe(true);
  });
  test("requires both seven days and five more uses after a reminder", () => {
    const later = postponeRating({ ...initialRatingState(), uses: 5 }, now);
    expect(isRatingDue({ ...later, uses: 10 }, now + RATING_DELAY - 1)).toBe(
      false,
    );
    expect(isRatingDue({ ...later, uses: 9 }, now + RATING_DELAY)).toBe(false);
    expect(isRatingDue({ ...later, uses: 10 }, now + RATING_DELAY)).toBe(true);
  });
  test("never prompts again after opting out or opening the store", () => {
    expect(
      isRatingDue({ ...initialRatingState(), uses: 100, disabled: true }, now),
    ).toBe(false);
  });
  test.each(["com.maomec.app", "com.maomec.pro"])(
    "opens the correct Android listing for %s",
    (id) => {
      const links = ratingStoreLinks("android", id, "");
      expect(links).toEqual([
        `market://details?id=${id}&showAllReviews=true`,
        `https://play.google.com/store/apps/details?id=${id}&showAllReviews=true`,
      ]);
    },
  );
  test("does not offer a store link on web or without the iOS App Store ID", () => {
    expect(ratingStoreLinks("web", "com.maomec.app", "123")).toEqual([]);
    expect(ratingStoreLinks("ios", "com.maomec.app", "")).toEqual([]);
    expect(ratingStoreLinks("ios", "com.maomec.app", "invalid")).toEqual([]);
    expect(ratingStoreLinks("ios", "com.maomec.app", "123")).toEqual([
      "https://apps.apple.com/app/id123?action=write-review",
    ]);
  });
});
