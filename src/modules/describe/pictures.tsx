/**
 * Hand-drawn SVG pictures for "Describe the picture" (one per scene id in scenes.ts).
 * Simple flat shapes on a 400 × 260 canvas. Made for this app, so free to use.
 */
import type { ReactNode } from "react";

const W = 400;
const H = 260;

function Sun({ x, y, r = 22 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return (
          <line key={i} x1={x + Math.cos(a) * (r + 6)} y1={y + Math.sin(a) * (r + 6)} x2={x + Math.cos(a) * (r + 16)} y2={y + Math.sin(a) * (r + 16)} stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
        );
      })}
      <circle cx={x} cy={y} r={r} fill="#fbbf24" />
    </g>
  );
}

function Cloud({ x, y, s = 1, color = "#ffffff" }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
      <ellipse cx="0" cy="0" rx="30" ry="16" />
      <ellipse cx="25" cy="-8" rx="22" ry="18" />
      <ellipse cx="48" cy="2" rx="24" ry="14" />
    </g>
  );
}

function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-8" y="-10" width="16" height="60" rx="3" fill="#92400e" />
      <circle cx="0" cy="-30" r="34" fill="#16a34a" />
      <circle cx="-24" cy="-12" r="22" fill="#15803d" />
      <circle cx="24" cy="-12" r="22" fill="#15803d" />
    </g>
  );
}

function House({ x, y, s = 1, wall = "#fde68a", roof = "#b91c1c" }: { x: number; y: number; s?: number; wall?: string; roof?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="0" y="0" width="60" height="45" fill={wall} />
      <polygon points="-6,0 30,-28 66,0" fill={roof} />
      <rect x="24" y="22" width="13" height="23" fill="#78350f" />
      <rect x="7" y="10" width="12" height="11" fill="#bae6fd" stroke="#475569" strokeWidth="1.5" />
      <rect x="42" y="10" width="12" height="11" fill="#bae6fd" stroke="#475569" strokeWidth="1.5" />
    </g>
  );
}

function Countryside() {
  return (
    <>
      <rect width={W} height={H} fill="#bae6fd" />
      <Sun x={340} y={50} />
      <Cloud x={80} y={50} />
      <rect y="150" width={W} height="110" fill="#86efac" />
      <path d="M0 235 C 120 200, 260 200, 400 175 L 400 205 C 270 228, 130 230, 0 262 Z" fill="#9ca3af" />
      <path d="M0 249 C 120 216, 260 216, 400 190" stroke="#f8fafc" strokeWidth="3" strokeDasharray="14 12" fill="none" />
      <House x={265} y={108} s={0.9} />
      <Tree x={130} y={150} />
      {/* red car */}
      <g transform="translate(180 192)">
        <rect x="0" y="0" width="70" height="20" rx="6" fill="#dc2626" />
        <path d="M12 0 L 22 -14 L 50 -14 L 60 0 Z" fill="#dc2626" />
        <path d="M24 -11 L 34 -11 L 34 -1 L 18 -1 Z M38 -11 L 48 -11 L 55 -1 L 38 -1 Z" fill="#e0f2fe" />
        <circle cx="16" cy="21" r="8" fill="#1f2937" />
        <circle cx="54" cy="21" r="8" fill="#1f2937" />
      </g>
    </>
  );
}

