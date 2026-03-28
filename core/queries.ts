import type { Event as VisualizerEvent } from "./logger";

export type PropagationStep = {
  event: VisualizerEvent;
  depth: number;
};

export function getEventsUpTo(events: VisualizerEvent[], timestamp: number) {
  return events.filter((event) => event.timestamp <= timestamp);
}

export function getEventById(events: VisualizerEvent[], id: number) {
  return events.find((event) => event.id === id);
}

export function getLatestMatchingEvent(
  events: VisualizerEvent[],
  matcher: (event: VisualizerEvent) => boolean,
) {
  for (let index = events.length - 1; index >= 0; index -= 1) {
    const event = events[index];

    if (matcher(event)) {
      return event;
    }
  }

  return undefined;
}

export function getPropagationChain(
  events: VisualizerEvent[],
  rootEventId: number,
  maxDepth = 3,
) {
  const rootEvent = getEventById(events, rootEventId);

  if (!rootEvent) {
    return [];
  }

  const steps: PropagationStep[] = [{ event: rootEvent, depth: 0 }];

  const walk = (parentId: number, depth: number) => {
    if (depth >= maxDepth) {
      return;
    }

    const children = events.filter((event) => event.sourceEventId === parentId);

    for (const child of children) {
      steps.push({ event: child, depth: depth + 1 });
      walk(child.id, depth + 1);
    }
  };

  walk(rootEvent.id, 0);
  return steps;
}

export function getLatestRenderForComponent(
  events: VisualizerEvent[],
  componentName: string,
) {
  return getLatestMatchingEvent(
    events,
    (event) => event.type === "render" && event.name === componentName,
  );
}

export function getEventLineage(
  events: VisualizerEvent[],
  eventId: number,
  maxDepth = 3,
) {
  const chain: VisualizerEvent[] = [];
  let currentEvent = getEventById(events, eventId);
  let depth = 0;

  while (currentEvent && depth < maxDepth) {
    chain.unshift(currentEvent);

    if (typeof currentEvent.sourceEventId !== "number") {
      break;
    }

    currentEvent = getEventById(events, currentEvent.sourceEventId);
    depth += 1;
  }

  return chain;
}
