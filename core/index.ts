// core = framework-agnostic event engine and public product API
import { createLogger } from "./logger";

export const visualizer = createLogger();

type VisualizerMetadata = {
  appName: string;
};

const listeners = new Set<() => void>();
let pendingRenderSourceEventId: number | undefined;
let pendingSourceClearTimeout: ReturnType<typeof setTimeout> | undefined;
let visualizerVersion = 0;
let visualizerMetadata: VisualizerMetadata | null = null;

function notifyVisualizerUpdated() {
  visualizerVersion += 1;
  listeners.forEach((listener) => listener());
}

function schedulePendingSourceClear() {
  if (pendingSourceClearTimeout) {
    clearTimeout(pendingSourceClearTimeout);
  }

  // A state change should only influence renders from the current update turn.
  pendingSourceClearTimeout = setTimeout(() => {
    pendingRenderSourceEventId = undefined;
    pendingSourceClearTimeout = undefined;
  }, 0);
}

export function getPendingRenderSourceEventId() {
  return pendingRenderSourceEventId;
}

export function getVisualizerVersion() {
  return visualizerVersion;
}

export function subscribeToVisualizer(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function initVisualizer(metadata: VisualizerMetadata) {
  visualizerMetadata = metadata;
  console.log(`State Visualizer initialized for ${metadata.appName}`);
}

export function trackStateChange(name: string, prev: any, next: any) {
  const entry = visualizer.log({
    type: "state_change",
    name,
    prev,
    next,
  });

  pendingRenderSourceEventId = entry.id;
  schedulePendingSourceClear();
  console.log("[STATE_LOGGER]", entry);
  notifyVisualizerUpdated();
  return entry;
}

export function trackRender(componentName: string, sourceEventId?: number) {
  const entry = visualizer.log({
    type: "render",
    name: componentName,
    sourceEventId: sourceEventId ?? pendingRenderSourceEventId,
  });

  console.log("[STATE_LOGGER]", entry);
  notifyVisualizerUpdated();
  return entry;
}
