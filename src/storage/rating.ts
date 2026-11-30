import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  initialRatingState,
  isRatingDue,
  postponeRating,
  RatingState,
  RATING_USES,
} from "../domain/rating";

const KEY = "maomec:rating";
// Serialize updates so rapid saves cannot lose a use or overwrite an opt-out.
let pending: Promise<unknown> = Promise.resolve();

async function readState(): Promise<RatingState> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return initialRatingState();
  try {
    const value = JSON.parse(raw) as Partial<RatingState>;
    if (
      value &&
      Number.isSafeInteger(value.uses) &&
      value.uses! >= 0 &&
      Number.isSafeInteger(value.nextPromptUse) &&
      value.nextPromptUse! >= RATING_USES &&
      typeof value.nextPromptAt === "number" &&
      Number.isFinite(value.nextPromptAt) &&
      value.nextPromptAt >= 0 &&
      typeof value.disabled === "boolean"
    )
      return value as RatingState;
  } catch {
    /* Ignore malformed local data. */
  }
  return initialRatingState();
}

function update<T>(
  action: (state: RatingState) => { state: RatingState; result: T },
): Promise<T> {
  const operation = pending.then(async () => {
    const { state, result } = action(await readState());
    await AsyncStorage.setItem(KEY, JSON.stringify(state));
    return result;
  });
  pending = operation.catch(() => {});
  return operation;
}

export const recordRatingUse = () =>
  update((state) => ({
    state: { ...state, uses: state.uses + 1 },
    result: undefined,
  }));

// Reserve the next reminder before showing the dialog, even if the app closes.
export const claimRatingPrompt = (now = Date.now()) =>
  update((state) => {
    const due = isRatingDue(state, now);
    return { state: due ? postponeRating(state, now) : state, result: due };
  });

export const disableRatingPrompt = () =>
  update((state) => ({
    state: { ...state, disabled: true },
    result: undefined,
  }));
