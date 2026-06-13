import React from "react";

export function Countdown({ deadline }) {
  const [now, setNow] = React.useState(Date.now());

  React.useEffect(() => {
    if (!deadline) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [deadline]);

  if (!deadline) return null;
  return <span className="timer">{Math.max(0, Math.ceil((deadline - now) / 1000))}s</span>;
}
