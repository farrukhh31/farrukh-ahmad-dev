"use client";

import { motion, useScroll } from "framer-motion";

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();

  return (
    <motion.div
      className="fixed left-0 top-0 z-100 h-[3px] origin-left bg-linear-to-r from-[#ff7745] to-[#ffce9f]"
      style={{
        scaleX: scrollYProgress,
        width: "100%",
      }}
    />
  );
}