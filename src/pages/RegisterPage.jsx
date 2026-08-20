import { useState } from 'react';
import {
  Link,
  Navigate,
  useNavigate,
} from 'react-router-dom';
import {
  ADMIN_ROUTE,
  BLOGS_ROUTE,
  DEMO_CREDENTIALS_NOTICE,
  LOGIN_ROUTE,
  MAX_USERS,
  STORAGE_ERROR_MESSAGE,
  UI_MESSAGES,
  USER_ROLE,
} from '../constants';
import {
  clearSession,
  getSession,
  isAdmin,
  setSession,
} from '../utils/auth';
import { getUsers, saveUsers } from '../utils/storage';

const REQUIRED_FIELDS_MESSAGE = 'All fields are required.';
const PASSWORD_MISMATCH_MESSAGE = 'Passwords do not match.';
const RESERVED_USERNAME_MESSAGE =
  'The username "admin" is reserved.';
const DUPLICATE_USERNAME_MESSAGE =
  'That username is already in use.';

/**
 * Creates a local demo account identifier.
 *
 * @returns {string} Random UUID.
 */
function createAccountId() {
  return globalThis.crypto.randomUUID();
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const session = getSession();
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  if (session !== null) {
    return (
      <Navigate
        replace
        to={isAdmin(session) ? ADMIN_ROUTE : BLOGS_ROUTE}
      />
    );
  }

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

  function handleSubmit(event) {
    event.preventDefault();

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

    if (usernameForComparison === 'admin') {
      setErrorMessage(RESERVED_USERNAME_MESSAGE);
      return;
    }

    const users = getUsers();

    if (
      users.some(
        (user) =>
          user.username.toLowerCase() === usernameForComparison,
      )
    ) {
      setErrorMessage(DUPLICATE_USERNAME_MESSAGE);
      return;
    }

    if (users.length >= MAX_USERS) {
      setErrorMessage(UI_MESSAGES.userCapacityReached);
      return;
    }

    let account;

    try {
      account = {
        id: createAccountId(),
        displayName: normalizedDisplayName,
        username: normalizedUsername,
        password,
        role: USER_ROLE,
        createdAt: new Date().toISOString(),
      };
    } catch {
      setErrorMessage(STORAGE_ERROR_MESSAGE);
      return;
    }

    if (!saveUsers([...users, account])) {
      setErrorMessage(STORAGE_ERROR_MESSAGE);
      return;
    }

    const accountSession = {
      userId: account.id,
      username: account.username,
      displayName: account.displayName,
      role: account.role,
    };

    if (!setSession(accountSession)) {
      clearSession();
      saveUsers(users);
      setErrorMessage(STORAGE_ERROR_MESSAGE);
      return;
    }

    navigate(BLOGS_ROUTE, {
      replace: true,
    });
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-700 via-violet-700 to-fuchsia-700 px-4 py-12 sm:px-6">
      <div
        aria-hidden="true"
        className="absolute -left-24 top-12 h-72 w-72 rounded-full bg-white/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-fuchsia-300/20 blur-3xl"
      />

      <section
        aria-labelledby="register-heading"
        className="relative w-full max-w-md rounded-3xl border border-white/30 bg-white p-6 shadow-2xl sm:p-8"
      >
        <div className="text-center">
          <span
            aria-hidden="true"
            className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-2xl font-black text-white shadow-sm"
          >
            W
          </span>

          <h1
            className="mt-5 text-3xl font-bold tracking-tight text-slate-900"
            id="register-heading"
          >
            Create your account
          </h1>
          <p className="mt-2 leading-6 text-slate-600">
            Start writing and keep your stories in this browser.
          </p>
        </div>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label
              className="block text-sm font-semibold text-slate-800"
              htmlFor="display-name"
            >
              Display name
            </label>
            <input
              autoComplete="name"
              className="mt-2 block min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
              id="display-name"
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
              htmlFor="username"
            >
              Username
            </label>
            <input
              autoComplete="username"
              className="mt-2 block min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
              id="username"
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
              htmlFor="password"
            >
              Password
            </label>
            <input
              autoComplete="new-password"
              className="mt-2 block min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
              id="password"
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
              htmlFor="confirm-password"
            >
              Confirm password
            </label>
            <input
              autoComplete="new-password"
              className="mt-2 block min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
              id="confirm-password"
              name="confirmPassword"
              onChange={handleConfirmPasswordChange}
              required
              type="password"
              value={confirmPassword}
            />
          </div>

          {errorMessage ? (
            <p
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
              role="alert"
            >
              {errorMessage}
            </p>
          ) : null}

          <button
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            type="submit"
          >
            Create account
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link
            className="rounded font-semibold text-indigo-700 transition hover:text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            to={LOGIN_ROUTE}
          >
            Login
          </Link>
        </p>

        <p className="mt-5 border-t border-slate-200 pt-5 text-center text-xs leading-5 text-slate-500">
          {DEMO_CREDENTIALS_NOTICE}
        </p>
      </section>
    </main>
  );
}