import { render, screen, within } from '@testing-library/react';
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
  MemoryRouter,
  Route,
  Routes,
} from 'react-router-dom';
import {
  ADMIN_ROLE,
  BLOGS_ROUTE,
  DEFAULT_ADMIN,
  DEFAULT_ADMIN_DELETE_TOOLTIP,
  DEMO_CREDENTIALS_NOTICE,
  SEED_STORAGE_KEY,
  SEED_VERSION,
  SESSION_STORAGE_KEY,
  STORAGE_ERROR_MESSAGE,
  UI_MESSAGES,
  USERS_ROUTE,
  USERS_STORAGE_KEY,
  USER_ROLE,
} from '../constants';
import UserManagement from './UserManagement';

const TEST_TIMESTAMP = '2026-08-20T12:00:00.000Z';
const TEST_ACCOUNT_ID = '550e8400-e29b-41d4-a716-446655440000';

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

function createAdminSession(overrides = {}) {
  return {
    userId: DEFAULT_ADMIN.id,
    username: DEFAULT_ADMIN.username,
    displayName: DEFAULT_ADMIN.displayName,
    role: ADMIN_ROLE,
    ...overrides,
  };
}

function setStoredUsers(users) {
  window.localStorage.setItem(
    USERS_STORAGE_KEY,
    JSON.stringify(users),
  );
  window.localStorage.setItem(SEED_STORAGE_KEY, SEED_VERSION);
}

function setStoredSession(session) {
  window.localStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify(session),
  );
}

