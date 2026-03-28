# State Visualizer

A small developer tool for React apps that records state changes and renders, then visualizes how updates move through the system over time.

## What It Does

- tracks `state_change` events from wrapped `useState`
- tracks component `render` events
- stores events in a global in-memory logger
- shows a timeline, graph view, replay slider, propagation chain, and component inspection

## How It Works

- `core/` owns the event engine, queries, and replay simulation
- `adapters/react/` binds React renders and state updates into the core API
- `components/` renders the visualizer panel, graph, and event inspection UI
- `demo/` contains the sample cart app used to exercise the system
- replay is visualization-only: the tool reconstructs state from logged `nextValue` snapshots and never rewinds the real React app

## Limitations

- causality is best-effort and based on the latest tracked state change
- replay only works for tracked state updates that log full `nextValue`
- the graph layout is hardcoded for this demo app
- development mode may show extra render events because of React `StrictMode`

## Run

```bash
npm install
npm run dev
```
