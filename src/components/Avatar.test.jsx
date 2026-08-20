import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { getAvatar } from './Avatar';

describe('getAvatar', () => {
  it('renders the Admin avatar with an accessible role label and distinct styling', () => {
    render(getAvatar('admin'));

    const avatar = screen.getByRole('img', {
      name: 'Admin avatar',
    });

    expect(avatar).toHaveTextContent('👑');
    expect(avatar).toHaveClass('bg-violet-600');
    expect(avatar).not.toHaveClass('bg-indigo-600');
  });

  it('renders the user avatar with an accessible role label and distinct styling', () => {
    render(getAvatar('user'));

    const avatar = screen.getByRole('img', {
      name: 'User avatar',
    });

    expect(avatar).toHaveTextContent('📖');
    expect(avatar).toHaveClass('bg-indigo-600');
    expect(avatar).not.toHaveClass('bg-violet-600');
  });

  it('falls back to the user avatar for an unsupported role', () => {
    render(getAvatar('owner'));

    expect(
      screen.getByRole('img', {
        name: 'User avatar',
      }),
    ).toHaveTextContent('📖');
    expect(
      screen.queryByRole('img', {
        name: 'Admin avatar',
      }),
    ).not.toBeInTheDocument();
  });
});