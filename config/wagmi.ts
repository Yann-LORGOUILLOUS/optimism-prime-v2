import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { optimism } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'Optimism Prime',
  projectId: 'f35fde9923cfde6a98bc79961fcf756a',
  chains: [optimism],
  ssr: true,
});