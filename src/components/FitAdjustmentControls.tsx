interface FitAdjustmentControlsProps {
  cameraReady: boolean;
  onMoveDown: () => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onMoveUp: () => void;
  onReset: () => void;
  onSizeDown: () => void;
  onSizeUp: () => void;
}

export function FitAdjustmentControls({
  cameraReady,
  onMoveDown,
  onMoveLeft,
  onMoveRight,
  onMoveUp,
  onReset,
  onSizeDown,
  onSizeUp,
}: FitAdjustmentControlsProps) {
  return (
    <section className="fit-controls" aria-label="Fit adjustment controls">
      <div className="fit-controls__row">
        <button
          className="fit-button"
          disabled={!cameraReady}
          onClick={onSizeDown}
          type="button"
        >
          Size -
        </button>
        <button
          className="fit-button fit-button--reset"
          disabled={!cameraReady}
          onClick={onReset}
          type="button"
        >
          Reset
        </button>
        <button
          className="fit-button"
          disabled={!cameraReady}
          onClick={onSizeUp}
          type="button"
        >
          Size +
        </button>
      </div>

      <div className="fit-controls__row fit-controls__row--moves">
        <button
          className="fit-button"
          disabled={!cameraReady}
          onClick={onMoveLeft}
          type="button"
        >
          Left
        </button>
        <button
          className="fit-button"
          disabled={!cameraReady}
          onClick={onMoveUp}
          type="button"
        >
          Up
        </button>
        <button
          className="fit-button"
          disabled={!cameraReady}
          onClick={onMoveDown}
          type="button"
        >
          Down
        </button>
        <button
          className="fit-button"
          disabled={!cameraReady}
          onClick={onMoveRight}
          type="button"
        >
          Right
        </button>
      </div>
    </section>
  );
}
