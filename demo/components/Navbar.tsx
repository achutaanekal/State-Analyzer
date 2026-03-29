import { useRenderTracker } from "../../adapters/react/useRenderTracker";

type NavbarProps = {
  cartItemCount: number;
};

export default function Navbar({ cartItemCount }: NavbarProps) {
  useRenderTracker("Navbar");

  return (
    <header className="surface-card navbar">
      <div>
        <p className="eyebrow">State Visualizer</p>
        <h1>Developer event console</h1>
        <p className="navbar-copy">
          A small commerce demo wired into a timeline, graph, and replayable event
          log.
        </p>
      </div>
      <div className="status-cluster">
        <div className="status-pill">
          <span className="status-dot" />
          Live tracking
        </div>
        <div className="status-pill">Cart items {cartItemCount}</div>
      </div>
    </header>
  );
}
