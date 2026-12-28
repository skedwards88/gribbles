import type {Validators} from "@skedwards88/shared-components/src/logic/validators";
import {
  isBoolean,
  isNonNegativeInteger,
  validateObject,
} from "@skedwards88/shared-components/src/logic/validators";
import type {TimerState} from "./timerInit";

const timerValidators: Validators<TimerState> = {
  remainingTime: isNonNegativeInteger,
  isRunning: isBoolean,
  gameLength: isNonNegativeInteger,
  bonusTime: isNonNegativeInteger,
};

export function isTimer(input: unknown): input is TimerState {
  return validateObject(input, timerValidators);
}

export function guardTimer(input: unknown): TimerState | undefined {
  return isTimer(input) ? input : undefined;
}
