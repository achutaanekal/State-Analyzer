import type { Event as VisualizerEvent } from "./logger";

export function simulateStateFromEvents(events: VisualizerEvent[]) {
  const stateValues: Record<string, unknown> = {};

  for (const event of events) {
    if (event.type === "state_change") {
      stateValues[event.name] = event.next;
    }
  }

  return stateValues;
}
