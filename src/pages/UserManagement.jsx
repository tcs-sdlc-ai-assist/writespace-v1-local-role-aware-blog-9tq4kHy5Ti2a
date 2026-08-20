import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAvatar } from '../components/Avatar';
import {
  ADMIN_ROLE,
  BLOGS_ROUTE,
  DEFAULT_ADMIN,
  DEFAULT_ADMIN_DELETE_TOOLTIP,
  DEMO_CREDENTIALS_NOTICE,
  MAX_USERS,
  REFERENCE_TIMESTAMP,
  STORAGE_ERROR_MESSAGE,
  UI_MESSAGES,
  USER_ROLE,
} from '../constants';
import { getSession, isAdmin } from '../utils/auth';
import { formatDate } from '../utils/format';
import { getUsers, saveUsers } from '../utils/storage';

const REQUIRED_FIELDS_MESSAGE = 'All fields are required.';
const PASSWORD_MISMATCH_MESSAGE = 'Passwords do not match.';
const RESERVED_USERNAME_MESSAGE =
  'The username "admin" is reserved.';
const DUPLICATE_USERNAME_MESSAGE =
  'That username is already in use.';

function getRoleLabel(role) {
  return role === ADMIN_ROLE ? 'Admin' : 'User';
}

function getRoleClass(role) {
  return role === ADMIN_ROLE
    ? 'bg-violet-100 text-violet-800'
    : 'bg-indigo-100 text-indigo-800';
}

