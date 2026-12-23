"use client";

import { MotionConfig, motion } from "framer-motion";

/** A short rise as a block enters. Content is never hidden, so it reads fine without JavaScript. */
export function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={className}
        initial={{ y: 22 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, margin: "0px 0px -60px" }}
        transition={{ duration: 0.55, delay, ease: [0.2, 0.7, 0.2, 1] }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
