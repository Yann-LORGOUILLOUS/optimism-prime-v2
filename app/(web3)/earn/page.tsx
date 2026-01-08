'use client';

import { useMemo, useState } from 'react';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';

import { useReliquary } from '@/hooks/useReliquary';
import { CreateRelicModal } from '@/components/reliquary/CreateRelicModal';
import { RelicCard } from '@/components/reliquary/RelicCard';
import { ClaimAllButton } from '@/components/reliquary/ClaimAllButton';

type PoolLike = {
  id: number;
  name: string;
  tvlUsd: number;
};

const ACTIVE_PRODUCT_POOL_ID_BY_VERSION: Record<1 | 2, number | null> = {
  // ✅ Mets ici l’ID exact quand tu l’auras (recommandé)
  // exemple: 2: 3,
  1: null,
  2: null,
};

// ✅ Regex stricte "produit"
const ACTIVE_PRODUCT_POOL_NAME_REGEX = /(beethovenx.*soundwave|optimism prime.*soundwave|opp.*soundwave|soundwave)/i;

function findActiveProductPool(pools: PoolLike[], version: 1 | 2) {
  // 1) ID fixe si configuré
  const forcedId = ACTIVE_PRODUCT_POOL_ID_BY_VERSION[version];
  if (forcedId !== null) {
    const byId = pools.find((p) => p.id === forcedId);
    if (byId) return byId;
  }

  // 2) Nom "produit"
  const byName = pools.find((p) => ACTIVE_PRODUCT_POOL_NAME_REGEX.test(p.name));
  if (byName) return byName;

  // 3) TVL max (fallback)
  const byTvl = [...pools].sort((a, b) => (b.tvlUsd ?? 0) - (a.tvlUsd ?? 0))[0];
  if (byTvl) return byTvl;

  // 4) dernier recours
  return pools[0];
}

