import { useEffect } from "react";

/** Phones and tablets, whatever they claim about hovering or styluses. */
const isMobile = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

/**
 * Marks the page with data-touch when a finger is the only pointer, which turns on
 * the `touch:` styles. A touchscreen laptop still has a mouse, so it never counts.
 */
export function useTouchScreen(): void {
  useEffect(() => {
    const coarse = matchMedia("(pointer: coarse)");
    const fine = matchMedia("(any-pointer: fine)");
    let sawMouse = false;
    const update = () => {
      const touch = coarse.matches && !sawMouse && (isMobile() || !fine.matches);
      document.documentElement.toggleAttribute("data-touch", touch);
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || sawMouse) return;
      sawMouse = true;
      update();
    };
    update();
    coarse.addEventListener("change", update);
    fine.addEventListener("change", update);
    window.addEventListener("pointermove", onPointer);
    return () => {
      coarse.removeEventListener("change", update);
      fine.removeEventListener("change", update);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);
}
