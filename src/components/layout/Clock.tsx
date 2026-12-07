"use client";

import { useEffect, useState } from "react";

const fmt = () =>
  new Date().toLocaleTimeString("en-GB", {
    timeZone: "Asia/Kolkata",
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }) + " IST";

/** Live Ahmedabad time; empty on the server to avoid a hydration mismatch. */
export default function Clock() {
  const [now, setNow] = useState("");
  useEffect(() => {
    setNow(fmt());
    const id = setInterval(() => setNow(fmt()), 1000);
    return () => clearInterval(id);
  }, []);
  return <>{now}</>;
}
