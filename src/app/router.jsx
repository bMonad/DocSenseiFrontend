import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import App from "../App";

const HomePage = lazy(() => import("../Pages/HomePage.jsx"));
const UploadPage = lazy(() => import("../Pages/UploadPage.jsx"));
const ChatPage = lazy(() => import("../Pages/ChatPage.jsx"));

function PageFallback() {
  return <main className="route-loading" role="status">
    <span className="spinner" /> Preparing your page...
  </main>
}

function routeElement(Page) {
  return <Suspense fallback={<PageFallback />}>
    <Page />
  </Suspense>;
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: routeElement(HomePage) },
      { path: "upload", element: routeElement(UploadPage) },
      { path: "chat/:documentId", element: routeElement(ChatPage) },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
