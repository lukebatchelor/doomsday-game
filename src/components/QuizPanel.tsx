import { useState } from "react";
import { MONTH_NAMES, WEEKDAYS, buildWorkingSteps, isLeap, type DoomsdayCalc, type GameDate } from "../lib/doomsday";
import type { AnswerResult } from "../hooks/useGame";

interface QuizPanelProps {
  date: GameDate;
  calc: DoomsdayCalc;
  revealed: boolean;
  showWorking: boolean;
  leapYearHint: boolean;
  answer: AnswerResult | null;
  onAnswer: (choice: string) => void;
  onNext: () => void;
}

export function QuizPanel({
  date,
  calc,
  revealed,
  showWorking,
  leapYearHint,
  answer,
  onAnswer,
  onNext,
}: QuizPanelProps) {
  const [workingOpen, setWorkingOpen] = useState(false);

  if (!revealed) {
    return (
      <div className="quiz-panel">
        <div className="reveal-prompt">
          <div>Press play to reveal the date and start the clock.</div>
        </div>
      </div>
    );
  }

  const dateLabel = `${MONTH_NAMES[date.month - 1]} ${date.day}, ${date.year}`;
  const showLeapMark = leapYearHint && isLeap(date.year);
  const correctWeekday = WEEKDAYS[calc.finalIdx];
  const steps = answer && showWorking ? buildWorkingSteps(date.year, date.month, date.day, calc) : [];

  return (
    <div className="quiz-panel">
      <div className="quiz-question">
        {dateLabel}
        {showLeapMark && (
          <sup className="leap-hint" title="Leap year" aria-label="Leap year">
            *
          </sup>
        )}
      </div>
      <div className="quiz-choice-grid">
        {WEEKDAYS.map((weekday) => {
          let className = "quiz-choice";
          if (answer) {
            if (weekday === correctWeekday) className += " quiz-choice-correct";
            else if (weekday === answer.chosen) className += " quiz-choice-wrong";
          }
          return (
            <button
              key={weekday}
              className={className}
              disabled={Boolean(answer)}
              onClick={() => onAnswer(weekday)}
              type="button"
            >
              {weekday}
            </button>
          );
        })}
      </div>

      {answer && (
        <>
          <div className={`quiz-feedback ${answer.correct ? "correct" : "incorrect"}`}>
            {answer.correct ? "Correct." : `Not quite — answer: ${correctWeekday}`}
            {answer.elapsedMs !== null && (
              <span className="elapsed-note">{(answer.elapsedMs / 1000).toFixed(1)}s</span>
            )}
          </div>

          {showWorking && (
            <details
              className="working"
              open={workingOpen || !answer.correct}
              onToggle={(e) => setWorkingOpen((e.target as HTMLDetailsElement).open)}
            >
              <summary>Show working (odd+11 method)</summary>
              <div className="working-body">
                <ol>
                  {steps.map((step, i) => (
                    <li key={i}>
                      {step.text}
                      {step.bold && <strong className="step-result">{step.bold}</strong>}
                      {step.sub && (
                        <ol>
                          {step.sub.map((s, j) => (
                            <li key={j}>{s}</li>
                          ))}
                        </ol>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            </details>
          )}

          <button className="next-btn" onClick={onNext} type="button">
            Next date
          </button>
        </>
      )}
    </div>
  );
}
