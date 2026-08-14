interface StatsBarProps {
  correct: number;
  total: number;
  streak: number;
  best: number;
}

export function StatsBar({ correct, total, streak, best }: StatsBarProps) {
  return (
    <div className="stats-bar">
      <div className="stat">
        <span className="stat-value">{correct}/{total}</span>
        <span className="stat-label">Score</span>
      </div>
      <div className="stat">
        <span className="stat-value accent">{streak}</span>
        <span className="stat-label">Streak</span>
      </div>
      <div className="stat">
        <span className="stat-value">{best}</span>
        <span className="stat-label">Best</span>
      </div>
    </div>
  );
}
