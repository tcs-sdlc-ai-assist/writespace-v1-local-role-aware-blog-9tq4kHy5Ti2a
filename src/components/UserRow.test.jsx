import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import {
  ADMIN_ROLE,
  DEFAULT_ADMIN,
  DEFAULT_ADMIN_DELETE_TOOLTIP,
  SESSION_STORAGE_KEY,
  UI_MESSAGES,
  USER_ROLE,
} from '../constants';
import { UserRow } from './UserRow';

const TEST_TIMESTAMP = '2026-08-20T12:00:00.000Z';

function createUser(overrides = {}) {
  return {
    id: 'user-1',
    displayName: 'Demo Writer',
    username: 'demo_writer',
    password: 'demo-only-password',
    role: USER_ROLE,
    createdAt: TEST_TIMESTAMP,
    ...overrides,
  };
}

function createSession(overrides = {}) {
  return {
    userId: 'admin',
    username: 'admin',
    displayName: 'Demo Admin',
    role: ADMIN_ROLE,
    ...overrides,
  };
}

function setStoredSession(session) {
  window.localStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify(session),
  );
}

describe('UserRow', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('renders account metadata, formatted creation date, role, and user avatar', () => {
    render(
      <UserRow
        canDelete
        onDelete={vi.fn()}
        user={createUser()}
      />,
    );

    expect(
      screen.getByRole('article', {
        name: 'Account: Demo Writer',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Demo Writer')).toBeInTheDocument();
    expect(screen.getByText('@demo_writer')).toBeInTheDocument();
    expect(screen.getByText('User')).toHaveClass(
      'bg-indigo-100',
      'text-indigo-800',
    );
    expect(screen.getByText('Aug 20, 2026')).toHaveAttribute(
      'datetime',
      TEST_TIMESTAMP,
    );
    expect(
      screen.getByRole('img', {
        name: 'User avatar',
      }),
    ).toBeInTheDocument();
  });

  it('calls the deletion callback with the eligible account ID', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();

    render(
      <UserRow
        canDelete
        onDelete={onDelete}
        user={createUser()}
      />,
    );

    const deleteButton = screen.getByRole('button', {
      name: 'Delete Demo Writer',
    });

    expect(deleteButton).toBeEnabled();

    await user.click(deleteButton);

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith('user-1');
  });

  it('renders the permanent Admin role and avatar with deletion disabled and an explanatory tooltip', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();

    render(
      <UserRow
        canDelete
        onDelete={onDelete}
        user={createUser({
          id: DEFAULT_ADMIN.id,
          displayName: DEFAULT_ADMIN.displayName,
          username: DEFAULT_ADMIN.username,
          role: ADMIN_ROLE,
        })}
      />,
    );

    expect(screen.getByText('Admin')).toHaveClass(
      'bg-violet-100',
      'text-violet-800',
    );
    expect(
      screen.getByRole('img', {
        name: 'Admin avatar',
      }),
    ).toBeInTheDocument();

    const deleteButton = screen.getByRole('button', {
      name: `Delete ${DEFAULT_ADMIN.displayName}`,
    });

    expect(deleteButton).toBeDisabled();
    expect(deleteButton).toHaveAttribute(
      'title',
      DEFAULT_ADMIN_DELETE_TOOLTIP,
    );
    expect(deleteButton).toHaveAccessibleDescription(
      DEFAULT_ADMIN_DELETE_TOOLTIP,
    );

    await user.click(deleteButton);

    expect(onDelete).not.toHaveBeenCalled();
  });

  it('prevents deletion of the currently signed-in account and explains why', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();

    setStoredSession(
      createSession({
        userId: 'user-1',
        username: 'demo_writer',
        displayName: 'Demo Writer',
        role: USER_ROLE,
      }),
    );

    render(
      <UserRow
        canDelete
        onDelete={onDelete}
        user={createUser()}
      />,
    );

    const deleteButton = screen.getByRole('button', {
      name: 'Delete Demo Writer',
    });

    expect(deleteButton).toBeDisabled();
    expect(deleteButton).toHaveAttribute(
      'title',
      UI_MESSAGES.selfDeleteDisabled,
    );
    expect(deleteButton).toHaveAccessibleDescription(
      UI_MESSAGES.selfDeleteDisabled,
    );

    await user.click(deleteButton);

    expect(onDelete).not.toHaveBeenCalled();
  });

  it('disables deletion when the caller does not grant deletion permission', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();

    render(
      <UserRow
        canDelete={false}
        onDelete={onDelete}
        user={createUser()}
      />,
    );

    const deleteButton = screen.getByRole('button', {
      name: 'Delete Demo Writer',
    });

    expect(deleteButton).toBeDisabled();

    await user.click(deleteButton);

    expect(onDelete).not.toHaveBeenCalled();
  });
});