import { drawing, type Box, type Point } from "./drawing.ts";
import { HL } from "./engine.js";
import { plate } from "./plate.ts";

/**
 * Maple leaf: a leaf cut from a board, standing on its stem in a round stand.
 * It turns about the stem toward the pointer. The outline of its face is the
 * bright mark.
 * Drawn with the hairline-create skill (.claude/skills), which can also change it.
 */
const {
  Cam, circ, clamp, facing, fillet, fit, mk, open, prism, proj, rad, spring, stepS,
  pointer, put, register, disposer, solid,
} = HL;

/** The right half from the tip to the stem, as [across, up]; the left half mirrors it. */
const HALF: Point[] = [[8.5, 34], [18.5, 39], [14, 12], [27, 23], [31, 15.5], [45, 18.5], [40.5, 2.5], [47, -1.5], [23.5, -21], [26, -30], [2, -26.5], [1.7, -52]];
const UP = 52, THICK = 5, REST = -26, TURN = 50;
const OUTLINE: Point[] = [[0, 52], ...HALF, ...HALF.slice().reverse().map(([s, z]): Point => [-s, z])];
const LEAF: Point[] = fillet(OUTLINE, OUTLINE.map(() => 1.3), 3).map(([s, z]: Point) => [s, z + UP]);
const VEINS = [[0, 38], [33, 9], [-33, 9], [17, -21], [-17, -21]];

function mount({ stage, svg }: Box) {
  const bag = disposer(), C = Cam(45, 0.5, 2.05);
  fit(C, [[-33, 33, UP], [33, -33, UP], [0, 0, 104], [18, 18, -6]], 200, 164);
  const P = proj(C), g = mk("g", {}, svg);
  put(solid(g), prism(P, facing(C), circ(25, 72), circ(23, 72), -6, 0));
  const draw = plate(g, true), veins = mk("path", { class: "lo nf" }, g);
  const sp = spring(REST, { eps: 0.02 });
  let over: number | null = null, drawn = NaN;

  const B = register(stage, (dt: number) => {
    const m = stepS(sp, dt);
    if (sp.x !== drawn) {
      drawn = sp.x;
      const a = rad(sp.x - 45), c = Math.cos(a), s = Math.sin(a), at = (u: number, z: number, d: number): Point => P(u * c - d * s, u * s + d * c, z);
      draw(LEAF, at, -THICK / 2, THICK / 2);
      veins.setAttribute("d", VEINS.map(([u, z]) => open([at(0, UP - 25, THICK / 2), at(u, z + UP, THICK / 2)])).join(""));
    }
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    sp.t = over === null ? REST : clamp((200 - over) / 130, -1, 1) * TURN;
    B.wake();
  }
  bag.add(pointer(stage, { move: (p: Point) => { over = p[0]; retarget(); }, leave: () => { over = null; retarget(); } }));
  bag.add(() => svg.replaceChildren());
  return bag.dispose as () => void;
}

/** On its own it turns right, left, to the front, and back to rest. */
export const mapleLeaf = drawing("maple-leaf", mount, [[330, 150], [70, 150], [215, 150], null]);
