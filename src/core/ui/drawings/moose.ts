import { drawing, type Box, type Point } from "./drawing.ts";
import { HL } from "./engine.js";
import { plate } from "./plate.ts";

/**
 * Moose: a wooden toy on a round stand. Its head hangs on a peg at the
 * shoulder: the pointer's height lifts it, or lowers it to graze. The antlers
 * are the bright mark.
 * Drawn with the hairline-create skill (.claude/skills), which can also change it.
 */
const {
  Cam, circ, clamp, facing, fillet, fit, lerp, mk, place, prism, proj, rad, spring, stepS,
  pointer, put, register, disposer, solid,
} = HL;

const round = (pts: Point[], r: number): Point[] => fillet(pts, pts.map(() => r), 4);
/** The pieces as [across, up]. The moose looks to the left. */
const BODY = round([[-28, 0], [-22, 0], [-20.5, 27], [-16.5, 27], [-15.5, 0], [-9.5, 0], [-8, 30], [13, 33], [17, 21], [16, 0], [22, 0], [24, 18], [28, 20], [29, 0], [35, 0], [35.5, 22], [40, 42], [38, 54], [30, 60], [8, 61], [-9, 71], [-22, 69], [-32, 60], [-32, 44], [-28, 30]], 2.2);
const HEAD = round([[-13, 62], [-24, 71], [-29, 75], [-25, 84], [-33, 78], [-43, 76], [-54, 68], [-67, 63], [-72, 55], [-69, 48], [-60, 48], [-46, 55], [-42, 42], [-37, 52], [-26, 46], [-15, 50]], 2.4);
const ANTLER = round([[-39, 75], [-41, 84], [-54, 88], [-53, 93], [-46, 93], [-49, 106], [-44, 107], [-38, 99], [-36, 113], [-31, 113], [-27, 101], [-20, 112], [-15, 110], [-17, 99], [-5, 104], [-3, 99], [-13, 88], [-28, 83], [-34, 75]], 1.8);
const PEG = [-22, 58], TURN = rad(-27 - 45), REST = 4, LIFT = -16, DIP = 42;

function mount({ stage, svg }: Box) {
  const bag = disposer(), C = Cam(45, 0.5, 1.95), c = Math.cos(TURN), s = Math.sin(TURN);
  const spot = (u: number, z: number, d: number) => [(u + 8) * c - d * s, (u + 8) * s + d * c, z];
  fit(C, [spot(-72, 55, 8), spot(40, 42, 0), spot(-20, 118, 0), [32, 32, -6]], 200, 164);
  const P = proj(C), to = (u: number, z: number, d: number): Point => P(...spot(u, z, d));
  const g = mk("g", {}, svg);
  put(solid(g), prism(P, facing(C), circ(45, 96), circ(43, 96), -6, 0));
  // Back to front: the far antler, the body, the head on its peg, the near antler.
  const far = plate(g, true), body = plate(g), head = plate(g), near = plate(g, true);
  body(BODY, to, -5, 3);
  const eye = mk("circle", { r: 1.7, class: "dot m" }, g), peg = mk("circle", { r: 1.7, class: "dot off" }, g);
  const sp = spring(REST, { eps: 0.02 });
  let over: number | null = null, drawn = NaN;

  const B = register(stage, (dt: number) => {
    const m = stepS(sp, dt);
    if (sp.x !== drawn) {
      drawn = sp.x;
      const a = rad(sp.x), ca = Math.cos(a), sa = Math.sin(a);
      const nod = (u: number, z: number, d: number) => { const x = u - PEG[0], y = z - PEG[1]; return to(PEG[0] + x * ca - y * sa, PEG[1] + x * sa + y * ca, d); };
      far(ANTLER, nod, -9, -6); head(HEAD, nod, 3, 9); near(ANTLER, nod, 9, 12);
      place(eye, nod(-46, 68, 9)); place(peg, nod(PEG[0], PEG[1], 9));
    }
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    sp.t = over === null ? REST : lerp(LIFT, DIP, clamp((over - 70) / 170, 0, 1));
    B.wake();
  }
  bag.add(pointer(stage, { move: (p: Point) => { over = p[1]; retarget(); }, leave: () => { over = null; retarget(); } }));
  bag.add(() => svg.replaceChildren());
  return bag.dispose as () => void;
}

/** On its own it grazes, looks up, grazes again, and goes back to rest. */
export const moose = drawing("moose", mount, [[120, 250], [140, 60], [110, 235], null]);
