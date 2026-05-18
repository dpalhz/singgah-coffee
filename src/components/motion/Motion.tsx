"use client";

import type { ReactNode } from "react";
import { clsx } from "clsx";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

const viewport = { once: true, margin: "-80px" };

type MotionBaseProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    mass: 0.35,
  });

  return (
    <motion.div
      className="bg-accent fixed inset-x-0 top-0 z-50 h-1 origin-left"
      style={{ scaleX }}
      aria-hidden="true"
    />
  );
}

export function Reveal({ children, className, delay = 0 }: MotionBaseProps) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={viewport}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

export function RevealSection({ children, className, delay = 0 }: MotionBaseProps) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.section
      className={className}
      initial={reducedMotion ? false : { opacity: 0, y: 22 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={viewport}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.section>
  );
}

export function Stagger({ children, className }: Omit<MotionBaseProps, "delay">) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reducedMotion ? false : "hidden"}
      whileInView={reducedMotion ? undefined : "show"}
      viewport={viewport}
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: 0.07,
            delayChildren: 0.04,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: Omit<MotionBaseProps, "delay">) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 18 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function HoverLift({ children, className }: Omit<MotionBaseProps, "delay">) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className={clsx("h-full", className)}
      whileHover={reducedMotion ? undefined : { y: -5 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
