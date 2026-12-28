import { Link } from "react-router-dom";
import Brand from "../layout/Brand";
import { useMemo, useRef, useState } from "react";
import Outline from "./Outline";
import PaneDivider from "./PaneDivider";
import Preview from "./Preview";
import Chat from "./Chat";
import { useSectionChats } from "../../Utils/useDocumentStudy";
import Summary from "./Summary";

function firstLeafId(outline) {
  for (const node of outline) {
    if (node.children.length === 0) return node.id;
    const childId = firstLeafId(node.children);
    if (childId) return childId;
  }
  return null;
}

function indexNodes(outline, map = new Map()) {
  for (const node of outline) {
    map.set(node.id, node);
    indexNodes(node.children, map);
  }
  return map;
}


export default function Workspace({ doc, onReset }) {
  const drag = useRef(null);
  const [activeId, setActiveId] = useState(() => firstLeafId(doc.outline));
  const [outlineWidth, setOutlineWidth] = useState(268);
  const [studyWidth, setStudyWidth] = useState(410);
  const [outlineCollapsed, setOutlineCollapsed] = useState(false);
  const [studyCollapsed, setStudyCollapsed] = useState(false);
  const nodes = useMemo(() => indexNodes(doc.outline), [doc]);
  const { chats, busyId, send, stop } = useSectionChats(doc.id);
  const node = nodes.get(activeId);


  function startResize(pane, pointerX) {
    drag.current = {
      pane,
      pointerX,
      width: pane === "outline" ? outlineWidth : studyWidth,
    };
  }

  function moveResize(pointerX) {
    if (!drag.current) return;
    const delta = pointerX - drag.current.pointerX;
    if (drag.current.pane === "outline") {
      setOutlineWidth(Math.min(400, Math.max(210, drag.current.width + delta)));
    } else {
      setStudyWidth(Math.min(620, Math.max(320, drag.current.width - delta)));
    }
  }

  function resizeByKeyboard(pane, amount) {
    if (pane === "outline") {
      setOutlineWidth((width) => Math.min(400, Math.max(210, width + amount)));
    } else {
      setStudyWidth((width) => Math.min(620, Math.max(320, width - amount)));
    }
  }


  return (
    <div className="workspace">
      <header className="topbar">
        <Link className="topbar-brand" to="/" aria-label="DocSensei Home">
          <Brand />
        </Link>
        <div className="topbar-document">
          <span className="doc-title" title={doc.title}>{doc.title}</span>
          <span className="doc-meta"><span className="status-dot" />
            {doc.unit_count} {doc.unit_label}
          </span>
        </div>
        <button type="button" className="btn btn-quiet" onClick={onReset}>
          <span aria-hidden="true">+</span>Open another
        </button>
      </header>

      <div className={`panes${outlineCollapsed ? " outline-collapsed" : ""} 
        ${studyCollapsed ? "chat-collapsed" : ""}`}
        style={{
          "--outline-width": outlineCollapsed ? "54px" : `${outlineWidth}px`,
          "--study-width": studyCollapsed ? "54px" : `${studyWidth}px`,
        }}
      >
        <aside className="pane pane-outline" aria-label="Study navigation">
          <div className="outline-heading">
            {!outlineCollapsed && <>
              <span className="pane-overline">YOUR STUDY SPACE<strong>Contents</strong></span>
            </>}
          </div>
          {!outlineCollapsed && (
            <div className="outline-scroll">
              <Outline
                outline={doc.outline}
                activeId={activeId}
                onSelect={setActiveId}
                locationLabel={doc.source_type === "pdf" ? "p." : doc.source_type === "pptx" ? "slide" : "part"}
              />
            </div>
          )}
        </aside>

        <PaneDivider
          pane="outline"
          label="Resize study navigation"
          value={outlineWidth}
          min={210}
          max={400}
          collapsed={outlineCollapsed}
          collapseLabel="Collapse study navigation"
          expandLabel="Expand study navigation"
          onToggle={() => setOutlineCollapsed((collapsed) => !collapsed)}
          onStart={(x) => startResize("outline", x)}
          onMove={moveResize}
          onEnd={() => { drag.current = null }}
          onKeyboardResize={(amount) => resizeByKeyboard("outline", amount)}
        />

        {node ? (
          <>
            <Preview docId={doc.id} node={node} sourceType={doc.source_type ?? "pdf"} />
            <PaneDivider
              pane="study"
              label="Resize study panel"
              value={studyWidth}
              min={320}
              max={620}
              collapsed={studyCollapsed}
              collapseLabel="Collapse chat panel"
              expandLabel="Expand chat panel"
              onToggle={() => setStudyCollapsed((collapsed) => !collapsed)}
              onStart={(x) => startResize("study", x)}
              onMove={moveResize}
              onEnd={() => { drag.current = null; }}
              onKeyboardResize={(amount) => resizeByKeyboard("study", amount)}
            />

            {studyCollapsed ? (
              <div className="pane pane-study study-collapsed-pane" aria-hidden="true" />
            ) : (
              <div className="pane pane-study">
                <Chat
                  key={node.id}
                  node={node}
                  messages={chats[node.id] ?? []}
                  busyId={busyId}
                  onSend={(question) => send(node.id, question)}
                  onStop={stop}
                >
                  <Summary docId={doc.id} node={node} />
                </Chat>
              </div>
            )}
          </>
        ) : (
          <p className="empty">No topics were found in this document.</p>
        )}
      </div>
    </div>
  )
}