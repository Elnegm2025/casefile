"use client";

import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";

export function Press({ disabled, ...props }: HTMLMotionProps<"button">) {
  const reduce = useReducedMotion();
  return <motion.button type="button" disabled={disabled} {...props}
    whileTap={reduce || disabled ? undefined : { scale: .955 }}
    transition={{ type: "spring", stiffness: 450, damping: 26 }} />;
}
