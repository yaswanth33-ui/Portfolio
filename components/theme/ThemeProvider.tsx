"use client";
import { ReactNode, useEffect, useState } from 'react';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  // Simply ensure dark mode is applied
  useEffect(() => {
    document.documentElement.classList.add('dark');
    setMounted(true);
  }, []);

  return (
    <div className={!mounted ? 'opacity-0' : undefined}>{children}</div>
  );
}