function Breakfast() {
  return (
    <>
      <rect width={W} height={H} fill="#fef3c7" />
      <rect x="40" y="30" width="90" height="70" fill="#bae6fd" stroke="#ffffff" strokeWidth="6" />
      <line x1="85" y1="30" x2="85" y2="100" stroke="#ffffff" strokeWidth="4" />
      {/* table */}
      <rect y="150" width={W} height="110" fill="#b45309" />
      <rect y="150" width={W} height="10" fill="#92400e" />
      {/* plate with bread */}
      <ellipse cx="200" cy="195" rx="70" ry="22" fill="#ffffff" stroke="#e5e7eb" strokeWidth="3" />
      <path d="M165 192 Q 165 165 185 165 L 220 165 Q 240 165 238 190 Z" fill="#d97706" />
      <path d="M172 190 Q 172 172 188 172 L 218 172 Q 232 172 231 188 Z" fill="#fcd34d" />
      {/* cup of coffee with steam */}
      <g transform="translate(70 150)">
        <path d="M0 0 L 50 0 L 44 40 Q 25 48 6 40 Z" fill="#2563eb" />
        <path d="M50 8 Q 68 10 62 24 Q 58 32 46 30" stroke="#2563eb" strokeWidth="6" fill="none" />
        <ellipse cx="25" cy="2" rx="22" ry="5" fill="#78350f" />
        <path d="M15 -8 Q 10 -20 18 -30 M30 -8 Q 25 -20 33 -32" stroke="#9ca3af" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
      {/* apple */}
      <g transform="translate(305 180)">
        <circle cx="-9" cy="0" r="17" fill="#dc2626" />
        <circle cx="9" cy="0" r="17" fill="#dc2626" />
        <rect x="-2" y="-26" width="4" height="12" fill="#78350f" />
        <ellipse cx="10" cy="-22" rx="9" ry="4" fill="#16a34a" />
      </g>
      {/* egg in egg cup */}
      <g transform="translate(355 175)">
        <ellipse cx="0" cy="-12" rx="13" ry="17" fill="#fff7ed" />
        <path d="M-15 -2 L 15 -2 L 10 18 L -10 18 Z" fill="#16a34a" />
      </g>
    </>
  );
}

function Park() {
  return (
    <>
      <rect width={W} height={H} fill="#bae6fd" />
      <Cloud x={230} y={40} s={0.8} />
      {/* bird */}
      <path d="M90 45 Q 100 35 110 45 Q 120 35 130 45" stroke="#1f2937" strokeWidth="3" fill="none" />
      <rect y="140" width={W} height="120" fill="#4ade80" />
      <Tree x={320} y={140} s={1.1} />
      {/* bench under the tree */}
      <g transform="translate(280 175)">
        <rect x="0" y="0" width="80" height="8" fill="#92400e" />
        <rect x="0" y="-16" width="80" height="7" fill="#92400e" />
        <rect x="6" y="8" width="6" height="20" fill="#57534e" />
        <rect x="68" y="8" width="6" height="20" fill="#57534e" />
      </g>
      {/* flowers */}
      {[40, 70, 250].map((x) => (
        <g key={x} transform={`translate(${x} 225)`}>
          <line x1="0" y1="0" x2="0" y2="20" stroke="#15803d" strokeWidth="3" />
          <circle cx="0" cy="-2" r="7" fill="#f472b6" />
          <circle cx="0" cy="-2" r="3" fill="#fde047" />
        </g>
      ))}
      {/* child */}
      <g transform="translate(150 160)">
        <circle cx="0" cy="0" r="13" fill="#fcd34d" />
        <path d="M-12 -4 Q 0 -20 12 -4" fill="#78350f" />
        <path d="M-14 14 L 14 14 L 18 50 L -18 50 Z" fill="#7c3aed" />
        <line x1="-14" y1="20" x2="-30" y2="36" stroke="#fcd34d" strokeWidth="5" strokeLinecap="round" />
        <line x1="14" y1="20" x2="30" y2="30" stroke="#fcd34d" strokeWidth="5" strokeLinecap="round" />
        <line x1="-7" y1="50" x2="-8" y2="70" stroke="#1f2937" strokeWidth="5" strokeLinecap="round" />
        <line x1="7" y1="50" x2="9" y2="70" stroke="#1f2937" strokeWidth="5" strokeLinecap="round" />
      </g>
      {/* ball */}
      <circle cx="195" cy="218" r="12" fill="#ef4444" />
      <path d="M183 218 Q 195 212 207 218" stroke="#ffffff" strokeWidth="2" fill="none" />
      {/* dog */}
      <g transform="translate(70 200)">
        <ellipse cx="0" cy="0" rx="26" ry="13" fill="#a16207" />
        <circle cx="26" cy="-10" r="11" fill="#a16207" />
        <ellipse cx="30" cy="-20" rx="4" ry="8" fill="#713f12" />
        <circle cx="30" cy="-12" r="2" fill="#1f2937" />
        <line x1="-26" y1="-4" x2="-38" y2="-14" stroke="#a16207" strokeWidth="5" strokeLinecap="round" />
        {[-16, -6, 8, 18].map((x) => (
          <line key={x} x1={x} y1="8" x2={x} y2="24" stroke="#a16207" strokeWidth="5" strokeLinecap="round" />
        ))}
      </g>
    </>
  );
}

