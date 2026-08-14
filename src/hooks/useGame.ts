import { useCallback, useEffect, useRef, useState } from "react";
import { type DoomsdayCalc, type GameDate, WEEKDAYS, computeFull, randomDate } from "../lib/doomsday";
import {
  DEFAULT_LIFETIME_STATS,
  type LifetimeStats,
  type StoredSettings,
  loadLifetimeStats,
  loadSettings,
  saveLifetimeStats,
  saveSettings,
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

  // Session-only: resets every time the app loads, never persisted.
  const [correct, setCorrect] = useState(0);
  const [total, setTotal] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correctTimes, setCorrectTimes] = useState<number[]>([]);

  // Lifetime: persisted, survives across sessions until explicitly reset.
  const [lifetime, setLifetime] = useState<LifetimeStats>(() => loadLifetimeStats());
  // A session only counts once its first guess is made, to avoid counting opens with no play.
  const sessionCountedRef = useRef(false);

  const [timerEnabled, setTimerEnabledState] = useState(() => loadSettings().timerEnabled);
  const [showWorking, setShowWorkingState] = useState(() => loadSettings().showWorking);
  const [leapYearHint, setLeapYearHintState] = useState(() => loadSettings().leapYearHint);
  const [playing, setPlaying] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [answer, setAnswer] = useState<AnswerResult | null>(null);

  const startTsRef = useRef<number | null>(null);
  const accumulatedRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    saveLifetimeStats(lifetime);
  }, [lifetime]);

  useEffect(() => {
    saveSettings({ timerEnabled, showWorking, leapYearHint });
  }, [timerEnabled, showWorking, leapYearHint]);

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

  const setLeapYearHint = useCallback((enabled: boolean) => {
    setLeapYearHintState(enabled);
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
      const isFirstAnswerOfSession = !sessionCountedRef.current;
      sessionCountedRef.current = true;

      setTotal((t) => t + 1);
      if (isCorrect) {
        setCorrect((c) => c + 1);
        setStreak((s) => {
          const next = s + 1;
          setLifetime((l) => ({ ...l, bestStreak: Math.max(l.bestStreak, next) }));
          return next;
        });
        if (timerEnabled && finalElapsed !== null) {
          setCorrectTimes((times) => [...times, finalElapsed as number]);
        }
      } else {
        setStreak(0);
      }

      setLifetime((l) => ({
        ...l,
        lifetimeCorrect: l.lifetimeCorrect + (isCorrect ? 1 : 0),
        lifetimeTotal: l.lifetimeTotal + 1,
        sessionsCount: l.sessionsCount + (isFirstAnswerOfSession ? 1 : 0),
      }));

      setAnswer({ correct: isCorrect, chosen, elapsedMs: finalElapsed });
    },
    [answer, round, timerEnabled, stopTimer]
  );

  /** Clears the current session's score/streak; the next guess starts a new counted session. */
  const resetSession = useCallback(() => {
    setCorrect(0);
    setTotal(0);
    setStreak(0);
    setCorrectTimes([]);
    sessionCountedRef.current = false;
    goToNextRound();
  }, [goToNextRound]);

  /** Wipes all stored progress: session and lifetime, including best streak. */
  const resetAll = useCallback(() => {
    setCorrect(0);
    setTotal(0);
    setStreak(0);
    setCorrectTimes([]);
    setLifetime({ ...DEFAULT_LIFETIME_STATS });
    sessionCountedRef.current = false;
    goToNextRound();
  }, [goToNextRound]);

  const avgCorrectMs =
    correctTimes.length === 0 ? null : correctTimes.reduce((a, b) => a + b, 0) / correctTimes.length;

  const revealed = !timerEnabled || playing || Boolean(answer);

  const settings: StoredSettings = { timerEnabled, showWorking, leapYearHint };

  return {
    round,
    correct,
    total,
    streak,
    best: lifetime.bestStreak,
    lifetime,
    settings,
    playing,
    elapsedMs,
    answer,
    avgCorrectMs,
    revealed,
    setTimerEnabled,
    setShowWorking,
    setLeapYearHint,
    togglePlayPause,
    submitAnswer,
    goToNextRound,
    resetSession,
    resetAll,
  };
}
