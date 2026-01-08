'use client';

import { erc20Abi, parseUnits } from 'viem';
import { useAccount, useReadContract, useWriteContract } from 'wagmi';

type Params = {
  tokenAddress?: `0x${string}`;
  spenderAddress?: `0x${string}`;
  decimals: number;
};

export function useAllowance({ tokenAddress, spenderAddress, decimals }: Params) {
  const { address } = useAccount();
  const { writeContractAsync } = useWriteContract();

  const { data, refetch, isLoading, error } = useReadContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: 'allowance',
    args: address && spenderAddress ? [address, spenderAddress] : undefined,
    query: { enabled: !!tokenAddress && !!address && !!spenderAddress },
  });

  const approve = async (amount: string) => {
    if (!tokenAddress || !spenderAddress) {
      throw new Error('Missing tokenAddress or spenderAddress');
    }

    return writeContractAsync({
      address: tokenAddress,
      abi: erc20Abi,
      functionName: 'approve',
      args: [spenderAddress, parseUnits(amount, decimals)],
    });
  };

  return {
    allowance: typeof data === 'bigint' ? data : BigInt(0),
    isLoadingAllowance: isLoading,
    allowanceError: error ? (error instanceof Error ? error.message : String(error)) : null,
    refetchAllowance: refetch,
    approve,
  };
}
