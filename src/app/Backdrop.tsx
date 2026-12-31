import { Skyline } from "./Skyline.tsx";

/**
 * The picture behind the glass: the Frankfurt skyline in soft colours under a blurry sky.
 * It stays in place while the page scrolls, so the glass panels slide over it.
 * One cloud of the sky takes the colour of the open learning mode (--accent). A veil in the
 * page colour calms the picture behind the reading column.
 */
export function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="sky absolute inset-0">
        <div className="cloud cloud-1" />
        <div className="cloud cloud-2" />
        <div className="cloud cloud-3" />
        <div className="cloud cloud-4" />
        <div className="cloud cloud-5" />
      </div>
      {/* As high as the screen with the address bar. When a phone hides the bar, the river fills the new space and nothing jumps. */}
      <div className="skyline absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-svh">
          <Skyline />
        </div>
        <div className="absolute inset-x-0 top-[100svh] bottom-0 bg-(--river)" />
      </div>
      <div className="veil absolute inset-0" />
    </div>
  );
}
