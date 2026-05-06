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

// Top + right + front faces of a box (3-face visible isometric cube)
function Face({ x1, y1, z1, x2, y2, z2, top, right, front, stroke = "none", sw = 0.5 }:
  { x1: number; y1: number; z1: number; x2: number; y2: number; z2: number;
    top: string; right: string; front: string; stroke?: string; sw?: number }) {
  return (
    <>
      {/* front (y = y2) */}
      <polygon
        points={p(iso(x1,y2,z1), iso(x2,y2,z1), iso(x2,y2,z2), iso(x1,y2,z2))}
        fill={front} stroke={stroke} strokeWidth={sw}
      />
      {/* right (x = x2) */}
      <polygon
        points={p(iso(x2,y1,z1), iso(x2,y2,z1), iso(x2,y2,z2), iso(x2,y1,z2))}
        fill={right} stroke={stroke} strokeWidth={sw}
      />
      {/* top (z = z2) */}
      <polygon
        points={p(iso(x1,y1,z2), iso(x2,y1,z2), iso(x2,y2,z2), iso(x1,y2,z2))}
        fill={top} stroke={stroke} strokeWidth={sw}
      />
    </>
  );
}

// Isometric sphere (layered ellipses for 3D feel)
function IsoSphere({ gx, gy, gz = 0, r = 24, color = "#ef4444", shadow = "#7f1d1d" }:
  { gx: number; gy: number; gz?: number; r?: number; color?: string; shadow?: string }) {
  const base = iso(gx, gy, gz);
  return (
    <>
      {/* shadow ellipse on ground */}
      <ellipse cx={base.x} cy={base.y + r + 4} rx={r * 0.9} ry={r * 0.38} fill={shadow} opacity="0.35" />
      {/* trunk */}
      <line x1={base.x} y1={base.y + r + 4} x2={base.x} y2={base.y + r * 0.35} stroke="#1f2937" strokeWidth={r * 0.12} />
      {/* sphere bottom shading */}
      <circle cx={base.x} cy={base.y} r={r} fill={shadow} />
      {/* sphere main */}
      <circle cx={base.x - r * 0.15} cy={base.y - r * 0.1} r={r * 0.9} fill={color} />
      {/* specular highlight */}
      <ellipse cx={base.x - r * 0.3} cy={base.y - r * 0.35} rx={r * 0.25} ry={r * 0.18} fill="rgba(255,255,255,0.2)" />
    </>
  );
}

