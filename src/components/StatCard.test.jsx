import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatCard } from './StatCard';

describe('StatCard', () => {
  it('renders the statistic label, value, and non-color icon cue', () => {
    render(
      <StatCard
        icon="📝"
        label="Total posts"
        value={12}
      />,
    );

    const card = screen.getByRole('article', {
      name: 'Total posts: 12',
    });

    expect(card).toBeInTheDocument();
    expect(screen.getByText('Total posts')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('📝')).toBeInTheDocument();
  });

  it('applies the supplied color class instead of the default color', () => {
    render(
      <StatCard
        colorClass="bg-emerald-600"
        icon="👥"
        label="Total users"
        value="10"
      />,
    );

    const card = screen.getByRole('article', {
      name: 'Total users: 10',
    });

    expect(card).toHaveClass('bg-emerald-600');
    expect(card).not.toHaveClass('bg-indigo-600');
    expect(screen.getByText('👥')).toBeInTheDocument();
  });

  it('falls back to the default color class when none is supplied', () => {
    render(
      <StatCard
        icon="🛡️"
        label="Administrators"
        value={1}
      />,
    );

    expect(
      screen.getByRole('article', {
        name: 'Administrators: 1',
      }),
    ).toHaveClass('bg-indigo-600');
  });
});