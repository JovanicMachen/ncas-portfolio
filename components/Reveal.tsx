"use client";

import { motion, MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/** Honour the OS "reduce motion" setting for every Framer Motion animation on the page. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/**
 * Subtle scroll-in. The `.reveal` class is forced visible in the print stylesheet
 * (and when JavaScript is unavailable), so no content is ever hidden from the PDF.
 */
export default function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={`reveal ${className}`}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.7, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}
