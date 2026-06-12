"use client";

import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";

type AnimatedNumberProps = {
  value: number;
  formatter: (value: number) => string;
};

export function AnimatedNumber({ value, formatter }: AnimatedNumberProps) {
  const reducedMotion = useReducedMotion();
  const rawValue = useMotionValue(reducedMotion ? value : 0);
  const springValue = useSpring(rawValue, {
    damping: 28,
    mass: 0.6,
    stiffness: 180,
  });
  const displayValue = useTransform(springValue, (latest) => formatter(Math.round(latest)));

  useEffect(() => {
    if (reducedMotion) {
      rawValue.set(value);
      return;
    }

    const controls = animate(rawValue, value, {
      duration: 0.82,
      ease: [0.22, 1, 0.36, 1],
    });

    return controls.stop;
  }, [rawValue, reducedMotion, value]);

  return <motion.span>{displayValue}</motion.span>;
}
