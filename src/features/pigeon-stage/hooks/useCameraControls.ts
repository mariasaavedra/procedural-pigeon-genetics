import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from 'react';
import { DEFAULT_CAMERA, type Camera } from '../../../utils/rendering/renderer';

const MIN_PITCH = -0.5;
const MAX_PITCH = 0.65;
/** Radians per pixel dragged. */
const DRAG_YAW_SPEED = 0.012;
const DRAG_PITCH_SPEED = 0.009;
/** Radians per arrow key press. */
const KEY_YAW_STEP = 0.15;
const KEY_PITCH_STEP = 0.12;
/** Radians per millisecond while auto-rotating. */
const AUTO_ROTATE_SPEED = 0.0005;
/** Caps the per-frame step so the bird doesn't jump after the tab was in the background. */
const MAX_FRAME_MS = 50;

const clampPitch = (pitch: number) => Math.max(MIN_PITCH, Math.min(MAX_PITCH, pitch));

/**
 * Drag, keyboard and auto-rotate controls that mutate `cameraRef` and call `redraw`.
 * The camera lives in a ref (not state) so dragging doesn't re-render React.
 */
export function useCameraControls(
  cameraRef: RefObject<Camera>,
  redraw: () => void,
  enabled: boolean,
) {
  const dragOrigin = useRef<{ x: number; y: number } | null>(null);
  const [autoRotating, setAutoRotating] = useState(false);

  useEffect(() => {
    if (!autoRotating || !enabled) return;
    let frame = 0;
    let previousTime = 0;
    const tick = (time: number) => {
      if (previousTime)
        cameraRef.current.yaw += Math.min(time - previousTime, MAX_FRAME_MS) * AUTO_ROTATE_SPEED;
      previousTime = time;
      redraw();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [autoRotating, enabled, cameraRef, redraw]);

  const toggleAutoRotate = useCallback(() => setAutoRotating((value) => !value), []);

  /** Jumps to a fixed orientation (default if omitted) and stops auto-rotate so it holds. */
  const showView = useCallback(
    (view: Camera = DEFAULT_CAMERA) => {
      setAutoRotating(false);
      cameraRef.current = { ...view };
      redraw();
    },
    [cameraRef, redraw],
  );

  const onKeyDown = (event: KeyboardEvent) => {
    const camera = cameraRef.current;
    switch (event.key) {
      case 'ArrowLeft':
        camera.yaw -= KEY_YAW_STEP;
        break;
      case 'ArrowRight':
        camera.yaw += KEY_YAW_STEP;
        break;
      case 'ArrowUp':
        camera.pitch = clampPitch(camera.pitch + KEY_PITCH_STEP);
        break;
      case 'ArrowDown':
        camera.pitch = clampPitch(camera.pitch - KEY_PITCH_STEP);
        break;
      default:
        return;
    }
    event.preventDefault();
    redraw();
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    dragOrigin.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent) => {
    const origin = dragOrigin.current;
    if (!origin) return;
    const camera = cameraRef.current;
    camera.yaw += (event.clientX - origin.x) * DRAG_YAW_SPEED;
    camera.pitch = clampPitch(camera.pitch + (event.clientY - origin.y) * DRAG_PITCH_SPEED);
    dragOrigin.current = { x: event.clientX, y: event.clientY };
    redraw();
  };

  const endDrag = () => {
    dragOrigin.current = null;
  };

  return {
    autoRotating,
    toggleAutoRotate,
    showView,
    /** Spread onto the canvas element. */
    handlers: {
      onKeyDown,
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onLostPointerCapture: endDrag,
    },
  };
}
