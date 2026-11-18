import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Toggle } from '@/components/ui/toggle';
import { useCameraControls } from '../hooks/useCameraControls';
import { usePigeonRenderer, type ModelStatus } from '../hooks/usePigeonRenderer';
import { downloadBlob } from '../../../utils/download';
import type { Phenotype } from '../../../types/genetics';
import { CAMERA_VIEWS, DEFAULT_CAMERA } from '../../../utils/rendering/renderer';

interface PigeonStageProps {
  phenotype: Phenotype;
  subtitle: string;
}

/** Interactive 3D preview of the pigeon with view controls. */
export function PigeonStage({ phenotype, subtitle }: PigeonStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cameraRef = useRef({ ...DEFAULT_CAMERA });
  const { status, retry, redraw } = usePigeonRenderer(canvasRef, cameraRef, phenotype);
  const isReady = status === 'ready';
  const { autoRotating, toggleAutoRotate, showView, handlers } = useCameraControls(
    cameraRef,
    redraw,
    isReady,
  );

  const savePng = () => {
    canvasRef.current?.toBlob((blob) => {
      if (blob) downloadBlob(blob, 'pigeon.png');
    }, 'image/png');
  };

  return (
    <section className="stage" aria-label="Pigeon preview">
      <div className="stage-top">
        <span>COLLECTIBLE SPECIMEN</span>
        <span>DRAG TO ROTATE</span>
      </div>
      <canvas ref={canvasRef} aria-label="Interactive 3D pigeon" tabIndex={0} {...handlers} />
      <StageStatus status={status} onRetry={retry} />
      <div className="stage-bottom">
        <div>
          <h1>{phenotype.name}</h1>
          <p>{subtitle}</p>
        </div>
        <div className="toolbar">
          <Toggle
            variant="outline"
            size="sm"
            disabled={!isReady}
            pressed={autoRotating}
            onPressedChange={toggleAutoRotate}
          >
            {autoRotating ? 'Pause' : 'Auto rotate'}
          </Toggle>
          <Button
            variant="outline"
            size="sm"
            disabled={!isReady}
            onClick={() => showView(CAMERA_VIEWS.front)}
          >
            Front
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!isReady}
            onClick={() => showView(CAMERA_VIEWS.side)}
          >
            Side
          </Button>
          <Button variant="outline" size="sm" disabled={!isReady} onClick={() => showView()}>
            Reset view
          </Button>
          <Button variant="outline" size="sm" disabled={!isReady} onClick={savePng}>
            Save PNG
          </Button>
        </div>
      </div>
    </section>
  );
}

function StageStatus({ status, onRetry }: { status: ModelStatus; onRetry: () => void }) {
  return (
    <div className="stage-status" role="status">
      {status === 'loading' && 'Loading model…'}
      {status === 'error' && (
        <>
          <span>Model unavailable. </span>
          <Button variant="outline" size="sm" onClick={onRetry}>
            Retry
          </Button>
        </>
      )}
    </div>
  );
}
