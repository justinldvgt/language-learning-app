import { useEffect, useRef } from "react";
import { t } from "../i18n/index.ts";

type FigureName = keyof typeof import("./figures.ts");

/** The drawing moves on its own for this long, then only when touched. */
const PLAY_MS = 9000;

/**
 * A small line drawing for empty screens (https://hairline.lucasmarkes.com). It answers the pointer,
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
    import("./figures.ts").then(
      (figures) => {
        if (isGone || !box.current) return;
        const figure = figures[name](box.current, { play: true, ...(isInteractive ? { label: t("A tray of cards") } : {}) });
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

  return <div ref={box} className="figure mx-auto mb-2 aspect-5/4 w-44" aria-hidden={isInteractive ? undefined : true} />;
}
