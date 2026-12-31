import { HL } from "./engine.js";

export type Point = [number, number];
/** What a drawing gets: the element that hears the pointer, and the picture to draw in (400 × 320). */
export type Box = { stage: HTMLElement; svg: SVGSVGElement };

/**
 * Wraps one of our own drawings, so it is used like those from the Hairline package.
 * `mount` draws it and returns its clean-up. `tour` is where an unseen pointer goes while it
 * plays on its own: points in the picture, or null to let go.
 */
export function drawing(name: string, mount: (box: Box) => () => void, tour: (Point | null)[]) {
  return (el: HTMLElement, options: { play?: boolean } = {}) => {
    HL.inject(document);
    el.setAttribute("data-hairline", name);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 400 320");
    svg.setAttribute("aria-hidden", "true");
    el.appendChild(svg);
    let playing: { stop: () => void } | null = null;
    const update = ({ play }: { play?: boolean }) => {
      playing?.stop();
      playing = play ? HL.tour(el, tour) : null;
    };
    update(options);
    const unmount = mount({ stage: el, svg });
    return {
      update,
      destroy: () => {
        playing?.stop();
        unmount();
        svg.remove();
        el.removeAttribute("data-hairline");
      },
    };
  };
}
