// adapters = thin framework bindings over the core API
import { useEffect } from "react";
import { getPendingRenderSourceEventId, trackRender } from "../../core";

export function useRenderTracker(componentName: string) {
  const sourceEventId = getPendingRenderSourceEventId();

  useEffect(() => {
    trackRender(componentName, sourceEventId);
  });
}
