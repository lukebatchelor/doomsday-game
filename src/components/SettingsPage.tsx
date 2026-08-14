import { useState } from "react";
import type { LifetimeStats } from "../lib/storage";

interface SettingsPageProps {
  timerEnabled: boolean;
  showWorking: boolean;
  leapYearHint: boolean;
  lifetime: LifetimeStats;
  onTimerToggle: (enabled: boolean) => void;
  onShowWorkingToggle: (enabled: boolean) => void;
  onLeapYearHintToggle: (enabled: boolean) => void;
  onResetSession: () => void;
  onResetAll: () => void;
  onBack: () => void;
}

export function SettingsPage({
  timerEnabled,
  showWorking,
  leapYearHint,
  lifetime,
  onTimerToggle,
  onShowWorkingToggle,
  onLeapYearHintToggle,
  onResetSession,
  onResetAll,
  onBack,
}: SettingsPageProps) {
  const [confirmingResetAll, setConfirmingResetAll] = useState(false);

  const accuracy =
    lifetime.lifetimeTotal === 0 ? null : Math.round((lifetime.lifetimeCorrect / lifetime.lifetimeTotal) * 100);

  return (
    <div className="content">
      <div className="settings-header">
        <button className="back-btn" onClick={onBack} type="button" aria-label="Back">
          ← Back
        </button>
        <h1 className="settings-title">Settings</h1>
      </div>

      <div className="settings-group">
        <label className="settings-row">
          <span>Timer mode</span>
          <input
            type="checkbox"
            checked={timerEnabled}
            onChange={(e) => onTimerToggle(e.target.checked)}
          />
        </label>
        <label className="settings-row">
          <span>Show working</span>
          <input
            type="checkbox"
            checked={showWorking}
            onChange={(e) => onShowWorkingToggle(e.target.checked)}
          />
        </label>
        <label className="settings-row">
          <span>Leap year hint</span>
          <input
            type="checkbox"
            checked={leapYearHint}
            onChange={(e) => onLeapYearHintToggle(e.target.checked)}
          />
        </label>
      </div>

      <div className="settings-group">
        <div className="settings-row stat-row">
          <span>Total score</span>
          <span className="stat-row-value">
            {lifetime.lifetimeCorrect}/{lifetime.lifetimeTotal}
            {accuracy !== null && <span className="stat-row-sub"> ({accuracy}%)</span>}
          </span>
        </div>
        <div className="settings-row stat-row">
          <span>Sessions played</span>
          <span className="stat-row-value">{lifetime.sessionsCount}</span>
        </div>
        <div className="settings-row stat-row">
          <span>Best streak</span>
          <span className="stat-row-value">{lifetime.bestStreak}</span>
        </div>
      </div>

      <div className="settings-group">
        <button
          className="settings-btn"
          onClick={() => {
            onResetSession();
            onBack();
          }}
          type="button"
        >
          Reset session
        </button>
        <p className="settings-hint">Clears this session's score and streak. Lifetime stats are kept.</p>

        {!confirmingResetAll ? (
          <button className="settings-btn danger" onClick={() => setConfirmingResetAll(true)} type="button">
            Reset all
          </button>
        ) : (
          <div className="confirm-box">
            <p>This clears everything, including your best streak and lifetime stats. Are you sure?</p>
            <div className="confirm-actions">
              <button
                className="settings-btn danger"
                onClick={() => {
                  onResetAll();
                  setConfirmingResetAll(false);
                  onBack();
                }}
                type="button"
              >
                Yes, reset all
              </button>
              <button className="settings-btn" onClick={() => setConfirmingResetAll(false)} type="button">
                Cancel
              </button>
            </div>
          </div>
        )}
        <p className="settings-hint">Wipes score, streak, best streak, and lifetime stats for good.</p>
      </div>
    </div>
  );
}
