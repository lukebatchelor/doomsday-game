import { useEffect, useState } from "react";
import { Logo } from "./Logo";

interface SplashScreenProps {
  onFinish: () => void;
}

const HOLD_MS = 1300;
const REDUCED_MOTION_MS = 300;

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const holdTimer = setTimeout(() => setLeaving(true), reduced ? REDUCED_MOTION_MS : HOLD_MS);
    return () => clearTimeout(holdTimer);
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const exitTimer = setTimeout(onFinish, 320);
    return () => clearTimeout(exitTimer);
  }, [leaving, onFinish]);

  return (
    <div className={`splash${leaving ? " splash-leaving" : ""}`} onClick={() => setLeaving(true)}>
      <Logo size={112} className="splash-logo" />
      <h1 className="splash-title">Doomsday</h1>
      <p className="splash-tagline">Name that weekday.</p>
    </div>
  );
}
