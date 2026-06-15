import "antd/dist/reset.css";
import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AdminPage } from "./pages/admin/AdminPage";
import { HomePage } from "./pages/HomePage";
import { MobilePage } from "./pages/mobile/MobilePage";
import { ScreenPage } from "./pages/screen/ScreenPage";
import "./styles.css";

const router = createBrowserRouter([
  { path: "/", element: <HomePage /> },
  { path: "/admin", element: <AdminPage /> },
  { path: "/mobile/:activityId", element: <MobilePage /> },
  { path: "/screen/:activityId", element: <ScreenPage /> },
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);
