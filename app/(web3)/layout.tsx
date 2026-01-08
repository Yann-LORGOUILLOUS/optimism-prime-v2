'use client';

import { ReactNode } from 'react';
import { Web3Provider } from '@/providers/Web3Provider';

export default function Web3Layout({ children }: { children: ReactNode }) {
  return <Web3Provider>{children}</Web3Provider>;
}
