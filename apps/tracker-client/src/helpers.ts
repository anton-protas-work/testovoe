import { Track } from "@tracker/shared";
import { PublicTracker, TrackerStubInterface } from "./types";

type ThrottledFunction = {
  (): void;
  executeImmediately: () => void;
};

type ThrottleState = {
  timerId: number | null;
  lastExecuteTime: number;
};

export function throttle(fn: () => void, delayMs: number): ThrottledFunction {
  const state: ThrottleState = {
    timerId: null,
    lastExecuteTime: 0,
  };

  const execute = () => {
    state.lastExecuteTime = Date.now();
    fn();
  };

  const clearPendingTimer = () => {
    if (state.timerId !== null) {
      clearTimeout(state.timerId);
      state.timerId = null;
    }
  };

  const getElapsedTime = () => Date.now() - state.lastExecuteTime;

  const scheduleExecution = (delay: number) => {
    state.timerId = setTimeout(() => {
      state.timerId = null;
      execute();
    }, delay);
  };

  const throttled = () => {
    if (state.timerId !== null) {
      return;
    }

    scheduleExecution(Math.max(0, delayMs - getElapsedTime()));
  };

  throttled.executeImmediately = () => {
    clearPendingTimer();
    execute();
  };

  return throttled;
}

export function sendEvents(
  endpoint: string,
  events: Track[],
  keepalive: boolean = false
): Promise<Response> {
  return fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify(events),
    keepalive,
  });
}

export function isInitializedTracker(
  tracker: unknown
): tracker is PublicTracker {
  return (
    typeof tracker === "object" &&
    tracker !== null &&
    tracker.hasOwnProperty("isInitialized")
  );
}

export function isTrackerStub(
  tracker: unknown
): tracker is TrackerStubInterface {
  return (
    typeof tracker === "object" &&
    tracker !== null &&
    tracker.hasOwnProperty("commandQueue") &&
    tracker.hasOwnProperty("track")
  );
}
