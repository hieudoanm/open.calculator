import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import type { FC, ReactNode } from 'react';
import Footer from '@/components/molecules/Footer';
import Navbar from '@/components/molecules/Navbar';
import { BASE } from '@/lib/paths';
import './globals.css';

const GITHUB = 'https://github.com/hieudoanm/open.calculator';
const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('openmath-theme');if(!t){t='openmath-light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

const inter = Inter({ subsets: ['latin'] });

const DESCRIPTION =
  'Open Math — local-first everyday mathematics tools: calculator, split bill, currency conversion, tax estimators and CPI inflation conversion.';

const NAV_LINKS = [
  { label: 'Tools', href: '/#features' },
  { label: 'Download', href: '/#download' },
];

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'Open Math',
      url: 'https://hieudoanm.github.io/open.calculator/',
      description: DESCRIPTION,
    },
    {
      '@type': 'SoftwareApplication',
      name: 'Open Math',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Any',
      description: DESCRIPTION,
      url: 'https://hieudoanm.github.io/open.calculator/',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL('https://hieudoanm.github.io/open.calculator/'),
  title: {
    default: 'Open Math — local-first mathematics tools',
    template: '%s — Open Math',
  },
  description: DESCRIPTION,
  keywords: [
    'calculator',
    'split bill',
    'currency converter',
    'tax calculator',
    'inflation calculator',
    'mathematics',
    'tauri',
    'offline',
  ],
  authors: [{ name: 'Hieu Doan', url: 'https://hieudoanm.github.io' }],
  category: 'utilities',
  icons: {
    icon: [
      { url: `${BASE}/favicon.svg`, type: 'image/svg+xml' },
      { url: `${BASE}/favicon.ico`, sizes: 'any' },
    ],
    apple: [{ url: `${BASE}/apple-touch-icon.png`, sizes: '180x180' }],
  },
  openGraph: {
    siteName: 'Open Math',
    type: 'website',
    title: 'Open Math — local-first mathematics tools',
    description: DESCRIPTION,
    url: 'https://hieudoanm.github.io/open.calculator/',
    images: [
      {
        url: 'https://hieudoanm.github.io/open.calculator/og.png',
        width: 1200,
        height: 630,
        alt: 'Open Math black-and-white sigma logo',
      },
    ],
  },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
};

const RootLayout: FC<{ children: ReactNode }> = ({ children }) => (
  <html
    lang="en"
    data-theme="openmath-light"
    className={inter.className}
    suppressHydrationWarning>
    <body
      suppressHydrationWarning
      className="bg-base-100 text-base-content m-0 leading-relaxed">
      <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      <Navbar
        name="Open Math"
        logoSrc={`${BASE}/logo.svg`}
        links={NAV_LINKS}
        githubUrl={GITHUB}
      />
      {children}
      <Footer
        name="Open Math"
        tagline="local-first mathematics tools · MIT licensed"
        githubUrl={GITHUB}
      />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
          />
    </body>
  </html>
);

export default RootLayout;
