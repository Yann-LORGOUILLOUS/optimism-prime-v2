'use client';

import { useMemo, useState } from 'react';
import { useBatchClaim } from '@/hooks/useBatchClaim';
import type { RelicInfo } from '@/types/reliquary';

type ClaimAllButtonProps = {
  relics: RelicInfo[];
  version: 1 | 2;
  onSuccess: () => void;
};

export function ClaimAllButton({ relics, version, onSuccess }: ClaimAllButtonProps) {
  const [error, setError] = useState('');
  const { claimAll, isPending } = useBatchClaim(version);

  const claimableIds = useMemo(() => {
    return relics
      .filter((r) => r.pendingReward > BigInt(0))
      .map((r) => BigInt(r.id)); // ✅ on force bigint
  }, [relics]);

  if (!claimableIds.length) return null;

  const handleClaimAll = async () => {
    setError('');
    try {
      await claimAll(claimableIds);
      onSuccess();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Claim failed');
    }
  };

  return (
    <div className="flex flex-col items-start gap-2 mb-4">
      <button
        onClick={handleClaimAll}
        disabled={isPending}
        className="
          px-5 py-2 rounded-xl
          bg-green-500/20 border border-green-500/40
          text-green-400 font-medium
          hover:bg-green-500/30
          disabled:opacity-50 disabled:cursor-not-allowed
          transition-all
        "
      >
        {isPending ? 'Claiming...' : `Claim ALL Rewards (${claimableIds.length})`}
      </button>

      <p className="text-white/40 text-xs">
        This will prompt {claimableIds.length} transaction(s).
      </p>

      {error && <p className="text-red-400 text-sm">{error}</p>}
    </div>
  );
}
