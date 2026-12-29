'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { DARKROOM_EASE } from '@/components/shared/MotionPrimitives';

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22, ease: DARKROOM_EASE }}
    >
      {children}
    </motion.div>
  );
}
