import { useEffect, useRef, useState } from "react";
import HomeIcons from "../../Components/Home/HomeIcons";
import { useToast } from "../ui/ToastProvider";
import UploadNotice from "../ui/UploadNotice";
import { ACCEPTED_FILES, MAX_UPLOAD_MB, MAX_UPLOAD_BYTES, NOTICE_ACCEPTED_KEY, PROCESSING_MESSAGES } from "../../Constants/UIConstants";
import { uploadDocument } from "../../api";

const DocumentUpload = ({ onReady }) => {

  const inputRef = useRef(null);
  const notify = useToast();
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [noticeAccepted, setNoticeAccepted] = useState(
    () => sessionStorage.getItem(NOTICE_ACCEPTED_KEY) === "true"
  );
  const [messageIndex, setMessageIndex] = useState(0);


  useEffect(() => {
    if (!busy) return undefined;
    const timer = window.setInterval(() => {
      setMessageIndex((index) => (index + 1) % PROCESSING_MESSAGES.length)
    }, 2600);
    return () => window.clearInterval(timer);
  }, [busy]);


  async function handleFile(file) {
    if (!file) return;
    const extension = file.name.split(".").pop()?.toLowerCase();
    if (!ACCEPTED_FILES.split(",").includes(`.${extension}`)) {
      notify("Choose a PDF, DOCX, PPTX, TXT, Markdown, or HTML file.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      notify(`File is larger than ${MAX_UPLOAD_MB} MB. Choose a smaller file and try again.`);
      return;
    }

    setMessageIndex(0);
    setBusy(true);
    try {
      onReady(await uploadDocument(file))
    } catch (error) {
      notify(error.message || "We couldn’t upload that document. Please try again.");
      setBusy(false);
    }
  }


  function acceptNotice() {
    sessionStorage.setItem(NOTICE_ACCEPTED_KEY, "true");
    setNoticeAccepted(true);
  }


  return (
    <>
      {!noticeAccepted && <UploadNotice onAccept={acceptNotice} />}
      <main className="upload-page">
        <section className="section section-cta" id="start" aria-labelledby="cta-title">
          <div className="wrap">
            <div className="cta-panel" data-reveal>
              <h1 id="cta-title" className="section-kicker cta-title">
                YOUR STUDY SPACE STARTS HERE
              </h1>
              <p>Drop your document here, or browse files from your device.</p>

              <input
                ref={inputRef}
                type="file"
                accept={ACCEPTED_FILES}
                hidden
                onChange={(e) => {
                  handleFile(e.target.files[0]);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                className={`drop${dragging ? " drop--dragging" : ""}${busy ? " drop--busy" : ""}`}
                onClick={() => inputRef.current?.click()}
                aria-describedby="drop-hint"
                disabled={busy || !noticeAccepted}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!busy) setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  handleFile(e.dataTransfer.files[0]);
                }}
              >
                {busy ? (
                  <>
                    <span className="drop-icon">
                      <span className="spinner" aria-hidden="true" />
                    </span>
                    <span className="drop-title" key={messageIndex}>
                      {PROCESSING_MESSAGES[messageIndex]}
                    </span>
                    <span className="upload-limits">
                      Reading, organizing, and preparing your study space...
                    </span>
                    <span className="upload-progress"><i /></span>
                  </>
                ) : (
                  <>
                    <span className="drop-icon">
                      <HomeIcons name="upload" size={26} />
                    </span>
                    <span className="drop-title">
                      Upload a file
                    </span>
                    <span className="upload-limits">
                      PDF, DOCX, PPTX, TXT, Markdown, HTML <i /> Up to {MAX_UPLOAD_MB} MB <i /> 300 pages max
                    </span>
                  </>
                )}
              </button>
              <p id="drop-hint" className="upload-hint">
                {busy ? "This can take a little while for larger documents." : "Choose a file or drag it into the upload area."}
              </p>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}

export default DocumentUpload