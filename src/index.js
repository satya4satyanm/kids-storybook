import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import AppWithRoutes from "./AppWithRoutes";

const rootElement = document.getElementById("root");
const root = createRoot(rootElement);

root.render(
  <StrictMode>
    <AppWithRoutes />
  </StrictMode>
);
