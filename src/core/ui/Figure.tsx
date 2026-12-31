import { isCalm, measureFrames } from "../frameRate.ts";
import { useEffect, useRef } from "react";
import { t } from "../i18n/index.ts";

type HairlineName = keyof typeof import("./figures.ts");
/** Our own drawings. Each is a separate download, so other screens don't wait for it. */
const OWN = {
  pretzel: () => import("./drawings/pretzel.ts").then((m) => m.pretzel),
  mapleLeaf: () => import("./drawings/maple-leaf.ts").then((m) => m.mapleLeaf),
  moose: () => import("./drawings/moose.ts").then((m) => m.moose),
};
export type FigureName = HairlineName | keyof typeof OWN;

const load = (name: FigureName) => (name in OWN ? OWN[name as keyof typeof OWN]() : import("./figures.ts").then((figures) => figures[name as HairlineName]));

/** The drawing moves on its own for this long, then only when touched. */
const PLAY_MS = 9000;

/**
 * A small line drawing for empty and finished screens (https://hairline.lucasmarkes.com). It answers the pointer,
 * and doesn't move on its own for people who prefer reduced motion.
 * Decoration only: say what matters in text.
 */
export function Figure({ name }: { name: FigureName }) {
  const box = useRef<HTMLDivElement>(null);
  // The tray of cards can be used with the keyboard, so it needs a name instead of being hidden.
  const isInteractive = name === "riffle";

  useEffect(() => {
    let stop: (() => void) | undefined;
    let isGone = false;
    load(name).then(
      (draw) => {
        if (isGone || !box.current) return;
        measureFrames();
        const figure = draw(box.current, { play: !isCalm(), ...(isInteractive ? { label: t("A tray of cards") } : {}) });
        const timer = setTimeout(() => figure.update({ play: false }), PLAY_MS);
        stop = () => {
          clearTimeout(timer);
          figure.destroy();
        };
      },
      () => {}, // Without a connection the drawing is simply missing.
    );
    return () => {
      isGone = true;
      stop?.();
    };
  }, [name, isInteractive]);

  return <div ref={box} className="figure mb-2 aspect-5/4 w-44" aria-hidden={isInteractive ? undefined : true} />;
}