function LivingRoom() {
  return (
    <>
      <rect width={W} height={H} fill="#e9d5ff" />
      <rect y="200" width={W} height="60" fill="#a16207" />
      {/* window */}
      <rect x="300" y="30" width="75" height="80" fill="#bae6fd" stroke="#ffffff" strokeWidth="6" />
      <line x1="337" y1="30" x2="337" y2="110" stroke="#ffffff" strokeWidth="4" />
      {/* picture on the wall */}
      <rect x="110" y="35" width="70" height="50" fill="#fef3c7" stroke="#78350f" strokeWidth="5" />
      <polygon points="118,78 140,52 158,78" fill="#16a34a" />
      <circle cx="165" cy="50" r="6" fill="#f59e0b" />
      {/* clock */}
      <circle cx="230" cy="58" r="20" fill="#ffffff" stroke="#1f2937" strokeWidth="4" />
      <line x1="230" y1="58" x2="230" y2="45" stroke="#1f2937" strokeWidth="3" strokeLinecap="round" />
      <line x1="230" y1="58" x2="240" y2="62" stroke="#1f2937" strokeWidth="3" strokeLinecap="round" />
      {/* sofa */}
      <g transform="translate(90 135)">
        <rect x="0" y="0" width="170" height="45" rx="10" fill="#2563eb" />
        <rect x="-12" y="25" width="194" height="40" rx="10" fill="#1d4ed8" />
        <rect x="-4" y="65" width="10" height="10" fill="#1f2937" />
        <rect x="164" y="65" width="10" height="10" fill="#1f2937" />
      </g>
      {/* cat sleeping on the sofa */}
      <g transform="translate(170 150)">
        <ellipse cx="0" cy="0" rx="28" ry="13" fill="#f97316" />
        <circle cx="24" cy="-4" r="11" fill="#f97316" />
        <polygon points="17,-12 20,-22 25,-13" fill="#f97316" />
        <polygon points="26,-13 31,-21 33,-10" fill="#f97316" />
        <path d="M20 -3 q 3 2 6 0" stroke="#1f2937" strokeWidth="1.5" fill="none" />
        <path d="M-28 4 Q -40 8 -32 -6" stroke="#f97316" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
      {/* lamp next to the sofa */}
      <g transform="translate(45 95)">
        <polygon points="-18,0 18,0 10,-28 -10,-28" fill="#fde047" />
        <rect x="-2" y="0" width="4" height="95" fill="#57534e" />
        <ellipse cx="0" cy="97" rx="16" ry="5" fill="#57534e" />
      </g>
      {/* small table with a book */}
      <g transform="translate(300 180)">
        <rect x="0" y="0" width="70" height="8" fill="#78350f" />
        <rect x="6" y="8" width="6" height="30" fill="#78350f" />
        <rect x="58" y="8" width="6" height="30" fill="#78350f" />
        <rect x="16" y="-10" width="36" height="10" fill="#dc2626" />
        <rect x="16" y="-10" width="36" height="3" fill="#fef2f2" />
      </g>
    </>
  );
}

