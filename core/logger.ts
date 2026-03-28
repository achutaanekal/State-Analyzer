// core = low-level event storage with no React or UI knowledge
export type Event = {
  id: number;
  type: string;
  name: string;
  prev?: any;
  next?: any;
  timestamp: number;
  sourceEventId?: number;
};

type EventInput = Omit<Event, "id" | "timestamp"> & {
  timestamp?: number;
};

export function createLogger() {
  const events: Event[] = [];
  let nextId = 1;

  return {
    log(event: EventInput) {
      const entry: Event = {
        ...event,
        id: nextId++,
        timestamp: event.timestamp ?? Date.now(),
      };

      events.push(entry);
      return entry;
    },
    getEvents() {
      return [...events];
    },
  };
}
