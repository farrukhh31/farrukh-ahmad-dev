"use client";
import { skipFlight } from "@/lib/game/travel";
import { thrust, cycleGravity } from "@/lib/game/flight";
import { usePort } from "@/lib/game/port";

import { useEffect } from "react";
import { input } from "@/lib/game/input";
import { useGame } from "@/lib/game/store";
import { EMOTE_BY_KEY } from "@/lib/game/gestures";
import { track } from "@/lib/analytics/client";

import { overlayOpen, editable, clearControls } from "./controlGate";
const GAME_KEYS = new Set([
  "KeyW",
  "KeyX",
  "KeyA",
  "KeyS",
  "KeyD",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ShiftLeft",
  "ShiftRight",
]);

export function useGameKeyboard(started: boolean) {
  useEffect(() => {
    if (!started) return;
    const down = (e: KeyboardEvent) => {
      const trip = usePort.getState().trip;
      if (trip) {
        if (e.code === "Escape") skipFlight();
        return;
      }
      const game = useGame.getState();
      if (usePort.getState().photo && !GAME_KEYS.has(e.code)) return;
      if (e.code === "Enter" && e.target instanceof HTMLButtonElement) return;

      if (e.code === "Escape") {
        if (game.settingsOpen) game.setSettingsOpen(false);
        else if (game.helpOpen) game.setHelpOpen(false);
        else if (game.openPanel) game.openZonePanel(null);
        return;
      }
      if (editable(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (overlayOpen() && !(game.helpOpen && e.code === "KeyH")) return;
      if (e.repeat && !input.keys.has(e.code)) return;
      if (e.code === "KeyX" && !e.repeat) thrust(false);
      if (
        !game.openPanel &&
        !game.helpOpen &&
        !game.settingsOpen &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        usePort.getState().gate < 0 &&
        !usePort.getState().launch
      ) {
        if (e.code === "KeyG" && !e.repeat) {
          cycleGravity();
          return;
        }
        if (
          e.code === "Space" &&
          !(
            e.target instanceof HTMLButtonElement &&
            e.target.matches(":focus-visible")
          )
        ) {
          e.preventDefault();
          if (!e.repeat) thrust(true);
          return;
        }
      }
      if (e.code === "KeyH" || (e.code === "Slash" && e.shiftKey)) {
        game.setHelpOpen(!game.helpOpen);
        return;
      }
      if (
        !e.repeat &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        EMOTE_BY_KEY[e.key] &&
        !game.openPanel &&
        !game.helpOpen &&
        !game.settingsOpen
      ) {
        game.playEmote(EMOTE_BY_KEY[e.key]);
        track("emote", EMOTE_BY_KEY[e.key]);
        return;
      }
      if (e.code === "KeyE" || e.code === "Enter") {
        if (
          !e.repeat &&
          !game.openPanel &&
          !game.helpOpen &&
          !game.settingsOpen
        )
          game.interact();
        return;
      }
      if (GAME_KEYS.has(e.code)) {
        // while a panel or dialog is open the keys belong to it (scrolling, focus), not to the game
        if (game.openPanel || game.helpOpen || game.settingsOpen) return;
        e.preventDefault();
        input.keys.add(e.code);
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === "Space") thrust(false);
      input.keys.delete(e.code);
    };
    const clear = clearControls;

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    document.addEventListener("visibilitychange", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      document.removeEventListener("visibilitychange", clear);
      clear();
    };
  }, [started]);
}
