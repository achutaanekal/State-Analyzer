import type { Event as VisualizerEvent } from "../core/logger";
import type { PropagationStep } from "../core/queries";

export function getEventDisplayName(event: VisualizerEvent) {
  return event.name;
}

export function formatEventTypeLabel(type: string) {
  const humanizedType = type.replace(/_/g, " ");
  return humanizedType.charAt(0).toUpperCase() + humanizedType.slice(1);
}

export function formatLoggedValue(value: unknown) {
  const formatted = JSON.stringify(value);
  return formatted ?? String(value);
}

export function getEventNodeId(event: VisualizerEvent) {
  return event.name || null;
}

export function getAffectedNodeIds(steps: PropagationStep[]) {
  return [
    ...new Set(
      steps
        .map((step) => getEventNodeId(step.event))
        .filter((nodeId): nodeId is string => nodeId !== null),
    ),
  ];
}