export default function UserManagement() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState(USER_ROLE);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    setUsers(getUsers());
  }, []);

  function clearError() {
    if (errorMessage) {
      setErrorMessage('');
    }
  }

  function handleDisplayNameChange(event) {
    setDisplayName(event.target.value);
    clearError();
  }

  function handleUsernameChange(event) {
    setUsername(event.target.value);
    clearError();
  }

  function handlePasswordChange(event) {
    setPassword(event.target.value);
    clearError();
  }

  function handleConfirmPasswordChange(event) {
    setConfirmPassword(event.target.value);
    clearError();
  }

  function handleRoleChange(event) {
    setRole(event.target.value);
    clearError();
  }

  function handleSubmit(event) {
    event.preventDefault();

    const session = getSession();

    if (!isAdmin(session)) {
      navigate(BLOGS_ROUTE, {
        replace: true,
      });
      return;
    }

    const normalizedDisplayName = displayName.trim();
    const normalizedUsername = username.trim();

    if (
      normalizedDisplayName.length === 0 ||
      normalizedUsername.length === 0 ||
      password.trim().length === 0 ||
      confirmPassword.trim().length === 0
    ) {
      setErrorMessage(REQUIRED_FIELDS_MESSAGE);
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage(PASSWORD_MISMATCH_MESSAGE);
      return;
    }

    const usernameForComparison = normalizedUsername.toLowerCase();

    if (usernameForComparison === DEFAULT_ADMIN.username) {
      setErrorMessage(RESERVED_USERNAME_MESSAGE);
      return;
    }

    const storedUsers = getUsers();

    if (
      storedUsers.some(
        (user) =>
          user.username.toLowerCase() === usernameForComparison,
      )
    ) {
      setErrorMessage(DUPLICATE_USERNAME_MESSAGE);
      return;
    }

    if (storedUsers.length >= MAX_USERS) {
      setErrorMessage(UI_MESSAGES.userCapacityReached);
      return;
    }

    let account;

    try {
      account = {
        id: globalThis.crypto.randomUUID(),
        displayName: normalizedDisplayName,
        username: normalizedUsername,
        password,
        role,
        createdAt: new Date().toISOString(),
      };
    } catch {
      setErrorMessage(STORAGE_ERROR_MESSAGE);
      return;
    }

    const updatedUsers = [...storedUsers, account];

    if (!saveUsers(updatedUsers)) {
      setErrorMessage(STORAGE_ERROR_MESSAGE);
      return;
    }

    setUsers(updatedUsers);
    setDisplayName('');
    setUsername('');
    setPassword('');
    setConfirmPassword('');
    setRole(USER_ROLE);
    setErrorMessage('');
  }

  function handleDelete(userId) {
    const session = getSession();

    if (!isAdmin(session)) {
      navigate(BLOGS_ROUTE, {
        replace: true,
      });
      return;
    }

    if (
      userId === DEFAULT_ADMIN.id ||
      session.userId === userId
    ) {
      return;
    }

    if (!window.confirm(UI_MESSAGES.deleteUserConfirmation)) {
      return;
    }

    const storedUsers = getUsers();
    const selectedUser = storedUsers.find(
      (user) => user.id === userId,
    );

    if (selectedUser === undefined) {
      setUsers(storedUsers);
      setErrorMessage('');
      return;
    }

    const remainingUsers = storedUsers.filter(
      (user) => user.id !== userId,
    );

    if (!saveUsers(remainingUsers)) {
      setErrorMessage(STORAGE_ERROR_MESSAGE);
      return;
    }

    setUsers(remainingUsers);
    setErrorMessage('');
  }

  const session = getSession();
  const accounts = [
    {
      ...DEFAULT_ADMIN,
      createdAt: REFERENCE_TIMESTAMP,
    },
    ...users,
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 to-indigo-700 px-6 py-8 text-white shadow-lg sm:px-8 sm:py-10">
          <div
            aria-hidden="true"
            className="absolute -right-12 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-fuchsia-300/20 blur-3xl"
          />

          <div className="relative max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-wider text-violet-100">
              Account administration
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              User Management
            </h1>
            <p className="mt-3 max-w-2xl leading-7 text-indigo-100">
              Create mock local accounts, assign roles, and remove
              eligible accounts stored in this browser.
            </p>
          </div>
        </section>

        <aside
          aria-label="Demo credential warning"
          className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900"
        >
          <span aria-hidden="true" className="text-lg">
            ⚠️
          </span>
          <div>
            <p className="font-semibold">{DEMO_CREDENTIALS_NOTICE}</p>
            <p className="mt-1">
              Admin roles provide mock privileges in this client-side
              interface only and are not a security boundary.
            </p>
          </div>
        </aside>

        <section
          aria-labelledby="create-account-heading"
          className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                className="text-2xl font-bold tracking-tight text-slate-900"
                id="create-account-heading"
              >
                Create account
              </h2>
              <p className="mt-2 text-slate-600">
                Add a local User or Admin account for this demo.
              </p>
            </div>
            <p className="text-sm font-semibold text-slate-500">
              {users.length} of {MAX_USERS} local account slots used
            </p>
          </div>

          <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label
                  className="block text-sm font-semibold text-slate-800"
                  htmlFor="managed-display-name"
                >
                  Display name
                </label>
                <input
                  autoComplete="name"
                  className="mt-2 block min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                  id="managed-display-name"
                  name="displayName"
                  onChange={handleDisplayNameChange}
                  required
                  type="text"
                  value={displayName}
                />
              </div>

              <div>
                <label
                  className="block text-sm font-semibold text-slate-800"
                  htmlFor="managed-username"
                >
                  Username
                </label>
                <input
                  autoComplete="username"
                  className="mt-2 block min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                  id="managed-username"
                  name="username"
                  onChange={handleUsernameChange}
                  required
                  type="text"
                  value={username}
                />
              </div>

              <div>
                <label
                  className="block text-sm font-semibold text-slate-800"
                  htmlFor="managed-password"
                >
                  Password
                </label>
                <input
                  autoComplete="new-password"
                  className="mt-2 block min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                  id="managed-password"
                  name="password"
                  onChange={handlePasswordChange}
                  required
                  type="password"
                  value={password}
                />
              </div>

              <div>
                <label
                  className="block text-sm font-semibold text-slate-800"
                  htmlFor="managed-confirm-password"
                >
                  Confirm password
                </label>
                <input
                  autoComplete="new-password"
                  className="mt-2 block min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                  id="managed-confirm-password"
                  name="confirmPassword"
                  onChange={handleConfirmPasswordChange}
                  required
                  type="password"
                  value={confirmPassword}
                />
              </div>

              <div className="md:col-span-2">
                <label
                  className="block text-sm font-semibold text-slate-800"
                  htmlFor="managed-role"
                >
                  Role
                </label>
                <select
                  className="mt-2 block min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 md:max-w-sm"
                  id="managed-role"
                  name="role"
                  onChange={handleRoleChange}
                  value={role}
                >
                  <option value={USER_ROLE}>User</option>
                  <option value={ADMIN_ROLE}>Admin</option>
                </select>
              </div>
            </div>

            {errorMessage ? (
              <p
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
                role="alert"
              >
                {errorMessage}
              </p>
            ) : null}

            <div className="flex justify-end border-t border-slate-200 pt-6">
              <button
                className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
                type="submit"
              >
                Create account
              </button>
            </div>
          </form>
        </section>

        <section
          aria-labelledby="accounts-heading"
          className="mt-8"
        >
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-indigo-700">
              Local access
            </p>
            <h2
              className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
              id="accounts-heading"
            >
              Accounts
            </h2>
            <p className="mt-2 text-slate-600">
              {accounts.length}{' '}
              {accounts.length === 1 ? 'account is' : 'accounts are'}{' '}
              available in this browser.
            </p>
          </div>

          <div className="mt-6 overflow-hidden md:rounded-2xl md:border md:border-slate-200 md:bg-white md:shadow-sm">
            <table className="block w-full md:table">
              <caption className="sr-only">
                Local WriteSpace accounts
              </caption>
              <thead className="hidden bg-slate-100 md:table-header-group">
                <tr>
                  <th
                    className="px-5 py-4 text-left text-sm font-bold text-slate-700"
                    scope="col"
                  >
                    Account
                  </th>
                  <th
                    className="px-5 py-4 text-left text-sm font-bold text-slate-700"
                    scope="col"
                  >
                    Role
                  </th>
                  <th
                    className="px-5 py-4 text-left text-sm font-bold text-slate-700"
                    scope="col"
                  >
                    Created
                  </th>
                  <th
                    className="px-5 py-4 text-right text-sm font-bold text-slate-700"
                    scope="col"
                  >
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="block space-y-4 md:table-row-group md:space-y-0">
                {accounts.map((account) => {
                  const isPermanentAdmin =
                    account.id === DEFAULT_ADMIN.id;
                  const isCurrentAccount =
                    session !== null &&
                    session.userId === account.id;
                  const deletionDisabled =
                    !isAdmin(session) ||
                    isPermanentAdmin ||
                    isCurrentAccount;
                  const disabledReason = isPermanentAdmin
                    ? DEFAULT_ADMIN_DELETE_TOOLTIP
                    : isCurrentAccount
                      ? UI_MESSAGES.selfDeleteDisabled
                      : '';
                  const reasonId = `account-delete-reason-${account.id}`;
                  const formattedDate = formatDate(account.createdAt);

                  return (
                    <tr
                      className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:table-row md:rounded-none md:border-0 md:p-0 md:shadow-none"
                      key={account.id}
                    >
                      <td className="block md:table-cell md:border-t md:border-slate-200 md:px-5 md:py-4">
                        <div className="flex min-w-0 items-center gap-3">
                          {getAvatar(account.role)}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">
                              {account.displayName}
                            </p>
                            <p className="truncate text-sm text-slate-600">
                              @{account.username}
                            </p>
                            {isCurrentAccount ? (
                              <span className="mt-1 inline-flex text-xs font-semibold text-emerald-700">
                                Current account
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </td>

                      <td className="mt-4 flex items-center justify-between gap-4 md:table-cell md:border-t md:border-slate-200 md:px-5 md:py-4">
                        <span className="text-sm font-semibold text-slate-500 md:hidden">
                          Role
                        </span>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getRoleClass(account.role)}`}
                        >
                          {getRoleLabel(account.role)}
                        </span>
                      </td>

                      <td className="mt-3 flex items-center justify-between gap-4 md:table-cell md:border-t md:border-slate-200 md:px-5 md:py-4">
                        <span className="text-sm font-semibold text-slate-500 md:hidden">
                          Created
                        </span>
                        {isPermanentAdmin ? (
                          <span className="text-sm text-slate-600">
                            Built in
                          </span>
                        ) : (
                          <time
                            className="text-sm text-slate-600"
                            dateTime={account.createdAt}
                          >
                            {formattedDate}
                          </time>
                        )}
                      </td>

                      <td className="mt-5 block md:table-cell md:border-t md:border-slate-200 md:px-5 md:py-4 md:text-right">
                        <button
                          aria-describedby={
                            disabledReason ? reasonId : undefined
                          }
                          aria-label={`Delete ${account.displayName}`}
                          className="inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-rose-200 px-4 py-2 font-semibold text-rose-700 transition hover:border-rose-300 hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 md:w-auto"
                          disabled={deletionDisabled}
                          onClick={() => handleDelete(account.id)}
                          title={disabledReason || undefined}
                          type="button"
                        >
                          Delete
                        </button>

                        {disabledReason ? (
                          <span className="sr-only" id={reasonId}>
                            {disabledReason}
                          </span>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}