import { createConfig, http } from 'wagmi'
import { optimism } from 'wagmi/chains'
import { injected, walletConnect } from 'wagmi/connectors'

export const config = createConfig({
  chains: [optimism],
  transports: {
    [optimism.id]: http(),
  },
  connectors: [
    injected(), 
    walletConnect({
      projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID!,
    }),
  ],
})
