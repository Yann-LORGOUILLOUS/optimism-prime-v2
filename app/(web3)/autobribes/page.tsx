'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';

export default function AutobribesPage() {
  const [version, setVersion] = useState<1 | 2>(2);
  const { isConnected, chain } = useAccount();
  const isOnOptimism = isConnected && chain?.id === 10;
  return (
    <div className="w-full min-h-[80vh] flex flex-col items-center px-4 py-12">
      
      {/* Titre de la page */}
      <h1 
        className="text-4xl md:text-5xl text-white/90 mb-6 tracking-wider text-center"
        style={{ fontFamily: 'Transformers, sans-serif' }}
      >
        AUTOBRIBES
      </h1>

      {/* Ligne décorative */}
      <div className="w-24 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent mb-12" />

      <div className="max-w-6xl w-full space-y-8">

        {/* Bloc d'introduction */}
        <div className="
          relative
          bg-gradient-to-br from-black/70 via-black/50 to-black/70
          backdrop-blur-xl
          border border-white/10
          rounded-2xl
          p-8 md:p-12
          shadow-[0_0_40px_rgba(0,0,0,0.5)]
        ">
          {/* Accent corners */}
          <div className="absolute top-0 left-0 w-12 h-12 border-t-2 border-l-2 border-red-500/30 rounded-tl-2xl" />
          <div className="absolute bottom-0 right-0 w-12 h-12 border-b-2 border-r-2 border-red-500/30 rounded-br-2xl" />

          <div className="text-white/80 text-lg md:text-xl leading-relaxed space-y-4 text-center">
            <p>
              Deposit LP tokens on the Autobribes protocol to earn real yield.
            </p>
            <p>
              More information in{' '}
              <a 
                href="https://medium.com/optimism-prime/introducing-the-autobribes-protocol-6079b1bd6340"
                target="_blank"
                rel="noopener noreferrer"
                className="text-red-400 hover:text-red-300 underline underline-offset-4 transition-colors"
              >
                our Medium article
              </a>
            </p>
            <p>
              Summary in{' '}
              <a 
                href="https://twitter.com/Optimism_Pr/status/1666144553961660418"
                target="_blank"
                rel="noopener noreferrer"
                className="text-red-400 hover:text-red-300 underline underline-offset-4 transition-colors"
              >
                our Twitter thread
              </a>
            </p>
          </div>
        </div>

        {/* Switch V1/V2 */}
        <div className="
          relative
          bg-gradient-to-br from-black/70 via-black/50 to-black/70
          backdrop-blur-xl
          border border-white/10
          rounded-2xl
          p-6
          shadow-[0_0_40px_rgba(0,0,0,0.5)]
        ">
          <div className="flex gap-4">
            <button 
              onClick={() => setVersion(1)}
              className={`
                flex-1 py-4 rounded-xl text-xl font-mono
                transition-all duration-300
                ${version === 1 
                  ? 'bg-red-500/20 border border-red-500/50 text-white shadow-[0_0_20px_rgba(239,68,68,0.2)]' 
                  : 'bg-white/5 border border-white/10 text-white/50 hover:bg-white/10 hover:text-white/80'}
              `}
            >
              V1
            </button>
            <button 
              onClick={() => setVersion(2)}
              className={`
                flex-1 py-4 rounded-xl text-xl font-mono
                transition-all duration-300
                ${version === 2 
                  ? 'bg-red-500/20 border border-red-500/50 text-white shadow-[0_0_20px_rgba(239,68,68,0.2)]' 
                  : 'bg-white/5 border border-white/10 text-white/50 hover:bg-white/10 hover:text-white/80'}
              `}
            >
              V2
            </button>
          </div>
        </div>

        {/* Zone Autobribes (placeholder - nécessite connexion) */}
        <div className="
          relative
          bg-gradient-to-br from-black/70 via-black/50 to-black/70
          backdrop-blur-xl
          border border-white/10
          rounded-2xl
          p-8 md:p-12
          shadow-[0_0_40px_rgba(0,0,0,0.5)]
          text-center
        ">
          {/* Accent corners */}
          <div className="absolute top-0 left-0 w-12 h-12 border-t-2 border-l-2 border-red-500/30 rounded-tl-2xl" />
          <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-red-500/30 rounded-tr-2xl" />
          <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-red-500/30 rounded-bl-2xl" />
          <div className="absolute bottom-0 right-0 w-12 h-12 border-b-2 border-r-2 border-red-500/30 rounded-br-2xl" />

          {/* Titre */}
          <h2 
            className="text-2xl md:text-3xl text-white/90 mb-6 tracking-wide"
            style={{ fontFamily: 'Transformers, sans-serif' }}
          >
            AUTOBRIBES FOR VELODROME V{version}
          </h2>

          {/* Ligne décorative */}
          <div className="w-16 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent mx-auto mb-8" />

          {/* Contenu conditionnel */}
          {isOnOptimism ? (
            <div className="text-white/80 text-lg">
              <p className="mb-4">✅ Wallet connected!</p>
              <p className="text-white/60">Loading Autobribes V{version} data...</p>
            </div>
          ) : isConnected ? (
            <div className="flex flex-col items-center gap-6">
              <p className="text-red-400 text-lg">
                ⚠️ Please switch to Optimism network
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-6">
              <p className="text-white/60 text-lg">
                Please connect to Optimism to access the Autobribes
              </p>
              <button className="
                px-8 py-4 rounded-full
                border border-white/30
                text-white font-medium tracking-wide
                hover:bg-white/10 hover:border-white/50
                transition-all duration-300
              ">
                CONNECT WALLET
              </button>
            </div>
          )}

        </div>

      </div>

      {/* Footer décoratif */}
      <div className="flex justify-center items-center gap-4 mt-16">
        <div className="w-16 h-[1px] bg-gradient-to-r from-transparent to-red-500/50" />
        <div className="w-3 h-3 border border-red-500/50 rotate-45" />
        <div className="w-16 h-[1px] bg-gradient-to-l from-transparent to-red-500/50" />
      </div>

    </div>
  );
}