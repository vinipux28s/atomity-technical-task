"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useEffect } from "react";

type AnimatedNumberProps = {
  value: number;
  formatter: (value: number) => string;
};

export function AnimatedNumber({ value, formatter }: AnimatedNumberProps) {
  const reducedMotion = useReducedMotion();
  const count = useMotionValue(reducedMotion ? value : 0);
  const displayValue = useTransform(count, (latest) => formatter(Math.round(latest)));

  useEffect(() => {
    if (reducedMotion) {
      count.set(value);
      return;
    }

    const controls = animate(count, value, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
    });

    return controls.stop;
  }, [count, reducedMotion, value]);

  return <motion.span>{displayValue}</motion.span>;
}