function RainyCity() {
  return (
    <>
      <rect width={W} height={H} fill="#94a3b8" />
      <Cloud x={40} y={30} s={1.1} color="#64748b" />
      <Cloud x={250} y={25} s={1.2} color="#64748b" />
      <House x={30} y={95} s={1.3} wall="#fca5a5" roof="#475569" />
      <House x={240} y={100} s={1.2} wall="#fde68a" roof="#475569" />
      <rect y="190" width={W} height="70" fill="#4b5563" />
      {[30, 90, 150, 210, 270, 330].map((x) => (
        <rect key={x} x={x} y="222" width="30" height="6" fill="#f8fafc" />
      ))}
      {/* traffic light */}
      <g transform="translate(205 110)">
        <rect x="-2" y="40" width="5" height="45" fill="#1f2937" />
        <rect x="-10" y="0" width="21" height="45" rx="4" fill="#1f2937" />
        <circle cx="0" cy="10" r="6" fill="#ef4444" />
        <circle cx="0" cy="23" r="6" fill="#57534e" />
        <circle cx="0" cy="36" r="6" fill="#57534e" />
      </g>
      {/* bicycle in front of the house */}
      <g transform="translate(110 180)" stroke="#0f766e" strokeWidth="3.5" fill="none">
        <circle cx="0" cy="0" r="13" />
        <circle cx="42" cy="0" r="13" />
        <path d="M0 0 L 16 -20 L 34 -20 L 42 0 M16 -20 L 22 0 L 0 0 M34 -20 L 36 -28" />
      </g>
      {/* woman with an umbrella */}
      <g transform="translate(300 175)">
        <path d="M-35 -40 Q 0 -78 35 -40 Z" fill="#7c3aed" />
        <line x1="0" y1="-40" x2="0" y2="-5" stroke="#1f2937" strokeWidth="3" />
        <circle cx="-10" cy="-22" r="10" fill="#fcd34d" />
        <path d="M-22 -10 L 2 -10 L 8 30 L -28 30 Z" fill="#0ea5e9" />
        <line x1="-16" y1="30" x2="-18" y2="48" stroke="#1f2937" strokeWidth="5" strokeLinecap="round" />
        <line x1="-4" y1="30" x2="0" y2="48" stroke="#1f2937" strokeWidth="5" strokeLinecap="round" />
      </g>
      {/* rain */}
      {Array.from({ length: 40 }, (_, i) => {
        const x = (i * 53) % W;
        const y = 50 + ((i * 37) % 170);
        return <line key={i} x1={x} y1={y} x2={x - 5} y2={y + 14} stroke="#dbeafe" strokeWidth="2" strokeLinecap="round" />;
      })}
    </>
  );
}

function Beach() {
  return (
    <>
      <rect width={W} height={H} fill="#7dd3fc" />
      <Sun x={60} y={50} />
      <rect y="120" width={W} height="70" fill="#0284c7" />
      <path d="M0 125 q 20 -6 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0" stroke="#e0f2fe" strokeWidth="2" fill="none" />
      {/* sailing boat */}
      <g transform="translate(270 140)">
        <path d="M-30 0 L 30 0 L 20 14 L -20 14 Z" fill="#b45309" />
        <line x1="0" y1="0" x2="0" y2="-50" stroke="#1f2937" strokeWidth="3" />
        <polygon points="3,-48 3,-4 32,-4" fill="#ffffff" />
      </g>
      <path d="M0 180 Q 200 165 400 180 L 400 260 L 0 260 Z" fill="#fde68a" />
      {/* beach umbrella */}
      <g transform="translate(140 175)">
        <line x1="0" y1="-50" x2="8" y2="50" stroke="#57534e" strokeWidth="4" />
        <path d="M-60 -30 Q 0 -90 60 -40 Z" fill="#ef4444" />
        <path d="M-20 -48 Q 0 -80 20 -44 Z" fill="#fef2f2" />
      </g>
      {/* man sitting in a deckchair */}
      <g transform="translate(150 215)">
        <path d="M-30 20 L -10 -15 L 30 -15 L 40 20" stroke="#2563eb" strokeWidth="5" fill="none" />
        <circle cx="0" cy="-40" r="11" fill="#d6a37b" />
        <path d="M-10 -28 L 10 -28 L 12 -8 L -10 -8 Z" fill="#16a34a" />
        <path d="M10 -8 L 36 -6 L 40 14" stroke="#d6a37b" strokeWidth="6" fill="none" strokeLinecap="round" />
        {/* ice cream in his hand */}
        <line x1="10" y1="-24" x2="24" y2="-34" stroke="#d6a37b" strokeWidth="5" strokeLinecap="round" />
        <polygon points="20,-36 30,-36 25,-22" fill="#d97706" />
        <circle cx="25" cy="-40" r="7" fill="#f9a8d4" />
      </g>
    </>
  );
}

