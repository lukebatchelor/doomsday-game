interface TimerRowProps {
  visible: boolean;
  playing: boolean;
  elapsedMs: number;
  avgCorrectMs: number | null;
  answered: boolean;
  onTogglePlayPause: () => void;
}

function formatElapsed(ms: number): string {
  return (ms / 1000).toFixed(1) + "s";
}

export function TimerRow({ visible, playing, elapsedMs, avgCorrectMs, answered, onTogglePlayPause }: TimerRowProps) {
  if (!visible) return null;

  return (
    <div className="timer-row">
      <button
        className={`play-pause-btn${playing ? " playing" : ""}`}
        onClick={onTogglePlayPause}
        disabled={answered}
        type="button"
      >
        {playing ? "⏸ Pause" : "▶ Play"}
      </button>
      <div className="timer-display">{formatElapsed(elapsedMs)}</div>
      <div className="avg-display">
        Avg (correct)
        <span className="avg-value">{avgCorrectMs === null ? "—" : formatElapsed(avgCorrectMs)}</span>
      </div>
    </div>
  );
}
