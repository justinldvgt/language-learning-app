import type { ReactNode } from "react";

/**
 * The Frankfurt skyline as flat, vivid shapes. Drawn by hand, no image files.
 *
 * Every tower is drawn from x = 0 with its foot at y = 0 (up is negative), about 2 units per metre,
 * so the heights compare like the real ones. `Skyline` then places them: one arrangement for wide
 * screens (landmarks left and right of the reading column) and one for phones and tablets (landmarks in the middle).
 */
type TowerProps = { color: string; windows: string };

/** Body of a building: flat colour, window dots and a darker right side for depth. */
function Body({ d, color, windows, shade }: TowerProps & { d: string; shade?: string }) {
  return (
    <>
      <path d={d} fill={color} />
      <path d={d} fill={windows} />
      {shade && <path d={shade} fill="#0a0a3c" opacity="0.24" />}
    </>
  );
}

/** Commerzbank Tower (259 m): three staggered shafts, sky gardens, yellow top and antenna. */
function Commerzbank(props: TowerProps) {
  return (
    <>
      <path d="M 49 -510 V -610 H 53 V -510 Z" fill="#ffffff" />
      <Body {...props} d="M 0 0 V -440 H 30 V -518 H 72 V -470 H 104 V 0 Z" shade="M 72 0 V -470 H 104 V 0 Z" />
      <path d="M 0 -440 H 30 V -424 H 0 Z M 30 -518 H 72 V -498 H 30 Z M 72 -470 H 104 V -454 H 72 Z" fill="#ffe100" />
      <path d="M 6 -350 H 26 V -318 H 6 Z M 78 -290 H 98 V -258 H 78 Z M 6 -210 H 26 V -178 H 6 Z M 40 -400 H 62 V -368 H 40 Z M 40 -150 H 62 V -118 H 40 Z" fill="#7dffcf" />
    </>
  );
}

/** Messeturm (257 m): the "pencil" with a round shaft and a pyramid on top. */
function Messeturm(props: TowerProps) {
  return (
    <>
      <Body {...props} d="M 0 0 V -390 H 10 V -446 H 78 V -390 H 88 V 0 Z" shade="M 60 0 V -446 H 78 V -390 H 88 V 0 Z" />
      <path d="M 10 -446 L 44 -516 L 78 -446 Z" fill="#ffffff" />
      <path d="M 44 -516 L 78 -446 H 54 Z" fill="#0a0a3c" opacity="0.28" />
    </>
  );
}

/** Main Tower (200 m): a round glass tower, a square neighbour and a tall mast. */
function MainTower(props: TowerProps) {
  return (
    <>
      <path d="M 45 -400 V -480 H 49 V -400 Z" fill="#ff2d46" />
      <Body {...props} d="M 62 0 V -340 H 104 V 0 Z" shade="M 62 0 V -340 H 104 V 0 Z" />
      <Body {...props} d="M 0 0 V -392 Q 38 -412 76 -392 V 0 Z" shade="M 56 0 V -400 Q 66 -398 76 -392 V 0 Z" />
      <path d="M 0 -392 Q 38 -412 76 -392 V -378 Q 38 -398 0 -378 Z" fill="#ffffff" />
    </>
  );
}

/** Deutsche Bank Twin Towers (155 m): mirrored twins with cut corners, "Debit and Credit". */
function TwinTowers(props: TowerProps) {
  return (
    <>
      <Body {...props} d="M 0 0 V -276 L 16 -310 H 58 V 0 Z" shade="M 42 0 V -310 H 58 V 0 Z" />
      <Body {...props} d="M 72 0 V -310 H 114 L 130 -276 V 0 Z" shade="M 108 0 V -310 H 114 L 130 -276 V 0 Z" />
    </>
  );
}

/** Westend Tower (208 m): the crown of beams leaning out over the edge. */
function WestendTower(props: TowerProps) {
  return (
    <>
      <path d="M 12 -376 L -8 -416 M 26 -376 L 14 -424 M 42 -376 V -428 M 58 -376 L 70 -424 M 72 -376 L 92 -416" stroke="#ffffff" strokeWidth="6" />
      <path d="M -12 -414 Q 42 -440 96 -414" stroke="#ffffff" strokeWidth="7" fill="none" />
      <Body {...props} d="M 0 0 V -200 H 8 V -378 H 76 V -200 H 90 V 0 Z" shade="M 56 0 V -378 H 76 V -200 H 90 V 0 Z" />
    </>
  );
}

