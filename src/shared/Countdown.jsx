import React from "react";

export function Countdown({ deadline, serverNow }) {
  const [now, setNow] = React.useState(Date.now());
  const [serverOffset, setServerOffset] = React.useState(() => (serverNow ? serverNow - Date.now() : 0));

  React.useEffect(() => {
    setServerOffset(serverNow ? serverNow - Date.now() : 0);
  }, [serverNow]);

  React.useEffect(() => {
    if (!deadline) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [deadline]);

  if (!deadline) return null;
  return <span className="timer">{Math.max(0, Math.ceil((deadline - (now + serverOffset)) / 1000))}s</span>;
}
