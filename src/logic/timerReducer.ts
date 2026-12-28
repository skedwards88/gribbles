import {timerInit, type TimerState} from "./timerInit";

export type TimerReducerPayload =
  | {
      action: "decrement";
    }
  | {
      action: "increment";
    }
  | {
      action: "reset";
      gameLength?: number;
      bonusTime?: number;
    }
  | {
      action: "play";
    }
  | {
      action: "pause";
    };

export function timerReducer(
  currentTimerState: TimerState,
  payload: TimerReducerPayload,
): TimerState {
  switch (payload.action) {
    case "decrement": {
      const newRemainingTime = currentTimerState.remainingTime - 1;

      return {
        ...currentTimerState,
        remainingTime: newRemainingTime,
        isRunning: newRemainingTime > 0 ? currentTimerState.isRunning : false,
      };
    }
    case "increment": {
      const newRemainingTime =
        currentTimerState.remainingTime + currentTimerState.bonusTime;

      return {
        ...currentTimerState,
        remainingTime: newRemainingTime,
        isRunning: newRemainingTime > 0 ? currentTimerState.isRunning : false,
      };
    }
    case "reset": {
      return timerInit({...payload, useSaved: false});
    }
    case "play": {
      return {...currentTimerState, isRunning: true};
    }
    case "pause": {
      return {...currentTimerState, isRunning: false};
    }
    default: {
      const unknownAction: never = payload;
      console.warn(
        `unknown action: ${(unknownAction as {action: string}).action}`,
      );
      return currentTimerState;
    }
  }
}
