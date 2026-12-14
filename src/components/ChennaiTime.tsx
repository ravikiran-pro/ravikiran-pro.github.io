import { useEffect, useState } from "react";

const fmt = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true });

/* Chennai local time, so clients in other time zones know when to expect a reply. */
export function ChennaiTime() {
  const [time, setTime] = useState(() => fmt.format(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => setTime(fmt.format(new Date())), 30_000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <p className="local-time">
      It's <strong>{time}</strong> in Chennai right now (IST, UTC+5:30).
    </p>
  );
}
