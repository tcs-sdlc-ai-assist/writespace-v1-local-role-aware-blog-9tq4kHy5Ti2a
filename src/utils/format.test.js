import { describe, expect, it } from 'vitest';
import { formatDate, getExcerpt } from './format';

describe('formatDate', () => {
  it('formats a valid ISO timestamp consistently in UTC', () => {
    expect(formatDate('2026-08-20T23:45:00.000Z')).toBe('Aug 20, 2026');
  });

  it('returns an empty string for invalid or unsupported date values', () => {
    expect(formatDate('not-a-date')).toBe('');
    expect(formatDate('')).toBe('');
    expect(formatDate(null)).toBe('');
    expect(formatDate(1720000000000)).toBe('');
  });
});

describe('getExcerpt', () => {
  it('normalizes whitespace and preserves content at 120 characters', () => {
    const content = `${'a'.repeat(60)} \n ${'b'.repeat(59)}`;
    const expected = `${'a'.repeat(60)} ${'b'.repeat(59)}`;

    expect(expected).toHaveLength(120);
    expect(getExcerpt(content, 120)).toBe(expected);
  });

  it('truncates content longer than 120 characters and adds an ellipsis', () => {
    const content = 'a'.repeat(121);

    expect(getExcerpt(content, 120)).toBe(`${'a'.repeat(120)}…`);
  });

  it('returns an empty string for blank or non-string content', () => {
    expect(getExcerpt(' \n\t ')).toBe('');
    expect(getExcerpt(null, 120)).toBe('');
  });
});