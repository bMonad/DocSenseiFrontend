export default function UploadNotice({ onAccept }) {
  return (
    <div className="modal-backdrop">
      <section className="notice-modal" role="dialog" aria-modal="true" aria-labelledby="notice-title" aria-describedby="notice-copy">
        <div className="notice-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="25" height="25">
            <path d="M12 3.5 21 20H3L12 3.5Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M12 9v5m0 2.5v.1" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </div>
        <p className="eyebrow">A quick note before you begin</p>
        <h2 id="notice-title">Keep your study space safe</h2>
        <p id="notice-copy">Please don’t upload sensitive or confidential information.
          DocSensei uses external AI APIs to help you understand the document. Password-protected files can’t be processed, so remove password protection before uploading.</p>
        <button className="btn btn-primary notice-accept" onClick={onAccept} autoFocus> I Understand </button>
      </section>
    </div>
  );
}