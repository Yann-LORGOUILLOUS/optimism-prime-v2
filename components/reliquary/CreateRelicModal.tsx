'use client';

import { useEffect, useMemo, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { useReliquaryActions } from '@/hooks/useReliquaryActions';
import { POOL_UI_INFO } from '@/config/contracts';
import type { PoolInfo } from '@/types/reliquary';

type CreateRelicModalProps = {
  isOpen: boolean;
  onClose: () => void;
  pools: PoolInfo[];
  version: 1 | 2;
  onSuccess: () => void;
};

type Status = 'idle' | 'loading' | 'success' | 'error';

function isValidAmount(v: string) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0;
}

export function CreateRelicModal({ isOpen, onClose, pools, version, onSuccess }: CreateRelicModalProps) {
  const singlePool = pools.length === 1 ? pools[0] : undefined;

  const [selectedPoolId, setSelectedPoolId] = useState<number | null>(null);
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  // ✅ Reset propre à chaque ouverture
  useEffect(() => {
    if (!isOpen) return;

    setStatus('idle');
    setErrorMessage('');
    setAmount('');

    // ✅ Si 1 pool, on la sélectionne automatiquement
    if (singlePool) setSelectedPoolId(singlePool.id);
    else setSelectedPoolId(null);
  }, [isOpen, singlePool?.id]);

  const selectedPool = useMemo(() => {
    return pools.find((p) => p.id === selectedPoolId);
  }, [pools, selectedPoolId]);

  const poolUrl = useMemo((): string | null => {
    if (!selectedPool) return null;
    const addressLower = selectedPool.tokenAddress.toLowerCase();
    return POOL_UI_INFO[addressLower]?.url ?? null;
  }, [selectedPool]);

  const productTitle = useMemo(() => {
    if (!selectedPool) return 'Create Relic';
    // Branding “produit”
    return 'Create Relic — Soundwave';
  }, [selectedPool]);

  const { createRelicAndDeposit, isReady } = useReliquaryActions({
    version,
    onSuccess: () => {
      setStatus('success');
      onSuccess();
    },
  });

  const handleSubmit = async () => {
    if (!selectedPool) {
      setErrorMessage('Please select a pool.');
      setStatus('error');
      return;
    }
    if (!isValidAmount(amount)) {
      setErrorMessage('Please enter a valid amount.');
      setStatus('error');
      return;
    }

    setStatus('loading');
    setErrorMessage('');

    try {
      const result = await createRelicAndDeposit(selectedPool.id, selectedPool.tokenAddress, amount, 18);

      if (!result?.success) {
        setStatus('error');
        setErrorMessage(result?.error || 'Transaction failed');
        return;
      }
    } catch (e) {
      setStatus('error');
      setErrorMessage(e instanceof Error ? e.message : 'Transaction failed');
    }
  };

  const handleClose = () => {
    setSelectedPoolId(null);
    setAmount('');
    setStatus('idle');
    setErrorMessage('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={productTitle}>
      <div className="space-y-6">
        {/* Header produit */}
        <div className="bg-gradient-to-br from-red-500/10 to-transparent border border-red-500/25 rounded-2xl p-5">
          <p className="text-white/90 font-semibold text-lg">
            BeethovenX Optimism Prime — Soundwave
          </p>
          <p className="text-white/55 text-sm mt-1 leading-relaxed">
            Create a Relic to deposit LP and earn rewards. The Relic represents your position in the product.
          </p>

          {selectedPool && (
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-white/50">
              <span className="px-2 py-1 rounded-full bg-white/5 border border-white/10">
                Pool #{selectedPool.id}
              </span>
              <span className="px-2 py-1 rounded-full bg-white/5 border border-white/10">
                {selectedPool.name}
              </span>
            </div>
          )}
        </div>

        {/* Pool selection (uniquement si plusieurs pools) */}
        {!singlePool && (
          <div>
            <label className="block text-white/70 text-sm mb-2">Select Pool</label>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
              {pools.map((pool) => (
                <button
                  key={pool.id}
                  type="button"
                  onClick={() => setSelectedPoolId(pool.id)}
                  disabled={status === 'loading'}
                  className={`
                    p-3 rounded-xl text-left
                    border transition-all duration-200
                    ${
                      selectedPoolId === pool.id
                        ? 'bg-red-500/20 border-red-500/50 text-white'
                        : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
                    }
                    ${status === 'loading' ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  <div className="font-medium text-sm">{pool.name}</div>
                  <div className="text-xs text-white/40 mt-1">
                    TVL: ${pool.tvlUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 1 : Get LP */}
        {selectedPool && poolUrl && (
          <a
            href={poolUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="
              block w-full py-3
              bg-white/5 border border-white/15
              rounded-xl text-center
              text-white/85 font-medium
              hover:bg-white/10
              transition-all
            "
          >
            Get LP on BeethovenX →
          </a>
        )}

        {/* Step 2 : Amount */}
        <div>
          <label className="block text-white/70 text-sm mb-2">Amount to deposit</label>
          <div className="relative">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.0"
              disabled={status === 'loading'}
              className="
                w-full p-4
                bg-white/5 border border-white/20
                rounded-xl
                text-white text-lg
                placeholder:text-white/30
                focus:outline-none focus:border-red-500/50
                disabled:opacity-50
              "
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 text-sm">
              {selectedPool?.name || 'LP'}
            </div>
          </div>
          <p className="text-white/40 text-xs mt-2">
            Tip: you may need to approve before creating the Relic.
          </p>
        </div>

        {/* Error / Success */}
        {errorMessage && (
          <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-300 text-sm">
            {errorMessage}
          </div>
        )}

        {status === 'success' && (
          <div className="p-3 bg-green-500/15 border border-green-500/40 rounded-xl text-green-300 text-sm">
            ✅ Relic created successfully!
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={handleClose}
            disabled={status === 'loading'}
            className="
              flex-1 py-3 rounded-xl
              bg-white/5 border border-white/20
              text-white/70 font-medium
              hover:bg-white/10
              transition-all duration-200
              disabled:opacity-50
            "
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!isReady || !selectedPool || !isValidAmount(amount) || status === 'loading'}
            className="
              flex-1 py-3 rounded-xl
              bg-red-500/20 border border-red-500/50
              text-white font-medium
              hover:bg-red-500/30
              transition-all duration-200
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            {status === 'loading' ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin">⏳</span>
                Processing...
              </span>
            ) : (
              'Create & Deposit'
            )}
          </button>
        </div>

        <p className="text-white/40 text-xs text-center">
          This may require 1–2 transactions (approve + create). Gas fees apply.
        </p>
      </div>
    </Modal>
  );
}