/** A simple standing person, seen from the front. x/y = middle of the head. */
function Person({ x, y, skin, hair, top, legs = "#1f2937", longHair = false, children }: { x: number; y: number; skin: string; hair: string; top: string; legs?: string; longHair?: boolean; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {longHair && <path d="M-16 -2 Q -16 -18 0 -18 Q 16 -18 16 -2 L 16 18 L -16 18 Z" fill={hair} />}
      <rect x="-11" y="58" width="9" height="34" rx="3" fill={legs} />
      <rect x="2" y="58" width="9" height="34" rx="3" fill={legs} />
      <path d="M-16 15 Q 0 9 16 15 L 17 64 L -17 64 Z" fill={top} />
      <circle cx="0" cy="0" r="13" fill={skin} />
      <path d="M-13 -2 Q -12 -16 0 -16 Q 12 -16 13 -2 Q 0 -10 -13 -2 Z" fill={hair} />
      <circle cx="-4.5" cy="1" r="1.6" fill="#1f2937" />
      <circle cx="4.5" cy="1" r="1.6" fill="#1f2937" />
      <path d="M-4 6 q 4 3 8 0" stroke="#1f2937" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {children}
    </g>
  );
}

function Winter() {
  return (
    <>
      <rect width={W} height={H} fill="#bfdbfe" />
      {/* mountains with snow on top */}
      <polygon points="-20,160 90,40 200,160" fill="#64748b" />
      <polygon points="90,40 62,71 80,66 92,78 104,64 120,72" fill="#ffffff" />
      <polygon points="130,160 260,22 400,160" fill="#475569" />
      <polygon points="260,22 226,58 246,54 262,70 278,54 298,60" fill="#ffffff" />
      <path d="M0 150 Q 200 125 400 150 L 400 260 L 0 260 Z" fill="#f8fafc" />
      <path d="M0 215 Q 180 190 400 222" stroke="#dbeafe" strokeWidth="5" fill="none" />
      {/* snowy tree */}
      <g transform="translate(48 120)">
        <rect x="-6" y="55" width="12" height="22" fill="#78350f" />
        <polygon points="0,-30 -24,12 24,12" fill="#15803d" />
        <polygon points="0,-6 -31,38 31,38" fill="#15803d" />
        <polygon points="0,18 -37,60 37,60" fill="#15803d" />
        <polygon points="0,-30 -11,-10 0,-15 11,-10" fill="#ffffff" />
        <path d="M-31 38 L -20 23 L 0 32 L 20 23 L 31 38 L 0 41 Z" fill="#ffffff" />
      </g>
      {/* child pulling a sled */}
      <g>
        <path d="M222 190 L 176 206" stroke="#1f2937" strokeWidth="2.5" />
        <g transform="translate(118 206)">
          <rect x="0" y="0" width="60" height="7" rx="3" fill="#b45309" />
          <path d="M-4 22 L 58 22 Q 70 22 66 8" stroke="#7f1d1d" strokeWidth="4" fill="none" strokeLinecap="round" />
          <line x1="10" y1="7" x2="10" y2="21" stroke="#7f1d1d" strokeWidth="4" />
          <line x1="48" y1="7" x2="48" y2="21" stroke="#7f1d1d" strokeWidth="4" />
        </g>
        <g transform="translate(244 150) scale(0.82)">
          <Person x={0} y={0} skin="#d6a37b" hair="#78350f" top="#dc2626">
            <path d="M-14 -4 Q -13 -20 0 -20 Q 13 -20 14 -4 Z" fill="#2563eb" />
            <circle cx="0" cy="-22" r="5" fill="#ffffff" />
            <line x1="-14" y1="24" x2="-27" y2="47" stroke="#b91c1c" strokeWidth="8" strokeLinecap="round" />
            <line x1="14" y1="24" x2="24" y2="42" stroke="#b91c1c" strokeWidth="8" strokeLinecap="round" />
          </Person>
        </g>
      </g>
      {/* snowman */}
      <g transform="translate(330 150)" stroke="#94a3b8" strokeWidth="2">
        <circle cx="0" cy="56" r="33" fill="#ffffff" />
        <circle cx="0" cy="14" r="24" fill="#ffffff" />
        <circle cx="0" cy="-18" r="17" fill="#ffffff" />
        <path d="M22 8 L 48 -10 M-22 8 L -44 -6" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
        <g stroke="none">
          <rect x="-22" y="-35" width="44" height="6" rx="2" fill="#1f2937" />
          <rect x="-13" y="-57" width="26" height="24" fill="#1f2937" />
          <circle cx="-6" cy="-21" r="2.4" fill="#1f2937" />
          <circle cx="6" cy="-21" r="2.4" fill="#1f2937" />
          <polygon points="0,-18 0,-12 -21,-12" fill="#f97316" />
          {[8, 20, 46].map((y) => <circle key={y} cx="0" cy={y} r="2.8" fill="#1f2937" />)}
        </g>
      </g>
      {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={(i * 71) % W} cy={12 + ((i * 47) % 235)} r="2.6" fill="#ffffff" />)}
    </>
  );
}

