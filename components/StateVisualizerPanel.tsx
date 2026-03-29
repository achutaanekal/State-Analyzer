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
  formatEventTypeLabel,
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
    <aside className="surface-card visualizer-panel">
      <div className="panel-stack">
        <section className="panel-section panel-intro">
          <p className="eyebrow">Event-driven debugging</p>
          <h2>State visualizer</h2>
          <p className="panel-copy">
            Read the system as a stream of events: what changed, what rendered, and
            how that propagated through the UI.
          </p>
        </section>

        <section className="panel-section">
          <div className="section-head section-head--compact">
            <div>
              <p className="section-kicker">Map</p>
              <h3>System graph</h3>
            </div>
            <div className="status-pill">Click a component to inspect it</div>
          </div>
          <div className="graph-frame">
            <StateGraph
              events={replayedEvents}
              selectedEvent={selectedEvent}
              affectedNodeIds={affectedNodeIds}
              inspectedComponentName={inspectedComponentName}
              onComponentClick={setInspectedComponentName}
            />
          </div>
        </section>

        <section className="panel-section">
          <div className="section-head section-head--compact">
            <div>
              <p className="section-kicker">Replay</p>
              <h3>Timeline scrubber</h3>
            </div>
            <div className="status-pill">
              {replayedEvents.length}/{loggedEvents.length || 0} events
            </div>
          </div>
          <label className="slider-label" htmlFor="replay-slider">
            <span>Visible history</span>
            <span>{Math.min(selectedEventIndex, latestEventIndex) + 1} selected</span>
          </label>
          <input
            id="replay-slider"
            className="slider-range"
            type="range"
            min="0"
            max={latestEventIndex}
            value={Math.min(selectedEventIndex, latestEventIndex)}
            onChange={(event) => handleReplayIndexChange(Number(event.target.value))}
            disabled={loggedEvents.length === 0}
          />
          <p className="panel-note">
            Scrubbing changes the visualizer only. The live React app is not replayed.
          </p>
        </section>

        <div className="info-grid">
          <section className="panel-section">
            <div className="section-head section-head--compact">
              <div>
                <p className="section-kicker">Snapshot</p>
                <h3>Simulated state</h3>
              </div>
            </div>
            {Object.keys(simulatedState).length === 0 ? (
              <p className="empty-copy">No state changes yet.</p>
            ) : (
              <ul className="state-list">
                {Object.entries(simulatedState).map(([stateName, value]) => (
                  <li key={stateName} className="state-card">
                    <div className="state-card__label">{stateName}</div>
                    <pre>{JSON.stringify(value, null, 2)}</pre>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel-section">
            <div className="section-head section-head--compact">
              <div>
                <p className="section-kicker">Explain</p>
                <h3>Component inspection</h3>
              </div>
            </div>
            <p className="inspection-copy">{inspectionExplanation}</p>
            {inspectionChain.length > 0 && (
              <ul className="event-list event-list--compact">
                {inspectionChain.map((event) => (
                  <li key={event.id} className="event-card event-card--static">
                    <div className="event-card__top">
                      <span
                        className={
                          event.type === "state_change"
                            ? "event-badge event-badge--state"
                            : "event-badge event-badge--render"
                        }
                      >
                        {formatEventTypeLabel(event.type)}
                      </span>
                      <span className="event-meta">#{event.id}</span>
                    </div>
                    <div className="event-target">{getEventDisplayName(event)}</div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section className="panel-section">
          <div className="section-head section-head--compact">
            <div>
              <p className="section-kicker">Propagation</p>
              <h3>Chain of updates</h3>
            </div>
          </div>
          {propagationSteps.length === 0 ? (
            <p className="empty-copy">Select an event to inspect propagation.</p>
          ) : (
            <ul className="propagation-list">
              {propagationSteps.map((step) => (
                <li
                  key={step.event.id}
                  className="propagation-step"
                  style={{ marginLeft: step.depth * 14 }}
                >
                  <div className="event-card__top">
                    <span
                      className={
                        step.event.type === "state_change"
                          ? "event-badge event-badge--state"
                          : "event-badge event-badge--render"
                      }
                    >
                      {step.depth === 0
                        ? "Selected event"
                        : formatEventTypeLabel(step.event.type)}
                    </span>
                    <span className="event-meta">#{step.event.id}</span>
                  </div>
                  <div className="event-target">{getEventDisplayName(step.event)}</div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel-section">
          <div className="section-head section-head--compact">
            <div>
              <p className="section-kicker">History</p>
              <h3>Event timeline</h3>
            </div>
          </div>
          <p className="panel-note">
            Latest replayed events first. Click one to inspect its propagation.
          </p>
          <ul className="event-list">
            {reverseTimelineEvents.map((event) => (
              <li
                key={event.id}
                onClick={() => setSelectedEventId(event.id)}
                className={
                  event.id === selectedEventId
                    ? "event-card event-card--selected"
                    : "event-card"
                }
              >
                <div className="event-card__top">
                  <span
                    className={
                      event.type === "state_change"
                        ? "event-badge event-badge--state"
                        : "event-badge event-badge--render"
                    }
                  >
                    {formatEventTypeLabel(event.type)}
                  </span>
                  <span className="event-meta">#{event.id}</span>
                </div>
                <div className="event-target">{getEventDisplayName(event)}</div>
                <div className="event-meta">
                  {new Date(event.timestamp).toLocaleTimeString()}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </aside>
  );
}
