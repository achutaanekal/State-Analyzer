// visualizer = UI-only graph for showing event effects over time
import { useEffect, useMemo, useState } from "react";
import { Background, ReactFlow, type Edge, type Node } from "@xyflow/react";
import type { Event as VisualizerEvent } from "../core/logger";
import { getEventById, getLatestMatchingEvent } from "../core/queries";
import { getEventNodeId } from "./utils";

type StateGraphProps = {
  events: VisualizerEvent[];
  selectedEvent?: VisualizerEvent;
  affectedNodeIds?: string[];
  inspectedComponentName?: string | null;
  onComponentClick?: (componentName: string) => void;
};

export default function StateGraph({
  events,
  selectedEvent,
  affectedNodeIds = [],
  inspectedComponentName,
  onComponentClick,
}: StateGraphProps) {
  const [animatedStateNodeId, setAnimatedStateNodeId] = useState<string | null>(null);
  const [animatedComponentNodeId, setAnimatedComponentNodeId] = useState<string | null>(
    null,
  );

  const latestStateChange = getLatestMatchingEvent(
    events,
    (event) => event.type === "state_change",
  );
  const latestRender = getLatestMatchingEvent(
    events,
    (event) => event.type === "render",
  );
  const { graphNodes, graphEdges, componentNodeIds } = useMemo(() => {
    const stateNames: string[] = [];
    const componentNames: string[] = [];
    const edgeIds = new Set<string>();
    const seenStateNames = new Set<string>();
    const seenComponentNames = new Set<string>();
    const edges: Edge[] = [];

    for (const event of events) {
      if (event.type === "state_change" && !seenStateNames.has(event.name)) {
        seenStateNames.add(event.name);
        stateNames.push(event.name);
      }

      if (event.type === "render" && !seenComponentNames.has(event.name)) {
        seenComponentNames.add(event.name);
        componentNames.push(event.name);
      }

      if (event.type !== "render" || typeof event.sourceEventId !== "number") {
        continue;
      }

      const sourceEvent = getEventById(events, event.sourceEventId);

      if (sourceEvent?.type !== "state_change") {
        continue;
      }

      const edgeId = `${sourceEvent.name}->${event.name}`;

      if (!edgeIds.has(edgeId)) {
        edgeIds.add(edgeId);
        edges.push({
          id: edgeId,
          source: sourceEvent.name,
          target: event.name,
          animated: true,
          style: {
            stroke: "#6d7f6f",
            strokeWidth: 1.5,
          },
        });
      }
    }

    const rowSpacing = 90;
    const stateNodes: Node[] = stateNames.map((name, index) => ({
      id: name,
      position: { x: 20, y: 40 + index * rowSpacing },
      data: { label: `State: ${name}` },
    }));
    const componentNodes: Node[] = componentNames.map((name, index) => ({
      id: name,
      position: { x: 260, y: 40 + index * rowSpacing },
      data: { label: `Component: ${name}` },
    }));

    return {
      graphNodes: [...stateNodes, ...componentNodes],
      graphEdges: edges,
      componentNodeIds: new Set(componentNames),
    };
  }, [events]);
  const currentStateNodeId = latestStateChange?.name ?? null;
  const currentComponentNodeId = latestRender?.name ?? null;
  const selectedNodeId = selectedEvent ? getEventNodeId(selectedEvent) : null;

  useEffect(() => {
    if (!latestStateChange) return;

    setAnimatedStateNodeId(latestStateChange.name);
    const timeoutId = window.setTimeout(() => setAnimatedStateNodeId(null), 700);
    return () => window.clearTimeout(timeoutId);
  }, [latestStateChange?.id, latestStateChange?.name]);

  useEffect(() => {
    if (!latestRender) return;

    setAnimatedComponentNodeId(latestRender.name);
    const timeoutId = window.setTimeout(() => setAnimatedComponentNodeId(null), 700);
    return () => window.clearTimeout(timeoutId);
  }, [latestRender?.id, latestRender?.name]);

  const nodes = useMemo(
    () =>
      graphNodes.map((node) => {
        const isInspectedComponent = node.id === inspectedComponentName;
        const isSelected = node.id === selectedNodeId;
        const isAffected = affectedNodeIds.includes(String(node.id));
        const isCurrentState = node.id === currentStateNodeId;
        const isCurrentComponent = node.id === currentComponentNodeId;
        const isAnimating =
          node.id === animatedStateNodeId || node.id === animatedComponentNodeId;
        const background = isInspectedComponent
          ? "#f6dcc8"
          : isSelected
            ? "#f6d691"
            : isAffected
              ? "#d8ebe1"
              : isCurrentState
                ? "#f7e4b2"
                : isCurrentComponent
                  ? "#dcebe2"
                  : "#fcf8f2";

        return {
          ...node,
          style: {
            border: isInspectedComponent
              ? "2px solid #c8734f"
              : isSelected
                ? "2px solid #be8b2d"
                : "1px solid rgba(73, 86, 74, 0.2)",
            borderRadius: 18,
            padding: 10,
            background,
            boxShadow: isAnimating
              ? "0 0 0 6px rgba(50, 97, 93, 0.14)"
              : isAffected
                ? "0 14px 30px rgba(61, 95, 87, 0.12)"
                : "0 10px 24px rgba(32, 35, 33, 0.08)",
            color: "#243028",
            transition:
              "background-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease",
            transform: isAnimating ? "translateY(-2px)" : "translateY(0)",
          },
        };
      }),
    [
      animatedComponentNodeId,
      animatedStateNodeId,
      affectedNodeIds,
      currentComponentNodeId,
      currentStateNodeId,
      graphNodes,
      inspectedComponentName,
      selectedNodeId,
    ],
  );

  return (
    <ReactFlow
      className="state-graph"
      nodes={nodes}
      edges={graphEdges}
      fitView
      fitViewOptions={{ padding: 0.18 }}
      nodesDraggable={false}
      nodesConnectable={false}
      elementsSelectable={false}
      panOnDrag={false}
      zoomOnScroll={false}
      zoomOnPinch={false}
      zoomOnDoubleClick={false}
      ariaLabelConfig={{ "node.a11yDescription.default": "Visualizer node" }}
      onNodeClick={(_, node) => {
        const componentName = String(node.id);

        if (componentNodeIds.has(componentName)) {
          onComponentClick?.(componentName);
        }
      }}
    >
      <Background color="#d8ddd7" gap={18} size={1.2} />
    </ReactFlow>
  );
}
