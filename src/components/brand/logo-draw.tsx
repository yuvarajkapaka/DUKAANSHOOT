import { AWNING, LENS } from "./logo-glyph";

/**
 * The mark assembling itself (CSS only, so it plays before any JS loads):
 * the tile lands, the awning unrolls downward, the lens ring is drawn, the
 * aperture dot settles. ~1s in total, once. Reduced motion shows it finished.
 */
export function LogoDraw({ size = 120 }: { size?: number; id?: string }) {
  return (
    <svg viewBox="0 0 512 512" width={size} height={size} aria-hidden className="overflow-visible">
      <rect width="512" height="512" rx="116" fill="#c8155e" className="anim-pop" style={{ transformBox: "fill-box", transformOrigin: "center" }} />
      <path
        d={AWNING}
        fill="#fff"
        style={{ transformBox: "fill-box", transformOrigin: "top", animation: "awning .55s cubic-bezier(.22,1,.36,1) .18s both" }}
      />
      <circle
        {...LENS}
        pathLength={1}
        fill="none"
        stroke="#fff"
        strokeWidth="34"
        strokeLinecap="round"
        transform={`rotate(-90 ${LENS.cx} ${LENS.cy})`}
        style={{ strokeDasharray: 1, strokeDashoffset: 1, animation: "draw .7s cubic-bezier(.65,0,.35,1) .42s forwards" }}
      />
      <circle cx={LENS.cx} cy={LENS.cy} r="16" fill="#fff" className="anim-pop" style={{ transformBox: "fill-box", transformOrigin: "center", animationDelay: ".95s" }} />
      <style>{`@keyframes awning{from{transform:scaleY(0)}}@media (prefers-reduced-motion: reduce){svg circle[pathLength]{stroke-dashoffset:0!important}}`}</style>
    </svg>
  );
}
