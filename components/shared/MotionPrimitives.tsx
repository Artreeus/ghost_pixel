'use client';

import * as React from 'react';
import { MotionConfig, motion } from 'motion/react';

export const DARKROOM_EASE = [0.22, 1, 0.36, 1] as const;

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.35, ease: DARKROOM_EASE }}
    >
      {children}
    </MotionConfig>
  );
}

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  immediate?: boolean;
}

export function EditorialReveal({
  children,
  className,
  delay = 0,
  y = 14,
  immediate = false,
}: RevealProps) {
  if (immediate) {
    return (
      <motion.div
        initial={{ opacity: 0, y }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay, ease: DARKROOM_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay, ease: DARKROOM_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerListProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  immediate?: boolean;
  as?: 'div' | 'ol' | 'ul';
}

export function StaggerContainer({
  children,
  className,
  stagger = 0.06,
  immediate = false,
  as = 'div',
}: StaggerListProps) {
  const variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
      },
    },
  };

  const Component =
    as === 'ol' ? motion.ol : as === 'ul' ? motion.ul : motion.div;

  if (immediate) {
    return (
      <Component
        variants={variants}
        initial="hidden"
        animate="visible"
        className={className}
      >
        {children}
      </Component>
    );
  }

  return (
    <Component
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      className={className}
    >
      {children}
    </Component>
  );
}

export function StaggerItem({
  children,
  className,
  as = 'div',
}: {
  children: React.ReactNode;
  className?: string;
  as?: 'div' | 'li';
}) {
  const variants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: DARKROOM_EASE },
    },
  };

  const Component = as === 'li' ? motion.li : motion.div;

  return (
    <Component variants={variants} className={className}>
      {children}
    </Component>
  );
}

export function OpticalFrameReveal({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.02 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, ease: DARKROOM_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ApertureRule({
  className,
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  return (
    <motion.span
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay, ease: DARKROOM_EASE }}
      className={`block origin-left ${className ?? ''}`}
    />
  );
}
