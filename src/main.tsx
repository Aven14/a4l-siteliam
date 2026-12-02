import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { DataProvider } from "./store/data";
import { AdminAuthProvider } from "./store/admin";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <DataProvider>
        <AdminAuthProvider>
          <App />
        </AdminAuthProvider>
      </DataProvider>
    </BrowserRouter>
  </StrictMode>,
);
