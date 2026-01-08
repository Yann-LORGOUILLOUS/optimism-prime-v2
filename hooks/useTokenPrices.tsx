'use client';

import { useState, useEffect, useCallback } from 'react';

// ============================================
// TYPES
// ============================================

type TokenPrices = {
  [address: string]: number; // adresse lowercase -> prix USD
};

// ============================================
// ADRESSES CONNUES
// ============================================

// Mapping des tokens vers leurs pairs DexScreener (sur Optimism)
const TOKEN_TO_PAIR: Record<string, string> = {
  // OPP token
  '0x676f784d19c7f1ac6c6beaeaac78b02a73427852': '0x62191c893df8d26ac295ba1274a00975dc07190c',
  // OP token (reward)
  '0x4200000000000000000000000000000000000042': '0x0df083de449f75691fc5a36477a6f3284c269108',
  // WETH
  '0x4200000000000000000000000000000000000006': '0x0df083de449f75691fc5a36477a6f3284c269108',
};

// ============================================
// HOOK PRINCIPAL
// ============================================

export function useTokenPrices(tokenAddresses: string[]) {
  const [prices, setPrices] = useState<TokenPrices>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPrices = useCallback(async () => {
    if (tokenAddresses.length === 0) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const newPrices: TokenPrices = {};

      // Récupérer le prix de chaque token unique
      const uniqueAddresses = [...new Set(tokenAddresses.map(a => a.toLowerCase()))];

      for (const address of uniqueAddresses) {
        try {
          // Chercher le pair correspondant ou utiliser l'adresse directement
          const pairAddress = TOKEN_TO_PAIR[address] || address;
          
          const response = await fetch(
            `https://api.dexscreener.com/latest/dex/pairs/optimism/${pairAddress}`
          );
          const data = await response.json();

          if (data.pair?.priceUsd) {
            newPrices[address] = parseFloat(data.pair.priceUsd);
            console.log(`💰 Price for ${address.slice(0, 8)}...: $${newPrices[address]}`);
          } else if (data.pairs?.[0]?.priceUsd) {
            newPrices[address] = parseFloat(data.pairs[0].priceUsd);
            console.log(`💰 Price for ${address.slice(0, 8)}...: $${newPrices[address]}`);
          }
        } catch (err) {
          console.warn(`⚠️ Could not fetch price for ${address}`);
        }
      }

      // Ajouter des prix pour les LP tokens (approximation)
      // Pour les LP tokens, on estime le prix basé sur la liquidité
      for (const address of uniqueAddresses) {
        if (!newPrices[address]) {
          try {
            const response = await fetch(
              `https://api.dexscreener.com/latest/dex/pairs/optimism/${address}`
            );
            const data = await response.json();

            if (data.pair?.liquidity?.usd && data.pair?.liquidity?.base) {
              // Prix LP ≈ liquidité totale / supply
              // Approximation simple : on utilise le prix du token base * 2
              const basePrice = parseFloat(data.pair.priceUsd || '0');
              const liquidity = data.pair.liquidity.usd;
              // Pour un LP token, on approxime
              newPrices[address] = basePrice > 0 ? basePrice : 0;
              console.log(`💰 LP Price estimate for ${address.slice(0, 8)}...: $${newPrices[address]}`);
            }
          } catch (err) {
            // Ignorer
          }
        }
      }

      setPrices(newPrices);
      console.log('✅ All prices loaded:', newPrices);

    } catch (err) {
      console.error('❌ Error fetching prices:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, [tokenAddresses.join(',')]); // Dépendance sur la liste des adresses

  useEffect(() => {
    fetchPrices();
  }, [fetchPrices]);

  // Fonction utilitaire pour obtenir un prix
  const getPrice = useCallback((address: string): number => {
    return prices[address.toLowerCase()] || 0;
  }, [prices]);

  return {
    prices,
    getPrice,
    isLoading,
    error,
    refetch: fetchPrices,
  };
}