export default function IsoSceneHero() {
  // ── Floor Tiles ──────────────────────────────────────────────
  const accentTiles = new Set(["0,1","1,3","3,0","4,2","5,1","2,4","-1,2","4,4"]);
  const floorRows: Array<{ gx: number; gy: number; key: string }> = [];
  for (let gy = 5; gy >= 0; gy--)
    for (let gx = -1; gx <= 6; gx++)
      floorRows.push({ gx, gy, key: `${gx},${gy}` });

  // Charger cable path: from car connector to charger base
  const carPlug = iso(2.02, 1.7, 0.35);
  const charBase = iso(2.72, 0.7, 0.42);
  const midCable = iso(2.35, 1.2, 0.08);

  // Sign face
  const signTop = p(iso(0.45, -0.28, 2.1), iso(0.9, -0.28, 2.1), iso(0.9, -0.28, 2.75), iso(0.45, -0.28, 2.75));
  // Sign icon "S" area (simulated with small rectangle)
  const signIcon = p(iso(0.55, -0.28, 2.25), iso(0.82, -0.28, 2.25), iso(0.82, -0.28, 2.6), iso(0.55, -0.28, 2.6));

  // Car hood line (separates hood from roof on right face)
  const hoodLine = [iso(2.0, 0.8, 0.55), iso(2.0, 0.8, 1.2)];

  return (
    <svg viewBox="0 0 760 470" className="w-full h-full select-none" style={{ maxHeight: 470 }}>
      <defs>
        {/* Red tree spheres */}
        <radialGradient id="treeG" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#f87171" />
          <stop offset="60%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#991b1b" />
        </radialGradient>
        <radialGradient id="treeGSm" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fca5a5" />
          <stop offset="60%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
        {/* Screen red glow */}
        <radialGradient id="screenGrad" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
        {/* Glow filter for screen */}
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        {/* Soft shadow for car */}
        <filter id="carShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="2" dy="4" stdDeviation="6" floodColor="#ef4444" floodOpacity="0.15" />
        </filter>
        {/* Gradient for car body top */}
        <linearGradient id="carTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f87171" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
        {/* Platform subtle gradient — charcoal */}
        <linearGradient id="platTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#242428" />
          <stop offset="100%" stopColor="#1a1a1e" />
        </linearGradient>
      </defs>

      {/* ── FLOOR ─────────────────────────────────── */}
      {floorRows.map(({ gx, gy, key }) => {
        const isAcc = accentTiles.has(key);
        return (
          <polygon
            key={key}
            points={p(iso(gx,gy), iso(gx+1,gy), iso(gx+1,gy+1), iso(gx,gy+1))}
            fill={isAcc ? "#1c0808" : (gx + gy) % 2 === 0 ? "#111113" : "#161618"}
            stroke={isAcc ? "#ef444430" : "#2a2a3480"}
            strokeWidth={isAcc ? 1 : 0.7}
          />
        );
      })}

      {/* ── PLATFORM ─────────────────────────────── */}
      {/* Front face (y=2) */}
      <polygon points={p(iso(1.5,2,0), iso(4.1,2,0), iso(4.1,2,0.38), iso(1.5,2,0.38))}
        fill="#141416" />
      {/* Right face (x=4.1) */}
      <polygon points={p(iso(4.1,0,0), iso(4.1,2,0), iso(4.1,2,0.38), iso(4.1,0,0.38))}
        fill="#1a1a1e" />
      {/* Top face */}
      <polygon points={p(iso(1.5,0,0.38), iso(4.1,0,0.38), iso(4.1,2,0.38), iso(1.5,2,0.38))}
        fill="url(#platTopGrad)" />
      {/* Top face edge lines for grid look */}
      {[2,2.5,3,3.5].map(gx => (
        <line key={`ptx${gx}`}
          x1={iso(gx,0,0.38).x} y1={iso(gx,0,0.38).y}
          x2={iso(gx,2,0.38).x} y2={iso(gx,2,0.38).y}
          stroke="#2e2e38" strokeWidth="0.7" />
      ))}
      {[0.5,1,1.5].map(gy => (
        <line key={`pty${gy}`}
          x1={iso(1.5,gy,0.38).x} y1={iso(1.5,gy,0.38).y}
          x2={iso(4.1,gy,0.38).x} y2={iso(4.1,gy,0.38).y}
          stroke="#2e2e38" strokeWidth="0.7" />
      ))}
      {/* Platform border highlight */}
      <polyline
        points={p(iso(1.5,0,0.38), iso(4.1,0,0.38), iso(4.1,2,0.38), iso(1.5,2,0.38), iso(1.5,0,0.38))}
        fill="none" stroke="#3a3a44" strokeWidth="1.2"
      />

      {/* ── TREES (behind everything else) ─────── */}
      <IsoSphere gx={4.05} gy={0.3} gz={0.38} r={22} color="url(#treeG)" shadow="#7f1d1d" />
      <IsoSphere gx={3.65} gy={1.75} gz={0.38} r={26} color="url(#treeG)" shadow="#991b1b" />

      {/* ── CHARGER COLUMN ───────────────────────── */}
      {/* Back face visible at x=2.7 (left face) — just a slight dark sliver */}
      <polygon points={p(iso(2.7,0.2,0.38), iso(2.7,0.75,0.38), iso(2.7,0.75,3.05), iso(2.7,0.2,3.05))}
        fill="#0d0d0f" />
      {/* Front face (y=0.75) */}
      <polygon points={p(iso(2.7,0.75,0.38), iso(3.15,0.75,0.38), iso(3.15,0.75,3.05), iso(2.7,0.75,3.05))}
        fill="#1e1e22" />
      {/* Right face (x=3.15) */}
      <polygon points={p(iso(3.15,0.2,0.38), iso(3.15,0.75,0.38), iso(3.15,0.75,3.05), iso(3.15,0.2,3.05))}
        fill="#161618" />
      {/* Top face */}
      <polygon points={p(iso(2.7,0.2,3.05), iso(3.15,0.2,3.05), iso(3.15,0.75,3.05), iso(2.7,0.75,3.05))}
        fill="#2a2a2e" />
      {/* Charger brand bar — red accent stripe near top */}
      <polygon points={p(iso(2.7,0.75,2.75), iso(3.15,0.75,2.75), iso(3.15,0.75,2.88), iso(2.7,0.75,2.88))}
        fill="#ef4444" />
      <polygon points={p(iso(3.15,0.2,2.75), iso(3.15,0.75,2.75), iso(3.15,0.75,2.88), iso(3.15,0.2,2.88))}
        fill="#dc2626" />
      {/* Charger screen — glowing red panel on front face */}
      <polygon
        points={p(iso(2.7,0.75,1.05), iso(3.15,0.75,1.05), iso(3.15,0.75,2.35), iso(2.7,0.75,2.35))}
        fill="url(#screenGrad)" filter="url(#glow)" opacity="0.85"
      />
      <polygon
        points={p(iso(2.7,0.75,1.05), iso(3.15,0.75,1.05), iso(3.15,0.75,2.35), iso(2.7,0.75,2.35))}
        fill="url(#screenGrad)"
      />
      {/* Screen shine */}
      <polygon
        points={p(iso(2.74,0.75,2.0), iso(2.92,0.75,2.0), iso(2.92,0.75,2.28), iso(2.74,0.75,2.28))}
        fill="white" opacity="0.12"
      />
      {/* Bottom base of charger */}
      <polygon points={p(iso(2.65,0.2,0.38), iso(3.2,0.2,0.38), iso(3.2,0.8,0.38), iso(2.65,0.8,0.38))}
        fill="#2a2a2e" />

      {/* ── CAR SHADOW ───────────────────────────── */}
      <ellipse
        cx={iso(1.0, 1.7, 0).x} cy={iso(1.0, 1.7, 0).y + 8}
        rx={80} ry={22}
        fill="#ef4444" opacity="0.08"
      />

      {/* ── CAR LOWER BODY ───────────────────────── */}
      {/* Front face (y=2.6) — driver's side */}
      <polygon points={p(iso(0,2.6,0), iso(2,2.6,0), iso(2,2.6,0.52), iso(0,2.6,0.52))}
        fill="#991b1b" />
      {/* Right face (x=2) — front of car */}
      <polygon points={p(iso(2,0.8,0), iso(2,2.6,0), iso(2,2.6,0.52), iso(2,0.8,0.52))}
        fill="#b91c1c" />
      {/* Top / hood — lower body roof */}
      <polygon points={p(iso(0,0.8,0.52), iso(2,0.8,0.52), iso(2,2.6,0.52), iso(0,2.6,0.52))}
        fill="url(#carTopGrad)" />

      {/* ── CAR UPPER BODY (cab) ───────────────── */}
      {/* Front face (y=2.45) */}
      <polygon points={p(iso(0.2,2.45,0.52), iso(1.65,2.45,0.52), iso(1.65,2.45,1.25), iso(0.2,2.45,1.25))}
        fill="#991b1b" />
      {/* Windshield overlay on front (y=2.45, glass blue) */}
      <polygon points={p(iso(0.25,2.45,0.6), iso(1.6,2.45,0.6), iso(1.6,2.45,1.18), iso(0.25,2.45,1.18))}
        fill="#1e3860" opacity="0.75" />
      {/* Right face (x=1.65) */}
      <polygon points={p(iso(1.65,0.9,0.52), iso(1.65,2.45,0.52), iso(1.65,2.45,1.25), iso(1.65,0.9,1.25))}
        fill="#b91c1c" />
      {/* Side window on right (x=1.65) */}
      <polygon points={p(iso(1.65,1.0,0.62), iso(1.65,2.3,0.62), iso(1.65,2.3,1.16), iso(1.65,1.0,1.16))}
        fill="#1e3860" opacity="0.6" />
      {/* Cab top (roof) */}
      <polygon points={p(iso(0.2,0.9,1.25), iso(1.65,0.9,1.25), iso(1.65,2.45,1.25), iso(0.2,2.45,1.25))}
        fill="#f87171" />

      {/* ── CAR DETAILS ──────────────────────────── */}
      {/* Front grille area (right face, x=2, low) */}
      <polygon points={p(iso(2,0.8,0.08), iso(2,1.2,0.08), iso(2,1.2,0.42), iso(2,0.8,0.42))}
        fill="#1a1a1e" opacity="0.85" />
      {/* Headlights */}
      <polygon points={p(iso(2,0.82,0.36), iso(2,1.05,0.36), iso(2,1.05,0.45), iso(2,0.82,0.45))}
        fill="#fbbf24" opacity="0.9" />
      {/* Front wheel arch right (x=2 face) */}
      <ellipse
        cx={iso(2,1.1,0).x} cy={iso(2,1.1,0).y - 5}
        rx={10} ry={15}
        fill="#111113"
      />
      {/* Rear wheel arch right face */}
      <ellipse
        cx={iso(2,2.3,0).x} cy={iso(2,2.3,0).y - 5}
        rx={10} ry={15}
        fill="#111113"
      />
      {/* Front bumper lip */}
      <polygon points={p(iso(2,0.8,0), iso(2,2.6,0), iso(2,2.6,0.08), iso(2,0.8,0.08))}
        fill="#7f1d1d" />

      {/* ── CHARGING CABLE ───────────────────────── */}
      {/* Cable connector on car */}
      <circle cx={carPlug.x} cy={carPlug.y} r={4} fill="#ef4444" opacity="0.9" />
      <path
        d={`M ${carPlug.x},${carPlug.y} C ${midCable.x + 10},${midCable.y} ${charBase.x - 8},${charBase.y - 10} ${charBase.x},${charBase.y}`}
        stroke="#ef4444" strokeWidth="2.5" fill="none" strokeLinecap="round"
        opacity="0.75" strokeDasharray="4 2"
      />
      <circle cx={charBase.x} cy={charBase.y} r={3} fill="#ef4444" opacity="0.9" />

      {/* ── SIGN POST ────────────────────────────── */}
      {/* Post shaft */}
      <polygon points={p(iso(0.68,-0.22,0), iso(0.76,-0.22,0), iso(0.76,-0.22,2.9), iso(0.68,-0.22,2.9))}
        fill="#3a3a40" />
      <polygon points={p(iso(0.76,-0.3,0), iso(0.76,-0.22,0), iso(0.76,-0.22,2.9), iso(0.76,-0.3,2.9))}
        fill="#242428" />
      {/* Sign board */}
      <polygon points={signTop} fill="#ef4444" />
      {/* Sign board right-face sliver */}
      <polygon points={p(iso(0.9,-0.22,2.1), iso(0.9,-0.28,2.1), iso(0.9,-0.28,2.75), iso(0.9,-0.22,2.75))}
        fill="#b91c1c" />
      {/* Sign icon — "⚡" simplified: white lightning shape */}
      <polygon
        points={p(iso(0.73,-0.28,2.52), iso(0.82,-0.28,2.52), iso(0.68,-0.28,2.37), iso(0.78,-0.28,2.37), iso(0.62,-0.28,2.2), iso(0.72,-0.28,2.2), iso(0.6,-0.28,2.45), iso(0.7,-0.28,2.45))}
        fill="white" opacity="0.9"
      />

      {/* ── ROAD MARKINGS on floor ───────────────── */}
      {/* Dashed lines suggesting a parking bay */}
      {[0.5, 0.52, 0.54].map((y, i) => (
        <line key={`rm${i}`}
          x1={iso(-0.5,y+2.2).x} y1={iso(-0.5,y+2.2).y}
          x2={iso(0.0,y+2.2).x}  y2={iso(0.0,y+2.2).y}
          stroke="#ef444418" strokeWidth="6" strokeLinecap="square"
        />
      ))}
      <line
        x1={iso(0.0,0.8).x} y1={iso(0.0,0.8).y}
        x2={iso(0.0,2.6).x} y2={iso(0.0,2.6).y}
        stroke="#2e2e38" strokeWidth="1" strokeDasharray="6 4"
      />
      <line
        x1={iso(2.0,0.8).x} y1={iso(2.0,0.8).y}
        x2={iso(2.0,2.6).x} y2={iso(2.0,2.6).y}
        stroke="#2e2e38" strokeWidth="1" strokeDasharray="6 4"
      />

      {/* ── AMBIENT GLOW under charger screen ────── */}
      <ellipse
        cx={iso(2.925, 0.75, 1.5).x}
        cy={iso(2.925, 0.75, 1.5).y + 20}
        rx={28} ry={10}
        fill="#ef4444" opacity="0.06" filter="url(#glow)"
      />
    </svg>
  );
}
