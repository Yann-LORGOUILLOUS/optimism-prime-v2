// ============================================
// ADRESSES DES CONTRATS RELIQUARY
// ============================================

export const RELIQUARY_ADDRESSES = {
  V1: '0xb6372b2b157fb80703c985c19a41f76dcbbd4b71',
  V2: '0x74755891c6383aAE7eDB073E835b89d7C4d815bA',
} as const;

// ============================================
// ADRESSES DES TOKENS
// ============================================

export const TOKEN_ADDRESSES = {
  OPP: '0x676f784d19c7F1Ac6C6BeaeaaC78B02a73427852',
  OPP_ETH_V2: '0x62191C893DF8d26aC295BA1274a00975dc07190C',
  OPP_OP_V2: '0x30dB561826b820299F0BEF9B8bd8946127b9D89A',
  OPP_FBOMB_V2: '0x4Ec77c33bD56d2151ACE9f28F6cA27601410e858',
  OPP_OPXVELO_V2: '0xAE6c9B2A2777D0396cbE7E13Fc9ACEAC0D052e00',
} as const;

// ============================================
// INFOS DES POOLS POUR L'AFFICHAGE
// ============================================

export const POOL_UI_INFO: Record<string, { name: string; shortName: string; url: string }> = {
  // Adresses en minuscules pour faciliter la comparaison
  '0x676f784d19c7f1ac6c6beaeaac78b02a73427852': {
    name: 'Optimism Prime $OPP',
    shortName: 'OPP',
    url: 'https://velodrome.finance/swap?from=eth&to=0x676f784d19c7f1ac6c6beaeaac78b02a73427852',
  },
  '0x62191c893df8d26ac295ba1274a00975dc07190c': {
    name: 'Velodrome OPP/ETH',
    shortName: 'OPP/ETH',
    url: 'https://velodrome.finance/deposit?token0=0x676f784d19c7f1ac6c6beaeaac78b02a73427852&token1=eth&type=-1',
  },
  '0x30db561826b820299f0bef9b8bd8946127b9d89a': {
    name: 'Velodrome OPP/OP',
    shortName: 'OPP/OP',
    url: 'https://velodrome.finance/deposit?token0=0x676f784d19c7f1ac6c6beaeaac78b02a73427852&token1=0x4200000000000000000000000000000000000042&type=-1',
  },
  '0x4ec77c33bd56d2151ace9f28f6ca27601410e858': {
    name: 'Velodrome OPP/fBOMB',
    shortName: 'OPP/fBOMB 💥',
    url: 'https://velodrome.finance/deposit?token0=0x676f784d19c7f1ac6c6beaeaac78b02a73427852&token1=0x74ccbe53f77b08632ce0cb91d3a545bf6b8e0979&type=-1',
  },
  '0xae6c9b2a2777d0396cbe7e13fc9aceac0d052e00': {
    name: 'Velodrome OPP/opxVELO',
    shortName: 'OPP/opxVELO',
    url: 'https://velodrome.finance/deposit?token0=0x676f784d19c7f1ac6c6beaeaac78b02a73427852&token1=0xc38464250f51123078bbd7ea574e185f6623d037&type=-1',
  },
  '0x1711be555d2cde5fe60142df0f635d16fb5265bd': {
    name: 'Velodrome OPP/2192',
    shortName: 'OPP/2192 ⚔️',
    url: 'https://velodrome.finance/deposit?token0=0x676f784d19c7f1ac6c6beaeaac78b02a73427852&token1=0x3ed9acaac7bd974eb83a8ea6432a239e3c829d5d&type=-1',
  },
};


export const RELIQUARY_ABI = [
  // ─────────────────────────────────────────
  // FONCTIONS DE LECTURE (view) - Gratuites
  // ─────────────────────────────────────────

  // Nombre total de pools
  {
    inputs: [],
    name: 'poolLength',
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },

  // Infos d'un pool
  {
    inputs: [{ name: 'pid', type: 'uint256' }],
    name: 'getPoolInfo',
    outputs: [
      { name: 'accRewardPerShare', type: 'uint256' },
      { name: 'lastRewardTime', type: 'uint40' },
      { name: 'allocPoint', type: 'uint256' },
      { name: 'name', type: 'string' },
    ],
    stateMutability: 'view',
    type: 'function',
  },

  // Token d'un pool
  {
    inputs: [{ name: 'pid', type: 'uint256' }],
    name: 'poolToken',
    outputs: [{ type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },

  // Total des allocPoints
  {
    inputs: [],
    name: 'totalAllocPoint',
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },

  // Infos des niveaux d'un pool
  {
    inputs: [{ name: 'pid', type: 'uint256' }],
    name: 'getLevelInfo',
    outputs: [
      { name: 'requiredMaturities', type: 'uint256[]' },
      { name: 'multipliers', type: 'uint256[]' },
      { name: 'balance', type: 'uint256[]' },
    ],
    stateMutability: 'view',
    type: 'function',
  },

  // Nombre de relics d'un utilisateur
  {
    inputs: [{ name: 'owner', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },

  // ID de la relic à l'index donné pour un utilisateur
  {
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'index', type: 'uint256' },
    ],
    name: 'tokenOfOwnerByIndex',
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },

  // Infos d'une position (relic)
  {
    inputs: [{ name: 'relicId', type: 'uint256' }],
    name: 'getPositionForId',
    outputs: [
      { name: 'amount', type: 'uint256' },
      { name: 'rewardDebt', type: 'uint256' },
      { name: 'rewardCredit', type: 'uint256' },
      { name: 'entry', type: 'uint40' },
      { name: 'poolId', type: 'uint8' },
      { name: 'level', type: 'uint8' },
    ],
    stateMutability: 'view',
    type: 'function',
  },

  // Rewards en attente pour une relic
  {
    inputs: [{ name: 'relicId', type: 'uint256' }],
    name: 'pendingReward',
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },

  // Token de récompense
  {
    inputs: [],
    name: 'rewardToken',
    outputs: [{ type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },

  // ─────────────────────────────────────────
  // FONCTIONS D'ÉCRITURE - Coûtent du gas
  // ─────────────────────────────────────────

  // Créer une relic et déposer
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

  // Déposer dans une relic existante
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

  // Retirer d'une relic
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

  // Réclamer les rewards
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

// ============================================
// ABI TOKEN ERC20 (simplifié)
// ============================================

export const ERC20_ABI = [
  {
    inputs: [],
    name: 'name',
    outputs: [{ type: 'string' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'symbol',
    outputs: [{ type: 'string' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'decimals',
    outputs: [{ type: 'uint8' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'approve',
    outputs: [{ type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' },
    ],
    name: 'allowance',
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const;