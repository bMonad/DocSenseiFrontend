import Resizehandler from "../ui/ResizeHandler";


export default function PaneDivider({
  pane,
  label,
  value,
  min,
  max,
  collapsed,
  collapseLabel,
  expandLabel,
  onToggle,
  onStart,
  onMove,
  onEnd,
  onKeyboardResize,
}) {

  const pointsRight = pane === "study" ? !collapsed : collapsed;

  return (
    <div className={`pane-divider pane-divider-${pane}`}>
      <Resizehandler
        label={label}
        value={value}
        min={min}
        max={max}
        onStart={onStart}
        onMove={onMove}
        onEnd={onEnd}
        onKeyboardResize={onKeyboardResize}
      />
      <button
        type="button"
        className="icon-button pane-collapse-toggle"
        onClick={onToggle}
        aria-label={collapsed ? expandLabel : collapseLabel}
        aria-expanded={!collapsed}
        title={collapsed ? expandLabel : collapseLabel}
      >
        <svg
          className={pointsRight ? "points-right" : ""}
          viewBox="0 0 16 16"
          width="15"
          height="15"
          aria-hidden="true"
        >
          <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  )
}