import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  claimRatingPrompt,
  disableRatingPrompt,
  recordRatingUse,
} from "../storage/rating";
import { RATING_DELAY } from "../domain/rating";

jest.mock("@react-native-async-storage/async-storage", () => ({
  __esModule: true,
  default: { getItem: jest.fn(), setItem: jest.fn() },
}));

describe("persisted rating choices", () => {
  let stored: string | null;
  beforeEach(() => {
    stored = null;
    jest.mocked(AsyncStorage.getItem).mockImplementation(async () => stored);
    jest
      .mocked(AsyncStorage.setItem)
      .mockImplementation(async (_key, value) => {
        stored = value;
      });
  });
  test("serializes rapid saves and reserves a prompt only once", async () => {
    await Promise.all(Array.from({ length: 5 }, () => recordRatingUse()));
    expect(await claimRatingPrompt(100)).toBe(true);
    expect(await claimRatingPrompt(100)).toBe(false);
    await Promise.all(Array.from({ length: 5 }, () => recordRatingUse()));
    expect(await claimRatingPrompt(100 + RATING_DELAY)).toBe(true);
  });
  test("keeps the opt-out across subsequent uses and reminders", async () => {
    await disableRatingPrompt();
    await Promise.all(Array.from({ length: 8 }, () => recordRatingUse()));
    expect(await claimRatingPrompt(Date.now())).toBe(false);
    expect(JSON.parse(stored!).disabled).toBe(true);
  });
  test("recovers from invalid local data and storage errors", async () => {
    stored = "broken json";
    expect(await claimRatingPrompt(100)).toBe(false);
    jest
      .mocked(AsyncStorage.setItem)
      .mockRejectedValueOnce(new Error("disk full"));
    await expect(recordRatingUse()).rejects.toThrow("disk full");
    await recordRatingUse();
    expect(JSON.parse(stored!).uses).toBe(1);
  });
});
