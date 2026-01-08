'use client';

import { erc20Abi } from 'viem';
import { useReadContract } from 'wagmi';

export function useTokenDecimals(tokenAddress?: `0x${string}`) {
  const { data, isLoading, error } = useReadContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: 'decimals',
    query: { enabled: !!tokenAddress },
  });

  return {
    decimals: typeof data === 'number' ? data : 18,
    isLoadingDecimals: isLoading,
    decimalsError: error
      ? error instanceof Error
        ? error.message
        : String(error)
      : null,
  };
}
