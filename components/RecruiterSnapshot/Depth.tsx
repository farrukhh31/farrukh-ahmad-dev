"use client";
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import type { ReactNode } from "react";

export default function Depth({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0),
    y = useMotionValue(0);
  const rotateX = useSpring(x, { stiffness: 190, damping: 26 });
  const rotateY = useSpring(y, { stiffness: 190, damping: 26 });
  return (
    <motion.div
      className={"depth " + className}
      initial={false}
      style={{ rotateX, rotateY, transformPerspective: 1100 }}
      whileHover={reduced ? undefined : { y: -3 }}
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse") return;
        const el = e.currentTarget,
          r = el.getBoundingClientRect();
        const u = (e.clientX - r.left) / r.width,
          v = (e.clientY - r.top) / r.height;
        x.set((0.5 - v) * 6);
        y.set((u - 0.5) * 7);
        el.style.setProperty("--mx", u * 100 + "%");
        el.style.setProperty("--my", v * 100 + "%");
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}