export default function EarnPage() {
  const [version, setVersion] = useState<1 | 2>(2);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [showAllPools, setShowAllPools] = useState(false);

  const { isConnected, chain } = useAccount();
  const isOnOptimism = isConnected && chain?.id === 10;

  const { reliquaryInfo, isLoading: isLoadingReliquary, error: reliquaryError, refetch } =
    useReliquary({ version });

  const activePool = useMemo(() => {
    if (!reliquaryInfo?.pools?.length) return undefined;
    return findActiveProductPool(reliquaryInfo.pools as PoolLike[], version);
  }, [reliquaryInfo?.pools, version]);

  const otherPools = useMemo(() => {
    if (!reliquaryInfo?.pools?.length || !activePool) return [];
    return reliquaryInfo.pools.filter((p) => p.id !== activePool.id);
  }, [reliquaryInfo?.pools, activePool]);

  // ✅ Create relic centré sur le produit
  const poolsForCreate = useMemo(() => {
    if (!reliquaryInfo?.pools?.length) return [];
    if (!activePool) return reliquaryInfo.pools;
    return reliquaryInfo.pools.filter((p) => p.id === activePool.id);
  }, [reliquaryInfo?.pools, activePool]);

  const hasRelics = (reliquaryInfo?.userRelics?.length ?? 0) > 0;

  return (
    <div className="w-full min-h-[80vh] flex flex-col items-center px-4 py-12">
      <h1
        className="text-4xl md:text-5xl text-white/90 mb-6 tracking-wider text-center"
        style={{ fontFamily: 'Transformers, sans-serif' }}
      >
        EARN
      </h1>

      <div className="w-24 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent mb-12" />

      <div className="max-w-6xl w-full space-y-8">
        {/* INTRO */}
        <div className="relative bg-gradient-to-br from-black/70 via-black/50 to-black/70 backdrop-blur-xl border border-white/10 rounded-2xl p-8 md:p-12 shadow-[0_0_40px_rgba(0,0,0,0.5)]">
          <div className="absolute top-0 left-0 w-12 h-12 border-t-2 border-l-2 border-red-500/30 rounded-tl-2xl" />
          <div className="absolute bottom-0 right-0 w-12 h-12 border-b-2 border-r-2 border-red-500/30 rounded-br-2xl" />

          <div className="text-white/80 text-lg md:text-xl leading-relaxed space-y-4 text-center">
            <p>Deposit your assets in the Reliquary Prime to earn a share of Optimism Prime treasury yield.</p>
            <p>
              More information in{' '}
              <a
                href="https://medium.com/optimism-prime/introducing-the-reliquary-prime-12d648212a07"
                target="_blank"
                rel="noopener noreferrer"
                className="text-red-400 hover:text-red-300 underline underline-offset-4 transition-colors"
              >
                our Medium article
              </a>
            </p>
          </div>
        </div>

        {/* SWITCH V1/V2 */}
        <div className="bg-gradient-to-br from-black/70 via-black/50 to-black/70 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => {
                setVersion(1);
                setShowAllPools(false);
              }}
              className={`flex-1 py-4 rounded-xl text-xl font-mono transition-all duration-300 ${
                version === 1
                  ? 'bg-red-500/20 border border-red-500/50 text-white shadow-[0_0_20px_rgba(239,68,68,0.2)]'
                  : 'bg-white/5 border border-white/10 text-white/50 hover:bg-white/10 hover:text-white/80'
              }`}
            >
              V1
            </button>
            <button
              type="button"
              onClick={() => {
                setVersion(2);
                setShowAllPools(false);
              }}
              className={`flex-1 py-4 rounded-xl text-xl font-mono transition-all duration-300 ${
                version === 2
                  ? 'bg-red-500/20 border border-red-500/50 text-white shadow-[0_0_20px_rgba(239,68,68,0.2)]'
                  : 'bg-white/5 border border-white/10 text-white/50 hover:bg-white/10 hover:text-white/80'
              }`}
            >
              V2
            </button>
          </div>
        </div>

        {/* RELIQUARY */}
        <div className="relative bg-gradient-to-br from-black/70 via-black/50 to-black/70 backdrop-blur-xl border border-white/10 rounded-2xl p-8 md:p-12 shadow-[0_0_40px_rgba(0,0,0,0.5)]">
          <div className="absolute top-0 left-0 w-12 h-12 border-t-2 border-l-2 border-red-500/30 rounded-tl-2xl" />
          <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-red-500/30 rounded-tr-2xl" />
          <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-red-500/30 rounded-bl-2xl" />
          <div className="absolute bottom-0 right-0 w-12 h-12 border-b-2 border-r-2 border-red-500/30 rounded-br-2xl" />

          <h2
            className="text-2xl md:text-3xl text-white/90 mb-6 tracking-wide text-center"
            style={{ fontFamily: 'Transformers, sans-serif' }}
          >
            RELIQUARY PRIME V{version}
          </h2>

          <div className="w-16 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent mx-auto mb-8" />

          {isOnOptimism ? (
            <div className="text-white/80">
              {isLoadingReliquary ? (
                <div className="text-center py-8">
                  <p className="text-white/60 animate-pulse">Loading Reliquary V{version} data...</p>
                </div>
              ) : reliquaryError ? (
                <div className="text-center py-8">
                  <p className="text-red-400">Error: {reliquaryError}</p>
                </div>
              ) : reliquaryInfo ? (
                <div className="space-y-10">
                  {/* GLOBAL META (pas de doublons) */}
                  <div className="space-y-5">
                    <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-white/60">
                      <span>
                        Contract:{' '}
                        <a
                          href={`https://optimistic.etherscan.io/address/${reliquaryInfo.contractAddress}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-red-400 hover:text-red-300 underline underline-offset-2"
                        >
                          {reliquaryInfo.contractAddress.slice(0, 6)}...{reliquaryInfo.contractAddress.slice(-4)}
                        </a>
                      </span>
                      <span>
                        Reward:{' '}
                        <a
                          href={`https://optimistic.etherscan.io/token/${reliquaryInfo.rewardTokenAddress}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-red-400 hover:text-red-300 underline underline-offset-2"
                        >
                          {reliquaryInfo.rewardTokenSymbol}
                        </a>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white/5 rounded-xl p-5">
                        <p className="text-white/50 text-sm mb-1">Total TVL</p>
                        <p className="text-3xl font-bold">
                          ${reliquaryInfo.tvlUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                        </p>
                        <p className="text-white/40 text-sm mt-1">Protocol-wide TVL across Reliquary Prime.</p>
                      </div>

                      <div className="bg-white/5 rounded-xl p-5">
                        <p className="text-white/50 text-sm mb-1">Reward Token</p>
                        <p className="text-3xl font-bold">{reliquaryInfo.rewardTokenSymbol}</p>
                        <p className="text-white/40 text-sm mt-1">Rewards are distributed weekly.</p>
                      </div>
                    </div>
                  </div>

                  {/* ACTIVE PRODUCT */}
                  <div className="space-y-4">
                    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
                      <div>
                        <h3 className="text-xl text-white/90 font-semibold">Active Product</h3>
                        <p className="text-white/50 text-sm">Recommended entry point (BeethovenX Soundwave).</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsCreateModalOpen(true)}
                        className="px-6 py-3 rounded-full bg-red-500/20 border border-red-500/50 text-white font-medium hover:bg-red-500/30 transition-all duration-300"
                      >
                        Create Relic
                      </button>
                    </div>

                    {activePool ? (
                      <div className="bg-gradient-to-br from-red-500/10 to-transparent border border-red-500/25 rounded-2xl p-6 hover:border-red-500/40 transition-all duration-300">
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                          <div>
                            <p className="text-white/95 text-lg font-semibold">{activePool.name}</p>
                            <p className="text-white/50 text-sm">Pool #{activePool.id}</p>
                          </div>

                          <div className="text-left md:text-right">
                            <p className="text-white/50 text-sm">Pool TVL</p>
                            <p className="text-white text-2xl font-bold">
                              ${activePool.tvlUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-3">
                          <div className="bg-black/30 border border-white/10 rounded-xl p-3 text-center">
                            <p className="text-white/50 text-xs mb-1">APR (avg)</p>
                            <p className="text-red-400 font-bold">{reliquaryInfo.averageApr.toFixed(2)}%</p>
                          </div>
                          <div className="bg-black/30 border border-white/10 rounded-xl p-3 text-center">
                            <p className="text-white/50 text-xs mb-1">Reward / week</p>
                            <p className="text-white font-bold">${reliquaryInfo.rewardRatePerWeekUsd.toFixed(2)}</p>
                            <p className="text-white/40 text-[11px]">
                              {reliquaryInfo.rewardRatePerWeek.toFixed(0)} {reliquaryInfo.rewardTokenSymbol}
                            </p>
                          </div>
                          <div className="bg-black/30 border border-white/10 rounded-xl p-3 text-center">
                            <p className="text-white/50 text-xs mb-1">Your staked</p>
                            <p className="text-white font-bold">
                              ${reliquaryInfo.userTotalStakedUsd.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                            </p>
                          </div>
                          <div className="bg-black/30 border border-white/10 rounded-xl p-3 text-center">
                            <p className="text-white/50 text-xs mb-1">Your pending</p>
                            {reliquaryInfo.userTotalPendingRewardsUsd > 0 ? (
                              <p className="text-green-400 font-bold">
                                ${reliquaryInfo.userTotalPendingRewardsUsd.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                              </p>
                            ) : (
                              <p className="text-white/40 font-bold">$0</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8 border border-dashed border-white/20 rounded-xl text-white/60">
                        No active product pool detected.
                      </div>
                    )}
                  </div>

                  {/* ADVANCED POOLS */}
                  <div className="space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                      <div>
                        <h3 className="text-xl text-white/90 font-semibold">Advanced Pools</h3>
                        <p className="text-white/50 text-sm">Hidden by default to keep the UI simple.</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowAllPools((v) => !v)}
                        className={`px-6 py-3 rounded-full font-medium transition-all duration-300 border ${
                          showAllPools
                            ? 'bg-white/10 border-white/20 text-white/80 hover:bg-white/15'
                            : 'bg-white/5 border-white/15 text-white/80 hover:bg-white/10'
                        }`}
                      >
                        {showAllPools ? 'Hide advanced pools' : `Show advanced pools (${otherPools.length})`}
                      </button>
                    </div>

                    {showAllPools && (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {otherPools.map((pool) => (
                          <div
                            key={pool.id}
                            className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-red-500/30 transition-all duration-300"
                          >
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-white font-medium">{pool.name}</span>
                              <span className="text-white/40 text-sm font-mono">#{pool.id}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-white/50">TVL</span>
                              <span className="text-white">
                                ${pool.tvlUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* USER RELICS */}
                  {hasRelics ? (
                    <div className="space-y-4">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                        <h3 className="text-xl text-white/90 font-semibold">Your Relics</h3>
                        <div className="flex items-center gap-3">
                          <ClaimAllButton relics={reliquaryInfo.userRelics} version={version} onSuccess={refetch} />
                          <button
                            type="button"
                            onClick={() => setIsCreateModalOpen(true)}
                            className="px-5 py-3 rounded-full bg-red-500/20 border border-red-500/50 text-white font-medium hover:bg-red-500/30 transition-all duration-300"
                          >
                            Create new relic
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {reliquaryInfo.userRelics.map((relic) => {
                          const pool = reliquaryInfo.pools.find((p) => p.id === relic.poolId);
                          return (
                            <RelicCard
                              key={relic.id}
                              relic={relic}
                              pool={pool}
                              rewardTokenSymbol={reliquaryInfo.rewardTokenSymbol}
                              rewardTokenDecimals={reliquaryInfo.rewardTokenDecimals}
                              version={version}
                              onSuccess={refetch}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 border border-dashed border-white/20 rounded-xl">
                      <p className="text-white/50 mb-4">You don&apos;t have any relics yet</p>
                      <button
                        type="button"
                        onClick={() => setIsCreateModalOpen(true)}
                        className="px-6 py-3 rounded-full bg-red-500/20 border border-red-500/50 text-white font-medium hover:bg-red-500/30 transition-all duration-300"
                      >
                        Create Your First Relic
                      </button>
                      <p className="mt-3 text-white/40 text-sm">You&apos;ll start in the active product pool by default.</p>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          ) : isConnected ? (
            <div className="flex flex-col items-center gap-6 py-8">
              <p className="text-red-400 text-lg">⚠️ Please switch to Optimism network</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-6 py-8">
              <p className="text-white/60 text-lg">Please connect to Optimism to access the Reliquary</p>
              <ConnectButton />
            </div>
          )}
        </div>
      </div>

      {/* Footer décoratif */}
      <div className="flex justify-center items-center gap-4 mt-16">
        <div className="w-16 h-[1px] bg-gradient-to-r from-transparent to-red-500/50" />
        <div className="w-3 h-3 border border-red-500/50 rotate-45" />
        <div className="w-16 h-[1px] bg-gradient-to-l from-transparent to-red-500/50" />
      </div>

      {/* Modal création — filtrée sur la pool active */}
      {reliquaryInfo && (
        <CreateRelicModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          pools={poolsForCreate}
          version={version}
          onSuccess={() => {
            setIsCreateModalOpen(false);
            refetch();
          }}
        />
      )}
    </div>
  );
}
