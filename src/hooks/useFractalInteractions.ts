import { useEffect } from "react";

import { useUniverseStore } from "@/store/useUniverseStore";

interface InteractionOptions {
  target: HTMLDivElement | null;
}

function distance(first: Touch, second: Touch) {
  return Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY);
}

export function useFractalInteractions({ target }: InteractionOptions) {
  const panCamera = useUniverseStore((state) => state.panCamera);
  const zoomAt = useUniverseStore((state) => state.zoomAt);

  useEffect(() => {
    if (!target) {
      return undefined;
    }

    let pointerDragging = false;
    let lastPoint: [number, number] | null = null;
    let lastPinchDistance = 0;
    let pinchCenter: [number, number] | null = null;

    const getViewport = (): [number, number] => [target.clientWidth, target.clientHeight];

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();

      const zoomFactor = event.deltaY < 0 ? 1.16 : 0.86;
      zoomAt(zoomFactor, [event.offsetX, event.offsetY], getViewport());
    };

    const handlePointerDown = (event: PointerEvent) => {
      pointerDragging = true;
      lastPoint = [event.clientX, event.clientY];
      target.setPointerCapture(event.pointerId);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!pointerDragging || !lastPoint) {
        return;
      }

      const nextPoint: [number, number] = [event.clientX, event.clientY];
      panCamera([nextPoint[0] - lastPoint[0], nextPoint[1] - lastPoint[1]], getViewport());
      lastPoint = nextPoint;
    };

    const handlePointerUp = (event: PointerEvent) => {
      pointerDragging = false;
      lastPoint = null;

      if (target.hasPointerCapture(event.pointerId)) {
        target.releasePointerCapture(event.pointerId);
      }
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length === 1) {
        const current = event.touches[0];

        if (lastPoint) {
          panCamera([current.clientX - lastPoint[0], current.clientY - lastPoint[1]], getViewport());
        }

        lastPoint = [current.clientX, current.clientY];
        return;
      }

      if (event.touches.length === 2) {
        const [firstTouch, secondTouch] = [event.touches[0], event.touches[1]];
        const currentDistance = distance(firstTouch, secondTouch);
        const currentCenter: [number, number] = [
          (firstTouch.clientX + secondTouch.clientX) / 2 - target.getBoundingClientRect().left,
          (firstTouch.clientY + secondTouch.clientY) / 2 - target.getBoundingClientRect().top,
        ];

        if (lastPinchDistance > 0) {
          zoomAt(currentDistance / lastPinchDistance, currentCenter, getViewport());
        }

        pinchCenter = currentCenter;
        lastPinchDistance = currentDistance;
        lastPoint = null;
      }
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length === 1) {
        lastPoint = [event.touches[0].clientX, event.touches[0].clientY];
      }

      if (event.touches.length === 2) {
        const [firstTouch, secondTouch] = [event.touches[0], event.touches[1]];
        lastPinchDistance = distance(firstTouch, secondTouch);
        pinchCenter = [
          (firstTouch.clientX + secondTouch.clientX) / 2,
          (firstTouch.clientY + secondTouch.clientY) / 2,
        ];
      }
    };

    const handleTouchEnd = () => {
      lastPoint = null;
      lastPinchDistance = 0;
      pinchCenter = null;
    };

    target.addEventListener("wheel", handleWheel, { passive: false });
    target.addEventListener("pointerdown", handlePointerDown);
    target.addEventListener("pointermove", handlePointerMove);
    target.addEventListener("pointerup", handlePointerUp);
    target.addEventListener("pointercancel", handlePointerUp);
    target.addEventListener("touchstart", handleTouchStart, { passive: true });
    target.addEventListener("touchmove", handleTouchMove, { passive: false });
    target.addEventListener("touchend", handleTouchEnd);

    return () => {
      target.removeEventListener("wheel", handleWheel);
      target.removeEventListener("pointerdown", handlePointerDown);
      target.removeEventListener("pointermove", handlePointerMove);
      target.removeEventListener("pointerup", handlePointerUp);
      target.removeEventListener("pointercancel", handlePointerUp);
      target.removeEventListener("touchstart", handleTouchStart);
      target.removeEventListener("touchmove", handleTouchMove);
      target.removeEventListener("touchend", handleTouchEnd);
    };
  }, [panCamera, target, zoomAt]);
}
