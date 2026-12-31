import type { Point } from "./drawing.ts";
import { HL } from "./engine.js";

const { mk, poly, seg } = HL;

/** A flat piece cut from a board: its outline (across, up), standing upright and turned about the stand's middle. */
export function plate(parent: SVGElement, bright = false) {
  const side = mk("path", { class: "fo" }, parent), edge = mk("path", { class: "sil nf" }, parent), face = mk("path", { class: bright ? "hi" : "sil" }, parent);
  /** at(s, z, d) projects a point of the piece; it reaches from depth d0 to d1, the face. */
  return (pts: Point[], at: (s: number, z: number, d: number) => Point, d0: number, d1: number) => {
    const f = pts.map(([s, z]) => at(s, z, d1)), b = pts.map(([s, z]) => at(s, z, d0)), n = pts.length;
    const v = [b[0][0] - f[0][0], b[0][1] - f[0][1]];
    // An edge of the outline shows its side when the back lies outside of it.
    const area = f.reduce((sum, p, i) => sum + p[0] * f[(i + 1) % n][1] - f[(i + 1) % n][0] * p[1], 0);
    const seen = f.map((p, i) => { const q = f[(i + 1) % n]; return ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) * area < 0; });
    let sides = "", edges = "";
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      if (seen[i]) { sides += poly([f[i], f[j], b[j], b[i]]); edges += seg(b[i], b[j]); }
      if (seen[i] !== seen[(i + n - 1) % n]) edges += seg(f[i], b[i]);
    }
    side.setAttribute("d", sides); edge.setAttribute("d", edges); face.setAttribute("d", poly(f));
  };
}
