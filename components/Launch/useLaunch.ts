"use client";
import { useEffect, useState } from "react";
export default function useLaunch() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let skip = Boolean(location.hash);
    try {
      skip ||= !!sessionStorage.getItem("portfolio-launch");
    } catch {}
    if (skip) setOpen(true);
  }, []);
  function enterPortfolio() {
    try {
      sessionStorage.setItem("portfolio-launch", "true");
    } catch {}
    setOpen(true);
  }
  return { open, enterPortfolio };
}
