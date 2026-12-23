import { useAuth } from "@clerk/react";
import { Navigate } from "react-router-dom";

function RouteSkeleton() {
  return (
    <main
      className="route-skeleton-page"
      aria-busy="true"
      aria-label="Loading page"
    >
      <div className="route-skeleton-nav">
        <span
          className="skeleton skeleton-pill"
          style={{ width: 120, height: 28 }}
        />
        <span
          className="skeleton skeleton-pill"
          style={{ width: 96, height: 32 }}
        />
      </div>

      <div className="route-skeleton-shell">
        <div className="route-skeleton-hero">
          <div style={{ display: "grid", gap: 10 }}>
            <span className="skeleton" style={{ width: 260, height: 40 }} />
            <span className="skeleton" style={{ width: 320, height: 18 }} />
          </div>
          <span
            className="skeleton skeleton-pill"
            style={{ width: 148, height: 36 }}
          />
        </div>

        <div className="route-skeleton-card">
          <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
            <div style={{ display: "grid", gap: 8 }}>
              <span className="skeleton" style={{ width: 120, height: 22 }} />
              <span className="skeleton" style={{ width: 200, height: 14 }} />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <span
                className="skeleton skeleton-pill"
                style={{ width: 64, height: 36 }}
              />
              <span
                className="skeleton skeleton-pill"
                style={{ width: 96, height: 36 }}
              />
            </div>
          </div>
        </div>

        <div className="route-skeleton-card">
          <div style={{ display: "grid", gap: 8 }}>
            <span className="skeleton" style={{ width: 96, height: 12 }} />
            <span className="skeleton" style={{ width: 210, height: 24 }} />
          </div>
          <div className="route-skeleton-grid-3">
            <span className="skeleton" style={{ width: "100%", height: 46 }} />
            <span className="skeleton" style={{ width: "100%", height: 46 }} />
            <span className="skeleton" style={{ width: "100%", height: 46 }} />
          </div>
          <span className="skeleton" style={{ width: "100%", height: 46 }} />
        </div>
      </div>
    </main>
  );
}

export default function ProtectedRoute({ children }) {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) return <RouteSkeleton />;

  if (!isSignedIn) {
    return <Navigate to="/" replace />;
  }

  return children;
}