/** Europaturm (337 m): the television tower, called "Ginnheimer Spargel". */
function Europaturm({ color }: { color: string }) {
  return (
    <>
      <path d="M 37 -480 L 39 -640 H 41 L 43 -480 Z" fill="#ffffff" />
      <path d="M 37.6 -520 H 42.4 V -500 H 37.6 Z M 38 -570 H 42 V -548 H 38 Z M 38.6 -620 H 41.4 V -598 H 38.6 Z" fill="#ff2d46" />
      <path d="M 28 0 L 34 -440 H 46 L 52 0 Z" fill={color} />
      <path d="M 8 -462 L 24 -432 H 56 L 72 -462 V -474 H 8 Z M 18 -474 H 62 L 56 -492 H 24 Z" fill={color} />
      <path d="M 8 -474 H 72 V -462 H 8 Z" fill="#ffffff" />
      <path d="M 40 0 V -440 H 46 L 52 0 Z" fill="#0a0a3c" opacity="0.24" />
    </>
  );
}

/** European Central Bank (185 m): two twisted glass towers with an atrium between them. */
function Ecb(props: TowerProps) {
  return (
    <>
      <path d="M 50 0 V -290 H 90 V 0 Z" fill="#ffffff" opacity="0.55" />
      <path d="M 50 -240 L 90 -200 M 90 -140 L 50 -100 M 50 -60 L 90 -20" stroke="#ffffff" strokeWidth="5" />
      <Body {...props} d="M 6 0 L 0 -356 L 62 -376 L 54 0 Z" shade="M 6 0 L 0 -356 L 28 -180 Z" />
      <Body {...props} d="M 86 0 L 78 -318 L 140 -342 L 146 0 Z" shade="M 146 0 L 140 -342 L 108 -160 Z" />
    </>
  );
}

/** Omniturm (190 m): the tower whose middle floors swing out sideways. */
function Omniturm(props: TowerProps) {
  return (
    <>
      <Body {...props} d="M 0 0 V -128 H 70 V 0 Z M 0 -224 V -380 H 70 V -224 Z" shade="M 50 0 V -128 H 70 V 0 Z M 50 -224 V -380 H 70 V -224 Z" />
      <Body {...props} d="M -8 -128 V -152 H -14 V -200 H -8 V -224 H 62 V -200 H 56 V -152 H 62 V -128 Z" shade="M 42 -128 H 62 V -152 H 56 V -200 H 62 V -224 H 42 Z" />
    </>
  );
}

/** Trianon (186 m): with the pyramid hanging upside down between its corners. */
function Trianon(props: TowerProps) {
  return (
    <>
      <Body {...props} d="M 0 0 V -372 H 14 V -334 H 66 V -372 H 80 V 0 Z" shade="M 58 0 V -334 H 66 V -372 H 80 V 0 Z" />
      <path d="M 14 -372 H 66 L 40 -330 Z" fill="#ffffff" />
    </>
  );
}

/** Silberturm (166 m): rounded corners and a set-back top. */
function Silberturm(props: TowerProps) {
  return <Body {...props} d="M 0 0 V -304 Q 0 -316 12 -316 H 18 V -332 H 70 V -316 H 76 Q 88 -316 88 -304 V 0 Z" shade="M 62 0 V -332 H 70 V -316 H 76 Q 88 -316 88 -304 V 0 Z" />;
}

/** Kaiserdom (95 m): the red sandstone cathedral of the old town. */
function Dom({ color }: { color: string }) {
  return (
    <>
      <path d="M 44 0 V -74 L 60 -112 H 142 L 156 -74 V 0 Z" fill={color} />
      <path d="M 44 -74 L 60 -112 H 142 L 156 -74 Z" fill="#0a0a3c" opacity="0.4" />
      <path d="M 0 0 V -122 L 4 -140 L 8 -122 H 10 V -160 Q 12 -178 24 -184 L 27 -206 L 30 -184 Q 42 -178 44 -160 V -122 H 46 L 50 -140 L 54 -122 V 0 Z" fill={color} />
      <path d="M 20 -40 V -70 Q 27 -82 34 -70 V -40 Z M 22 -96 V -116 Q 27 -124 32 -116 V -96 Z M 70 -16 V -46 Q 75 -56 80 -46 V -16 Z M 96 -16 V -46 Q 101 -56 106 -46 V -16 Z M 122 -16 V -46 Q 127 -56 132 -46 V -16 Z" fill="#ffe100" />
    </>
  );
}

