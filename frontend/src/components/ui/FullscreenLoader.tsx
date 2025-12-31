export const FullscreenLoader: React.FC = () => (
  <div className="loader-overlay">
    <div className="stack-sm" style={{ alignItems: "center" }}>
      <span className="loader" />
      <p className="topbar__subtitle">Preparing your workspace…</p>
    </div>
  </div>
);

