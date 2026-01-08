'use client';

import { useState, useEffect, useCallback } from 'react';
import { createPublicClient, http, formatUnits } from 'viem';
import { optimism } from 'viem/chains';
import { useAccount } from 'wagmi';

import { 
  RELIQUARY_ADDRESSES, 
  ERC20_ABI,
  POOL_UI_INFO,
} from '@/config/contracts';

import type { 
  ReliquaryInfo, 
  PoolInfo, 
  RelicInfo, 
  LoadingState 
} from '@/types/reliquary';

// ============================================
// CLIENT BLOCKCHAIN
// ============================================

const publicClient = createPublicClient({
  chain: optimism,
  transport: http(),
});

// ============================================
// ABI MINIMAL
// ============================================

const RELIQUARY_ABI = [
  { inputs: [], name: 'poolLength', outputs: [{ type: 'uint256' }], stateMutability: 'view', type: 'function' },
  { inputs: [], name: 'totalAllocPoint', outputs: [{ type: 'uint256' }], stateMutability: 'view', type: 'function' },
  { inputs: [], name: 'rewardToken', outputs: [{ type: 'address' }], stateMutability: 'view', type: 'function' },
  { inputs: [{ name: 'pid', type: 'uint256' }], name: 'poolToken', outputs: [{ type: 'address' }], stateMutability: 'view', type: 'function' },
  { inputs: [{ name: 'owner', type: 'address' }], name: 'balanceOf', outputs: [{ type: 'uint256' }], stateMutability: 'view', type: 'function' },
  { inputs: [{ name: 'owner', type: 'address' }, { name: 'index', type: 'uint256' }], name: 'tokenOfOwnerByIndex', outputs: [{ type: 'uint256' }], stateMutability: 'view', type: 'function' },
  { inputs: [{ name: 'relicId', type: 'uint256' }], name: 'getPositionForId', outputs: [{ name: 'amount', type: 'uint256' }, { name: 'rewardDebt', type: 'uint256' }, { name: 'rewardCredit', type: 'uint256' }, { name: 'entry', type: 'uint40' }, { name: 'poolId', type: 'uint8' }, { name: 'level', type: 'uint8' }], stateMutability: 'view', type: 'function' },
  { inputs: [{ name: 'relicId', type: 'uint256' }], name: 'pendingReward', outputs: [{ type: 'uint256' }], stateMutability: 'view', type: 'function' },
] as const;

// ============================================
// CACHE DES PRIX
// ============================================

const priceCache: Map<string, { price: number; timestamp: number }> = new Map();
const CACHE_DURATION = 60000;

async function fetchTokenPriceCached(tokenAddress: string): Promise<number> {
  const addressLower = tokenAddress.toLowerCase();
  const cached = priceCache.get(addressLower);
  
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.price;
  }

  try {
    const response = await fetch(
      `https://api.dexscreener.com/latest/dex/pairs/optimism/${tokenAddress}`
    );
    const data = await response.json();

    let price = 0;

    if (data.pair?.priceUsd) {
      price = parseFloat(data.pair.priceUsd);
    } else if (data.pair?.liquidity?.usd) {
      price = data.pair.liquidity.usd / 1000000;
    } else {
      const searchResponse = await fetch(
        `https://api.dexscreener.com/latest/dex/tokens/${tokenAddress}`
      );
      const searchData = await searchResponse.json();
      if (searchData.pairs?.[0]?.priceUsd) {
        price = parseFloat(searchData.pairs[0].priceUsd);
      }
    }

    priceCache.set(addressLower, { price, timestamp: Date.now() });
    return price;
  } catch {
    return 0;
  }
}

// ============================================
// HOOK PRINCIPAL
// ============================================

type UseReliquaryOptions = {
  version: 1 | 2;
};

