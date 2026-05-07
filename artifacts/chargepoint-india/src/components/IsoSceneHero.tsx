// Isometric EV Charging Scene — original SVG illustration
// Coordinate system: iso(x, y, z) → isometric screen position

const T = 42;     // tile size
const OX = 430;   // origin screen-x
const OY = 310;   // origin screen-y

function iso(x: number, y: number, z = 0) {
  return {
    x: OX + (x - y) * T,
    y: OY + (x + y) * (T / 2) - z * T,
  };
}

function p(...pts: Array<{ x: number; y: number }>) {
  return pts.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

function IsoSphere({ gx, gy, gz = 0, r = 24, color = "#0dcf96", shadow = "#067a56" }:
  { gx: number; gy: number; gz?: number; r?: number; color?: string; shadow?: string }) {
  const base = iso(gx, gy, gz);
  return (
    <>
      <ellipse cx={base.x} cy={base.y + r + 4} rx={r * 0.9} ry={r * 0.38} fill={shadow} opacity="0.35" />
      <line x1={base.x} y1={base.y + r + 4} x2={base.x} y2={base.y + r * 0.35} stroke="#0d1f15" strokeWidth={r * 0.12} />
      <circle cx={base.x} cy={base.y} r={r} fill={shadow} />
      <circle cx={base.x - r * 0.15} cy={base.y - r * 0.1} r={r * 0.9} fill={color} />
      <ellipse cx={base.x - r * 0.3} cy={base.y - r * 0.35} rx={r * 0.25} ry={r * 0.18} fill="rgba(255,255,255,0.22)" />
    </>
  );
}

export default function IsoSceneHero() {
  const accentTiles = new Set(["0,1","1,3","3,0","4,2","5,1","2,4","-1,2","4,4"]);
  const floorRows: Array<{ gx: number; gy: number; key: string }> = [];
  for (let gy = 5; gy >= 0; gy--)
    for (let gx = -1; gx <= 6; gx++)
      floorRows.push({ gx, gy, key: `${gx},${gy}` });

  const carPlug = iso(2.02, 1.7, 0.35);
  const charBase = iso(2.72, 0.7, 0.42);
  const midCable = iso(2.35, 1.2, 0.08);
  const signTop = p(iso(0.45,-0.28,2.1), iso(0.9,-0.28,2.1), iso(0.9,-0.28,2.75), iso(0.45,-0.28,2.75));

  return (
    <svg viewBox="0 0 760 470" className="w-full h-full select-none" style={{ maxHeight: 470 }}>
      <defs>
        {/* Teal tree spheres */}
        <radialGradient id="treeG" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#6ef0c6" />
          <stop offset="55%" stopColor="#0dcf96" />
          <stop offset="100%" stopColor="#06704a" />
        </radialGradient>
        {/* Screen teal glow */}
        <radialGradient id="screenGrad" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#0dcf96" />
          <stop offset="100%" stopColor="#063d2a" />
        </radialGradient>
        {/* Glow filter */}
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        {/* Car top gradient — red */}
        <linearGradient id="carTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f87171" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
        {/* Platform top — dark forest green */}
        <linearGradient id="platTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e3028" />
          <stop offset="100%" stopColor="#142018" />
        </linearGradient>
        {/* Teal glow for scene ambient */}
        <radialGradient id="sceneGlow" cx="65%" cy="100%">
          <stop offset="0%" stopColor="#0dcf96" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#0dcf96" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ── Scene ambient glow ─── */}
      <ellipse cx="500" cy="430" rx="280" ry="90" fill="url(#sceneGlow)" />

      {/* ── FLOOR ─────────────────────────────────── */}
      {floorRows.map(({ gx, gy, key }) => {
        const isAcc = accentTiles.has(key);
        return (
          <polygon
            key={key}
            points={p(iso(gx,gy), iso(gx+1,gy), iso(gx+1,gy+1), iso(gx,gy+1))}
            fill={isAcc ? "#071d14" : (gx + gy) % 2 === 0 ? "#0a1612" : "#0e1c18"}
            stroke={isAcc ? "#0dcf9635" : "#14281e80"}
            strokeWidth={isAcc ? 1 : 0.7}
          />
        );
      })}

      {/* ── PLATFORM ─────────────────────────────── */}
      <polygon points={p(iso(1.5,2,0), iso(4.1,2,0), iso(4.1,2,0.38), iso(1.5,2,0.38))}
        fill="#0d1a14" />
      <polygon points={p(iso(4.1,0,0), iso(4.1,2,0), iso(4.1,2,0.38), iso(4.1,0,0.38))}
        fill="#121e18" />
      <polygon points={p(iso(1.5,0,0.38), iso(4.1,0,0.38), iso(4.1,2,0.38), iso(1.5,2,0.38))}
        fill="url(#platTopGrad)" />
      {[2,2.5,3,3.5].map(gx => (
        <line key={`ptx${gx}`}
          x1={iso(gx,0,0.38).x} y1={iso(gx,0,0.38).y}
          x2={iso(gx,2,0.38).x} y2={iso(gx,2,0.38).y}
          stroke="#1a3024" strokeWidth="0.7" />
      ))}
      {[0.5,1,1.5].map(gy => (
        <line key={`pty${gy}`}
          x1={iso(1.5,gy,0.38).x} y1={iso(1.5,gy,0.38).y}
          x2={iso(4.1,gy,0.38).x} y2={iso(4.1,gy,0.38).y}
          stroke="#1a3024" strokeWidth="0.7" />
      ))}
      <polyline
        points={p(iso(1.5,0,0.38), iso(4.1,0,0.38), iso(4.1,2,0.38), iso(1.5,2,0.38), iso(1.5,0,0.38))}
        fill="none" stroke="#1e3828" strokeWidth="1.2" />

      {/* ── TREES ─────────────────────────────────── */}
      <IsoSphere gx={4.05} gy={0.3} gz={0.38} r={22} color="url(#treeG)" shadow="#067a56" />
      <IsoSphere gx={3.65} gy={1.75} gz={0.38} r={26} color="url(#treeG)" shadow="#06704a" />

      {/* ── CHARGER COLUMN ───────────────────────── */}
      <polygon points={p(iso(2.7,0.2,0.38), iso(2.7,0.75,0.38), iso(2.7,0.75,3.05), iso(2.7,0.2,3.05))}
        fill="#080f0c" />
      <polygon points={p(iso(2.7,0.75,0.38), iso(3.15,0.75,0.38), iso(3.15,0.75,3.05), iso(2.7,0.75,3.05))}
        fill="#0f1e16" />
      <polygon points={p(iso(3.15,0.2,0.38), iso(3.15,0.75,0.38), iso(3.15,0.75,3.05), iso(3.15,0.2,3.05))}
        fill="#0c1810" />
      <polygon points={p(iso(2.7,0.2,3.05), iso(3.15,0.2,3.05), iso(3.15,0.75,3.05), iso(2.7,0.75,3.05))}
        fill="#1e3028" />
      {/* Teal brand bar */}
      <polygon points={p(iso(2.7,0.75,2.75), iso(3.15,0.75,2.75), iso(3.15,0.75,2.88), iso(2.7,0.75,2.88))}
        fill="#0dcf96" />
      <polygon points={p(iso(3.15,0.2,2.75), iso(3.15,0.75,2.75), iso(3.15,0.75,2.88), iso(3.15,0.2,2.88))}
        fill="#09a87a" />
      {/* Teal glowing screen */}
      <polygon
        points={p(iso(2.7,0.75,1.05), iso(3.15,0.75,1.05), iso(3.15,0.75,2.35), iso(2.7,0.75,2.35))}
        fill="url(#screenGrad)" filter="url(#glow)" opacity="0.85" />
      <polygon
        points={p(iso(2.7,0.75,1.05), iso(3.15,0.75,1.05), iso(3.15,0.75,2.35), iso(2.7,0.75,2.35))}
        fill="url(#screenGrad)" />
      <polygon
        points={p(iso(2.74,0.75,2.0), iso(2.92,0.75,2.0), iso(2.92,0.75,2.28), iso(2.74,0.75,2.28))}
        fill="white" opacity="0.12" />
      <polygon points={p(iso(2.65,0.2,0.38), iso(3.2,0.2,0.38), iso(3.2,0.8,0.38), iso(2.65,0.8,0.38))}
        fill="#1e3028" />

      {/* ── CAR SHADOW ───────────────────────────── */}
      <ellipse
        cx={iso(1.0, 1.7, 0).x} cy={iso(1.0, 1.7, 0).y + 8}
        rx={80} ry={22} fill="#0dcf96" opacity="0.04" />

      {/* ── CAR LOWER BODY (red) ─────────────────── */}
      <polygon points={p(iso(0,2.6,0), iso(2,2.6,0), iso(2,2.6,0.52), iso(0,2.6,0.52))}
        fill="#991b1b" />
      <polygon points={p(iso(2,0.8,0), iso(2,2.6,0), iso(2,2.6,0.52), iso(2,0.8,0.52))}
        fill="#b91c1c" />
      <polygon points={p(iso(0,0.8,0.52), iso(2,0.8,0.52), iso(2,2.6,0.52), iso(0,2.6,0.52))}
        fill="url(#carTopGrad)" />

      {/* ── CAR UPPER BODY ───────────────────────── */}
      <polygon points={p(iso(0.2,2.45,0.52), iso(1.65,2.45,0.52), iso(1.65,2.45,1.25), iso(0.2,2.45,1.25))}
        fill="#991b1b" />
      <polygon points={p(iso(0.25,2.45,0.6), iso(1.6,2.45,0.6), iso(1.6,2.45,1.18), iso(0.25,2.45,1.18))}
        fill="#0f3020" opacity="0.8" />
      <polygon points={p(iso(1.65,0.9,0.52), iso(1.65,2.45,0.52), iso(1.65,2.45,1.25), iso(1.65,0.9,1.25))}
        fill="#b91c1c" />
      <polygon points={p(iso(1.65,1.0,0.62), iso(1.65,2.3,0.62), iso(1.65,2.3,1.16), iso(1.65,1.0,1.16))}
        fill="#0f3020" opacity="0.65" />
      <polygon points={p(iso(0.2,0.9,1.25), iso(1.65,0.9,1.25), iso(1.65,2.45,1.25), iso(0.2,2.45,1.25))}
        fill="#f87171" />

      {/* ── CAR DETAILS ──────────────────────────── */}
      <polygon points={p(iso(2,0.8,0.08), iso(2,1.2,0.08), iso(2,1.2,0.42), iso(2,0.8,0.42))}
        fill="#0f1a14" opacity="0.85" />
      <polygon points={p(iso(2,0.82,0.36), iso(2,1.05,0.36), iso(2,1.05,0.45), iso(2,0.82,0.45))}
        fill="#fbbf24" opacity="0.9" />
      <ellipse cx={iso(2,1.1,0).x} cy={iso(2,1.1,0).y - 5} rx={10} ry={15} fill="#0a1410" />
      <ellipse cx={iso(2,2.3,0).x} cy={iso(2,2.3,0).y - 5} rx={10} ry={15} fill="#0a1410" />
      <polygon points={p(iso(2,0.8,0), iso(2,2.6,0), iso(2,2.6,0.08), iso(2,0.8,0.08))}
        fill="#7f1d1d" />

      {/* ── CHARGING CABLE — teal ─────────────────── */}
      <circle cx={carPlug.x} cy={carPlug.y} r={4} fill="#0dcf96" opacity="0.9" />
      <path
        d={`M ${carPlug.x},${carPlug.y} C ${midCable.x + 10},${midCable.y} ${charBase.x - 8},${charBase.y - 10} ${charBase.x},${charBase.y}`}
        stroke="#0dcf96" strokeWidth="2.5" fill="none" strokeLinecap="round"
        opacity="0.8" strokeDasharray="4 2" />
      <circle cx={charBase.x} cy={charBase.y} r={3} fill="#0dcf96" opacity="0.9" />

      {/* ── SIGN POST ────────────────────────────── */}
      <polygon points={p(iso(0.68,-0.22,0), iso(0.76,-0.22,0), iso(0.76,-0.22,2.9), iso(0.68,-0.22,2.9))}
        fill="#243a2e" />
      <polygon points={p(iso(0.76,-0.3,0), iso(0.76,-0.22,0), iso(0.76,-0.22,2.9), iso(0.76,-0.3,2.9))}
        fill="#162018" />
      <polygon points={signTop} fill="#0dcf96" />
      <polygon points={p(iso(0.9,-0.22,2.1), iso(0.9,-0.28,2.1), iso(0.9,-0.28,2.75), iso(0.9,-0.22,2.75))}
        fill="#09a87a" />
      <polygon
        points={p(iso(0.73,-0.28,2.52), iso(0.82,-0.28,2.52), iso(0.68,-0.28,2.37), iso(0.78,-0.28,2.37),
          iso(0.62,-0.28,2.2), iso(0.72,-0.28,2.2), iso(0.6,-0.28,2.45), iso(0.7,-0.28,2.45))}
        fill="white" opacity="0.9" />

      {/* ── ROAD MARKINGS ────────────────────────── */}
      {[0.5, 0.52, 0.54].map((y, i) => (
        <line key={`rm${i}`}
          x1={iso(-0.5,y+2.2).x} y1={iso(-0.5,y+2.2).y}
          x2={iso(0.0,y+2.2).x}  y2={iso(0.0,y+2.2).y}
          stroke="#0dcf9618" strokeWidth="6" strokeLinecap="square" />
      ))}
      <line x1={iso(0.0,0.8).x} y1={iso(0.0,0.8).y} x2={iso(0.0,2.6).x} y2={iso(0.0,2.6).y}
        stroke="#1a3024" strokeWidth="1" strokeDasharray="6 4" />
      <line x1={iso(2.0,0.8).x} y1={iso(2.0,0.8).y} x2={iso(2.0,2.6).x} y2={iso(2.0,2.6).y}
        stroke="#1a3024" strokeWidth="1" strokeDasharray="6 4" />

      {/* ── CHARGER SCREEN AMBIENT GLOW ──────────── */}
      <ellipse
        cx={iso(2.925, 0.75, 1.5).x} cy={iso(2.925, 0.75, 1.5).y + 20}
        rx={32} ry={12} fill="#0dcf96" opacity="0.10" filter="url(#glow)" />
    </svg>
  );
}
