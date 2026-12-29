export interface MathTool {
  id: string;
  name: string;
  description: string;
}

export const mathTools: MathTool[] = [
  {
    id: 'calculator',
    name: 'Calculator',
    description:
      'Everyday arithmetic with chained operations and keyboard support.',
  },
  {
    id: 'split-bill',
    name: 'Split Bill',
    description:
      'Equal splits, tip and tax totals, and minimal shared-expense settlements.',
  },
  {
    id: 'currency',
    name: 'Currency',
    description:
      'Convert fiat currencies with live rates and an offline fallback snapshot.',
  },
  {
    id: 'tax',
    name: 'Tax',
    description:
      'Income-tax estimates for Vietnam, the United Kingdom, the United States and Germany.',
  },
  {
    id: 'inflation',
    name: 'Inflation',
    description:
      'Compare purchasing power across countries and years with local CPI data.',
  },
];
