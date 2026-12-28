export default function Resizehandler({ label, value, min, max, onStart, onMove, onEnd, onKeyboardResize }) {
  return (
    <div
      className="resize-handle"
      role="separator"
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      tabIndex={0}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onStart(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.buttons !== 1) return;
        onMove(e.clientX);
      }}
      onPointerUp={onEnd}
      onPointerCancel={onEnd}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        onKeyboardResize(e.key === "ArrowRight" ? 16 : -16);
      }}
    />
  )
}