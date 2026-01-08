'use client';

import Twitter from '../svg/Twitter';
import Discord from '../svg/Discord';
import Medium from '../svg/Medium';
import { EXTERNAL_LINKS } from '@/config/externalLinks';

/**
 * Footer minimaliste centré
 * Style cohérent avec le Header
 */

export function Footer() {
  return (
    <footer className="bg-gradient-to-t from-black/90 to-transparent backdrop-blur-sm mt-auto">
      <div className="max-w-[1920px] mx-auto px-4 md:px-12 py-6">
        
        <div className="flex flex-col items-center gap-4">
          
          {/* Réseaux sociaux */}
          <div className="flex items-center gap-1">
            <a 
              href={EXTERNAL_LINKS.twitter} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="p-2 rounded-full hover:bg-white/10 transition-colors"
            >
              <Twitter />
            </a>
            <a 
              href={EXTERNAL_LINKS.discord} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="p-2 rounded-full hover:bg-white/10 transition-colors"
            >
              <Discord />
            </a>
            <a 
              href={EXTERNAL_LINKS.medium} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="p-2 rounded-full hover:bg-white/10 transition-colors"
            >
              <Medium />
            </a>
          </div>

          {/* Copyright */}
          <p className="text-white/50 text-sm tracking-wide">
            © 2026 OPTIMISM PRIME V2. ALL RIGHTS RESERVED.
          </p>

        </div>

      </div>
    </footer>
  );
}