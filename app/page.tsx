
'use client';

import { StatsCircle } from "@/components/home/StatsCircle";
import { useTokenStats } from '@/hooks/useTokenStats';
import { useLockedVelo } from '@/hooks/useLockedVelo';

export default function Home() {
  const { stats, isLoading } = useTokenStats();
  const { lockedVelo, isLoading: isLoadingVelo } = useLockedVelo();
  const marketStats = [
  { label: "MKT CAP", value: isLoading ? "..." : `$${Number(stats?.marketCap).toLocaleString('en-US')}` },
  { label: "VOLUME", value: isLoading ? "..." : `$${Number(stats?.volume24h).toLocaleString('en-US')}` },
];

  const priceStats = [
  { label: "USD PRICE", value: isLoading ? "..." : `$${stats?.priceUsd}` },
  { label: "LOCKED VELO", value: isLoadingVelo ? "..." : lockedVelo || "---" },
];

  return (
    <div className="w-full flex flex-col items-center px-4 py-12">
      
      {/* Titre de la page */}
      <h1 
        className="text-4xl md:text-5xl text-white/90 mb-6 tracking-wider text-center"
        style={{ fontFamily: 'Transformers, sans-serif' }}
      >
        DASHBOARD
      </h1>

      {/* Ligne décorative */}
      <div className="w-24 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent mb-12" />

      {/* Cercles de stats */}
      <div className="flex justify-center items-center w-full max-w-[1920px] min-h-[60vh] flex-wrap gap-12 md:gap-24 xl:gap-100">
        
        {/* Cercle 1 : Market Cap + Volume */}
        <StatsCircle stats={marketStats} index={0} />

        {/* Cercle 2 : Price + Locked Velo */}
        <StatsCircle stats={priceStats} index={1} />

      </div>

    </div>
  );
}