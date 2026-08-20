import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  MemoryRouter,
  Route,
  Routes,
} from 'react-router-dom';
import {
  ADMIN_ROLE,
  SESSION_STORAGE_KEY,
  USER_ROLE,
} from '../constants';
import { ProtectedRoute } from './ProtectedRoute';

function createSession(overrides = {}) {
  return {
    userId: 'user-1',
    username: 'demo_writer',
    displayName: 'Demo Writer',
    role: USER_ROLE,
    ...overrides,
  };
}

function renderProtectedRoute({
  adminOnly = false,
  initialEntry = '/private',
} = {}) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route
          path="/private"
          element={
            <ProtectedRoute adminOnly={adminOnly}>
              <h1>Protected content</h1>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<h1>Login page</h1>} />
        <Route path="/blogs" element={<h1>Blogs page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('renders protected content for an authenticated user', () => {
    window.localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify(createSession()),
    );

    renderProtectedRoute();

    expect(
      screen.getByRole('heading', {
        name: 'Protected content',
      }),
    ).toBeInTheDocument();
  });

  it('redirects a guest to the login page', async () => {
    renderProtectedRoute();

    expect(
      await screen.findByRole('heading', {
        name: 'Login page',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: 'Protected content',
      }),
    ).not.toBeInTheDocument();
  });

  it('redirects a non-Admin user away from Admin-only content', async () => {
    window.localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify(createSession()),
    );

    renderProtectedRoute({ adminOnly: true });

    expect(
      await screen.findByRole('heading', {
        name: 'Blogs page',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: 'Protected content',
      }),
    ).not.toBeInTheDocument();
  });

  it('renders Admin-only content for an authenticated Admin', () => {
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

    renderProtectedRoute({ adminOnly: true });

    expect(
      screen.getByRole('heading', {
        name: 'Protected content',
      }),
    ).toBeInTheDocument();
  });
});