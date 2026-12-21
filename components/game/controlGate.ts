import { useGame } from "@/lib/game/store";
import { usePort } from "@/lib/game/port";
import { input } from "@/lib/game/input";
import { flight } from "@/lib/game/flight";

export function overlayOpen() {
  const g = useGame.getState();
  return !!(
    g.openPanel ||
    g.helpOpen ||
    g.settingsOpen ||
    usePort.getState().launch ||
    document.hidden ||
    document.querySelector(
      '.flight-menu[open],.chat-drawer,[data-control-menu],[aria-label="Start the game"]',
    )
  );
}
export function clearControls() {
  input.keys.clear();
  input.joy.x = input.joy.y = 0;
  input.sprint = false;
  flight.held = flight.queued = false;
  flight.holdTime = 0;
  window.dispatchEvent(new Event("flight-clear"));
}
export function editable(t: EventTarget | null) {
  return (
    t instanceof HTMLElement &&
    (t.isContentEditable || !!t.closest("input,select,textarea"))
  );
}
