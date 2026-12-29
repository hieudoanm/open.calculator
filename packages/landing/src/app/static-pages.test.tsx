import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import RootLayout, { metadata } from './layout';
import NotFound from './not-found';
import HomePage from './page';
import sitemap from './sitemap';

describe('static landing pages', () => {
  it('renders the home page hero, tools and release sections', () => {
    const html = renderToStaticMarkup(<HomePage />);
    expect(html).toContain('Everyday calculations, packaged for mobile.');
    expect(html).toContain('Five practical calculators.');
    expect(html).toContain('Calculator');
    expect(html).toContain('Split Bill');
    expect(html).toContain('Currency');
    expect(html).toContain('Tax');
    expect(html).toContain('Inflation');
    expect(html).toContain('Download latest');
    expect(html).toContain('Android APK and unsigned iOS archive.');
  });

  it('renders the not-found page with a home link', () => {
    const html = renderToStaticMarkup(<NotFound />);
    expect(html).toContain('404');
    expect(html).toContain('Page not found');
    expect(html).toContain('Return home');
  });

  it('renders the root document shell', () => {
    const html = renderToStaticMarkup(
      <RootLayout>
        <div>child content</div>
      </RootLayout>
    );
    expect(html).toContain('data-theme="openmath-light"');
    expect(html).toContain('openmath-theme');
    expect(html).toContain('local-first mathematics tools · MIT licensed');
    expect(html).toContain('child content');
  });

  it('defines production metadata for the landing site', () => {
    expect(metadata.metadataBase?.toString()).toBe(
      'https://hieudoanm.github.io/open.calculator/'
    );
    expect(metadata.description).toContain('local-first everyday mathematics');
    expect(metadata.keywords).toContain('calculator');
    expect(metadata.openGraph).toMatchObject({
      siteName: 'Open Math',
      type: 'website',
    });
    expect(metadata.icons).toMatchObject({
      icon: [
        { url: '/favicon.svg', type: 'image/svg+xml' },
        { url: '/favicon.ico', sizes: 'any' },
      ],
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
    });
  });

  it('exports a static sitemap containing the home page', () => {
    expect(sitemap()).toEqual([
      {
        url: 'https://hieudoanm.github.io/open.calculator/',
        changeFrequency: 'monthly',
        priority: 1,
      },
    ]);
  });
});
