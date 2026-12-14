
import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";


import CalculatorLab from "@/components/calculatorLab/CalculatorLab";
const App = lazy(() => import("./App.tsx"));
const Workspace = lazy(async () => ({ default: (await import("./context/WorkspaceContext")).WorkspaceProvider }));

/**
 * Mounts the React application into the HTML root element.
 *
 * StrictMode enables additional development checks.
 *
 * WorkspaceProvider makes the calculator's local state
 * available throughout the application, regardless of
 * whether a user is authenticated.
 */
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {new URLSearchParams(window.location.search).get("lab") === "1" ? (
        <div className="min-h-screen p-4 lg:p-8"><CalculatorLab /></div>
      ) : <Suspense fallback={<p className="p-6">Loading workspace…</p>}><Workspace><App /></Workspace></Suspense>}
  </StrictMode>
);
