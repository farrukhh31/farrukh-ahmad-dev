"use client";
import { useEffect, useRef } from "react";
import LaunchCard from "./LaunchCard";
import useLaunch from "./useLaunch";
import "./island.css";

export default function LaunchScreen() {
  const { open, enterPortfolio } = useLaunch();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    if (!el || open || window.location.hash) return;
    el.showModal();
    el.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
    return () => el.close();
  }, [open]);
  return open ? null : (
    <dialog
      data-lenis-prevent
      ref={dialog}
      className="island-gate"
      aria-label="Choose how to explore Farrukh’s portfolio"
      onCancel={enterPortfolio}
    >
      <LaunchCard onEnter={enterPortfolio} />
    </dialog>
  );
}
