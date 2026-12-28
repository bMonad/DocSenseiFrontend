import { useEffect, useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import { useToast } from "../Components/ui/ToastProvider";
import { getDocument } from "../api";
import Workspace from "../Components/workspace/Workspace";

export default function ChatPage() {
  const { documentId } = useParams();
  const notify = useToast();
  const { document: currentDocument, onResetDocument } = useOutletContext();
  const [loadedDocument, setLoadedDocument] = useState({ id: null, document: null, loading: true });

  const contextDocument = currentDocument?.id === documentId ? currentDocument : null;

  const loading = !contextDocument && (loadedDocument.id !== documentId || loadedDocument.loading);

  const document = contextDocument ?? (loadedDocument.id === documentId ? loadedDocument.document : null);

  useEffect(() => {
    if (currentDocument?.id === documentId) return undefined;

    const controller = new AbortController();
    getDocument(documentId, controller.signal)
      .then((document) => setLoadedDocument({ id: documentId, document, loading: false }))
      .catch((error) => {
        if (error.name === "AbortError") return;
        notify(error.message || "We couldn’t open this document.");
        setLoadedDocument({ id: documentId, document: null, loading: false });
      });
    return () => controller.abort();
  }, [currentDocument, documentId, notify]);


  if (loading) return <main className="route-loading" role="status">
    <span className="spinner" aria-hidden="true" />
    Opening your study space...
  </main>
  if (!document) {
    return (
      <main className="route-error">
        <h1>This study space isn’t available</h1>
        <p>Upload a document to start a new study session.</p>
        <button type="button" className="button-primary" onClick={onResetDocument}>Go to upload</button>
      </main>
    );
  }

  return <Workspace key={document.id} doc={document} onReset={onResetDocument} />

}
