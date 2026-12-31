import { drawing, type Box, type Point } from "./drawing.ts";
import { HL } from "./engine.js";

/**
 * Pretzel: one rope of dough on a baker's board. The pointer's x opens it: at
 * the left it is tied, at the right it lies open as the horseshoe a baker
 * starts from. The rope is kept as headings along its length, so it bends
 * instead of morphing, and the ends slide out of the knot the way they went in.
 * The end on top is bright: it is the one to pull.
 * Drawn with the hairline-create skill (.claude/skills), which can also change it.
 */
const {
  Cam, circ, clamp, facing, fit, lerp, open, poly, prism, proj, spring, stepS,
  mk, place, pointer, put, register, disposer, solid,
} = HL;

const N = 144, X0 = 90, X1 = 310;
/** The right half of a tied pretzel, from the middle of the belly to its end: a to the right, b away. */
const KNOTS: Point[] = [[0, 0], [30, 4], [55, 22], [66, 52], [56, 82], [33, 94], [12, 81], [-6, 67], [-8, 53], [3, 37], [20, 20], [37, 4]];
const smooth = (t: number) => { const u = clamp(t, 0, 1); return u * u * (3 - 2 * u); };

/** Headings and step length of a smooth curve through the knots, at N even steps. */
function headings(knots: Point[]) {
  const at = (i: number): Point => (i < 0 ? [-knots[1][0], knots[1][1]] : knots[Math.min(i, knots.length - 1)]);
  const pts: Point[] = [], len = [0];
  for (let i = 0; i < knots.length - 1; i++) for (let k = 0; k < 40; k++) {
    const [p, q, r, s] = [at(i - 1), at(i), at(i + 1), at(i + 2)], t = k / 40;
    pts.push([0, 1].map((c) => 0.5 * (2 * q[c] + (r[c] - p[c]) * t + (2 * p[c] - 5 * q[c] + 4 * r[c] - s[c]) * t * t + (3 * q[c] - p[c] - 3 * r[c] + s[c]) * t ** 3)) as Point);
  }
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = len[len.length - 1], even: Point[] = [];
  for (let n = 0, i = 0; n <= N; n++) {
    while (i < len.length - 2 && len[i + 1] < (n / N) * total) i++;
    const f = ((n / N) * total - len[i]) / (len[i + 1] - len[i]);
    even.push([lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]);
  }
  const out: number[] = [];
  for (let n = 0, last = 0; n < N; n++) {
    let h = Math.atan2(even[n + 1][1] - even[n][1], even[n + 1][0] - even[n][0]);
    while (h < last - Math.PI) h += 2 * Math.PI;
    out.push(last = h);
  }
  return { step: total / N, tied: out };
}
const { step, tied } = headings(KNOTS);
/** The dough is thick at the belly and thin in the arms. */
const RAD = Array.from({ length: N + 1 }, (_, i) => 5 + 4.5 * (1 - smooth(i / (N * 0.36))));

