/**
 * Types pour le Reliquary
 */

export type LevelInfo = {
  level: number;
  requiredMaturity: number;
  multiplier: number;
  balance: bigint;
};

export type PoolInfo = {
  id: number;
  name: string;
  tokenAddress: string;
  allocPoint: number;
  totalStaked: bigint;
  levels: LevelInfo[];
  tvlUsd: number;
  apr: number;
};

export type RelicInfo = {
  id: number;
  poolId: number;
  amount: bigint;
  level: number;
  entry: number;
  pendingReward: bigint;
  amountUsd: number;
  pendingRewardUsd: number;
};

export type ReliquaryInfo = {
  contractAddress: string;
  rewardTokenAddress: string;
  rewardTokenSymbol: string;
  rewardTokenDecimals: number;
  totalAllocPoint: number;
  tvlUsd: number;
  averageApr: number;
  rewardRatePerSecond: number;
  rewardRatePerWeek: number;
  rewardRatePerWeekUsd: number;
  rewardTokenPrice: number;
  pools: PoolInfo[];
  userRelics: RelicInfo[];
  userTotalStakedUsd: number;
  userTotalPendingRewardsUsd: number;
};

export type PoolUIInfo = {
  name: string;
  shortName: string;
  url: string;
};

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';