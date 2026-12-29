import { lazy, Suspense, useEffect, useState } from 'react';
import './App.css';
import { Calculator } from './components/Calculator';
import { Currency } from './components/Currency';
import { SplitBill } from './components/SplitBill';
import { Tax } from './components/Tax';

const Inflation = lazy(() =>
  import('./components/Inflation').then((module) => ({
    default: module.Inflation,
  }))
);

type ToolId = 'calculator' | 'split-bill' | 'currency' | 'tax' | 'inflation';

const tools: {
  id: ToolId;
  label: string;
  navLabel: string;
  description: string;
}[] = [
  {
    id: 'calculator',
    label: 'Calculator',
    navLabel: 'Calc',
    description: 'Fast everyday arithmetic with keyboard support.',
  },
  {
    id: 'split-bill',
    label: 'Split Bill',
    navLabel: 'Split',
    description: 'Divide bills and settle shared expenses.',
  },
  {
    id: 'currency',
    label: 'Currency',
    navLabel: 'FX',
    description: 'Convert currencies with live or offline fallback rates.',
  },
  {
    id: 'tax',
    label: 'Tax',
    navLabel: 'Tax',
    description: 'Estimate income tax and take-home pay.',
  },
  {
    id: 'inflation',
    label: 'Inflation',
    navLabel: 'CPI',
    description: 'Compare purchasing power across years and countries.',
  },
];

const toolFromHash = (): ToolId => {
  const hash = window.location.hash.replace('#', '');
  return tools.some((tool) => tool.id === hash)
    ? (hash as ToolId)
    : 'calculator';
};

const App = () => {
  const [activeTool, setActiveTool] = useState<ToolId>(toolFromHash);

  useEffect(() => {
    const onHashChange = () => setActiveTool(toolFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  const currentTool = tools.find((tool) => tool.id === activeTool) ?? tools[0];

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <div className="app-brand">
            <img className="app-logo" src="/logo.svg" alt="" />
            <span>Open Math</span>
          </div>
          <p className="app-kicker">Everyday mathematics</p>
          <h1>{currentTool.label}</h1>
          <p>{currentTool.description}</p>
        </div>
      </header>

      <div className="tool-content">
        {activeTool === 'calculator' && <Calculator />}
        {activeTool === 'split-bill' && <SplitBill />}
        {activeTool === 'currency' && <Currency />}
        {activeTool === 'tax' && <Tax />}
        {activeTool === 'inflation' && (
          <Suspense
            fallback={
              <div className="loading-panel">Loading inflation data…</div>
            }>
            <Inflation />
          </Suspense>
        )}
      </div>

      <nav className="tool-nav" aria-label="Calculator tools">
        {tools.map((tool) => (
          <button
            key={tool.id}
            type="button"
            className={activeTool === tool.id ? 'active' : ''}
            aria-current={activeTool === tool.id ? 'page' : undefined}
            onClick={() => {
              window.location.hash = tool.id;
              setActiveTool(tool.id);
            }}>
            {tool.navLabel}
          </button>
        ))}
      </nav>
    </main>
  );
};

export default App;
