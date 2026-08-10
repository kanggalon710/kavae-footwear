'use client';

import React from 'react';
import { MotionConfig } from 'framer-motion';

/**
 * Satu tempat untuk menghormati "kurangi gerak" di pengaturan sistem.
 * Framer Motion menganimasikan lewat JavaScript, jadi aturan CSS
 * prefers-reduced-motion saja tidak cukup untuk mematikannya.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
