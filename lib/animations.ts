import type { Variants } from "framer-motion";

const smoothEase = [0.16, 1, 0.3, 1] as const;

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: smoothEase },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.2 },
  },
};

export const cardVariants: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

export const containerVariants: Variants = {
  animate: { transition: { staggerChildren: 0.07 } },
};

export const questionVariants: Variants = {
  enter: { x: 40, opacity: 0 },
  center: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.25, ease: "easeOut" },
  },
  exit: {
    x: -40,
    opacity: 0,
    transition: { duration: 0.2 },
  },
};

export const shakeVariants: Variants = {
  animate: {
    x: [0, -8, 8, -6, 6, -4, 4, 0],
    transition: { duration: 0.5 },
  },
};
