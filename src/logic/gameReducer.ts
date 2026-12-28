import {isKnown, checkIfNeighbors} from "@skedwards88/word_logic";
import {gameInit, type GameState} from "./gameInit";
import {trie} from "./trie";

export type GameReducerPayload =
  | {
      action: "newGame";
      gridSize?: number;
      minWordLength?: number;
      easyMode?: boolean;
    }
  | {
      action: "startWord";
      letterIndex: number;
    }
  | {
      action: "addLetter";
      letterIndex: number;
    }
  | {
      action: "removeLetter";
      letterIndex: number;
    }
  | {
      action: "endWord";
    };

export function gameReducer(
  currentGameState: GameState,
  payload: GameReducerPayload,
): GameState {
  switch (payload.action) {
    case "newGame": {
      return gameInit({
        gridSize:
          payload.gridSize ?? Math.sqrt(currentGameState.letters.length),
        minWordLength: payload.minWordLength ?? currentGameState.minWordLength,
        easyMode: payload.easyMode ?? currentGameState.easyMode,
        useSaved: false,
      });
    }
    case "startWord": {
      return {
        ...currentGameState,
        wordInProgress: true,
        playedIndexes: [payload.letterIndex],
      };
    }
    case "addLetter": {
      if (!currentGameState.wordInProgress) {
        return currentGameState;
      }
      // Don't add the letter if it isn't neighboring the current sequence
      const isNeighboring = checkIfNeighbors({
        indexA: currentGameState.playedIndexes.at(-1),
        indexB: payload.letterIndex,
        numColumns: Math.sqrt(currentGameState.letters.length),
        numRows: Math.sqrt(currentGameState.letters.length),
      });
      if (!isNeighboring) {
        return currentGameState;
      }

      const newPlayedIndexes = [
        ...currentGameState.playedIndexes,
        payload.letterIndex,
      ];

      return {
        ...currentGameState,
        playedIndexes: newPlayedIndexes,
        result: "",
      };
    }
    case "removeLetter": {
      if (!currentGameState.wordInProgress) {
        return currentGameState;
      }
      // Don't remove a letter if the player didn't go back to the letter before the last letter
      let newPlayedIndexes = [...currentGameState.playedIndexes];
      const lastIndexPlayed = newPlayedIndexes.at(-2);
      if (lastIndexPlayed !== payload.letterIndex) {
        return currentGameState;
      }

      newPlayedIndexes = currentGameState.playedIndexes.slice(
        0,
        newPlayedIndexes.length - 1,
      );

      return {
        ...currentGameState,
        playedIndexes: newPlayedIndexes,
      };
    }
    case "endWord": {
      // Since we end the word on board up or on app up (in case the user swipes off the board), we can end up calling this case twice.
      // Return early if we no longer have a word in progress.
      if (!currentGameState.wordInProgress) {
        return currentGameState;
      }

      const newWord = currentGameState.playedIndexes
        .map((index) => currentGameState.letters[index])
        .join("")
        .toUpperCase();

      // if the word is below the min length, don't add the word
      if (newWord.length < currentGameState.minWordLength) {
        return {
          ...currentGameState,
          wordInProgress: false,
          playedIndexes: [],
          result: currentGameState.playedIndexes.length <= 1 ? "" : "Too short",
        };
      }

      // if we already have the word, don't add the word
      if (currentGameState.foundWords.includes(newWord)) {
        return {
          ...currentGameState,
          wordInProgress: false,
          playedIndexes: [],
          result: "Already found",
        };
      }

      // check if word is a real word
      const {isWord, isEasy} = isKnown(newWord, trie);
      if (!isWord) {
        return {
          ...currentGameState,
          wordInProgress: false,
          playedIndexes: [],
          result: "Unknown word",
          // store the word in the state so we can log it in the analytics to see if the dictionary should be updated
          lastInvalidWord: newWord.length >= 3 ? newWord : null,
        };
      }

      // If playing in easy mode
      // and the word isn't in the easy word list,
      // consider it a bonus
      const newBonusWordCount =
        !isEasy && currentGameState.easyMode
          ? currentGameState.bonusWordCount + 1
          : currentGameState.bonusWordCount;

      const newFoundWords = [...currentGameState.foundWords, newWord];
      return {
        ...currentGameState,
        foundWords: newFoundWords,
        wordInProgress: false,
        playedIndexes: [],
        bonusWordCount: newBonusWordCount,
      };
    }
    default: {
      const unknownAction: never = payload;
      console.warn(
        `unknown action: ${(unknownAction as {action: string}).action}`,
      );
      return currentGameState;
    }
  }
}
