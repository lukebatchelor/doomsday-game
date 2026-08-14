import { useCallback, useEffect, useRef, useState } from "react";
import { type DoomsdayCalc, type GameDate, WEEKDAYS, computeFull, randomDate } from "../lib/doomsday";
import {
  type StoredSettings,
  loadSettings,
  loadStats,
  saveSettings,
  saveStats,
} from "../lib/storage";

interface Round {
  date: GameDate;
  calc: DoomsdayCalc;
}

function newRound(): Round {
  const date = randomDate();
  const calc = computeFull(date.year, date.month, date.day);
  return { date, calc };
}

export interface AnswerResult {
  correct: boolean;
  chosen: string;
  elapsedMs: number | null;
}

export function useGame() {
  const [round, setRound] = useState<Round>(() => newRound());
  const [correct, setCorrect] = useState(() => loadStats().correct);
  const [total, setTotal] = useState(() => loadStats().total);
  const [streak, setStreak] = useState(() => loadStats().streak);
  const [best, setBest] = useState(() => loadStats().best);
  const [correctTimes, setCorrectTimes] = useState<number[]>(() => loadStats().correctTimes);

  const [timerEnabled, setTimerEnabledState] = useState(() => loadSettings().timerEnabled);
  const [showWorking, setShowWorkingState] = useState(() => loadSettings().showWorking);
  const [playing, setPlaying] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [answer, setAnswer] = useState<AnswerResult | null>(null);

  const startTsRef = useRef<number | null>(null);
  const accumulatedRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    saveStats({ correct, total, streak, best, correctTimes });
  }, [correct, total, streak, best, correctTimes]);

  useEffect(() => {
    saveSettings({ timerEnabled, showWorking });
  }, [timerEnabled, showWorking]);

  const tick = useCallback(() => {
    if (startTsRef.current !== null) {
      setElapsedMs(performance.now() - startTsRef.current);
      rafRef.current = requestAnimationFrame(tick);
    }
  }, []);

  const startTimer = useCallback(() => {
    startTsRef.current = performance.now() - accumulatedRef.current;
    rafRef.current = requestAnimationFrame(tick);
  }, [tick]);

  const stopTimer = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (startTsRef.current !== null) {
      accumulatedRef.current = performance.now() - startTsRef.current;
    }
    setElapsedMs(accumulatedRef.current);
  }, []);

  const resetTimerState = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    startTsRef.current = null;
    accumulatedRef.current = 0;
    setElapsedMs(0);
    setPlaying(false);
  }, []);

  const goToNextRound = useCallback(() => {
    resetTimerState();
    setAnswer(null);
    setRound(newRound());
  }, [resetTimerState]);

  const togglePlayPause = useCallback(() => {
    if (answer) return;
    if (playing) {
      stopTimer();
      setPlaying(false);
    } else {
      startTimer();
      setPlaying(true);
    }
  }, [answer, playing, startTimer, stopTimer]);

  const setTimerEnabled = useCallback(
    (enabled: boolean) => {
      setTimerEnabledState(enabled);
      if (!answer) resetTimerState();
    },
    [answer, resetTimerState]
  );

  const setShowWorking = useCallback((enabled: boolean) => {
    setShowWorkingState(enabled);
  }, []);

  const submitAnswer = useCallback(
    (chosen: string) => {
      if (answer) return;

      let finalElapsed: number | null = null;
      if (timerEnabled) {
        stopTimer();
        finalElapsed = accumulatedRef.current;
      }

      const correctWeekday = WEEKDAYS[round.calc.finalIdx];
      const isCorrect = chosen === correctWeekday;

      setTotal((t) => t + 1);
      if (isCorrect) {
        setCorrect((c) => c + 1);
        setStreak((s) => {
          const next = s + 1;
          setBest((b) => Math.max(b, next));
          return next;
        });
        if (timerEnabled && finalElapsed !== null) {
          setCorrectTimes((times) => [...times, finalElapsed as number]);
        }
      } else {
        setStreak(0);
      }

      setAnswer({ correct: isCorrect, chosen, elapsedMs: finalElapsed });
    },
    [answer, round, timerEnabled, stopTimer]
  );

  /** Clears the current run's score/streak but keeps the all-time best. */
  const resetSession = useCallback(() => {
    setCorrect(0);
    setTotal(0);
    setStreak(0);
    setCorrectTimes([]);
    goToNextRound();
  }, [goToNextRound]);

  /** Wipes all stored progress, including the all-time best streak. */
  const resetAll = useCallback(() => {
    setCorrect(0);
    setTotal(0);
    setStreak(0);
    setBest(0);
    setCorrectTimes([]);
    goToNextRound();
  }, [goToNextRound]);

  const avgCorrectMs =
    correctTimes.length === 0 ? null : correctTimes.reduce((a, b) => a + b, 0) / correctTimes.length;

  const revealed = !timerEnabled || playing || Boolean(answer);

  const settings: StoredSettings = { timerEnabled, showWorking };

  return {
    round,
    correct,
    total,
    streak,
    best,
    settings,
    playing,
    elapsedMs,
    answer,
    avgCorrectMs,
    revealed,
    setTimerEnabled,
    setShowWorking,
    togglePlayPause,
    submitAnswer,
    goToNextRound,
    resetSession,
    resetAll,
  };
}
