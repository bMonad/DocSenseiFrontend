import { useEffect, useRef, useState } from "react";
import Markdown from "./Markdown.jsx";
import { STARTERS } from "../../Constants/UIConstants.js"

export default function Chat({ node, messages, busyId, onSend, onStop, children }) {
  const [draft, setDraft] = useState("");
  const inputRef = useRef(null);
  const scrollRef = useRef(null);
  const lastCount = useRef(0);

  const busyHere = busyId === node.id;
  const busyElsewhere = busyId !== null && !busyHere;

  // Follow the stream, unless the reader has scrolled up to re-read something.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
    if (nearBottom || messages.length > lastCount.current) el.scrollTop = el.scrollHeight;
    lastCount.current = messages.length;
  }, [messages, scrollRef]);

  function submit(text = draft) {
    const question = text.trim();
    if (!question || busyId !== null) return;
    onSend(question);
    setDraft("");
  }

  return (
    <div className="study-card">
      <div className="study-scroll" ref={scrollRef}>
        {children}
        <section className="chat" aria-label={`Ask about ${node.title}`}>
          <h2 className="study-section-heading chat-heading">Q&A</h2>
          <div className="chat-list">
            {messages.length === 0 ? (
              <div className="chat-empty">
                <p>Ask anything about this topic.</p>
                <div className="chips">
                  {STARTERS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="chip"
                      disabled={busyId !== null}
                      onClick={() => {
                        setDraft(s);
                        inputRef.current?.focus();
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.filter((message) => !message.error).map((m, i) => (
                <div key={i} className={`msg msg-${m.role}`}>
                  <span className="msg-role">{m.role === "user" ? "You" : "DocSensei"}</span>
                  <div className="msg-content">
                    {m.role === "user" ? (
                      <p>{m.content}</p>
                    ) : m.content ? (
                      <Markdown>{m.content}</Markdown>
                    ) : (
                      !m.error && <span className="typing" aria-label="Thinking">…</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <form
        className="chat-form"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <textarea
          ref={inputRef}
          rows={2}
          value={draft}
          placeholder={busyElsewhere ? "Finishing an answer in another topic…" : "Ask about this topic"}
          aria-label="Your question"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
        />
        {busyHere ? (
          <button type="button" className="btn" onClick={onStop}>
            Stop
          </button>
        ) : (
          <button type="submit" className="btn btn-primary" disabled={!draft.trim() || busyId !== null}>
            Send
          </button>
        )}
      </form>
    </div>
  );
}