function Kitchen() {
  return (
    <>
      <rect width={W} height={H} fill="#fef9c3" />
      <rect y="195" width={W} height="65" fill="#d6d3d1" />
      {/* window */}
      <rect x="38" y="28" width="84" height="66" fill="#bae6fd" stroke="#ffffff" strokeWidth="6" />
      <line x1="80" y1="28" x2="80" y2="94" stroke="#ffffff" strokeWidth="4" />
      {/* fridge */}
      <g transform="translate(320 52)">
        <rect x="0" y="0" width="64" height="152" rx="6" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2.5" />
        <line x1="0" y1="50" x2="64" y2="50" stroke="#94a3b8" strokeWidth="2.5" />
        <rect x="8" y="24" width="5" height="18" rx="2" fill="#475569" />
        <rect x="8" y="58" width="5" height="30" rx="2" fill="#475569" />
      </g>
      {/* man cooking */}
      <Person x={195} y={106} skin="#fcd34d" hair="#7c2d12" top="#2563eb" legs="#334155">
        <path d="M-10 26 L 10 26 L 13 66 L -13 66 Z" fill="#ffffff" />
        <line x1="-15" y1="22" x2="-24" y2="46" stroke="#fcd34d" strokeWidth="6" strokeLinecap="round" />
        <path d="M15 22 L 32 30 L 44 14" stroke="#fcd34d" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="44" y1="14" x2="60" y2="34" stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" />
      </Person>
      {/* stove with a big pot */}
      <g transform="translate(228 152)">
        <rect x="0" y="0" width="84" height="54" rx="3" fill="#57534e" />
        <rect x="0" y="0" width="84" height="6" fill="#1c1917" />
        <rect x="16" y="20" width="52" height="26" rx="3" fill="#1c1917" />
        {[14, 32, 52, 70].map((x) => <circle key={x} cx={x} cy="13" r="3" fill="#e7e5e4" />)}
        <rect x="18" y="-30" width="50" height="30" rx="4" fill="#dc2626" />
        <ellipse cx="43" cy="-30" rx="25" ry="5" fill="#fb923c" />
        <path d="M18 -20 h -8 M68 -20 h 8" stroke="#7f1d1d" strokeWidth="5" strokeLinecap="round" />
        <path d="M34 -42 q -5 -9 2 -18 M52 -42 q -5 -9 2 -18" stroke="#a8a29e" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
      {/* table with tomatoes and a knife */}
      <g transform="translate(14 184)">
        <rect x="8" y="10" width="8" height="58" fill="#78350f" />
        <rect x="132" y="10" width="8" height="58" fill="#78350f" />
        <rect x="0" y="0" width="148" height="11" rx="2" fill="#92400e" />
        {[24, 48, 72].map((x) => (
          <g key={x}>
            <circle cx={x} cy="-10" r="11" fill="#ef4444" />
            <path d={`M${x - 5} -20 L ${x} -17 L ${x + 5} -20 L ${x} -23 Z`} fill="#15803d" />
          </g>
        ))}
        <path d="M94 -3 L 122 -3 L 122 -10 Q 104 -10 94 -3 Z" fill="#cbd5e1" stroke="#64748b" strokeWidth="1" />
        <rect x="121" y="-10" width="20" height="7" rx="3" fill="#1f2937" />
      </g>
    </>
  );
}

