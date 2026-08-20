import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import {
  ADMIN_ROLE,
  ADMIN_ROUTE,
  BLOGS_ROUTE,
  LOGIN_ROUTE,
  REGISTER_ROUTE,
  SESSION_STORAGE_KEY,
  USER_ROLE,
} from '../constants';
import { PublicNavbar } from './PublicNavbar';

function createSession(overrides = {}) {
  return {
    userId: 'user-1',
    username: 'demo_writer',
    displayName: 'Demo Writer',
    role: USER_ROLE,
    ...overrides,
  };
}

function renderPublicNavbar() {
  return render(
    <MemoryRouter>
      <PublicNavbar />
    </MemoryRouter>,
  );
}

describe('PublicNavbar', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('renders login and registration actions for a guest', () => {
    renderPublicNavbar();

    expect(
      screen.getByRole('link', {
        name: 'Login',
      }),
    ).toHaveAttribute('href', LOGIN_ROUTE);
    expect(
      screen.getByRole('link', {
        name: 'Get Started',
      }),
    ).toHaveAttribute('href', REGISTER_ROUTE);
    expect(
      screen.queryByRole('link', {
        name: 'Dashboard',
      }),
    ).not.toBeInTheDocument();
  });

  it('renders user identity and links the dashboard action to the blogs page', () => {
    window.localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify(createSession()),
    );

    renderPublicNavbar();

    expect(screen.getByText('Demo Writer')).toBeInTheDocument();
    expect(screen.getByText(USER_ROLE)).toBeInTheDocument();
    expect(
      screen.getByRole('img', {
        name: 'User avatar',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: 'Dashboard',
      }),
    ).toHaveAttribute('href', BLOGS_ROUTE);
    expect(
      screen.queryByRole('link', {
        name: 'Login',
      }),
    ).not.toBeInTheDocument();
  });

  it('renders Admin identity and links the dashboard action to the Admin page', () => {
    window.localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify(
        createSession({
          userId: 'admin',
          username: 'admin',
          displayName: 'Demo Admin',
          role: ADMIN_ROLE,
        }),
      ),
    );

    renderPublicNavbar();

    expect(screen.getByText('Demo Admin')).toBeInTheDocument();
    expect(screen.getByText(ADMIN_ROLE)).toBeInTheDocument();
    expect(
      screen.getByRole('img', {
        name: 'Admin avatar',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: 'Dashboard',
      }),
    ).toHaveAttribute('href', ADMIN_ROUTE);
  });

  it('falls back to guest actions when the stored session is malformed', () => {
    window.localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({
        userId: 'user-1',
        username: 'demo_writer',
        displayName: 'Demo Writer',
        role: 'owner',
      }),
    );

    renderPublicNavbar();

    expect(
      screen.getByRole('link', {
        name: 'Login',
      }),
    ).toHaveAttribute('href', LOGIN_ROUTE);
    expect(
      screen.getByRole('link', {
        name: 'Get Started',
      }),
    ).toHaveAttribute('href', REGISTER_ROUTE);
    expect(
      screen.queryByRole('link', {
        name: 'Dashboard',
      }),
    ).not.toBeInTheDocument();
  });
});