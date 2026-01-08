'use client';

import { useCallback, useMemo } from 'react';
import { useAccount, useWalletClient } from 'wagmi';
import { createPublicClient, http, maxUint256, parseUnits } from 'viem';
import { optimism } from 'viem/chains';

import { RELIQUARY_ADDRESSES, ERC20_ABI } from '@/config/contracts';

/* -------------------------------------------------------------------------- */
/* Minimal ABI (write functions only)                                          */
/* -------------------------------------------------------------------------- */

const RELIQUARY_WRITE_ABI = [
  {
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'pid', type: 'uint256' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'createRelicAndDeposit',
    outputs: [{ type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: 'amount', type: 'uint256' },
      { name: 'relicId', type: 'uint256' },
    ],
    name: 'deposit',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: 'amount', type: 'uint256' },
      { name: 'relicId', type: 'uint256' },
    ],
    name: 'withdraw',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: 'relicId', type: 'uint256' },
      { name: 'to', type: 'address' },
    ],
    name: 'harvest',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
] as const;

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type ActionResult = {
  success: boolean;
  hash?: `0x${string}`;
  error?: string;
};

type UseReliquaryActionsOptions = {
  version: 1 | 2;
  onSuccess?: () => void;
};

/* -------------------------------------------------------------------------- */
/* Hook                                                                       */
/* -------------------------------------------------------------------------- */

export function useReliquaryActions({ version, onSuccess }: UseReliquaryActionsOptions) {
  const { address: userAddress, chainId } = useAccount();
  const { data: walletClient } = useWalletClient();

  const isOnOptimism = chainId === optimism.id;

  const contractAddress = useMemo(() => {
    return (version === 1 ? RELIQUARY_ADDRESSES.V1 : RELIQUARY_ADDRESSES.V2) as `0x${string}`;
  }, [version]);

  const publicClient = useMemo(() => {
    // Un seul client public réutilisé (perf + évite re-imports)
    return createPublicClient({
      chain: optimism,
      transport: http(),
    });
  }, []);

  const isReady = Boolean(walletClient && userAddress && isOnOptimism);

  /* ----------------------------- Approve helper ---------------------------- */

  const ensureApproval = useCallback(
    async (tokenAddress: `0x${string}`, neededAmount: bigint): Promise<void> => {
      if (!walletClient || !userAddress) throw new Error('Wallet not connected');

      const allowance = (await publicClient.readContract({
        address: tokenAddress,
        abi: ERC20_ABI,
        functionName: 'allowance',
        args: [userAddress, contractAddress],
      })) as bigint;

      if (allowance >= neededAmount) return;

      const approveHash = await walletClient.writeContract({
        address: tokenAddress,
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [contractAddress, maxUint256],
      });

      const receipt = await publicClient.waitForTransactionReceipt({ hash: approveHash });
      if (receipt.status !== 'success') {
        throw new Error('Approval transaction failed');
      }
    },
    [walletClient, userAddress, publicClient, contractAddress]
  );

  /* --------------------------- createRelicAndDeposit ------------------------ */

  const createRelicAndDeposit = useCallback(
    async (poolId: number, tokenAddress: string, amount: string, decimals = 18): Promise<ActionResult> => {
      try {
        if (!walletClient || !userAddress) throw new Error('Wallet not connected');
        if (!isOnOptimism) throw new Error('Please switch to Optimism');

        const amountWei = parseUnits(amount, decimals);
        const token = tokenAddress as `0x${string}`;

        await ensureApproval(token, amountWei);

        const hash = await walletClient.writeContract({
          address: contractAddress,
          abi: RELIQUARY_WRITE_ABI,
          functionName: 'createRelicAndDeposit',
          args: [userAddress, BigInt(poolId), amountWei],
        });

        const receipt = await publicClient.waitForTransactionReceipt({ hash });
        if (receipt.status !== 'success') throw new Error('Transaction failed');

        onSuccess?.();
        return { success: true, hash };
      } catch (e) {
        return { success: false, error: e instanceof Error ? e.message : 'Unknown error' };
      }
    },
    [walletClient, userAddress, isOnOptimism, contractAddress, ensureApproval, publicClient, onSuccess]
  );

  /* -------------------------------- deposit -------------------------------- */

  const deposit = useCallback(
    async (relicId: number, tokenAddress: string, amount: string, decimals = 18): Promise<ActionResult> => {
      try {
        if (!walletClient || !userAddress) throw new Error('Wallet not connected');
        if (!isOnOptimism) throw new Error('Please switch to Optimism');

        const amountWei = parseUnits(amount, decimals);
        const token = tokenAddress as `0x${string}`;

        await ensureApproval(token, amountWei);

        const hash = await walletClient.writeContract({
          address: contractAddress,
          abi: RELIQUARY_WRITE_ABI,
          functionName: 'deposit',
          args: [amountWei, BigInt(relicId)],
        });

        const receipt = await publicClient.waitForTransactionReceipt({ hash });
        if (receipt.status !== 'success') throw new Error('Transaction failed');

        onSuccess?.();
        return { success: true, hash };
      } catch (e) {
        return { success: false, error: e instanceof Error ? e.message : 'Unknown error' };
      }
    },
    [walletClient, userAddress, isOnOptimism, contractAddress, ensureApproval, publicClient, onSuccess]
  );

  /* ------------------------------- withdraw -------------------------------- */

  const withdraw = useCallback(
    async (relicId: number, amount: string, decimals = 18): Promise<ActionResult> => {
      try {
        if (!walletClient || !userAddress) throw new Error('Wallet not connected');
        if (!isOnOptimism) throw new Error('Please switch to Optimism');

        const amountWei = parseUnits(amount, decimals);

        const hash = await walletClient.writeContract({
          address: contractAddress,
          abi: RELIQUARY_WRITE_ABI,
          functionName: 'withdraw',
          args: [amountWei, BigInt(relicId)],
        });

        const receipt = await publicClient.waitForTransactionReceipt({ hash });
        if (receipt.status !== 'success') throw new Error('Transaction failed');

        onSuccess?.();
        return { success: true, hash };
      } catch (e) {
        return { success: false, error: e instanceof Error ? e.message : 'Unknown error' };
      }
    },
    [walletClient, userAddress, isOnOptimism, contractAddress, publicClient, onSuccess]
  );

  /* --------------------------------- claim --------------------------------- */

  const claim = useCallback(
    async (relicId: number): Promise<ActionResult> => {
      try {
        if (!walletClient || !userAddress) throw new Error('Wallet not connected');
        if (!isOnOptimism) throw new Error('Please switch to Optimism');

        const hash = await walletClient.writeContract({
          address: contractAddress,
          abi: RELIQUARY_WRITE_ABI,
          functionName: 'harvest',
          args: [BigInt(relicId), userAddress],
        });

        const receipt = await publicClient.waitForTransactionReceipt({ hash });
        if (receipt.status !== 'success') throw new Error('Transaction failed');

        onSuccess?.();
        return { success: true, hash };
      } catch (e) {
        return { success: false, error: e instanceof Error ? e.message : 'Unknown error' };
      }
    },
    [walletClient, userAddress, isOnOptimism, contractAddress, publicClient, onSuccess]
  );

  return {
    isReady,
    contractAddress,
    createRelicAndDeposit,
    deposit,
    withdraw,
    claim,
  };
}
