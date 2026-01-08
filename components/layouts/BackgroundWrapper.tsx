'use client';

import { useBackground } from '@/context/BackgroundContext';
import { ReactNode, useEffect } from 'react';

export function BackgroundWrapper({ children }: { children: ReactNode }) {
  const { backgroundIndex } = useBackground();

  useEffect(() => {
    const imgNumber = String(backgroundIndex).padStart(3, '0');
    const bgUrl = `/backgrounds/${imgNumber}.jpg`;

    // ✅ On pousse l’URL dans une CSS variable (au lieu de body.style.* en série)
    document.documentElement.style.setProperty('--app-bg-url', `url(${bgUrl})`);
  }, [backgroundIndex]);

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Overlay sombre */}
      <div className="fixed inset-0 bg-black/50 -z-10" />

      {/* Contenu */}
      <div className="relative z-0 flex flex-col min-h-screen">{children}</div>
    </div>
  );
}
