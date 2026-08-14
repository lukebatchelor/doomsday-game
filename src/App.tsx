import { useState } from "react";
import { StatsBar } from "./components/StatsBar";
import { TimerRow } from "./components/TimerRow";
import { QuizPanel } from "./components/QuizPanel";
import { GearIcon } from "./components/GearIcon";
import { SettingsPage } from "./components/SettingsPage";
import { SplashScreen } from "./components/SplashScreen";
import { useGame } from "./hooks/useGame";
import "./App.css";

export function App() {
  const game = useGame();
  const [view, setView] = useState<"game" | "settings">("game");
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  if (view === "settings") {
    return (
      <SettingsPage
        timerEnabled={game.settings.timerEnabled}
        showWorking={game.settings.showWorking}
        leapYearHint={game.settings.leapYearHint}
        lifetime={game.lifetime}
        onTimerToggle={game.setTimerEnabled}
        onShowWorkingToggle={game.setShowWorking}
        onLeapYearHintToggle={game.setLeapYearHint}
        onResetSession={game.resetSession}
        onResetAll={game.resetAll}
        onBack={() => setView("game")}
      />
    );
  }

  return (
    <>
      <StatsBar correct={game.correct} total={game.total} streak={game.streak} best={game.best} />

      <div className="content">
        <div className="title-row">
          <h1>Doomsday</h1>
          <GearIcon onClick={() => setView("settings")} />
        </div>
        <p className="subtitle">Fresh random date every round. What day of the week was it?</p>

        <TimerRow
          visible={game.settings.timerEnabled}
          playing={game.playing}
          elapsedMs={game.elapsedMs}
          avgCorrectMs={game.avgCorrectMs}
          answered={Boolean(game.answer)}
          onTogglePlayPause={game.togglePlayPause}
        />

        <QuizPanel
          date={game.round.date}
          calc={game.round.calc}
          revealed={game.revealed}
          showWorking={game.settings.showWorking}
          leapYearHint={game.settings.leapYearHint}
          answer={game.answer}
          onAnswer={game.submitAnswer}
          onNext={game.goToNextRound}
        />
      </div>
    </>
  );
}

export default App;
