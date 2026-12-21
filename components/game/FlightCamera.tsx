"use client";
import { looks, useLens } from "./conditions";
import { usePort } from "@/lib/game/port";
import { addAfterEffect, useThree } from "@react-three/fiber";
import { useEffect } from "react";
function preview(el: HTMLCanvasElement, filter: string, wide: boolean) {
  el.style.filter = filter;
  el.style.clipPath = wide
    ? "inset(max(0px, calc(50% - 20.92vw)) max(0px, calc(50% - 119.5vh)))"
    : "";
  return () => {
    el.style.filter = "";
    el.style.clipPath = "";
  };
}
export default function FlightCamera() {
  const gl = useThree((s) => s.gl);
  const lens = useLens(),
    photo = usePort((s) => s.photo);
  useEffect(() => {
    if (!photo) return;
    return preview(gl.domElement, looks[lens.look], lens.wide);
  }, [gl, lens, photo]);
  useEffect(() => {
    let pending = false;
    const ask = () => {
      pending = true;
    };
    window.addEventListener("port-save", ask);
    const remove = addAfterEffect(() => {
      if (!pending) return;
      pending = false;
      const fail = () => window.dispatchEvent(new Event("port-failed"));
      try {
        const src = gl.domElement,
          out = document.createElement("canvas"),
          { wide, look } = useLens.getState();
        out.width = wide
          ? Math.min(src.width, Math.round(src.height * 2.39))
          : src.width;
        out.height = wide
          ? Math.min(src.height, Math.round(src.width / 2.39))
          : src.height;
        const c = out.getContext("2d");
        if (!c) throw Error();
        c.filter = looks[look];
        c.drawImage(
          src,
          Math.round((out.width - src.width) / 2),
          Math.round((out.height - src.height) / 2),
        );
        out.toBlob((blob) => {
          if (!blob) {
            fail();
            return;
          }
          const link = document.createElement("a");
          link.href = URL.createObjectURL(blob);
          link.download = "Redshift.png";
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 5000);
        });
      } catch {
        fail();
      }
    });
    return () => {
      remove();
      window.removeEventListener("port-save", ask);
    };
  }, [gl]);
  return null;
}