function TrainStation() {
  return (
    <>
      <rect width={W} height={H} fill="#e0f2fe" />
      {/* roof with a hanging clock */}
      <polygon points="0,0 400,0 400,20 0,34" fill="#475569" />
      <line x1="300" y1="20" x2="300" y2="42" stroke="#1f2937" strokeWidth="4" />
      <circle cx="300" cy="62" r="21" fill="#ffffff" stroke="#1f2937" strokeWidth="4" />
      <line x1="300" y1="62" x2="300" y2="47" stroke="#1f2937" strokeWidth="3" strokeLinecap="round" />
      <line x1="300" y1="62" x2="311" y2="62" stroke="#1f2937" strokeWidth="4" strokeLinecap="round" />
      {/* red train */}
      <g transform="translate(0 70)">
        <path d="M0 0 L 205 0 Q 246 6 258 62 L 258 92 L 0 92 Z" fill="#dc2626" />
        <rect y="62" width="258" height="9" fill="#ffffff" />
        <path d="M204 14 Q 230 18 239 50 L 204 50 Z" fill="#bae6fd" stroke="#7f1d1d" strokeWidth="2" />
        {[12, 60, 150].map((x) => <rect key={x} x={x} y="16" width="38" height="30" rx="4" fill="#bae6fd" stroke="#7f1d1d" strokeWidth="2" />)}
        <rect x="107" y="12" width="34" height="78" rx="3" fill="#fca5a5" stroke="#7f1d1d" strokeWidth="2" />
        <rect x="113" y="18" width="22" height="28" rx="2" fill="#bae6fd" />
        <circle cx="248" cy="78" r="5" fill="#fde047" />
        {[28, 74, 180, 226].map((x) => <circle key={x} cx={x} cy="94" r="10" fill="#1f2937" />)}
      </g>
      <rect y="174" width={W} height="5" fill="#57534e" />
      {/* platform */}
      <rect y="180" width={W} height="80" fill="#a8a29e" />
      <rect y="186" width={W} height="6" fill="#ffffff" />
      {/* bench */}
      <g transform="translate(170 205)">
        <rect x="0" y="-18" width="86" height="8" rx="2" fill="#92400e" />
        <rect x="0" y="0" width="86" height="8" rx="2" fill="#92400e" />
        <rect x="8" y="-14" width="6" height="38" fill="#44403c" />
        <rect x="72" y="-14" width="6" height="38" fill="#44403c" />
      </g>
      {/* woman with a suitcase */}
      <Person x={308} y={136} skin="#a16207" hair="#1c1917" top="#16a34a" longHair>
        <line x1="-15" y1="22" x2="-23" y2="48" stroke="#a16207" strokeWidth="6" strokeLinecap="round" />
        <line x1="15" y1="22" x2="30" y2="46" stroke="#a16207" strokeWidth="6" strokeLinecap="round" />
      </Person>
      <g transform="translate(328 188)">
        <path d="M6 4 v -8 h 20 v 8" stroke="#1f2937" strokeWidth="3.5" fill="none" />
        <rect x="-6" y="4" width="44" height="38" rx="5" fill="#2563eb" />
        <path d="M5 4 v 38 M27 4 v 38" stroke="#1e3a8a" strokeWidth="3" />
      </g>
    </>
  );
}

