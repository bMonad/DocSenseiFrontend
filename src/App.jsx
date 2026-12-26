import { useCallback, useEffect, useRef, useState } from "react";
import { Outlet, ScrollRestoration, useLocation, useNavigate } from "react-router-dom";
import Header from "./Components/layout/Header";
import Footer from "./Components/layout/Footer";
import { LAST_ID_KEY } from "./Constants/UIConstants";
import LoadingScreen from "./Components/layout/LoadingScreen";
import { useToast } from "./Components/ui/ToastProvider";
import { getDocument } from "./api";

function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const notify = useToast();
  const initialPath = useRef(pathname);
  const [document, setDocument] = useState(null);
  const [restoring, setRestoring] = useState(
    () => pathname === "/" && Boolean(sessionStorage.getItem(LAST_ID_KEY))
  );
  const [splashComplete, setSplashComplete] = useState(false);


  useEffect(() => {
    sessionStorage.removeItem(LAST_ID_KEY);
    const id = sessionStorage.getItem(LAST_ID_KEY);
    if (!id || initialPath.current !== "/") return undefined;

    const controller = new AbortController();
    getDocument(id, controller.signal)
      .then((restored) => {
        setDocument(restored);
        if (initialPath.current === "/") navigate(`/chat/${encodeURIComponent(restored.id)}`, { replace: true });
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          sessionStorage.removeItem(LAST_ID_KEY);
          notify(error.message || "We couldn't restore your last document.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setRestoring(false);
      });
    return () => controller.abort();
  }, [navigate, notify]);


  const finishSplash = useCallback(() => setSplashComplete(true), []);


  const onDocumentReady = useCallback((nextDocument) => {
    if (!nextDocument?.id) {
      throw new Error("The uploaded document did not include an ID.");
    }

    sessionStorage.setItem(LAST_ID_KEY, nextDocument.id);
    setDocument(nextDocument);
    navigate(`/chat/${encodeURIComponent(nextDocument.id)}`);
  }, [navigate]);


  const onResetDocument = useCallback(() => {
    sessionStorage.removeItem(LAST_ID_KEY);
    setDocument(null);
    navigate("/upload");
  }, [navigate]);


  if (!splashComplete) {
    return <LoadingScreen onComplete={finishSplash} />;
  }

  if (restoring) return (
    <main className="route-loading" role="status">
      <span className="spinner" />
      Restoring your study space...
    </main>
  )

  const isWorkspace = pathname.startsWith("/chat/");

  return (
    <div className={`app-shell${isWorkspace ? "app-shell--workspace" : ""}`}>
      <div className="bg-aurora" aria-hidden="true">
        {!isWorkspace &&
          <>
            <span className="blob blob-violet" />
            <span className="blob blob-blue" />
          </>
        }
      </div>
      <ScrollRestoration />
      {!isWorkspace && <Header />}
      <div className={`route-content${isWorkspace ? "route-content--workspace" : ""}`}>
        <Outlet context={{ document, onDocumentReady, onResetDocument }} />
      </div>
      {!isWorkspace && <Footer />}
    </div>
  );
}

export default App;
