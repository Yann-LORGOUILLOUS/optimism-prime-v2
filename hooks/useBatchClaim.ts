'use client';

import { useAccount, useWriteContract } from 'wagmi';
import { RELIQUARY_ABI, RELIQUARY_ADDRESSES } from '@/config/contracts';

export function useBatchClaim(version: 1 | 2) {
  const { address } = useAccount();
  const { writeContractAsync, isPending } = useWriteContract();

  const claimOne = async (relicId: bigint) => {
    if (!address) throw new Error('Wallet not connected');

    const reliquaryAddress =
      (version === 1 ? RELIQUARY_ADDRESSES.V1 : RELIQUARY_ADDRESSES.V2) as `0x${string}`;

    // ✅ harvest(relicId, to)
    return writeContractAsync({
      address: reliquaryAddress,
      abi: RELIQUARY_ABI,
      functionName: 'harvest',
      args: [relicId, address],
    });
  };

  const claimAll = async (relicIds: bigint[]) => {
    if (!relicIds.length) throw new Error('No relics to claim');

    // Séquentiel = simple et fiable
    for (const id of relicIds) {
      await claimOne(id);
    }
  };

  return {
    claimAll,
    isPending,
  };
}
