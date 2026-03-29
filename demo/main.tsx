// demo = example product entrypoint for the cart app
import React from "react";
import ReactDOM from "react-dom/client";
import "@xyflow/react/dist/style.css";
import { initVisualizer } from "../core";
import App from "./App";
import "./styles.css";

initVisualizer({ appName: "State Visualizer Demo" });

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
