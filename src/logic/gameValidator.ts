import type {Validators} from "@skedwards88/shared-components/src/logic/validators";
import {
  isArrayOf,
  isBoolean,
  isNonNegativeInteger,
  isString,
  validateObject,
} from "@skedwards88/shared-components/src/logic/validators";
import type {GameState} from "./gameInit";
import {isLetterQu} from "@skedwards88/word_logic";

const gameValidators: Validators<GameState> = {
  result: isString,
  seed: isString,
  easyMode: isBoolean,
  wordInProgress: isBoolean,
  bonusWordCount: isNonNegativeInteger,
  minWordLength: isNonNegativeInteger,
  foundWords: (input) => isArrayOf(input, isString, true),
  allWords: (input) => isArrayOf(input, isString, false),
  letters: (input) => isArrayOf(input, isLetterQu, false),
  playedIndexes: (input) => isArrayOf(input, isNonNegativeInteger, true),
  lastInvalidWord: (input): input is string | null =>
    input === null || typeof input === "string",
};

export function isGame(input: unknown): input is GameState {
  return validateObject(input, gameValidators);
}

export function guardGame(input: unknown): GameState | undefined {
  return isGame(input) ? input : undefined;
}
