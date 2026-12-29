import { describe, expect, it } from 'vitest';
import { mathTools } from './tools';

describe('mathTools', () => {
  it('contains the four launch tools with unique ids', () => {
    expect(mathTools).toHaveLength(5);
    expect(new Set(mathTools.map((tool) => tool.id)).size).toBe(5);
    expect(mathTools.map((tool) => tool.id)).toEqual([
      'calculator',
      'split-bill',
      'currency',
      'tax',
      'inflation',
    ]);
  });

  it('provides user-facing copy for every tool', () => {
    for (const tool of mathTools) {
      expect(tool.name.length).toBeGreaterThan(0);
      expect(tool.description.length).toBeGreaterThan(20);
    }
  });
});
