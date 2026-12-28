import { useEffect } from "react";
import Markdown from "./Markdown";
import { useToast } from "../ui/ToastProvider";
import { useSummary } from "../../Utils/useDocumentStudy";


export default function Summary({ docId, node }) {
  const { status, text, error, retry } = useSummary(docId, node.id);
  const notify = useToast();

  useEffect(() => {
    if (status === "error") notify(error || "We couldn’t create this section summary.");
  }, [status, error, notify]);

  return (
    <section className="summary" aria-live="polite" aria-busy={status === "loading"}>
      <h2 className="study-section-heading">Summary</h2>
      <h3 className="summary-title">{node.title}</h3>

      {status === "loading" && (
        <div className="skeleton" role="status">
          <span className="sr-only">Summarizing this topic…</span>
          <i /><i /><i /><i style={{ width: "62%" }} />
        </div>
      )}

      {status === "error" && (
        <div className="error">
          <p>{error}</p>
          <button type="button" className="btn" onClick={retry}>
            Try again
          </button>
        </div>
      )}

      {status === "ready" && <Markdown>{text}</Markdown>}
    </section>
  );
}
