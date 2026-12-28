import { useEffect, useRef, useState } from "react";
import { getSectionContent, pdfFileUrl } from "../../api.js";
import { useToast } from "../ui/ToastProvider.jsx";

export default function Preview({ docId, node, sourceType }) {
  const notify = useToast();
  const scroller = useRef(null);
  const [sectionState, setSectionState] = useState({
    key: "",
    content: "",
    error: "",
  });
  const sectionKey = `${sourceType}:${docId}:${node.id}`;
  const content = sectionState.key === sectionKey ? sectionState.content : "";
  const error = sectionState.key === sectionKey ? sectionState.error : "";

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [node.id]);

  useEffect(() => {
    if (sourceType === "pdf") return undefined;
    const controller = new AbortController();
    getSectionContent(docId, node.id, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setSectionState({ key: sectionKey, content: result.content, error: "" });
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setSectionState({ key: sectionKey, content: "", error: err.message });
          notify(err.message || "We couldn’t load this document section.");
        }
      });
    return () => controller.abort();
  }, [docId, node.id, sectionKey, sourceType, notify]);

  if (sourceType !== "pdf") {
    return (
      <section className="preview text-preview" aria-label="Document text">
        <p className="preview-range">Extracted text · {node.title}</p>
        {error ? <p className="error">{error}</p> : content
          ? <pre>{content}</pre>
          : <p className="hint">Loading extracted text…</p>}
      </section>
    );
  }

  const total = node.page_end - node.page_start + 1;
  const fileUrl = pdfFileUrl(docId);

  return (
    <section className="preview pdf-preview" ref={scroller} aria-label="PDF preview">
      <p className="preview-range">
        {total === 1 ? `Page ${node.page_start}` : `Pages ${node.page_start}–${node.page_end}`}
        <a className="pdf-open-link" href={`${fileUrl}#page=${node.page_start}`} target="_blank" rel="noreferrer">
          Open PDF in new tab
        </a>
      </p>
      <iframe
        key={`${docId}:${node.page_start}`}
        className="pdf-frame"
        src={`${fileUrl}#page=${node.page_start}`}
        title={`PDF preview starting at page ${node.page_start}`}
        loading="lazy"
      />
    </section>
  );
}
