import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { Phenotype } from '../../../types/genetics';
import { decodeMesh } from '../../../utils/rendering/mesh';
import { PigeonRenderer, type Camera } from '../../../utils/rendering/renderer';

export type ModelStatus = 'loading' | 'ready' | 'error';

const MODEL_URL = `${import.meta.env.BASE_URL}models/pigeon-standing.f32`;

/**
 * Loads the pigeon model and draws it into `canvasRef` whenever the phenotype
 * or canvas size changes. Call `redraw` after mutating the camera.
 */
export function usePigeonRenderer(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  cameraRef: RefObject<Camera>,
  phenotype: Phenotype,
) {
  const rendererRef = useRef<PigeonRenderer | null>(null);
  // Mirrors the latest phenotype so async callbacks and animation frames never draw a stale one.
  const phenotypeRef = useRef(phenotype);
  const [status, setStatus] = useState<ModelStatus>('loading');
  const [attempt, setAttempt] = useState(0);

  const redraw = useCallback(() => {
    rendererRef.current?.draw(phenotypeRef.current, cameraRef.current);
  }, [cameraRef]);

  useEffect(() => {
    phenotypeRef.current = phenotype;
    redraw();
  }, [phenotype, redraw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const controller = new AbortController();
    let disposed = false;
    setStatus('loading');

    fetch(MODEL_URL, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Could not load pigeon model');
        return response.arrayBuffer();
      })
      .then((buffer) => {
        if (disposed) return;
        rendererRef.current = new PigeonRenderer(canvas, decodeMesh(buffer));
        redraw();
        setStatus('ready');
      })
      .catch(() => {
        if (!disposed) setStatus('error');
      });

    const resizeObserver = new ResizeObserver(redraw);
    resizeObserver.observe(canvas);

    return () => {
      disposed = true;
      controller.abort();
      resizeObserver.disconnect();
      rendererRef.current = null;
    };
  }, [canvasRef, redraw, attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  return { status, retry, redraw };
}
