import type { FC } from 'react';
import type { IconType } from 'react-icons';
import {
  PiCalculator,
  PiChartLineUp,
  PiCoins,
  PiDeviceMobile,
  PiDownloadSimple,
  PiReceipt,
  PiUsersThree,
} from 'react-icons/pi';
import CTA from '@/components/molecules/CTA';
import Features, { type Feature } from '@/components/molecules/Features';
import Hero from '@/components/molecules/Hero';
import Reveal from '@/components/molecules/Reveal';
import SectionHead from '@/components/molecules/SectionHead';
import { mathTools } from '@/data/tools';

const GITHUB = 'https://github.com/hieudoanm/open.calculator';
const RELEASES = `${GITHUB}/releases/tag/latest`;

const TOOL_ICONS: Record<string, IconType> = {
  calculator: PiCalculator,
  'split-bill': PiUsersThree,
  currency: PiCoins,
  tax: PiReceipt,
  inflation: PiChartLineUp,
};

const FEATURES: Feature[] = mathTools.map((tool) => ({
  ...tool,
  title: tool.name,
  body: tool.description,
  icon: TOOL_ICONS[tool.id] ?? PiCalculator,
}));

const KEYS = [
  'AC',
  '⌫',
  '%',
  '÷',
  '7',
  '8',
  '9',
  '×',
  '4',
  '5',
  '6',
  '−',
  '1',
  '2',
  '3',
  '+',
  '±',
  '0',
  '.',
  '=',
];

const CalculatorPreview: FC = () => (
  <div className="card border-base-300 bg-base-100 border p-5 shadow-xl">
    <div className="border-base-300 bg-base-200 rounded-2xl border p-5">
      <div className="mb-4 text-right">
        <div className="text-base-content/50 text-sm">Ready</div>
        <div className="font-mono text-6xl font-bold tracking-tight tabular-nums">
          1,024
        </div>
      </div>
      <div className="grid grid-cols-4 gap-2 text-center font-bold">
        {KEYS.map((key) => (
          <span
            key={key}
            className={`rounded-xl px-2 py-4 text-lg ${
              '÷×−+='.includes(key)
                ? 'bg-primary text-primary-content'
                : 'bg-base-100 text-base-content border-base-300 border'
            }`}>
            {key}
          </span>
        ))}
      </div>
    </div>
  </div>
);

const DownloadCard: FC<{
  icon: IconType;
  title: string;
  body: string;
}> = ({ icon: Icon, title, body }) => (
  <article className="card border-base-300 bg-base-100 h-full border p-6">
    <div className="bg-primary/10 text-primary mb-3.5 flex h-11 w-11 items-center justify-center rounded-lg">
      <Icon className="h-6 w-6" />
    </div>
    <h3 className="text-base-content m-0 mb-2 text-lg leading-tight text-balance">
      {title}
    </h3>
    <p className="text-base-content/60 text-sm">{body}</p>
  </article>
);

const HomePage: FC = () => (
  <main>
    <Hero
      title="Everyday calculations, packaged for mobile."
      description="Open Math combines a standard calculator, bill splitting, currency conversion, income-tax estimators and CPI inflation conversion in one offline-friendly Tauri application."
      primary={{ label: 'Download latest', href: RELEASES, external: true }}
      secondary={{ label: 'Explore tools', href: '#features' }}
      stats={[
        { value: '5', label: 'practical tools' },
        { value: '2', label: 'mobile platforms' },
        { value: '0', label: 'accounts required' },
      ]}>
      <CalculatorPreview />
    </Hero>

    <Features
      title="Five practical calculators."
      description="Deterministic, local-first tools with testable calculation logic and no required backend."
      features={FEATURES}
    />

    <section id="download" className="bg-base-200 py-20">
      <div className="mx-auto w-full max-w-6xl px-5">
        <SectionHead
          title="Android APK and unsigned iOS archive."
          description="Rolling CI artifacts are published to the latest release. The Android APK is intended for testing; installable signed iOS builds require Apple provisioning."
        />
        <div className="grid gap-6 md:grid-cols-2">
          <Reveal duration={0.45}>
            <DownloadCard
              icon={PiDownloadSimple}
              title="Android APK"
              body="Download the rolling debug/test artifact from the latest release, or use the repository install scripts for adb and manual sideloading."
            />
          </Reveal>
          <Reveal duration={0.45} delay={0.08}>
            <DownloadCard
              icon={PiDeviceMobile}
              title="iOS archive"
              body="CI publishes an unsigned xcarchive for validation. Exporting an installable IPA requires Apple signing credentials and provisioning."
            />
          </Reveal>
        </div>
        <div className="mt-8 flex justify-center">
          <a
            href={RELEASES}
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary btn-lg">
            View releases
          </a>
        </div>
      </div>
    </section>

    <CTA
      title="Keep everyday maths in your pocket."
      description="Install Open Math once and calculate offline, with optional live currency rates only when you want them."
      primary={{ label: 'Download latest', href: RELEASES, external: true }}
      secondary={{ label: 'View on GitHub', href: GITHUB, external: true }}
    />
  </main>
);

export default HomePage;