/** Places a drawing with its left edge at x, standing on the river bank. */
function At({ x, scale = 1, children }: { x: number; scale?: number; children: ReactNode }) {
  return <g transform={`translate(${x} ${GROUND}) scale(${scale})`}>{children}</g>;
}

/** Height of the drawing and the line the buildings stand on; the Main flows below it. */
const HEIGHT = 700;
const GROUND = 664;

/** A row of plain high-rises behind the landmarks: [x, width, height]. */
function BackRow({ boxes, color }: { boxes: [number, number, number][]; color: string }) {
  return <path d={boxes.map(([x, w, h]) => `M ${x} ${GROUND} V ${GROUND - h} H ${x + w} V ${GROUND} Z`).join(" ")} fill={color} />;
}

function Scene({ id, width, className, children }: { id: string; width: number; className: string; children: (windows: string) => ReactNode }) {
  return (
    <svg viewBox={`0 0 ${width} ${HEIGHT}`} preserveAspectRatio="xMidYMax slice" className={`absolute inset-x-0 bottom-0 w-full overflow-visible ${className}`}>
      <defs>
        <pattern id={id} width="13" height="17" patternUnits="userSpaceOnUse">
          <rect x="4" y="5" width="5" height="8" fill="#ffffff" opacity="0.34" />
        </pattern>
      </defs>
      {children(`url(#${id})`)}
      {/* The Main, with a few light reflections. */}
      <rect y={GROUND} width={width} height={HEIGHT - GROUND} fill="var(--river)" />
      <path
        d={Array.from({ length: Math.ceil(width / 90) }, (_, i) => `M ${i * 90 + 10} ${GROUND + 11 + (i % 3) * 8} h ${34 + (i % 4) * 9}`).join(" ")}
        stroke="#ffd000"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.8"
      />
    </svg>
  );
}

export function Skyline() {
  return (
    <>
      {/* Wide screens */}
      <Scene id="windows-wide" width={1600} className="hidden h-[74svh] lg:block">
        {(windows) => (
          <>
            <BackRow
              color="#5a16d6"
              boxes={[[-10, 84, 200], [120, 60, 250], [300, 60, 230], [440, 70, 270], [560, 60, 190], [650, 80, 240], [800, 60, 200], [900, 70, 260], [1010, 60, 210], [1110, 70, 250], [1290, 50, 260], [1440, 60, 240], [1550, 60, 200]]}
            />
            <At x={78}><Europaturm color="#ff7a00" /></At>
            <At x={164}><Messeturm color="#e6004c" windows={windows} /></At>
            <At x={274}><WestendTower color="#0066ff" windows={windows} /></At>
            <At x={384}><TwinTowers color="#00a8c6" windows={windows} /></At>
            <At x={522}><Trianon color="#ff3d00" windows={windows} /></At>
            <At x={612}><Silberturm color="#0066ff" windows={windows} /></At>
            <At x={728}><Omniturm color="#d600a8" windows={windows} /></At>
            <At x={826}><Silberturm color="#ff7a00" windows={windows} /></At>
            <At x={934}><Trianon color="#7a1fff" windows={windows} /></At>
            <At x={1046}><Omniturm color="#00a878" windows={windows} /></At>
            <At x={1140}><MainTower color="#0066ff" windows={windows} /></At>
            <At x={1254}><Commerzbank color="#e6004c" windows={windows} /></At>
            <At x={1390}><Ecb color="#00a8c6" windows={windows} /></At>
            <At x={1300}><Dom color="#ff3d00" /></At>
          </>
        )}
      </Scene>

      {/* Phones and tablets */}
      <Scene id="windows-phone" width={620} className="h-[52svh] lg:hidden">
        {(windows) => (
          <>
            <BackRow color="#5a16d6" boxes={[[-60, 60, 230], [60, 60, 260], [180, 60, 300], [330, 60, 280], [470, 60, 250], [580, 90, 220]]} />
            <At x={-110}><TwinTowers color="#00a8c6" windows={windows} /></At>
            <At x={24}><Europaturm color="#ff7a00" /></At>
            <At x={104}><Messeturm color="#e6004c" windows={windows} /></At>
            <At x={206}><MainTower color="#0066ff" windows={windows} /></At>
            <At x={322}><Commerzbank color="#ff7a00" windows={windows} /></At>
            <At x={444}><WestendTower color="#d600a8" windows={windows} /></At>
            <At x={556}><Ecb color="#00a8c6" windows={windows} /></At>
            <At x={410} scale={0.9}><Dom color="#ff3d00" /></At>
          </>
        )}
      </Scene>
    </>
  );
}
