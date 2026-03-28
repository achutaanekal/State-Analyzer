// visualizer = UI that reads event data and derives views from it
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  getVisualizerVersion,
  subscribeToVisualizer,
  visualizer,
} from "../core";
import {
  getEventById,
  getEventLineage,
  getLatestRenderForComponent,
  getPropagationChain,
} from "../core/queries";
import { simulateStateFromEvents } from "../core/simulation";
import StateGraph from "./StateGraph";
import {
  formatLoggedValue,
  getAffectedNodeIds,
  getEventDisplayName,
} from "./utils";

export default function StateVisualizerPanel() {
  const [selectedEventIndex, setSelectedEventIndex] = useState(0);
  const [isFollowingLatest, setIsFollowingLatest] = useState(true);
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
  const [inspectedComponentName, setInspectedComponentName] = useState<string | null>(
    null,
  );

  useSyncExternalStore(
    subscribeToVisualizer,
    getVisualizerVersion,
    getVisualizerVersion,
  );

  const loggedEvents = visualizer.getEvents();

  // Everything below is derived from the event stream, not demo app state.
  useEffect(() => {
    if (isFollowingLatest) {
      setSelectedEventIndex(Math.max(loggedEvents.length - 1, 0));
    }
  }, [isFollowingLatest, loggedEvents.length]);

  const latestEventIndex = Math.max(loggedEvents.length - 1, 0);
  const replayedEvents = loggedEvents.slice(0, selectedEventIndex + 1);
  const reverseTimelineEvents = [...replayedEvents].reverse();
  const simulatedState = simulateStateFromEvents(replayedEvents);
  const selectedEvent =
    selectedEventId === null ? undefined : getEventById(replayedEvents, selectedEventId);
  const propagationSteps = selectedEvent
    ? getPropagationChain(replayedEvents, selectedEvent.id, 3)
    : [];
  const affectedNodeIds = getAffectedNodeIds(propagationSteps);
  const inspectedRenderEvent = inspectedComponentName
    ? getLatestRenderForComponent(replayedEvents, inspectedComponentName)
    : undefined;
  const inspectionChain = inspectedRenderEvent
    ? getEventLineage(replayedEvents, inspectedRenderEvent.id, 3)
    : [];
  const linkedStateChange = inspectionChain.find(
    (event) => event.type === "state_change",
  );

  useEffect(() => {
    if (replayedEvents.length === 0) {
      setSelectedEventId(null);
      return;
    }

    const latestVisibleEventId = replayedEvents[replayedEvents.length - 1].id;
    const selectedEventStillVisible =
      selectedEventId !== null &&
      replayedEvents.some((event) => event.id === selectedEventId);

    if (!selectedEventStillVisible) {
      setSelectedEventId(latestVisibleEventId);
    }
  }, [selectedEventId, replayedEvents]);

  const handleReplayIndexChange = (value: number) => {
    setSelectedEventIndex(value);
    setIsFollowingLatest(value === latestEventIndex);
  };

  const inspectionExplanation = !inspectedComponentName
    ? "Click a component node to inspect why it rendered."
    : linkedStateChange
      ? `${inspectedComponentName} re-rendered because ${linkedStateChange.name} changed from ${formatLoggedValue(linkedStateChange.prev)} to ${formatLoggedValue(linkedStateChange.next)}.`
      : inspectedRenderEvent
        ? `${inspectedComponentName} re-rendered, but there is no tracked state change linked to that render in the visible history.`
        : `No render event found for ${inspectedComponentName} in the visible history.`;

  return (
    <aside
      style={{
        position: "fixed",
        top: 0,
        right: 0,
        width: 420,
        height: "100vh",
        overflowY: "auto",
        padding: 16,
        borderLeft: "1px solid #ccc",
        background: "#fff",
        boxSizing: "border-box",
      }}
    >
      <h2>State Visualizer Panel</h2>
      <p style={{ marginTop: 0 }}>
        Inspect the event log, replay history, and trace render causes.
      </p>
      <h3>System Graph</h3>
      <div style={{ height: 280, marginBottom: 16, border: "1px solid #ccc" }}>
        <StateGraph
          events={replayedEvents}
          selectedEvent={selectedEvent}
          affectedNodeIds={affectedNodeIds}
          inspectedComponentName={inspectedComponentName}
          onComponentClick={setInspectedComponentName}
        />
      </div>
      <label style={{ display: "block", marginBottom: 8 }}>
        Replay Position: {replayedEvents.length}/{loggedEvents.length || 0}
      </label>
      <input
        type="range"
        min="0"
        max={latestEventIndex}
        value={Math.min(selectedEventIndex, latestEventIndex)}
        onChange={(event) => handleReplayIndexChange(Number(event.target.value))}
        disabled={loggedEvents.length === 0}
        style={{ width: "100%", marginBottom: 16 }}
      />
      <p style={{ marginTop: 0 }}>
        Scrubbing changes the visualizer only. The live React app is not replayed.
      </p>
      <h3>Simulated State Snapshot</h3>
      {Object.keys(simulatedState).length === 0 ? (
        <p>No state changes yet.</p>
      ) : (
        <ul>
          {Object.entries(simulatedState).map(([stateName, value]) => (
            <li key={stateName}>
              <div>State: {stateName}</div>
              <pre style={{ whiteSpace: "pre-wrap", margin: 0 }}>
                {JSON.stringify(value, null, 2)}
              </pre>
            </li>
          ))}
        </ul>
      )}
      <h3>Component Inspection</h3>
      <p>{inspectionExplanation}</p>
      {inspectionChain.length > 0 && (
        <ul>
          {inspectionChain.map((event) => (
            <li key={event.id}>
              <div>Type: {event.type}</div>
              <div>Target: {getEventDisplayName(event)}</div>
              <div>Event #{event.id}</div>
            </li>
          ))}
        </ul>
      )}
      <h3>Propagation Chain</h3>
      {propagationSteps.length === 0 ? (
        <p>Select an event to inspect propagation.</p>
      ) : (
        <ul>
          {propagationSteps.map((step) => (
            <li key={step.event.id} style={{ marginLeft: step.depth * 12 }}>
              <div>
                {step.depth === 0 ? "Selected Event" : "Propagation Step"}: {step.event.type}
              </div>
              <div>Target: {getEventDisplayName(step.event)}</div>
              <div>Event #{step.event.id}</div>
            </li>
          ))}
        </ul>
      )}
      <h3>Event Timeline</h3>
      <p>Latest replayed events first. Click one to inspect propagation.</p>
      <ul>
        {reverseTimelineEvents.map((event) => (
          <li
            key={event.id}
            onClick={() => setSelectedEventId(event.id)}
            style={{
              cursor: "pointer",
              padding: 8,
              marginBottom: 8,
              border:
                event.id === selectedEventId
                  ? "2px solid #0d6efd"
                  : "1px solid #ccc",
            }}
          >
            <div>Type: {event.type}</div>
            <div>Target: {getEventDisplayName(event)}</div>
            <div>Time: {new Date(event.timestamp).toLocaleTimeString()}</div>
          </li>
        ))}
      </ul>
    </aside>
  );
}