function Market() {
  return (
    <>
      <rect width={W} height={H} fill="#bae6fd" />
      <House x={14} y={88} s={1.25} wall="#fecaca" roof="#475569" />
      <House x={318} y={84} s={1.25} wall="#fef3c7" roof="#b91c1c" />
      <rect y="142" width={W} height="118" fill="#d6d3d1" />
      {/* saleswoman behind the stall */}
      <Person x={150} y={106} skin="#fcd34d" hair="#b45309" top="#7c3aed" longHair>
        <path d="M-9 26 L 9 26 L 12 66 L -12 66 Z" fill="#ffffff" />
        <path d="M15 22 L 34 28 L 48 16" stroke="#fcd34d" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="52" cy="10" r="7" fill="#dc2626" />
      </Person>
      {/* stall */}
      <rect x="62" y="58" width="6" height="180" fill="#78350f" />
      <rect x="252" y="58" width="6" height="180" fill="#78350f" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${62 + i * 24.5} 34 h 24.5 l 3 34 q -14 12 -26 0 Z`} fill={i % 2 ? "#ffffff" : "#16a34a"} />)}
      <rect x="54" y="172" width="212" height="62" fill="#b45309" />
      <rect x="54" y="172" width="212" height="9" fill="#92400e" />
      {/* apples */}
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={78 + i * 15} cy="164" r="8.5" fill="#dc2626" />)}
      {[0, 1, 2].map((i) => <circle key={i} cx={85.5 + i * 15} cy="151" r="8.5" fill="#ef4444" />)}
      {/* bananas */}
      {[0, 1, 2].map((i) => <path key={i} d={`M${148 + i * 7} 152 q 5 20 28 18`} stroke={i % 2 ? "#facc15" : "#eab308"} strokeWidth="7.5" fill="none" strokeLinecap="round" />)}
      {/* flowers in a bucket */}
      <g transform="translate(228 150)">
        {[-12, 0, 12].map((x, i) => (
          <g key={x}>
            <line x1={x / 2} y1="4" x2={x} y2="-14" stroke="#15803d" strokeWidth="3" />
            <circle cx={x} cy="-17" r="7.5" fill={["#f472b6", "#fb923c", "#f472b6"][i]} />
            <circle cx={x} cy="-17" r="3" fill="#fde047" />
          </g>
        ))}
        <path d="M-12 2 L 12 2 L 9 22 L -9 22 Z" fill="#64748b" />
      </g>
      {/* customer with a basket */}
      <Person x={306} y={148} skin="#a16207" hair="#1c1917" top="#ea580c">
        <path d="M-15 22 L -30 34 L -42 24" stroke="#a16207" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="15" y1="22" x2="30" y2="42" stroke="#a16207" strokeWidth="6" strokeLinecap="round" />
        <path d="M18 58 Q 34 26 50 58" stroke="#78350f" strokeWidth="4" fill="none" />
        <path d="M14 57 L 54 57 L 48 80 L 20 80 Z" fill="#d97706" />
        <path d="M17 65 h 34 M19 72 h 31" stroke="#92400e" strokeWidth="2" />
      </Person>
    </>
  );
}

const PICTURES: Record<string, () => ReactNode> = {
  countryside: Countryside,
  breakfast: Breakfast,
  park: Park,
  "living-room": LivingRoom,
  "rainy-city": RainyCity,
  beach: Beach,
  winter: Winter,
  kitchen: Kitchen,
  "train-station": TrainStation,
  market: Market,
};

/** The picture for a scene id, scaled to the available width. */
export function ScenePicture({ id, alt }: { id: string; alt: string }) {
  const Drawing = PICTURES[id];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={alt} className="block h-auto w-full rounded-xl">
      {Drawing ? <Drawing /> : <rect width={W} height={H} fill="#e5e7eb" />}
    </svg>
  );
}

/** Ids that have a drawing (used by the tests). */
export const PICTURE_IDS = Object.keys(PICTURES);