export function useReliquary({ version }: UseReliquaryOptions) {
  const [reliquaryInfo, setReliquaryInfo] = useState<ReliquaryInfo | null>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>('idle');
  const [error, setError] = useState<string | null>(null);

  const { address: userAddress, isConnected } = useAccount();

  const contractAddress = version === 1 
    ? RELIQUARY_ADDRESSES.V1 
    : RELIQUARY_ADDRESSES.V2;

  const fetchReliquaryData = useCallback(async () => {
    try {
      setLoadingState('loading');
      setError(null);

      console.time('⏱️ Total fetch time');

      // ═══════════════════════════════════════════
      // PHASE 1 : Données blockchain en parallèle
      // ═══════════════════════════════════════════
      
      const [poolLength, totalAllocPoint, rewardTokenAddress] = await Promise.all([
        publicClient.readContract({
          address: contractAddress as `0x${string}`,
          abi: RELIQUARY_ABI,
          functionName: 'poolLength',
        }),
        publicClient.readContract({
          address: contractAddress as `0x${string}`,
          abi: RELIQUARY_ABI,
          functionName: 'totalAllocPoint',
        }),
        publicClient.readContract({
          address: contractAddress as `0x${string}`,
          abi: RELIQUARY_ABI,
          functionName: 'rewardToken',
        }),
      ]);

      const poolCount = Number(poolLength);

      // Récupérer tous les pool tokens en parallèle
      const poolTokens = await Promise.all(
        Array.from({ length: poolCount }, (_, i) =>
          publicClient.readContract({
            address: contractAddress as `0x${string}`,
            abi: RELIQUARY_ABI,
            functionName: 'poolToken',
            args: [BigInt(i)],
          }).catch(() => null)
        )
      );

      // Infos du reward token
      const [rewardTokenSymbol, rewardTokenDecimals] = await Promise.all([
        publicClient.readContract({
          address: rewardTokenAddress as `0x${string}`,
          abi: ERC20_ABI,
          functionName: 'symbol',
        }),
        publicClient.readContract({
          address: rewardTokenAddress as `0x${string}`,
          abi: ERC20_ABI,
          functionName: 'decimals',
        }),
      ]);

      // Balances de tous les tokens en parallèle
      const tokenBalances = await Promise.all(
        poolTokens.map((token) =>
          token
            ? publicClient.readContract({
                address: token as `0x${string}`,
                abi: ERC20_ABI,
                functionName: 'balanceOf',
                args: [contractAddress as `0x${string}`],
              }).catch(() => BigInt(0))
            : Promise.resolve(BigInt(0))
        )
      );

      // ═══════════════════════════════════════════
      // PHASE 2 : Prix en parallèle
      // ═══════════════════════════════════════════

      const validPoolTokens = poolTokens.filter((t): t is `0x${string}` => t !== null);
      const uniqueTokens: string[] = [...new Set(validPoolTokens)];
      uniqueTokens.push(rewardTokenAddress as string);

      const priceResults = await Promise.all(
        uniqueTokens.map(async (token: string) => ({
          token: token.toLowerCase(),
          price: await fetchTokenPriceCached(token),
        }))
      );

      const prices: Record<string, number> = {};
      priceResults.forEach(({ token, price }) => {
        prices[token] = price;
      });

      const rewardTokenPrice = prices[(rewardTokenAddress as string).toLowerCase()] || 0;

      // ═══════════════════════════════════════════
      // PHASE 3 : Construire les pools
      // ═══════════════════════════════════════════

      const pools: PoolInfo[] = [];

      for (let i = 0; i < poolCount; i++) {
        const poolToken = poolTokens[i];
        if (!poolToken) continue;

        const tokenAddress = poolToken as string;
        const tokenAddressLower = tokenAddress.toLowerCase();
        const uiInfo = POOL_UI_INFO[tokenAddressLower];
        
        const poolName = uiInfo?.shortName || `Pool ${i}`;
        const totalStaked = tokenBalances[i] as bigint;
        const tokenPrice = prices[tokenAddressLower] || 0;
        
        const totalStakedFormatted = parseFloat(formatUnits(totalStaked, 18));
        const tvlUsd = totalStakedFormatted * tokenPrice;

        pools.push({
          id: i,
          name: poolName,
          tokenAddress,
          allocPoint: 0,
          totalStaked,
          levels: [],
          tvlUsd,
          apr: 0,
        });
      }

      const totalTvlUsd = pools.reduce((sum, p) => sum + p.tvlUsd, 0);

      // ═══════════════════════════════════════════
      // PHASE 4 : Relics utilisateur
      // ═══════════════════════════════════════════

      let userRelics: RelicInfo[] = [];
      let userTotalStakedUsd = 0;
      let userTotalPendingRewardsUsd = 0;

      if (isConnected && userAddress) {
        try {
          const relicBalance = await publicClient.readContract({
            address: contractAddress as `0x${string}`,
            abi: RELIQUARY_ABI,
            functionName: 'balanceOf',
            args: [userAddress],
          });

          const relicCount = Number(relicBalance);

          if (relicCount > 0) {
            const relicIds = await Promise.all(
              Array.from({ length: relicCount }, (_, i) =>
                publicClient.readContract({
                  address: contractAddress as `0x${string}`,
                  abi: RELIQUARY_ABI,
                  functionName: 'tokenOfOwnerByIndex',
                  args: [userAddress, BigInt(i)],
                })
              )
            );

            const relicData = await Promise.all(
              relicIds.map(async (relicId) => {
                const [position, pendingReward] = await Promise.all([
                  publicClient.readContract({
                    address: contractAddress as `0x${string}`,
                    abi: RELIQUARY_ABI,
                    functionName: 'getPositionForId',
                    args: [relicId],
                  }),
                  publicClient.readContract({
                    address: contractAddress as `0x${string}`,
                    abi: RELIQUARY_ABI,
                    functionName: 'pendingReward',
                    args: [relicId],
                  }),
                ]);
                return { relicId, position, pendingReward };
              })
            );

            for (const { relicId, position, pendingReward } of relicData) {
              const [amount, , , entry, poolId, level] = position as [bigint, bigint, bigint, number, number, number];
              
              const pool = pools.find(p => p.id === poolId);
              const tokenPrice = pool 
                ? prices[pool.tokenAddress.toLowerCase()] || 0 
                : 0;

              const amountFormatted = parseFloat(formatUnits(amount, 18));
              const amountUsd = amountFormatted * tokenPrice;

              const pendingRewardFormatted = parseFloat(formatUnits(pendingReward as bigint, Number(rewardTokenDecimals)));
              const pendingRewardUsd = pendingRewardFormatted * rewardTokenPrice;

              userTotalStakedUsd += amountUsd;
              userTotalPendingRewardsUsd += pendingRewardUsd;

              userRelics.push({
                id: Number(relicId),
                poolId,
                amount,
                level,
                entry,
                pendingReward: pendingReward as bigint,
                amountUsd,
                pendingRewardUsd,
              });
            }
          }
        } catch (err) {
          console.error('⚠️ Error fetching user relics:', err);
        }
      }

      // ═══════════════════════════════════════════
      // PHASE 5 : Calculer APR et Reward Rate
      // ═══════════════════════════════════════════

      const rewardRatePerWeek = 100;
      const rewardRatePerSecond = rewardRatePerWeek / (7 * 24 * 3600);
      const rewardRatePerWeekUsd = rewardRatePerWeek * rewardTokenPrice;

      const annualRewardsUsd = rewardRatePerWeekUsd * 52;
      const averageApr = totalTvlUsd > 0 ? (annualRewardsUsd / totalTvlUsd) * 100 : 0;

      // ═══════════════════════════════════════════
      // PHASE 6 : Résultat final
      // ═══════════════════════════════════════════

      const info: ReliquaryInfo = {
        contractAddress,
        rewardTokenAddress: rewardTokenAddress as string,
        rewardTokenSymbol: rewardTokenSymbol as string,
        rewardTokenDecimals: Number(rewardTokenDecimals),
        totalAllocPoint: Number(totalAllocPoint),
        tvlUsd: totalTvlUsd,
        averageApr,
        rewardRatePerSecond,
        rewardRatePerWeek,
        rewardRatePerWeekUsd,
        rewardTokenPrice,
        pools,
        userRelics,
        userTotalStakedUsd,
        userTotalPendingRewardsUsd,
      };

      setReliquaryInfo(info);
      setLoadingState('success');

      console.timeEnd('⏱️ Total fetch time');
      console.log(`✅ Loaded ${pools.length} pools, TVL: $${totalTvlUsd.toFixed(0)}, APR: ${averageApr.toFixed(2)}%`);

    } catch (err) {
      console.error('❌ Error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      setLoadingState('error');
    }
  }, [contractAddress, isConnected, userAddress]);

  useEffect(() => {
    fetchReliquaryData();
  }, [fetchReliquaryData]);

  return {
    reliquaryInfo,
    isLoading: loadingState === 'loading',
    isError: loadingState === 'error',
    error,
    refetch: fetchReliquaryData,
  };
}