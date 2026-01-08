import type { Metadata } from "next";
import { Header } from "@/components/layouts/Header";
import { Footer } from "@/components/layouts/Footer";
import { BackgroundProvider } from "@/context/BackgroundContext";
import { BackgroundWrapper } from "@/components/layouts/BackgroundWrapper";
import { Web3Provider } from "@/providers/Web3Provider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL('https://www.optimismprime.io'),

  title: {
    default: 'Optimism Prime — DeFi Yield & Incentives on Optimism',
    template: '%s | Optimism Prime',
  },

  description:
    'Optimism Prime is a DeFi protocol on Optimism focused on sustainable yield, incentives optimization, and long-term liquidity alignment.',

  keywords: [
    'Optimism',
    'DeFi',
    'Yield Farming',
    'Liquidity',
    'Web3',
    'Crypto',
    'OP Stack',
    'Optimism Prime',
    'Staking',
  ],

  openGraph: {
    type: 'website',
    url: 'https://www.optimismprime.io',
    title: 'Optimism Prime — DeFi Yield on Optimism',
    description:
      'Earn sustainable yield and optimize incentives with Optimism Prime, a next-generation DeFi protocol on Optimism.',
    siteName: 'Optimism Prime',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Optimism Prime — DeFi Protocol on Optimism',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    site: '@Optimism_Pr',
    title: 'Optimism Prime — DeFi Yield on Optimism',
    description:
      'Earn sustainable yield and optimize incentives with Optimism Prime, built on Optimism.',
    images: ['/og-image.jpg'],
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {/* Web3 UNIQUEMENT pour Header + pages web3 */}
        <Web3Provider>
          <BackgroundProvider>
            <BackgroundWrapper>
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
            </BackgroundWrapper>
          </BackgroundProvider>
        </Web3Provider>
      </body>
    </html>
  );
}
