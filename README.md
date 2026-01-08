Optimism Prime V2

A modern web3 DeFi staking platform rebuilt with React/Next.js and Tailwind CSS. This project is a complete redesign of the original Optimism Prime website, featuring a sleek dark theme with red accents inspired by the Transformers movie aesthetic.

Project Overview

Optimism Prime is a DeFi protocol on the Optimism network that allows users to stake their assets in the Reliquary Prime to earn a share of the treasury yield. The platform features NFT-based staking positions called "Relics" that gain maturity over time, increasing reward multipliers.

Tech Stack

Framework: Next.js 14 (App Router)  
Language: TypeScript  
Styling: Tailwind CSS  

Web3:
- Wagmi v2 (React hooks for Ethereum)
- Viem (TypeScript interface for Ethereum)
- RainbowKit (Wallet connection UI)

API:
- DexScreener (live token prices and market data)

Project Structure

optimism-prime-v2/
- app/
  - layout.tsx              Root layout with providers (Web3, background, layout)
  - page.tsx                Homepage (Dashboard)
  - globals.css             Global styles and Tailwind configuration
  - earn/page.tsx           Reliquary staking page
  - opp/page.tsx            OPP token information page
  - autobribes/page.tsx     Autobribes placeholder page
  - roadmap/page.tsx        Roadmap page
  - backgrounds/page.tsx    Background gallery page

- components/
  - layouts/
    - Header.tsx            Navigation header with hamburger menu
    - Footer.tsx            Site footer
    - BackgroundWrapper.tsx Dynamic background system wrapper
  - ui/
    - Button.tsx            Reusable button component
    - Modal.tsx             Reusable modal component
  - reliquary/
    - CreateRelicModal.tsx  Modal to create a new relic
    - RelicCard.tsx         Card displaying a user's relic
    - ClaimAllButton.tsx    Claim all rewards action

- config/
  - wagmi.ts                Wagmi and RainbowKit configuration
  - contracts.ts            Contract addresses, ABIs, pool metadata

- context/
  - Web3Provider.tsx        Global Web3 provider (Wagmi + RainbowKit)
  - BackgroundContext.tsx   Background selection and persistence

- hooks/
  - useTokenStats.ts        Fetch OPP token stats from DexScreener
  - useLockedVelo.ts        Fetch locked VELO from the blockchain
  - useReliquary.ts         Read-only Reliquary data (TVL, pools, relics)
  - useReliquaryActions.ts  Write actions (create, deposit, withdraw, claim)

- types/
  - reliquary.ts            TypeScript types for Reliquary data

- public/
  - backgrounds/            44 background images
  - fonts/                  Custom Transformers Movie font
  - logo_round.png

Completed Features

Core Infrastructure

- Next.js 14 App Router setup with TypeScript
- Tailwind CSS configuration with a custom dark theme
- Custom Transformers font integration
- Responsive design (mobile-first)

Web3 Integration

- RainbowKit wallet connection
- Wagmi v2 hooks for blockchain interactions
- Optimism network detection and enforcement
- Viem for type-safe contract calls

Dynamic Background System

- 44 selectable background images
- LocalStorage persistence
- Background picker modal accessible from the header
- Smooth transitions between pages
- Fixed scrollbar to prevent layout shifting

Header and Navigation

- Responsive header with logo and navigation links
- Hamburger menu for mobile devices
- Background selector button
- Wallet connect button
- Active page highlighting

Dashboard (Homepage)

- Live token statistics from DexScreener:
  - Market Cap
  - 24h Volume
  - Current Price
- Locked VELO reading from the Velodrome Voting Escrow contract
- Auto-refresh every 30 seconds
- Loading and error states

Earn Page (Reliquary)

Data Display

- V1 / V2 switch to toggle between Reliquary versions
- Contract and reward token links to Etherscan
- Global statistics:
  - Total TVL
  - Average APR
  - Weekly reward rate
  - User total staked
  - User pending rewards

The V2 presentation deliberately focuses on the currently active product. Inactive or secondary pools are hidden by default and can be displayed on demand. Detailed level-by-level information has been replaced by aggregated metrics (TVL and APR) in order to improve readability, performance, and user focus, while remaining consistent with the original V1 behavior.

User Relics

- Display of user-owned relics with:
  - Relic ID
  - Pool name
  - Level
  - Staked amount (token and USD value)
  - Pending rewards (token and USD value)

Actions

- Create Relic and Deposit
- Deposit into an existing relic
- Withdraw from a relic
- Claim rewards
- Automatic ERC20 approval handling

Performance Optimizations

- Parallelized API calls
- Cached token prices to reduce external requests
- Optimized blockchain reads
- Reduced re-renders
- Overall loading time significantly reduced compared to the legacy frontend

Configuration Files

The contracts.ts file centralizes:
- Reliquary contract addresses (V1 and V2)
- Token addresses
- ABIs
- Pool metadata used by the UI (names, external links)

Getting Started

Install dependencies:
npm install

Run the development server:
npm run dev

Build for production:
npm run build

Environment Variables

No environment variables are required. All contract addresses and API endpoints are defined directly in the configuration files for simplicity.

License

This project was developed for educational purposes as part of a Web3 development internship at Optimism Prime.

TODO

- Autobribes page (placeholder only)
- Advanced level details per pool
- Treasury page
- Testing with real tokens
- Extended APR calculations based on emission curves

----------------------------------------------------------------

Additional Notes – V2 Stabilization Phase

After the initial refactor, a stabilization phase was carried out to ensure that the V2 frontend is reliable, demonstrable, and suitable for review by technical mentors.

This phase focused on:
- removing debug artifacts and unused code
- stabilizing Web3 interactions
- preventing double transactions
- improving error handling
- ensuring consistent behavior with or without a connected wallet

Special attention was given to the Earn page, as it concentrates most of the protocol’s complexity. The goal was not to add new features, but to make existing ones clearer, safer, and easier to understand.

At this stage, the V2 frontend is considered stable, functional, and ready to be presented. Future features (such as Autobribes) can be developed on this base without requiring architectural changes.

End of README.
