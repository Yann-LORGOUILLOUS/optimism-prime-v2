'use client';

import { useMemo, useState } from 'react';
import { formatUnits, parseUnits } from 'viem';

import { Modal } from '@/components/ui/Modal';
import { useReliquaryActions } from '@/hooks/useReliquaryActions';
import { useTokenDecimals } from '@/hooks/useTokenDecimals';

import type { RelicInfo, PoolInfo } from '@/types/reliquary';

type RelicCardProps = {
  relic: RelicInfo;
  pool: PoolInfo | undefined;
  rewardTokenSymbol: string;
  rewardTokenDecimals: number;
  version: 1 | 2;
  onSuccess: () => void;
};

type ActiveModal = 'deposit' | 'withdraw' | null;
type TxState = 'idle' | 'loading' | 'error';

export function RelicCard({
  relic,
  pool,
  rewardTokenSymbol,
  rewardTokenDecimals,
  version,
  onSuccess,
}: RelicCardProps) {
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [amount, setAmount] = useState('');
  const [txState, setTxState] = useState<TxState>('idle');
  const [error, setError] = useState('');

  const { deposit, withdraw, claim, isReady } = useReliquaryActions({
    version,
    onSuccess: () => {
      resetState();
      onSuccess();
    },
  });

  // 🔑 Décimales dynamiques du token du pool
  const tokenAddress = pool?.tokenAddress as `0x${string}` | undefined;
  const { decimals: tokenDecimals, isLoadingDecimals } = useTokenDecimals(tokenAddress);

  // ======================
  // Helpers
  // ======================

  const resetState = () => {
    setActiveModal(null);
    setAmount('');
    setTxState('idle');
    setError('');
  };

  const stakedAmountBN = relic.amount;
  const stakedAmountFormatted = useMemo(
    () => formatUnits(stakedAmountBN, tokenDecimals),
    [stakedAmountBN, tokenDecimals]
  );

  const pendingRewardsFormatted = useMemo(
    () => formatUnits(relic.pendingReward, rewardTokenDecimals),
    [relic.pendingReward, rewardTokenDecimals]
  );

  const amountBN = useMemo(() => {
    if (!amount) return null;
    const n = Number(amount);
    if (Number.isNaN(n) || n <= 0) return null;

    try {
      return parseUnits(amount, tokenDecimals);
    } catch {
      return null;
    }
  }, [amount, tokenDecimals]);

  // ======================
  // Actions
  // ======================

  const handleDeposit = async () => {
    if (!pool || !amountBN) return;

    setTxState('loading');
    setError('');

    const result = await deposit(
      relic.id,
      pool.tokenAddress,
      amount,
      tokenDecimals
    );

    if (!result.success) {
      setError(result.error || 'Transaction failed');
      setTxState('error');
    }
  };

  const handleWithdraw = async () => {
    if (!amountBN) return;

    setTxState('loading');
    setError('');

    const result = await withdraw(
      relic.id,
      amount,
      tokenDecimals
    );

    if (!result.success) {
      setError(result.error || 'Transaction failed');
      setTxState('error');
    }
  };

  const handleClaim = async () => {
    setTxState('loading');
    setError('');

    const result = await claim(relic.id);

    if (!result.success) {
      setError(result.error || 'Transaction failed');
      setTxState('error');
    } else {
      setTxState('idle');
    }
  };

  // ======================
  // UI flags
  // ======================

  const isProcessing = txState === 'loading';
  const canWithdraw = relic.amount > BigInt(0);
  const canClaim = relic.pendingReward > BigInt(0);

  // ======================
  // Render
  // ======================

  return (
    <>
      <div
        className="
          bg-gradient-to-br from-red-500/10 to-transparent
          border border-red-500/30
          rounded-xl p-5
          hover:border-red-500/50
          transition-all duration-300
        "
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-white font-bold text-lg">
            Relic #{relic.id}
          </span>
          <span
            className="
              px-3 py-1 rounded-full text-sm
              bg-red-500/20 text-red-400 border border-red-500/30
            "
          >
            Level {relic.level}
          </span>
        </div>

        {/* Stats */}
        <div className="space-y-3 mb-5">
          <div className="flex justify-between">
            <span className="text-white/50">Pool</span>
            <span className="text-white font-medium">
              {pool?.name || `Pool ${relic.poolId}`}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-white/50">Staked</span>
            <div className="text-right">
              <span className="text-white">
                {Number(stakedAmountFormatted).toFixed(4)} LP
              </span>
              <span className="text-white/40 text-sm ml-2">
                (${relic.amountUsd.toFixed(2)})
              </span>
            </div>
          </div>

          <div className="flex justify-between">
            <span className="text-white/50">Pending Rewards</span>
            <div className="text-right">
              <span className="text-green-400">
                {Number(pendingRewardsFormatted).toFixed(4)} {rewardTokenSymbol}
              </span>
              <span className="text-white/40 text-sm ml-2">
                (${relic.pendingRewardUsd.toFixed(2)})
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveModal('deposit')}
            disabled={!isReady || isProcessing || isLoadingDecimals}
            className="
              flex-1 py-2 rounded-lg text-sm font-medium
              bg-white/5 border border-white/20 text-white/80
              hover:bg-white/10 hover:text-white
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all
            "
          >
            Deposit
          </button>

          <button
            onClick={() => setActiveModal('withdraw')}
            disabled={!isReady || isProcessing || !canWithdraw || isLoadingDecimals}
            className="
              flex-1 py-2 rounded-lg text-sm font-medium
              bg-white/5 border border-white/20 text-white/80
              hover:bg-white/10 hover:text-white
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all
            "
          >
            Withdraw
          </button>

          <button
            onClick={handleClaim}
            disabled={!isReady || isProcessing || !canClaim}
            className="
              flex-1 py-2 rounded-lg text-sm font-medium
              bg-green-500/20 border border-green-500/30 text-green-400
              hover:bg-green-500/30
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all
            "
          >
            {isProcessing ? '...' : 'Claim'}
          </button>
        </div>

        {error && (
          <p className="mt-3 text-red-400 text-sm text-center">{error}</p>
        )}
      </div>

      {/* Deposit Modal */}
      <Modal
        isOpen={activeModal === 'deposit'}
        onClose={resetState}
        title={`DEPOSIT INTO RELIC #${relic.id}`}
      >
        <div className="space-y-4">
          <label className="block text-white/70 text-sm">
            Amount to Deposit
          </label>

          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.0"
            disabled={isProcessing}
            className="
              w-full p-4
              bg-white/5 border border-white/20
              rounded-xl text-white text-lg
              placeholder:text-white/30
              focus:outline-none focus:border-red-500/50
            "
          />

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex gap-3">
            <button
              onClick={resetState}
              disabled={isProcessing}
              className="flex-1 py-3 rounded-xl bg-white/5 border border-white/20 text-white/70"
            >
              Cancel
            </button>

            <button
              onClick={handleDeposit}
              disabled={!amountBN || isProcessing}
              className="flex-1 py-3 rounded-xl bg-red-500/20 border border-red-500/50 text-white"
            >
              {isProcessing ? 'Processing...' : 'Deposit'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Withdraw Modal */}
      <Modal
        isOpen={activeModal === 'withdraw'}
        onClose={resetState}
        title={`WITHDRAW FROM RELIC #${relic.id}`}
      >
        <div className="space-y-4">
          <label className="block text-white/70 text-sm">
            Amount to Withdraw
          </label>

          <div className="relative">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.0"
              disabled={isProcessing}
              className="
                w-full p-4
                bg-white/5 border border-white/20
                rounded-xl text-white text-lg
                placeholder:text-white/30
                focus:outline-none focus:border-red-500/50
              "
            />

            <button
              type="button"
              onClick={() => setAmount(stakedAmountFormatted)}
              className="
                absolute right-3 top-1/2 -translate-y-1/2
                text-red-400 text-sm hover:text-red-300
              "
            >
              MAX
            </button>
          </div>

          <p className="text-white/40 text-sm">
            Available: {Number(stakedAmountFormatted).toFixed(4)} LP
          </p>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex gap-3">
            <button
              onClick={resetState}
              disabled={isProcessing}
              className="flex-1 py-3 rounded-xl bg-white/5 border border-white/20 text-white/70"
            >
              Cancel
            </button>

            <button
              onClick={handleWithdraw}
              disabled={!amountBN || isProcessing}
              className="flex-1 py-3 rounded-xl bg-red-500/20 border border-red-500/50 text-white"
            >
              {isProcessing ? 'Processing...' : 'Withdraw'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