function mount({ stage, svg }: Box) {
  const bag = disposer();
  // Steeper than the usual 2:1 view: a pretzel lying flat needs its loops round to be read.
  const S = 1.72, C = Cam(45, 0.66, S), D = 88;
  fit(C, [[-62, -62, 0], [62, 62, -5], [62, -62, 0], [-62, 62, 0]], 200, 166);
  const W = proj(C), front = facing(C), Q = Math.SQRT1_2;
  /** A point of the board: a to the right of the screen, b away from the viewer. */
  const P = (a: number, b: number, z: number): Point => W((a - b) * Q, (-a - b) * Q, z);
  let over: number | null = null, drawn = NaN;
  const sp = spring(0, { eps: 0.0005 });

  const g = mk("g", {}, svg);
  put(solid(g), prism(W, front, circ(D, 120), circ(D - 2.4, 120), -5, 0));

  // Four lengths of rope, back to front: up to the middle of the twist the
  // right arm lies on the left one, after it the left lies on the right.
  const piece = (side: number, end: boolean) => {
    const box = mk("g", {}, g);
    return {
      side, end, body: mk("path", { class: "fo" }, box), line: mk("path", { class: "sil nf" }, box),
      crease: mk("path", { class: "lo nf" }, box), salt: [] as { i: number; o: number; el: SVGElement }[],
      box,
    };
  };
  const pieces = [piece(-1, false), piece(1, false), piece(1, true), piece(-1, true)];
  pieces[3].line.classList.add("hi");
  for (const p of pieces.slice(0, 2)) for (const [i, o] of [[5, 0.1], [16, -0.4], [30, 0.2], [40, -0.2]]) {
    if (p.side < 0 && i === 5) continue;
    p.salt.push({ i, o, el: mk("circle", { r: 1.5, class: "dot m" }, p.box) });
  }

  /** The rope's centre line on the board, for one arm, opened by o. */
  function rope(o: number) {
    const pts: Point[] = [[0, 0]], L = step * lerp(1, 0.6, Math.min(o, 1));
    for (let i = 0, a = 0, b = 0; i < N; i++) {
      const h = lerp(tied[i], 1.5 * smooth(i / (N * 0.42)), o);
      a += Math.cos(h) * L; b += Math.sin(h) * L;
      pts.push([a, b]);
    }
    return pts;
  }

  function draw() {
    if (sp.x === drawn) return;
    drawn = sp.x;
    const o = Math.max(0, sp.x), pts = rope(o), base = lerp(53, 68, Math.min(o, 1));
    // Where the arm crosses the middle, it crosses its twin: the order changes between the two crossings.
    const cross: number[] = [];
    for (let i = 16; i < N; i++) if (pts[i][0] > 0 !== pts[i + 1][0] > 0) cross.push(i);
    const m = cross.length > 1 ? Math.round((cross[0] + cross[1]) / 2) : N - 12;
    for (const p of pieces) {
      const mid = pts.map(([a, b], i) => P(p.side * a, b - base, RAD[i] + 7 * smooth((i / N - 0.8) / 0.2) * (1 - smooth(o * 3))));
      const from = p.end ? m : 0, to = p.end ? N : m, up: Point[] = [], down: Point[] = [], ridge: Point[] = [];
      const off = (i: number, k: number): Point => {
        const q = mid[Math.max(0, i - 1)], r = mid[Math.min(N, i + 1)], d = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1;
        return [mid[i][0] - ((r[1] - q[1]) / d) * RAD[i] * S * k, mid[i][1] + ((r[0] - q[0]) / d) * RAD[i] * S * k];
      };
      // On the inside of a tight bend the edge would run backwards: those points are left out.
      const keep = (edge: Point[], q: Point, i: number) => {
        const e = edge[edge.length - 1], a = mid[Math.max(0, i - 1)], b = mid[Math.min(N, i + 1)];
        if (!e || (q[0] - e[0]) * (b[0] - a[0]) + (q[1] - e[1]) * (b[1] - a[1]) > 0) edge.push(q);
      };
      for (let i = from; i <= to; i++) { keep(up, off(i, 1), i); keep(down, off(i, -1), i); ridge.push(off(i, 0.5 * p.side)); }
      const cap: Point[] = [];
      if (p.end) {
        const [cx, cy] = mid[N], [ux, uy] = up[up.length - 1], q = Math.atan2(uy - cy, ux - cx);
        for (let k = 1; k < 12; k++) cap.push([cx + Math.cos(q - (k / 12) * Math.PI) * RAD[N] * S, cy + Math.sin(q - (k / 12) * Math.PI) * RAD[N] * S]);
      }
      const back = down.slice().reverse();
      p.body.setAttribute("d", poly(up.concat(cap, back)));
      p.line.setAttribute("d", p.end ? open(up.concat(cap, back)) : open(up) + open(down));
      p.crease.setAttribute("d", open(ridge));
      for (const s of p.salt) place(s.el, off(s.i, s.o));
    }
  }

  const B = register(stage, (dt: number) => { const m = stepS(sp, dt); draw(); return m; });
  bag.add(B.unregister);

  function retarget() {
    const o = over === null ? 0 : clamp((over - X0) / (X1 - X0), 0, 1);
    sp.t = o;
    B.wake();
  }
  bag.add(pointer(stage, {
    move: (p: Point) => { over = p[0]; retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return bag.dispose as () => void;
}

/** On its own it goes half open, open, tied, and back to rest. */
export const pretzel = drawing("pretzel", mount, [[205, 160], [320, 150], [80, 180], null]);
