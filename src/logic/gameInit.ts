import {letterPool} from "./letterPool";
import {shuffleArray, findAllWords} from "@skedwards88/word_logic";
import {trie} from "./trie";
import seedrandom from "seedrandom";
import {getRandomSeed} from "@skedwards88/shared-components/src/logic/getRandomSeed";
import type {LetterQu} from "@skedwards88/word_logic";
import {getFromStorage} from "@skedwards88/shared-components/src/logic/safeStorage";
import {guardTimer} from "./timerValidator";
import {guardGame} from "./gameValidator";

export type GameState = {
  foundWords: string[];
  bonusWordCount: number;
  minWordLength: number;
  letters: LetterQu[];
  playedIndexes: number[];
  result: string;
  allWords: string[];
  easyMode: boolean;
  wordInProgress: boolean;
  lastInvalidWord: string | null;
  seed: string;
};

function getLetters(
  gridSize: number,
  pseudoRandomGenerator: seedrandom.PRNG,
): LetterQu[] {
  // Given the distribution of letters in the word list
  // Choose n letters without substitution
  const shuffledLetters = shuffleArray(letterPool, pseudoRandomGenerator);
  const chosenLetters = shuffledLetters.slice(0, gridSize * gridSize);

  return chosenLetters;
}

function getPlayableLetters({
  gridSize,
  minWordLength,
  easyMode,
  seed,
}: {
  gridSize: number;
  minWordLength: number;
  easyMode: boolean;
  seed: string;
}): [LetterQu[], string[]] {
  // Create a new seedable random number generator
  const pseudoRandomGenerator = seed ? seedrandom(seed) : seedrandom();

  // Select letters and make sure that the computer can find at least
  // 50 words (standard mode) or 20 words (easy mode)
  // otherwise the player will not be able to find many words
  const minWords = easyMode ? 20 : 50;

  let foundPlayableLetters = false;
  let letters: LetterQu[] = [];
  let allWords: string[] = [];

  while (!foundPlayableLetters) {
    letters = getLetters(gridSize, pseudoRandomGenerator);

    allWords = findAllWords({
      letters,
      numColumns: Math.sqrt(letters.length),
      numRows: Math.sqrt(letters.length),
      minWordLength,
      easyMode,
      trie,
    });

    if (allWords.length > minWords) {
      foundPlayableLetters = true;
    }
  }

  return [letters, allWords];
}

export function gameInit({
  gridSize,
  minWordLength,
  easyMode,
  seed,
  useSaved = true,
}: {
  gridSize?: number;
  minWordLength?: number;
  easyMode?: boolean;
  seed?: string;
  useSaved?: boolean;
}): GameState {
  const savedGameState = getFromStorage("gribblesGameState", guardGame);

  const savedTimerState = getFromStorage("gribblesTimerState", guardTimer);

  if (
    useSaved &&
    savedGameState &&
    savedTimerState &&
    // time remains
    savedTimerState.remainingTime > 0 &&
    // the saved state matches the specific parameters if any were passed:
    (minWordLength == null || savedGameState.minWordLength === minWordLength) &&
    (gridSize == null ||
      Math.sqrt(savedGameState.letters.length) === gridSize) &&
    (easyMode == null || savedGameState.easyMode === easyMode) &&
    (seed == null || savedGameState.seed === seed)
  ) {
    return {
      ...savedGameState,
      playedIndexes: [],
      wordInProgress: false,
      lastInvalidWord: null,
      result: "",
    };
  }

  const resolvedSeed = seed ?? getRandomSeed();

  // use the specified settings, otherwise check local storage, otherwise use default
  const resolvedGridSize = ((): number => {
    if (gridSize != null) {
      return gridSize;
    }

    if (savedGameState) {
      return Math.sqrt(savedGameState.letters.length);
    }

    return 4;
  })();

  const resolvedMinWordLength =
    minWordLength ?? savedGameState?.minWordLength ?? 3;

  const resolvedEasyMode = easyMode ?? savedGameState?.easyMode ?? true;

  const [letters, allWords] = getPlayableLetters({
    gridSize: resolvedGridSize,
    minWordLength: resolvedMinWordLength,
    easyMode: resolvedEasyMode,
    seed: resolvedSeed,
  });

  return {
    foundWords: [],
    bonusWordCount: 0,
    minWordLength: resolvedMinWordLength,
    letters,
    playedIndexes: [],
    result: "",
    allWords,
    easyMode: resolvedEasyMode,
    seed: resolvedSeed,
    wordInProgress: false,
    lastInvalidWord: null,
  };
}
