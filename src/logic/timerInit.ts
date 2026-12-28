import {getFromStorage} from "@skedwards88/shared-components/src/logic/safeStorage";
import {guardTimer} from "./timerValidator";

export type TimerState = {
  remainingTime: number;
  isRunning: boolean;
  gameLength: number;
  bonusTime: number;
};

export function timerInit({
  gameLength,
  bonusTime,
  useSaved = true,
}: {
  gameLength?: number;
  bonusTime?: number;
  useSaved?: boolean;
}): TimerState {
  const savedTimerState = getFromStorage("gribblesTimerState", guardTimer);

  if (
    useSaved &&
    savedTimerState &&
    savedTimerState.bonusTime >= 0 &&
    savedTimerState.remainingTime > 0
  ) {
    return {...savedTimerState, isRunning: false};
  }

  // use the specified settings, otherwise check local storage, otherwise use default
  const resolvedGameLength = gameLength ?? savedTimerState?.gameLength ?? 60;

  const resolvedBonusTime = bonusTime ?? savedTimerState?.bonusTime ?? 5;

  return {
    remainingTime: resolvedGameLength,
    isRunning: false,
    gameLength: resolvedGameLength,
    bonusTime: resolvedBonusTime,
  };
}
