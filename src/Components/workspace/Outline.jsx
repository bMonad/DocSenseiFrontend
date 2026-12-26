import { useEffect, useState } from "react";


function containsId(node, id) {
  return node.id === id || node.children.some((child) => containsId(child, id));
}

function OutlineNode({ node, activeId, onSelect, locationLabel }) {
  const hasChildren = node.children.length > 0;
  const holdsActive = containsId(node, activeId);
  const [open, setOpen] = useState(node.level < 2 || holdsActive);

  useEffect(() => {
    if (holdsActive) setOpen(true);
  }, [holdsActive]);

  return (
    <li>
      <div className="outline-row" style={{ "--depth": node.level - 1 }}>
        {hasChildren ? (
          <button
            type="button"
            className="twisty"
            aria-expanded={open}
            aria-label={`${open ? "Collapse" : "Expand"} ${node.title}`}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">
              <path d="M3 1.5 7 5 3 8.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        ) : (
          <span className="twisty-spacer" />
        )}
        <button
          type="button"
          className="outline-item"
          aria-current={node.id === activeId ? "true" : undefined}
          aria-expanded={hasChildren ? open : undefined}
          onClick={() => (hasChildren ? setOpen((v) => !v) : onSelect(node.id))}
        >
          <span className="label">{node.title}</span>
          <span className="page">{locationLabel} {node.page_start}</span>
        </button>
      </div>
      {hasChildren && open && (
        <ul>
          {node.children.map((child) => (
            <OutlineNode key={child.id} node={child} activeId={activeId} onSelect={onSelect} locationLabel={locationLabel} />
          ))}
        </ul>
      )}
    </li>
  );

}


export default function Outline({ outline, activeId, onSelect, locationLabel }) {
  return (
    <nav className="outline" aria-label="Topics">
      <ul>
        {outline.map((node) => (
          <OutlineNode key={node.id} node={node} activeId={activeId} onSelect={onSelect} locationLabel={locationLabel} />
        ))}
      </ul>
    </nav>
  )
}