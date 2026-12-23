import { useRef } from "react";
import { useOutletContext } from "react-router-dom";
import { useLandingReveal } from "../Utils/useLandingReveal";
import DocumentUpload from "../Components/upload/DocumentUpload";
import "../styles/UploadScreen.css";

const UploadPage = () => {
  const { onDocumentReady } = useOutletContext();
  const rootRef = useRef(null);
  useLandingReveal(rootRef);

  return (
    <div ref={rootRef}>
      <DocumentUpload onReady={onDocumentReady} />
    </div>
  );
}

export default UploadPage