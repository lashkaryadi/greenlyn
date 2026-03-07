import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Properties from "./pages/Properties";
import CarbonAccounting from "./pages/CarbonAccounting";
import EnergyOptimization from "./pages/EnergyOptimization";
import Certifications from "./pages/Certifications";
import TenantEngagement from "./pages/TenantEngagement";
import RegulatoryCompliance from "./pages/RegulatoryCompliance";
import ProjectTracking from "./pages/ProjectTracking";
import IoTIntegration from "./pages/IoTIntegration";
import Reports from "./pages/Reports";
import Benchmarking from "./pages/Benchmarking";
import Settings from "./pages/Settings";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: "properties", Component: Properties },
      { path: "carbon", Component: CarbonAccounting },
      { path: "energy", Component: EnergyOptimization },
      { path: "certifications", Component: Certifications },
      { path: "tenants", Component: TenantEngagement },
      { path: "compliance", Component: RegulatoryCompliance },
      { path: "projects", Component: ProjectTracking },
      { path: "iot", Component: IoTIntegration },
      { path: "reports", Component: Reports },
      { path: "benchmarking", Component: Benchmarking },
      { path: "settings", Component: Settings },
    ],
  },
]);
