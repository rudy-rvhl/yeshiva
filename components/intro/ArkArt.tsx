/**
 * Drawn (SVG) Heikhal used automatically when /public/assets/heikhal-*.jpg are missing.
 * Coordinates use a 1600×900 canvas (16:9).
 */
export const FALLBACK_DOORS = { x: 40, y: 30, width: 20, height: 46 } as const;
type Doors = { x: number; y: number; width: number; height: number };

const W = 1600;
const H = 900;
const px = (d: Doors) => ({ x: (d.x / 100) * W, y: (d.y / 100) * H, w: (d.width / 100) * W, h: (d.height / 100) * H });

export function ArkSurroundArt({ doors }: { doors: Doors }) {
  const d = px(doors);
  const cx = d.x + d.w / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="wall" cx="50%" cy="45%" r="70%">
          <stop offset="0%" stopColor="#2a2318" />
          <stop offset="55%" stopColor="#14110c" />
          <stop offset="100%" stopColor="#050403" />
        </radialGradient>
        <linearGradient id="wood" x1="0" x2="1">
          <stop offset="0%" stopColor="#3a2312" />
          <stop offset="50%" stopColor="#5a3a1e" />
          <stop offset="100%" stopColor="#2e1b0d" />
        </linearGradient>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a8862a" />
          <stop offset="45%" stopColor="#f3dc96" />
          <stop offset="100%" stopColor="#8f6f1f" />
        </linearGradient>
        <linearGradient id="marble" x1="0" x2="1">
          <stop offset="0%" stopColor="#cfc6b3" />
          <stop offset="50%" stopColor="#f3eee2" />
          <stop offset="100%" stopColor="#a39a87" />
        </linearGradient>
        <radialGradient id="lamp" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff3c4" stopOpacity="1" />
          <stop offset="100%" stopColor="#ffcf5a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#wall)" />
      {/* steps */}
      <rect x={d.x - 260} y={d.y + d.h + 40} width={d.w + 520} height={30} fill="#3b0f14" />
      <rect x={d.x - 340} y={d.y + d.h + 70} width={d.w + 680} height={40} fill="#2b0a0e" />
      <rect x={0} y={d.y + d.h + 110} width={W} height={H} fill="#140608" />
      {/* columns */}
      {[-1, 1].map((s) => {
        const x = s < 0 ? d.x - 170 : d.x + d.w + 110;
        return (
          <g key={s}>
            <rect x={x} y={d.y - 110} width={60} height={d.h + 150} fill="url(#marble)" opacity="0.85" />
            <rect x={x - 10} y={d.y - 125} width={80} height={20} fill="url(#gold)" />
            <rect x={x - 10} y={d.y + d.h + 30} width={80} height={14} fill="url(#gold)" />
          </g>
        );
      })}
      {/* ark cabinet */}
      <path
        d={`M${d.x - 60},${d.y + d.h + 40} L${d.x - 60},${d.y - 40} Q${cx},${d.y - 230} ${d.x + d.w + 60},${d.y - 40} L${d.x + d.w + 60},${d.y + d.h + 40} Z`}
        fill="url(#wood)"
        stroke="url(#gold)"
        strokeWidth="6"
      />
      <path
        d={`M${d.x - 30},${d.y - 20} Q${cx},${d.y - 190} ${d.x + d.w + 30},${d.y - 20}`}
        fill="none"
        stroke="url(#gold)"
        strokeWidth="3"
      />
      {/* Luchot */}
      <g transform={`translate(${cx - 60}, ${d.y - 175})`}>
        <path d="M0,70 L0,22 Q0,0 26,0 Q52,0 52,22 L52,70 Z" fill="url(#gold)" />
        <path d="M68,70 L68,22 Q68,0 94,0 Q120,0 120,22 L120,70 Z" fill="url(#gold)" />
      </g>
      {/* door frame */}
      <rect x={d.x - 12} y={d.y - 12} width={d.w + 24} height={d.h + 24} fill="none" stroke="url(#gold)" strokeWidth="8" />
      {/* ner tamid */}
      <line x1={cx} y1={0} x2={cx} y2={d.y - 250} stroke="#a8862a" strokeWidth="2" />
      <circle cx={cx} cy={d.y - 240} r={60} fill="url(#lamp)" />
      <path d={`M${cx - 18},${d.y - 252} L${cx + 18},${d.y - 252} L${cx + 10},${d.y - 226} L${cx - 10},${d.y - 226} Z`} fill="url(#gold)" />
    </svg>
  );
}

export function ArkInteriorArt({ doors }: { doors: Doors }) {
  const d = px(doors);
  const scroll = (x: number, i: number) => (
    <g key={i} transform={`translate(${x}, ${d.y + 40})`}>
      <rect x={-34} y={40} width={68} height={d.h - 90} rx={14} fill={i === 1 ? "#f3ead2" : "#1d2f63"} stroke="#d4af37" strokeWidth="3" />
      <rect x={-34} y={d.h * 0.45} width={68} height={10} fill="#d4af37" />
      <path d="M-30,40 Q0,-5 30,40 Z" fill="url(#ig)" />
      <circle cx={0} cy={4} r={9} fill="#ecd38c" />
    </g>
  );
  return (
    <div className="absolute inset-0">
      <ArkSurroundArt doors={doors} />
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <radialGradient id="velvet" cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor="#fff2cf" />
            <stop offset="35%" stopColor="#b8862d" />
            <stop offset="100%" stopColor="#3a0d12" />
          </radialGradient>
          <linearGradient id="ig" x1="0" x2="1">
            <stop offset="0%" stopColor="#bfc4cc" />
            <stop offset="50%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#9aa0aa" />
          </linearGradient>
        </defs>
        <rect x={d.x} y={d.y} width={d.w} height={d.h} fill="url(#velvet)" />
        {[d.x + d.w * 0.22, d.x + d.w * 0.5, d.x + d.w * 0.78].map(scroll)}
      </svg>
    </div>
  );
}

export function ArkDoorArt({ side }: { side: "left" | "right" }) {
  const letters = side === "left" ? ["א", "ב", "ג", "ד", "ה"] : ["ו", "ז", "ח", "ט", "י"];
  return (
    <svg viewBox="0 0 160 414" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={`door-${side}`} x1={side === "left" ? 0 : 1} x2={side === "left" ? 1 : 0}>
          <stop offset="0%" stopColor="#2b1a0c" />
          <stop offset="60%" stopColor="#5b3b1f" />
          <stop offset="100%" stopColor="#3e2713" />
        </linearGradient>
        <linearGradient id={`dg-${side}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a8862a" />
          <stop offset="50%" stopColor="#f3dc96" />
          <stop offset="100%" stopColor="#8f6f1f" />
        </linearGradient>
      </defs>
      <rect width="160" height="414" fill={`url(#door-${side})`} />
      <rect x="14" y="14" width="132" height="386" fill="none" stroke={`url(#dg-${side})`} strokeWidth="3" />
      <path d="M30,140 L30,72 Q30,40 80,40 Q130,40 130,72 L130,140 Z" fill="none" stroke={`url(#dg-${side})`} strokeWidth="3" />
      {letters.map((l, i) => (
        <text key={l} x="80" y={170 + i * 44} textAnchor="middle" fontSize="30" fill="#ecd38c" fontFamily="Frank Ruhl Libre, serif">
          {l}
        </text>
      ))}
      <circle cx={side === "left" ? 148 : 12} cy="207" r="5" fill={`url(#dg-${side})`} />
    </svg>
  );
}