function renderUserManagement() {
  return render(
    <MemoryRouter initialEntries={[USERS_ROUTE]}>
      <Routes>
        <Route path={USERS_ROUTE} element={<UserManagement />} />
        <Route path={BLOGS_ROUTE} element={<h1>Blogs page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function submitAccount(
  user,
  {
    displayName = 'Demo Writer',
    username = 'demo_writer',
    password = 'demo-only-password',
    confirmPassword = password,
    role = USER_ROLE,
  } = {},
) {
  await user.type(
    screen.getByRole('textbox', {
      name: 'Display name',
    }),
    displayName,
  );
  await user.type(
    screen.getByRole('textbox', {
      name: 'Username',
    }),
    username,
  );
  await user.type(screen.getByLabelText('Password'), password);
  await user.type(
    screen.getByLabelText('Confirm password'),
    confirmPassword,
  );
  await user.selectOptions(
    screen.getByRole('combobox', {
      name: 'Role',
    }),
    role,
  );
  await user.click(
    screen.getByRole('button', {
      name: 'Create account',
    }),
  );
}

describe('UserManagement', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    setStoredUsers([]);
    setStoredSession(createAdminSession());
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('renders the permanent Admin, stored accounts, roles, dates, avatars, and account count', async () => {
    setStoredUsers([
      createUser(),
      createUser({
        id: 'admin-2',
        displayName: 'Demo Moderator',
        username: 'demo_moderator',
        role: ADMIN_ROLE,
      }),
    ]);

    renderUserManagement();

    expect(
      screen.getByRole('heading', {
        name: 'User Management',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('3 accounts are available in this browser.'),
    ).toBeInTheDocument();

    const adminRow = screen
      .getByText(DEFAULT_ADMIN.displayName)
      .closest('tr');
    const userRow = screen.getByText('Demo Writer').closest('tr');
    const moderatorRow = screen
      .getByText('Demo Moderator')
      .closest('tr');

    expect(adminRow).not.toBeNull();
    expect(userRow).not.toBeNull();
    expect(moderatorRow).not.toBeNull();

    expect(
      within(adminRow).getByText(`@${DEFAULT_ADMIN.username}`),
    ).toBeInTheDocument();
    expect(within(adminRow).getByText('Admin')).toBeInTheDocument();
    expect(within(adminRow).getByText('Built in')).toBeInTheDocument();
    expect(
      within(adminRow).getByRole('img', {
        name: 'Admin avatar',
      }),
    ).toBeInTheDocument();

    expect(within(userRow).getByText('@demo_writer')).toBeInTheDocument();
    expect(within(userRow).getByText('User')).toBeInTheDocument();
    expect(within(userRow).getByText('Aug 20, 2026')).toHaveAttribute(
      'datetime',
      TEST_TIMESTAMP,
    );
    expect(
      within(userRow).getByRole('img', {
        name: 'User avatar',
      }),
    ).toBeInTheDocument();

    expect(
      within(moderatorRow).getByText('@demo_moderator'),
    ).toBeInTheDocument();
    expect(within(moderatorRow).getByText('Admin')).toBeInTheDocument();
  });

  it('shows the plain-text credential warning and client-side role notice', () => {
    renderUserManagement();

    const notice = screen.getByRole('complementary', {
      name: 'Demo credential warning',
    });

    expect(notice).toHaveTextContent(DEMO_CREDENTIALS_NOTICE);
    expect(notice).toHaveTextContent(
      'Admin roles provide mock privileges in this client-side interface only and are not a security boundary.',
    );
  });

  it('rejects whitespace-only required fields without creating an account', async () => {
    const user = userEvent.setup();

    renderUserManagement();
    await submitAccount(user, {
      displayName: '   ',
      username: '   ',
      password: '   ',
      confirmPassword: '   ',
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'All fields are required.',
    );
    expect(
      JSON.parse(
        window.localStorage.getItem(USERS_STORAGE_KEY),
      ),
    ).toEqual([]);
    expect(
      screen.getByText('1 account is available in this browser.'),
    ).toBeInTheDocument();
  });

  it('rejects mismatched passwords without changing stored accounts', async () => {
    const user = userEvent.setup();
    const existingUser = createUser();

    setStoredUsers([existingUser]);
    renderUserManagement();

    await submitAccount(user, {
      displayName: 'Another Demo Writer',
      username: 'another_writer',
      confirmPassword: 'different-demo-password',
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Passwords do not match.',
    );
    expect(
      JSON.parse(
        window.localStorage.getItem(USERS_STORAGE_KEY),
      ),
    ).toEqual([existingUser]);
  });

  it('rejects the reserved Admin username case-insensitively', async () => {
    const user = userEvent.setup();

    renderUserManagement();
    await submitAccount(user, {
      username: '  ADMIN  ',
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'The username "admin" is reserved.',
    );
    expect(
      JSON.parse(
        window.localStorage.getItem(USERS_STORAGE_KEY),
      ),
    ).toEqual([]);
  });

  it('rejects a duplicate local username case-insensitively', async () => {
    const user = userEvent.setup();
    const existingUser = createUser();

    setStoredUsers([existingUser]);
    renderUserManagement();

    await submitAccount(user, {
      displayName: 'Another Demo Writer',
      username: '  DEMO_WRITER  ',
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'That username is already in use.',
    );
    expect(
      JSON.parse(
        window.localStorage.getItem(USERS_STORAGE_KEY),
      ),
    ).toEqual([existingUser]);
  });

  it('creates an Admin account with a UUID and valid timestamp, then resets the form', async () => {
    const user = userEvent.setup();

    vi.spyOn(globalThis.crypto, 'randomUUID').mockReturnValue(
      TEST_ACCOUNT_ID,
    );

    renderUserManagement();
    await submitAccount(user, {
      displayName: '  Demo Moderator  ',
      username: '  demo_moderator  ',
      role: ADMIN_ROLE,
    });

    const storedUsers = JSON.parse(
      window.localStorage.getItem(USERS_STORAGE_KEY),
    );

    expect(globalThis.crypto.randomUUID).toHaveBeenCalledTimes(1);
    expect(storedUsers).toHaveLength(1);
    expect(storedUsers[0]).toEqual({
      id: TEST_ACCOUNT_ID,
      displayName: 'Demo Moderator',
      username: 'demo_moderator',
      password: 'demo-only-password',
      role: ADMIN_ROLE,
      createdAt: expect.any(String),
    });
    expect(
      Number.isNaN(Date.parse(storedUsers[0].createdAt)),
    ).toBe(false);

    const accountRow = screen
      .getByText('Demo Moderator')
      .closest('tr');

    expect(accountRow).not.toBeNull();
    expect(within(accountRow).getByText('Admin')).toBeInTheDocument();
    expect(
      within(accountRow).getByRole('img', {
        name: 'Admin avatar',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('textbox', {
        name: 'Display name',
      }),
    ).toHaveValue('');
    expect(
      screen.getByRole('textbox', {
        name: 'Username',
      }),
    ).toHaveValue('');
    expect(screen.getByLabelText('Password')).toHaveValue('');
    expect(screen.getByLabelText('Confirm password')).toHaveValue('');
    expect(
      screen.getByRole('combobox', {
        name: 'Role',
      }),
    ).toHaveValue(USER_ROLE);
    expect(
      screen.getByText('1 of 10 local account slots used'),
    ).toBeInTheDocument();
  });

  it('keeps an account when confirmed deletion is cancelled', async () => {
    const user = userEvent.setup();
    const existingUser = createUser();
    const confirmSpy = vi
      .spyOn(window, 'confirm')
      .mockReturnValue(false);

    setStoredUsers([existingUser]);
    renderUserManagement();

    await user.click(
      screen.getByRole('button', {
        name: 'Delete Demo Writer',
      }),
    );

    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(confirmSpy).toHaveBeenCalledWith(
      UI_MESSAGES.deleteUserConfirmation,
    );
    expect(screen.getByText('Demo Writer')).toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(USERS_STORAGE_KEY),
      ),
    ).toEqual([existingUser]);
  });

  it('deletes only the selected account after confirmation', async () => {
    const user = userEvent.setup();
    const deletedUser = createUser();
    const retainedUser = createUser({
      id: 'user-2',
      displayName: 'Retained Demo Writer',
      username: 'retained_writer',
    });

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    setStoredUsers([deletedUser, retainedUser]);
    renderUserManagement();

    await user.click(
      screen.getByRole('button', {
        name: 'Delete Demo Writer',
      }),
    );

    expect(
      screen.queryByText('Demo Writer', {
        selector: 'p',
      }),
    ).not.toBeInTheDocument();
    expect(screen.getByText('Retained Demo Writer')).toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(USERS_STORAGE_KEY),
      ),
    ).toEqual([retainedUser]);
    expect(
      screen.getByText('2 accounts are available in this browser.'),
    ).toBeInTheDocument();
  });

  it('prevents deletion of the permanent Admin and explains why', async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, 'confirm');

    renderUserManagement();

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

    expect(confirmSpy).not.toHaveBeenCalled();
    expect(
      JSON.parse(
        window.localStorage.getItem(USERS_STORAGE_KEY),
      ),
    ).toEqual([]);
  });

  it('prevents deletion of the currently signed-in account and provides an explanation', async () => {
    const user = userEvent.setup();
    const currentAccount = createUser({
      id: 'admin-2',
      displayName: 'Current Demo Moderator',
      username: 'current_moderator',
      role: ADMIN_ROLE,
    });
    const confirmSpy = vi.spyOn(window, 'confirm');

    setStoredUsers([currentAccount]);
    setStoredSession(
      createAdminSession({
        userId: currentAccount.id,
        username: currentAccount.username,
        displayName: currentAccount.displayName,
      }),
    );
    renderUserManagement();

    const deleteButton = screen.getByRole('button', {
      name: 'Delete Current Demo Moderator',
    });

    expect(deleteButton).toBeDisabled();
    expect(deleteButton).toHaveAttribute(
      'title',
      UI_MESSAGES.selfDeleteDisabled,
    );
    expect(deleteButton).toHaveAccessibleDescription(
      UI_MESSAGES.selfDeleteDisabled,
    );
    expect(screen.getByText('Current account')).toBeInTheDocument();

    await user.click(deleteButton);

    expect(confirmSpy).not.toHaveBeenCalled();
    expect(
      JSON.parse(
        window.localStorage.getItem(USERS_STORAGE_KEY),
      ),
    ).toEqual([currentAccount]);
  });

  it('shows a storage error and does not add an account when creation persistence fails', async () => {
    const user = userEvent.setup();

    vi.spyOn(globalThis.crypto, 'randomUUID').mockReturnValue(
      TEST_ACCOUNT_ID,
    );
    renderUserManagement();

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Write failed', 'QuotaExceededError');
    });

    await submitAccount(user);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      STORAGE_ERROR_MESSAGE,
    );
    expect(
      screen.queryByText('Demo Writer', {
        selector: 'p',
      }),
    ).not.toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(USERS_STORAGE_KEY),
      ),
    ).toEqual([]);
  });

  it('shows a storage error and retains the account when deletion persistence fails', async () => {
    const user = userEvent.setup();
    const existingUser = createUser();

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    setStoredUsers([existingUser]);
    renderUserManagement();

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Write failed', 'QuotaExceededError');
    });

    await user.click(
      screen.getByRole('button', {
        name: 'Delete Demo Writer',
      }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      STORAGE_ERROR_MESSAGE,
    );
    expect(screen.getByText('Demo Writer')).toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(USERS_STORAGE_KEY),
      ),
    ).toEqual([existingUser]);
  });

  it('redirects to blogs when account creation is attempted without an Admin session', async () => {
    const user = userEvent.setup();

    setStoredSession({
      userId: 'user-1',
      username: 'demo_writer',
      displayName: 'Demo Writer',
      role: USER_ROLE,
    });
    renderUserManagement();

    await submitAccount(user, {
      displayName: 'Another Demo Writer',
      username: 'another_writer',
    });

    expect(
      await screen.findByRole('heading', {
        name: 'Blogs page',
      }),
    ).toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(USERS_STORAGE_KEY),
      ),
    ).toEqual([]);
  });
});